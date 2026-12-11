"""QQ Music adapter. Only the local SillyTavern plugin reads stdout."""
import asyncio
import base64
import json
import sys
from contextlib import aclosing
from urllib.parse import urljoin, urlsplit

from qqmusic_api import Client, Credential
from qqmusic_api.models.login import QR, QRLoginType
from qqmusic_api.modules.song import SongFileInfo, SongFileType, SongQueryInfo


def track(song):
    return {
        "id": song.mid,
        "source": "qq",
        "name": song.title or song.name,
        "artist": " / ".join(singer.name for singer in song.singer),
        "album": song.album.name,
        "cover": song.cover_url(),
        "duration": song.interval * 1000,
        "fee": int(bool(song.pay.pay_play or song.pay.pay_month)),
    }


def qr_result(result):
    reply = {"state": result.event.name}
    if result.credential:
        reply["credential"] = result.credential.model_dump(mode="json", by_alias=True)
    return reply


async def mobile_login(client):
    qr = await client.login.get_qrcode(QRLoginType.MOBILE)
    deadline = asyncio.get_running_loop().time() + 140
    async with aclosing(client.login.checking_mobile_qrcode(qr, deadline=deadline)) as events:
        async for result in events:
            state = result.event.name
            if state == "SCAN":
                image = base64.b64encode(qr.data).decode()
                print(json.dumps({"progress": "READY", "image": f"data:image/png;base64,{image}"}), flush=True)
            elif state == "CONF":
                print(json.dumps({"progress": "CONF"}), flush=True)
            elif state in {"DONE", "REFUSE", "TIMEOUT"}:
                return qr_result(result)
    return {"state": "TIMEOUT"}


async def play(client, mid):
    details = await client.song.query_song([SongQueryInfo(mid=mid)])
    song = next((song for song in details.tracks if song.mid == mid), None)
    if song is None:
        return {"error": "QQ 音乐没有返回这首歌的资料", "status": 404}
    dispatch = await client.song.get_cdn_dispatch()
    result = await client.song.get_song_urls([
        SongFileInfo(mid=mid, media_mid=song.file.media_mid or None, file_type=SongFileType.MP3_128),
    ])
    granted = next((item for item in result.data if
                    item.mid == mid and item.result == 0 and item.purl and
                    not item.ekey and item.filename.startswith("M500")), None)
    if granted is None:
        code = next((item.result for item in result.data if item.mid == mid and item.result), None)
        detail = f"（{code}）" if code else ""
        return {"error": f"QQ 音乐未提供该账号可播的标准音质整曲{detail}", "status": 403}
    for cdn in dispatch.sip:
        if urlsplit(cdn).scheme == "https":
            return {"source": urljoin(cdn, granted.purl), "duration": song.interval, "expires": result.expiration}
    return {"error": "QQ 音乐未提供 HTTPS 音频节点", "status": 502}


async def run(request):
    operation = request["operation"]
    credential = Credential.model_validate(request["credential"]) if request.get("credential") else Credential()
    async with Client(credential=credential) as client:
        if operation == "qr-mobile":
            return await mobile_login(client)
        if operation == "qr-start":
            qr = await client.login.get_qrcode(QRLoginType(request["channel"]))
            mime = "image/jpeg" if qr.mimetype in {"image/jpeg", "image/jpg"} else "image/png"
            return {"image": f"data:{mime};base64," + base64.b64encode(qr.data).decode(), "key": qr.identifier}
        if operation == "qr-check":
            qr = QR(b"", QRLoginType(request["channel"]), "image/png", request["key"])
            return qr_result(await client.login.check_qrcode(qr))
        if not credential.is_valid() or (credential.key_expires_in and credential.is_expired()):
            return {"error": "请重新扫码登录 QQ 音乐", "status": 401}
        if operation == "search":
            result = await client.search.search_by_type(keyword=request["query"], num=20)
            return {"tracks": [track(song) for song in result.song if song.mid]}
        if operation == "playlists":
            result = await client.user.get_created_songlist(credential.musicid)
            return {"playlists": [
                {"id": str(item.id), "dirid": item.dirid, "name": item.title, "count": item.songnum}
                for item in result.playlists if not item.invalid and (item.id or item.dirid)
            ]}
        if operation == "playlist":
            result = await client.songlist.get_detail(int(request["id"]), request["dirid"],
                                                      num=50, page=request["page"], onlysong=True)
            return {"tracks": [track(song) for song in result.songs if song.mid], "more": bool(result.hasmore)}
        if operation == "play":
            return await play(client, request["mid"])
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
    print(json.dumps(result, ensure_ascii=False))
