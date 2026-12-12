"""QQ Music adapter. Only the local SillyTavern plugin reads stdout."""
import asyncio
import base64
import json
import os
import sys
from secrets import randbelow
from contextlib import aclosing
from urllib.parse import urljoin, urlsplit

# PRoot may rebuild the environment after the parent launches the adapter.
for name in list(os.environ):
    if name.lower() in {"http_proxy", "https_proxy", "all_proxy", "ws_proxy", "wss_proxy", "socks_proxy"}:
        del os.environ[name]
os.environ["NO_PROXY"] = os.environ["no_proxy"] = "*"

from qqmusic_api import Client, Credential
from qqmusic_api.models.login import QR, QRLoginType
from qqmusic_api.modules.login import LoginApi
from qqmusic_api.modules.song import SongFileInfo, SongFileType, SongQueryInfo


def track(song):
    return {
        "id": song.mid,
        "source": "qq",
        "mediaMid": song.file.media_mid,
        "name": song.title or song.name,
        "artist": " / ".join(singer.name for singer in song.singer),
        "album": song.album.name,
        "cover": song.cover_url(),
        "art": song.cover_url(800),
        "duration": song.interval * 1000,
        "fee": int(bool(song.pay.pay_play or song.pay.pay_month)),
    }


def qr_result(result):
    reply = {"state": result.event.name}
    if result.credential:
        reply["credential"] = result.credential.model_dump(mode="json", by_alias=True)
        # Preserve large identifiers across the Node JSON boundary.
        reply["credential"]["str_musicid"] = result.credential.str_musicid or str(result.credential.musicid)
    return reply


def emit(event):
    print(json.dumps(event, ensure_ascii=False), flush=True)


class MobileLogin(LoginApi):
    """Adapt the 0.9.0 receiver without modifying the installed package."""

    async def _handle_mobile_message(self, qrcode_id, event_type, payload):
        body = payload if isinstance(payload, dict) else {}
        kind = event_type or body.get("type") or body.get("event")
        if kind in ("canceled", "timeout", "loginFailed"):
            return await super()._handle_mobile_message(qrcode_id, kind, payload)

        data = body.get("data")
        cookies = body.get("cookies") or (data.get("cookies") if isinstance(data, dict) else None)
        if isinstance(cookies, list):
            cookies = {c["name"]: c for c in cookies if isinstance(c, dict) and isinstance(c.get("name"), str)}
        if not isinstance(cookies, dict) or not cookies:
            return await super()._handle_mobile_message(qrcode_id, kind, payload)

        def value(name):
            item = cookies.get(name)
            return item.get("value") if isinstance(item, dict) else item

        uin = str(value("qqmusic_uin") or "").strip().removeprefix("o").removeprefix("O")
        key = value("qqmusic_key")
        if not (uin.isdecimal() and int(uin) > 0 and isinstance(key, str) and key):
            return await super()._handle_mobile_message(qrcode_id, kind, payload)

        emit({"progress": "EXCHANGE"})
        normalized = {"cookies": {"qqmusic_uin": {"value": uin}, "qqmusic_key": {"value": key}}}
        result = await super()._handle_mobile_message(qrcode_id, "cookies", normalized)
        if not result or not result.credential or not result.credential.is_valid():
            raise ValueError("Missing QQ Music login result")
        return result


async def mobile_login(client):
    login = MobileLogin(client)
    qr = await login.get_qrcode(QRLoginType.MOBILE)
    deadline = asyncio.get_running_loop().time() + 140
    async with aclosing(login.checking_mobile_qrcode(qr, deadline=deadline)) as events:
        async for result in events:
            state = result.event.name
            if state == "SCAN":
                image = base64.b64encode(qr.data).decode()
                emit({"progress": "READY", "image": f"data:image/png;base64,{image}"})
            elif state == "CONF":
                emit({"progress": "CONF"})
            elif state in {"DONE", "REFUSE", "TIMEOUT"}:
                # Send before MQTT / HTTP teardown, which can block under PRoot.
                emit(qr_result(result))
                return None
    return {"state": "TIMEOUT"}


async def authorized_stream(client, mid, media_mid, credential):
    """Keep the CDN list from the same authorization response as the song URL."""
    uin = credential.str_musicid or str(credential.musicid)
    file_id = media_mid or mid
    common = {"ct": 24, "cv": 0, "format": "json", "uin": uin,
              "authst": credential.musickey, "tmeLoginType": credential.login_type}
    last_code = None
    for prefix, ext in (("M500", "mp3"), ("C400", "m4a"), ("M800", "mp3")):
        filename = f"{prefix}{file_id}.{ext}"
        data = await client.song._build_cgi(
            module="music.vkey.GetEVkey", method="CgiGetEVkey",
            param={"guid": str(1000000000 + randbelow(9000000000)), "uin": uin,
                   "songmid": [mid], "songtype": [0], "filename": [filename],
                   "loginflag": 1, "platform": "20", "xcdn": 1},
            comm=common, override_comm=True, credential=credential, require_login=True,
        )
        for item in data.get("midurlinfo") or []:
            if item.get("songmid", mid) != mid or item.get("filename", filename) != filename:
                continue
            code = item.get("result")
            if code not in (0, "0"):
                if isinstance(code, int):
                    last_code = code
                if code == 104013:
                    return None, code
                continue
            path = item.get("purl")
            if not path or item.get("freeTrialInfo") or item.get("ekey"):
                continue
            if not urlsplit(path).path.lower().endswith("." + ext):
                continue
            roots = list(data.get("sip") or [])
            roots.extend(["https://dl.stream.qqmusic.qq.com/", "https://isure.stream.qqmusic.qq.com/"])
            sources = []
            for root in roots:
                if not isinstance(root, str) or not root:
                    continue
                if root.startswith("//"):
                    root = "https:" + root
                url = urljoin(root.rstrip("/") + "/", path)
                entry = {"url": url, "type": ext}
                if entry not in sources:
                    sources.append(entry)
            if sources:
                return {"sources": sources, "expires": data.get("expiration") or 900}, None
    return None, last_code


async def play(client, mid, credential, media_mid):
    # Search and playlist rows usually already contain the file identifier.
    if not media_mid:
        try:
            details = await asyncio.wait_for(client.song.query_song([SongQueryInfo(mid=mid)]), 4)
            media_mid = next((s.file.media_mid for s in details.tracks if s.mid == mid), None)
        except Exception:
            media_mid = None

    try:
        stream, ev_code = await asyncio.wait_for(authorized_stream(client, mid, media_mid, credential), 12)
    except Exception as exc:
        if type(exc).__name__ in {"CredentialInvalidError", "CredentialExpiredError", "LoginAuthExpiredError"}:
            raise
        stream, ev_code = None, "超时" if isinstance(exc, TimeoutError) else "请求失败"
    if stream:
        return stream
    if ev_code == 104013:
        return {"error": "QQ 音乐当前设备的播放授权受限（104013）", "status": 403}

    formats = [SongFileType.MP3_128, SongFileType.ACC_96, SongFileType.MP3_320]
    file_id = mid + (media_mid or mid)
    files = [SongFileInfo(mid=mid, media_mid=file_id, file_type=f) for f in formats]
    codes = []
    roots = ["https://dl.stream.qqmusic.qq.com/", "https://isure.stream.qqmusic.qq.com/"]
    result = await client.song.get_song_urls(files, credential=credential)
    items = [dict(songmid=x.mid, result=x.result, filename=x.filename,
                  purl=x.purl, ekey=x.ekey) for x in result.data]
    expiry = result.expiration
    cdns = []
    if any(x["purl"] for x in items):
        try:
            cdns = (await asyncio.wait_for(client.song.get_cdn_dispatch(), 3)).sip
        except Exception:
            pass
    sources = []
    for item in items:
        if not isinstance(item, dict) or item.get("songmid") != mid:
            continue
        if item.get("result") != 0 or not item.get("purl") or item.get("ekey"):
            if item.get("result"):
                codes.append(item["result"])
            continue
        path = item["purl"]
        filename = urlsplit(path).path.split("/")[-1] or item.get("filename", "")
        ext = filename.rsplit(".", 1)[-1].lower()
        if ext not in ("mp3", "m4a") or filename.startswith(("RS", "L400")):
            continue
        for root in list(cdns) + roots:
            if not isinstance(root, str) or not root:
                continue
            url = urljoin(root.rstrip("/") + "/", path)
            entry = {"url": url, "type": ext}
            if entry not in sources:
                sources.append(entry)
    if sources:
        return {"sources": sources, "expires": expiry or 900}
    code = next(iter(codes), None)
    reason = {104003: "本次未获整曲播放授权", 104013: "当前设备的播放授权受限",
              104004: "未能取得播放授权"}.get(code, "未返回可播放的 MP3 或 M4A 整曲")
    detail = f"（EV {ev_code or '无整曲'} · V {code or '无整曲'}）"
    return {"error": "QQ 音乐" + reason + detail, "status": 403}


async def run(request):
    operation = request["operation"]
    credential = Credential.model_validate(request["credential"]) if request.get("credential") else Credential()
    if credential.musicid and not credential.str_musicid:
        credential = credential.model_copy(update={"str_musicid": str(credential.musicid)})
    proxy = request.get("musicProxy")
    transport = None
    if proxy:
        from qqmusic_api.core.transport import NiquestsTransport
        transport = NiquestsTransport(proxies={"http": proxy, "https": proxy})
    async with Client(credential=credential, transport=transport) as client:
        if operation == "qr-mobile":
            return await mobile_login(client)
        if operation == "qr-start":
            qr = await client.login.get_qrcode(QRLoginType(request["channel"]))
            mime = "image/jpeg" if qr.mimetype in {"image/jpeg", "image/jpg"} else "image/png"
            return {"image": f"data:{mime};base64," + base64.b64encode(qr.data).decode(), "key": qr.identifier}
        if operation == "qr-check":
            qr = QR(b"", QRLoginType(request["channel"]), "image/png", request["key"])
            return qr_result(await client.login.check_qrcode(qr))
        if not credential.is_valid() or (credential.musickey_create_time and credential.key_expires_in and credential.is_expired()):
            return {"error": "请重新扫码登录 QQ 音乐", "status": 401}
        if operation == "search":
            result = await client.search.search_by_type(keyword=request["query"], num=20)
            return {"tracks": [track(song) for song in result.song if song.mid]}
        if operation == "lyric":
            result = await client.lyric.get_lyric(request["mid"], trans=True)
            return {"lyric": result.lyric, "translation": result.trans}
        euin = credential.encrypt_uin
        if operation == "profile":
            if not euin:
                return {}
            info = (await client.user.get_homepage(euin)).base_info
            return {"name": info.name, "avatar": info.avatar}
        if operation in {"favorites", "saved"} and not euin:
            return {"error": "当前登录信息缺少 QQ 音乐收藏所需的账号标识"}
        if operation == "favorites":
            result = await client.user.get_fav_song(euin, page=request["page"], num=50)
            return {"tracks": [track(song) for song in result.songs if song.mid],
                    "more": bool(result.hasmore), "total": result.total}
        if operation in {"playlists", "saved"}:
            saved = operation == "saved"
            if saved:
                result = await client.user.get_fav_songlist(euin, page=request["page"], num=30)
            else:
                result = await client.user.get_created_songlist(credential.musicid)
            return {"more": saved and bool(result.hasmore), "playlists": [
                {"id": str(item.id), "dirid": item.dirid, "name": item.title, "count": item.songnum,
                 "cover": item.picurl or item.album_pic_url or getattr(item, "bigpic_url", "")}
                for item in result.playlists if not getattr(item, "invalid", False) and (item.id or item.dirid)
            ]}
        if operation == "playlist":
            result = await client.songlist.get_detail(int(request["id"]), request["dirid"],
                                                      num=50, page=request["page"], onlysong=True)
            return {"tracks": [track(song) for song in result.songs if song.mid], "more": bool(result.hasmore)}
        if operation == "play":
            return await play(client, request["mid"], credential, request.get("mediaMid"))
        return {"error": "未知的 QQ 音乐操作", "status": 400}


if __name__ == "__main__":
    try:
        result = asyncio.run(run(json.load(sys.stdin)))
    except Exception as error:
        code = getattr(error, "code", None)
        expired = type(error).__name__ in {"CredentialInvalidError", "CredentialExpiredError", "LoginAuthExpiredError"}
        if expired:
            result = {"error": "QQ 音乐登录已过期，请重新扫码", "status": 401}
        else:
            detail = f"（{type(error).__name__}，{code}）" if isinstance(code, int) else f"（{type(error).__name__}）"
            result = {"error": "QQ 音乐请求失败" + detail, "status": 502}
    if result is not None:
        emit(result)
