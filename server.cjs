'use strict';
const fs = require('node:fs/promises');
const { spawn } = require('node:child_process');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const { Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const syncFrontend = require('./sync-frontend.cjs');
const { weapi } = require('@neteasecloudmusicapienhanced/api/util/crypto.js');
const store = path.join(os.homedir(), '.taomini-music');
let states = new Map();
const info = { id: 'taomini-music', name: '桃桃 · 余音', description: 'Personal NetEase Cloud Music player' };
let api;
function fail(message, status = 400) { return Object.assign(new Error(message), { status }); }
function id(value) {
  const s = String(value ?? '');
  if (!/^\d{1,20}$/.test(s)) throw fail('无效的歌曲或歌单 ID');
  return s;
}
function number(value, fallback, max) {
  const v = Number(value ?? fallback);
  return Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : fallback;
}
function cookieString(value) {
  if (Array.isArray(value)) return value.map(x => String(x).split(';')[0]).filter(x => x.includes('=')).join('; ');
  return typeof value === 'string' ? value : '';
}
const riskUntil = new Map();
function upstreamError(name, error) {
  const b = error?.body ?? error?.response?.data ?? error;
  const code = Number(b?.code ?? error?.status);
  if (code === -460 || code === 460) {
    riskUntil.set(name, Date.now() + 60000);
    return fail('网易云拦截 '+name+'（'+code+'）：网络环境风险，60秒内不重复请求', 429);
  }
  const msg = String(b?.msg ?? b?.message ?? error?.message ?? '');
  if (/xeapi public key is missing/i.test(msg)) return fail('网易云 XEAPI 公钥未加载', 502);
  if (/TLS|ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN/i.test(msg)) return fail('网易云 '+name+' 网络连接失败（TLS/网络错误）', 502);
  if (error?.status === 504) return fail('网易云 '+name+' 请求超时', 504);
  // Report local exceptions without leaking request headers, URLs, cookies or keys.
  const raw = typeof error === 'string' ? error : typeof b === 'string' ? b : msg;
  const detail = String(raw || '')
    .replace(/https?:\/\/[^\s"'<>]+/gi, '[URL]')
    .replace(/(?:MUSIC_U|MUSIC_A|NMTID|Cookie|Authorization|token|secret|sessionKey|publicKey|deviceId)\s*[:=]\s*[^\s,;]+/gi, '[凭证已隐藏]')
    .replace(/[A-Za-z0-9_+\/=-]{32,}/g, '[长值已隐藏]')
    .replace(/[\r\n\t]+/g, ' ')
    .slice(0, 160);
  const type = ['TypeError','ReferenceError','RangeError','SyntaxError','Error'].includes(error?.name) ? error.name : '';
  const errCode = typeof error?.code === 'string' && /^[A-Z_0-9]{2,32}$/.test(error.code) ? error.code : '';
  const suffix = [type,errCode,detail].filter(Boolean).join('：');
  const safeFrame = typeof error?.stack === 'string' ? error.stack.split('\n').slice(1).map(line=>line.match(/(?:^|[\\/])((?:request|crypto|song_url_v1|xeapiKey|server)\.(?:js|cjs):\d+:\d+)\)?\s*$/)?.[1]).filter(Boolean).slice(0,3) : [];
  if (safeFrame.length) console.warn('[余音] 异常位置：'+safeFrame.join(' → '));
  return fail('网易云 '+name+' 请求失败'+(Number.isFinite(code)?'（'+code+'）':'')+(suffix?'：'+suffix:'（无异常描述）'), 502);
}
const playbackEndpoint = 'https://music.163.com/weapi/song/enhance/player/url/v1';
const levels = ['standard', 'higher', 'exhigh', 'lossless'];
const appearanceId = /^[a-z][a-z0-9-]{0,39}$/;
const modes = ['order', 'list', 'one', 'shuffle'];
const playbackName = '网页播放接口';
const cdnAliases = new Map([
  ['m704.music.126.net', 'm701.music.126.net'],
  ['m804.music.126.net', 'm801.music.126.net'],
]);

function accountCookies(value) {
  const cookies = {};
  for (const part of cookieString(value).split(';')) {
    const equals = part.indexOf('=');
    if (equals < 1) continue;
    const name = part.slice(0, equals).trim();
    // Older sessions stored flattened Set-Cookie headers, including attributes.
    if (!/^(MUSIC_[A-Za-z0-9_]+|__csrf|NMTID)$/.test(name)) continue;
    const val = part.slice(equals + 1).trim();
    if (/^[\x21-\x2b\x2d-\x3a\x3c-\x5b\x5d-\x7e]+$/.test(val)) cookies[name] = val;
  }
  return cookies;
}

async function playback(songId, level, savedCookie) {
  const wait = (riskUntil.get(playbackName) || 0) - Date.now();
  if (wait > 0) throw fail('网易云播放风控冷却中，请 ' + Math.ceil(wait / 1000) + ' 秒后再试', 429);

  const cookies = accountCookies(savedCookie);
  if (!cookies.MUSIC_U) throw fail('网易云登录凭证已失效，请重新扫码', 401);
  const csrf = cookies.__csrf;
  const url = new URL(playbackEndpoint);
  if (csrf) url.searchParams.set('csrf_token', csrf);
  const numericId = Number(songId);
  // Match the mobile web player's request shape for regular streaming.
  const form = weapi({
    ids: [Number.isSafeInteger(numericId) ? numericId : songId],
    level,
    encodeType: level === 'lossless' ? 'flac' : 'aac',
    ...(csrf ? { csrf_token: csrf } : {}),
  });

  let response;
  let data;
  try {
    response = await fetch(url, {
      method: 'POST',
      body: new URLSearchParams(form),
      headers: {
        Cookie: Object.entries(cookies).map(([name, value]) => name + '=' + value).join('; '),
        Referer: 'https://music.163.com/m/song?id=' + songId,
        Origin: 'https://music.163.com',
      },
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    });
    data = await response.json();
  } catch (error) {
    if (error.name === 'TimeoutError') throw fail('网易云播放请求超时', 504);
    if (!response) throw fail('无法连接网易云播放接口，请检查 Termux 的网络连接', 502);
  }
  const result = Array.isArray(data?.data) ? data.data.find(track => String(track?.id) === songId) : null;
  if ([response.status, data?.code, result?.code].some(code => [-460, 460, 429].includes(Number(code)))) {
    riskUntil.set(playbackName, Date.now() + 60000);
    throw fail('网易云限制了播放请求，请 60 秒后再试', 429);
  }
  if (response.status === 401 || [301, 401].includes(Number(data?.code))) {
    throw fail('网易云登录凭证已失效，请重新扫码', 401);
  }
  if (!response.ok || Number(data?.code) !== 200) throw fail('网易云网页播放接口返回异常（HTTP ' + response.status + '）', 502);
  if (!result) throw fail('网易云未返回所选歌曲的播放资料', 502);
  if (!result.url || Number(result.code ?? 200) !== 200) {
    throw fail('网易云未向此账号提供该歌曲的完整播放地址', 403);
  }
  if (result.freeTrialInfo || [true, 'true'].includes(result.freeTrialPrivilege?.cannotListen) ||
      Number(result.freeTrialPrivilege?.cannotListenReason || 0) !== 0) {
    throw fail('网易云仅提供试听或限制了完整播放', 403);
  }
  const media = audioUrl(result.url);
  // Normalize only the known web-player aliases on the account-authorized
  // URL, preserving its signed path and query. A refusal is never retried.
  const cdnHost = cdnAliases.get(media.hostname);
  if (cdnHost) {
    media.hostname = cdnHost;
    media.protocol = 'https:';
  }
  const seconds = Number(result.expi);
  return {
    source: media.href,
    level: result.level || level,
    type: String(result.type || '').toLowerCase(),
    duration: Number(result.time) / 1000,
    expires: Date.now() + (seconds > 0 ? Math.min(seconds, 7200) : 1200) * 1000,
  };
}

function audioUrl(value, base) {
  let media;
  try { media = new URL(value, base); } catch { throw fail('网易云返回了无效的音频地址', 502); }
  if (!media.hostname.endsWith('.music.126.net') || media.username || media.password || media.port ||
      !['https:', 'http:'].includes(media.protocol)) {
    throw fail('网易云返回的音频地址不属于受支持的 CDN', 502);
  }
  return media;
}

const audioTypes = new Map([
  ['mp3', 'audio/mpeg'], ['m4a', 'audio/mp4'], ['aac', 'audio/aac'], ['flac', 'audio/flac'],
  ['ogg', 'audio/ogg'], ['wav', 'audio/wav'],
]);

function qqAudioUrl(value, base) {
  let url;
  try { url = new URL(value, base); } catch { throw fail('QQ 音乐返回了无效的音频地址', 502); }
  if (url.protocol === 'http:' && !url.port) url.protocol = 'https:';
  if (url.protocol !== 'https:' || url.username || url.password || url.port ||
      !/^([a-z0-9-]+\.)+(qqmusic\.qq\.com|music\.tc\.qq\.com)$/.test(url.hostname)) {
    throw fail('QQ 音乐没有返回受支持的 HTTPS 音频节点', 502);
  }
  return url;
}
async function fetchAudio(source, headers, signal, validateUrl = audioUrl) {
  let url = validateUrl(source);
  for (let hop = 0; hop < 4; hop++) {
    const response = await fetch(url, { headers, signal, redirect: 'manual' });
    if (![301, 302, 303, 307, 308].includes(response.status)) return { response, url };
    await response.body?.cancel();
    const location = response.headers.get('location');
    if (!location) break;
    const next = validateUrl(location, url);
    if (url.protocol === 'https:' && next.protocol === 'http:') {
      throw fail('网易云音频 CDN 重定向到了非加密地址', 502);
    }
    url = next;
  }
  throw fail('网易云音频 CDN 重定向异常', 502);
}

// Ask the QQ Music web player service directly, without launching PRoot.
// Credentials are sent only to this fixed API. The CDN gets the signed path alone.
async function qqWebPlayback(tracks, credential, diagnostic) {
  const uin = String(credential.str_musicid || credential.musicid);
  const key = credential.musickey;
  if (!/^\d+$/.test(uin) || typeof key !== 'string' || /[;\s]/.test(key)) return null;
  // Full stream filenames use two consecutive identifiers, even when they match.
  const files = new Map();
  for (const { id, mediaMid } of tracks) {
    const fileId = id + (/^[a-zA-Z0-9]{8,32}$/.test(mediaMid) ? mediaMid : id);
    for (const name of ['M500' + fileId + '.mp3', 'C400' + fileId + '.m4a', 'M800' + fileId + '.mp3']) {
      files.set(name, id);
    }
  }
  const filename = [...files.keys()];
  const songs = [...files.values()];
  let token = 5381;
  for (const c of key) token = (Math.imul(token, 33) + c.charCodeAt(0)) & 0x7fffffff;
  const response = await fetch('https://u.y.qq.com/cgi-bin/musicu.fcg', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(7500),
    headers: {
      'Content-Type': 'application/json', Referer: 'https://y.qq.com/',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      Cookie: 'uin=' + uin + '; qqmusic_uin=' + uin + '; qm_keyst=' + key + '; qqmusic_key=' + key,
    },
    body: JSON.stringify({
      comm: { ct: 24, cv: 4747474, platform: 'yqq.json', format: 'json', uin,
        inCharset: 'utf-8', outCharset: 'utf-8', notice: 0, needNewCode: 1,
        g_tk: token, g_tk_new_20200303: token },
      req_0: { module: 'music.vkey.GetVkey', method: 'UrlGetVkey', param: {
        guid: String(crypto.randomInt(1000000000, 10000000000)), uin, songmid: songs,
        filename, songtype: songs.map(() => 0), loginflag: 1, platform: '20',
      } },
    }),
  });
  if (!response.ok) {
    diagnostic.web = 'HTTP ' + response.status;
    await response.body?.cancel();
    return null;
  }
  const reply = await response.json();
  const code = Number(reply.code || reply.req_0?.code || 0);
  if (code || !reply.req_0?.data) {
    diagnostic.web = code || '无数据';
    return null;
  }
  diagnostic.web = '无整曲';
  const data = reply.req_0.data;
  const results = new Map();
  const roots = Array.isArray(data.sip) ? data.sip.slice(0, 6) : [];
  roots.push('https://ws.stream.qqmusic.qq.com/', 'https://dl.stream.qqmusic.qq.com/', 'https://isure.stream.qqmusic.qq.com/');
  for (const item of data.midurlinfo || []) {
    if (item.filename && files.get(item.filename) !== item.songmid) continue;
    if (Number.isInteger(item.result) && item.result !== 0) diagnostic.web = item.result;
    if (Number(item.result) !== 0 || !item.purl || item.ekey || item.freeTrialInfo) continue;
    for (const root of roots) {
      try {
        const url = qqAudioUrl(item.purl, root);
        const match = url.pathname.match(/\/(?:M500|M800|C400|C600)[a-z0-9_-]+\.(mp3|m4a)$/i);
        if (!match || !item.songmid || files.get(match[0].slice(1)) !== item.songmid) continue;
        if (!results.has(item.songmid)) results.set(item.songmid, { sources: [], expires: data.expiration, web: true });
        results.get(item.songmid).sources.push({ url: url.href, type: match[1].toLowerCase() });
      } catch { /* Ignore unusable nodes. */ }
    }
  }
  return results;
}

async function qqLyrics(mid, credential) {
  const url = new URL('https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg');
  url.search = new URLSearchParams({
    songmid: mid, songtype: '0', format: 'json', nobase64: '1',
    inCharset: 'utf8', outCharset: 'utf-8', platform: 'yqq.json', needNewCode: '0',
  });
  const decode = raw => {
    if (typeof raw !== 'string') return '';
    const text = /^[a-z0-9+/]+=*$/i.test(raw) ? Buffer.from(raw, 'base64').toString('utf8') : raw;
    return text.replace(/&#(\d{1,6});/g, (_, n) => String.fromCodePoint(Number(n)))
      .replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  };
  try {
    const res = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(4500),
      headers: { Referer: 'https://y.qq.com/portal/player.html' } });
    if (res.ok) {
      const data = await res.json();
      const lyric = decode(data.lyric);
      if (/\[\d+:\d+/.test(lyric)) return { lyric, translation: decode(data.trans || data.tlyric) };
    } else await res.body?.cancel();
  } catch { /* Use the signed-in lyric API below. */ }
  return qqRequest('lyric', { mid, credential });
}

async function fetchQQAudio(ticket, headers, signal) {
  let failure;
  for (const source of ticket.sources || [ticket.source]) {
    if (signal.aborted) throw signal.reason;
    const timeout = AbortSignal.timeout(6500);
    // Only limit connection time. Once headers arrive, let the song stream.
    const attempt = new AbortController();
    const expire = () => attempt.abort();
    timeout.addEventListener('abort', expire, { once: true });
    try {
      const result = await fetchAudio(source, headers, AbortSignal.any([signal, attempt.signal]), qqAudioUrl);
      const r = result.response;
      const type = (r.headers.get('content-type') || '').toLowerCase();
      if ([200, 206].includes(r.status) && r.body && !/text\/|json|html/.test(type)) {
        ticket.sources = [source, ...(ticket.sources || []).filter(x => x !== source)];
        return result;
      }
      if (r.status === 416) return result;
      await r.body?.cancel();
      failure = fail('QQ 音乐音频节点未返回可播文件（HTTP ' + r.status + '）', 502);
    } catch (error) {
      failure = error;
    } finally {
      timeout.removeEventListener('abort', expire);
    }
  }
  throw failure || fail('QQ 音乐没有可用的音频节点', 502);
}

async function streamAudio(req, res, qq = false) {
  const provider = qq ? 'QQ 音乐' : '网易云';
  res.set('Cache-Control', 'private, no-store');
  res.set('Cross-Origin-Resource-Policy', 'same-origin');
  const controller = new AbortController();
  const onClose = () => controller.abort();
  res.once('close', onClose);
  let response;
  try {
    const state = await session(req);
    if (qq) requireQQ(state);
    else requireLogin(state);
    const ticket = (qq ? state.qqAudio : state.audio).get(req.params.ticket);
    if (!ticket || Date.now() >= ticket.expires) throw fail('播放地址已过期，请重新点播', 404);
    if (ticket.refusal) throw fail(ticket.refusal, 403);

    const range = req.get('range');
    if (range && !/^bytes=(?:\d{1,15}-\d{0,15}|-\d{1,15})$/.test(range)) throw fail('无效的音频范围', 416);
    const headers = {
      Referer: qq ? 'https://y.qq.com/' : 'https://music.163.com/',
      'Accept-Encoding': 'identity',
      ...(range ? { Range: range } : {}),
    };
    const timer = setTimeout(onClose, qq ? 27000 : 15000);
    let finalUrl;
    try {
      ({ response, url: finalUrl } = await (qq
        ? fetchQQAudio(ticket, headers, controller.signal)
        : fetchAudio(ticket.source, headers, controller.signal)));
    } finally {
      clearTimeout(timer);
    }
    if (response.status === 403) {
      ticket.refusal = provider + '音频 CDN 拒绝播放（HTTP 403 · ' + finalUrl.protocol.slice(0, -1).toUpperCase() +
        ' · ' + finalUrl.hostname + '）';
      throw fail(ticket.refusal, 403);
    }
    if (response.status === 416) {
      const size = response.headers.get('content-range');
      if (size) res.set('Content-Range', size);
      throw fail('音频范围超出歌曲长度', 416);
    }
    if (![200, 206].includes(response.status) || !response.body) throw fail(provider + '音频 CDN 返回 HTTP ' + response.status, 502);
    const contentType = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    const encoding = response.headers.get('content-encoding');
    const genericType = ['', 'application/octet-stream', 'binary/octet-stream', 'video/mp4'].includes(contentType);
    const mime = genericType ? audioTypes.get(ticket.type) : contentType;
    if (!mime?.startsWith('audio/') || (encoding && encoding.toLowerCase() !== 'identity')) {
      throw fail(provider + ' CDN 返回了无法播放的音频格式', 502);
    }
    const contentRange = response.headers.get('content-range');
    if (response.status === 206 && !/^bytes \d+-\d+\/(?:\d+|\*)$/.test(contentRange || '')) {
      throw fail(provider + ' CDN 返回了无效的音频范围', 502);
    }
    if (req.method === 'GET' && ticket.trackListening && !ticket.streamStartedAt) {
      ticket.streamStartedAt = Date.now();
    }
    res.status(response.status);
    res.set('Content-Type', mime);
    if (contentRange) res.set('Content-Range', contentRange);
    for (const header of ['content-length', 'accept-ranges']) {
      const value = response.headers.get(header);
      if (value) res.set(header, value);
    }
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    await pipeline(Readable.fromWeb(response.body), res);
  } catch (error) {
    if (!res.destroyed && !res.headersSent) {
      res.status(error.status || 502).json({
        error: error.status ? error.message : controller.signal.aborted ? '连接' + provider + '音频 CDN 超时' : 'Termux 无法连接' + provider + '音频 CDN',
      });
    }
  } finally {
    if (response?.body && !response.body.locked) await response.body.cancel().catch(() => {});
    res.off('close', onClose);
  }
}

async function reportListening(songId, seconds, ended, savedCookie) {
  const cookies = accountCookies(savedCookie);
  if (!cookies.MUSIC_U) throw fail('网易云登录已失效', 401);
  const csrf = cookies.__csrf;
  const url = new URL('https://music.163.com/weapi/feedback/weblog');
  if (csrf) url.searchParams.set('csrf_token', csrf);
  const logs = JSON.stringify([{
    action: 'play',
    json: {
      id: songId, time: seconds, end: ended ? 'playend' : 'interrupt',
      type: 'song', download: 0, wifi: 0, mainsite: '1', mainsiteWeb: '1',
    },
  }]);
  let response, data;
  try {
    response = await fetch(url, {
      method: 'POST',
      body: new URLSearchParams(weapi({ logs, ...(csrf ? { csrf_token: csrf } : {}) })),
      headers: {
        Cookie: Object.entries(cookies).map(([name, value]) => name + '=' + value).join('; '),
        Referer: 'https://music.163.com/',
        Origin: 'https://music.163.com',
      },
      redirect: 'error',
      signal: AbortSignal.timeout(12000),
    });
    data = await response.json();
  } catch {
    throw fail('网易云听歌记录请求失败', 502);
  }
  if (!response.ok || Number(data?.code) !== 200) throw fail('网易云未确认听歌记录', 502);
}

async function call(name, args = {}, cookie = '') {
  const wait = (riskUntil.get(name)||0)-Date.now();
  if(wait>0)throw fail('网易云 '+name+' 风控冷却中，请 '+Math.ceil(wait/1000)+' 秒后重试',429);
  riskUntil.delete(name);
  if (typeof api[name] !== 'function') throw fail('本地网易云接口缺少 ' + name, 502);
  let r, timer;
  try {
    r = await Promise.race([
      Promise.resolve(api[name]({ ...args, ...(cookie ? { cookie } : {}) })),
      new Promise((_, reject) => { timer = setTimeout(() => reject(fail('网易云请求超时', 504)), 18000); }),
    ]);
  } catch (e) { const err=upstreamError(name,e); console.warn('[余音]',err.message); throw err; }
  finally { clearTimeout(timer); }
  let body = r?.body ?? r;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { throw fail('网易云返回了非 JSON 数据', 502); } }
  if (!body || typeof body !== 'object') throw fail('网易云返回空数据', 502);
  if ([460,-460].includes(Number(body.code))) { const err=upstreamError(name,{body}); console.warn('[余音]',err.message); throw err; }
  return { body, cookie: cookieString(r?.cookie) || cookieString(body.cookie) };
}
async function session(req) {
  const handle = req.user?.profile?.handle;
  if (typeof handle !== 'string' || !handle) throw fail('请先登录酒馆；此插件需要酒馆的用户会话', 401);
  const key = crypto.createHash('sha256').update(String(req.user?.directories?.root || '') + '\0' + handle).digest('hex');
  if (!states.has(key)) {
    const state = { file: path.join(store, key + '.json'), settingsFile: path.join(store, key + '.settings.json'), settingsWrite: Promise.resolve(), audio: new Map(), playlists: new Map(), playlistCache: path.join(store, key + '.playlists'), playlistWrites: Promise.resolve(), cookie: '', qr: null, lastQr: 0, lastPoll: 0, busy: false, profile: null, profileAt: 0, profileRequest: null };
    states.set(key, state);
    state.qqFile = path.join(store, key + '.qq.json');
    state.qqAudio = new Map();
    state.ready = Promise.all([
      fs.readFile(state.file, 'utf8').then(x => { state.cookie = cookieString(JSON.parse(x).cookie); }).catch(() => {}),
      fs.readFile(state.qqFile, 'utf8').then(x => { state.qqCredential = JSON.parse(x); }).catch(() => {}),
    ]);
  }
  const state = states.get(key);
  await state.ready;
  return state;
}
async function writeJson(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true, mode: 0o700 });
  const temp = file + '.' + crypto.randomBytes(8).toString('hex') + '.tmp';
  try {
    await fs.writeFile(temp, JSON.stringify(value), { mode: 0o600, flag: 'wx' });
    await fs.rename(temp, file);
  } finally { await fs.rm(temp, { force: true }).catch(() => {}); }
}
async function save(state, cookie) {
  await writeJson(state.file, { cookie });
  state.audio.clear();
  state.playlists.clear();
  state.cookie = cookie; state.profile = null; state.profileAt = 0;
  await clearPlaylistCache(state);
}

async function readSettings(state) {
  try {
    return JSON.parse(await fs.readFile(state.settingsFile, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw fail('无法读取服务端的播放器设置', 500);
  }
}

function normalizeSettings(input) {
  const settings = {};
  for (const key of ['skinMode', 'stageMode', 'ballCharm']) {
    if (typeof input[key] === 'string' && appearanceId.test(input[key])) settings[key] = input[key];
  }
  if (['qq', 'netease'].includes(input.provider)) settings.provider = input.provider;
  if (modes.includes(input.mode)) settings.mode = input.mode;
  if (levels.includes(input.level)) settings.level = input.level;
  if (typeof input.qqVinyl === 'boolean') settings.qqVinyl = input.qqVinyl;
  if (typeof input.syncListening === 'boolean') settings.syncListening = input.syncListening;
  const ball = input.ball;
  if (ball && [ball.x, ball.y].every(n => Number.isFinite(n) && n >= 0 && n <= 100000) &&
      ['', 'left', 'right'].includes(ball.dock)) {
    settings.ball = { x: ball.x, y: ball.y, dock: ball.dock };
  }
  if (input.wallpaper === null || (typeof input.wallpaper === 'string' && input.wallpaper.length <= 2 * 1024 * 1024 &&
      /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(input.wallpaper))) {
    settings.wallpaper = input.wallpaper;
  }
  return settings;
}

function saveSettings(state, patch, migrate, fillMissing) {
  const task = state.settingsWrite.then(async () => {
    const existing = await readSettings(state);
    if (migrate && existing !== null) return existing;
    const settings = fillMissing ? { ...patch, ...existing } : { ...existing, ...patch };
    try {
      await writeJson(state.settingsFile, settings);
    } catch {
      throw fail('无法保存设置，请检查 Termux 存储空间和文件权限', 500);
    }
    if (settings.syncListening !== true) {
      for (const ticket of state.audio.values()) ticket.trackListening = false;
    }
    return settings;
  });
  state.settingsWrite = task.catch(() => {});
  return task;
}
function requireLogin(state) { if (!state.cookie) throw fail('请先扫码登录网易云', 401); return state.cookie; }
function profile(body) {
  const data = body.data ?? body;
  const p = data.profile ?? body.profile;
  return p?.userId ? { id: String(p.userId), name: String(p.nickname || ''), avatar: p.avatarUrl || '' } : null;
}
async function cachedProfile(s) {
  if (!s.cookie) return null;
  if (s.profile && Date.now()-s.profileAt < 300000) return s.profile;
  if(s.profileRequest) return s.profileRequest;
  const cookie=s.cookie;
  const task=(async()=>{
    const {body}=await call('login_status',{timestamp:Date.now()},cookie);
    check(body);
    const p=profile(body);
    if(s.cookie===cookie){s.profile=p;s.profileAt=Date.now();}
    return p;
  })();
  s.profileRequest=task;
  try{return await task;}finally{if(s.profileRequest===task)s.profileRequest=null;}
}
function track(s) {
  if (!s?.id) return null;
  const a = s.ar ?? s.artists ?? [];
  return { id: String(s.id), name: String(s.name || ''), artist: a.map(x => x.name).join(' / '), album: s.al?.name ?? s.album?.name ?? '', cover: s.al?.picUrl ?? s.album?.picUrl ?? '', duration: Number(s.dt ?? s.duration ?? 0), fee: Number(s.fee ?? 0) };
}
function tracks(list) { return (Array.isArray(list) ? list : []).map(track).filter(Boolean); }
function playlist(p) { return { id: String(p.id), name: String(p.name || ''), cover: p.coverImgUrl || '', count: Number(p.trackCount || 0) }; }
function check(body) { if (body.code != null && Number(body.code) !== 200) throw fail('网易云返回状态 ' + Number(body.code), 502); return body; }
function playlistCacheWrite(state, operation) {
  const pending = state.playlistWrites.then(operation);
  state.playlistWrites = pending.catch(() => {});
  return pending;
}

function clearPlaylistCache(state) {
  return playlistCacheWrite(state, () => fs.rm(state.playlistCache, { recursive: true, force: true })).catch(() => {});
}

function playlistSnapshot(state, playlistId, cookie, refresh) {
  const cached = state.playlists.get(playlistId);
  if (cached && !refresh) return cached;
  const file = path.join(state.playlistCache, playlistId + '.json');
  const owner = crypto.createHash('sha256').update(cookie).digest('hex');
  const entry = { pending: Promise.resolve(), file };
  entry.result = (async () => {
    if (!refresh) {
      try {
        const saved = JSON.parse(await fs.readFile(file, 'utf8'));
        if (saved.owner === owner && typeof saved.version === 'string' &&
            Array.isArray(saved.ids) && Array.isArray(saved.rows) && saved.rows.length <= saved.ids.length) {
          entry.persisted = true;
          return saved;
        }
      } catch {}
    }
    const { body } = await call('playlist_detail', { id: playlistId }, cookie);
    const ids = check(body).playlist?.trackIds;
    if (!Array.isArray(ids)) throw fail('网易云未返回完整歌单目录', 502);
    return {
      owner, version: crypto.randomUUID(), rows: [],
      ids: ids.map(track => String(track?.id ?? '')).filter(value => /^\d{1,20}$/.test(value)),
    };
  })().catch(error => {
    if (state.playlists.get(playlistId) === entry) {
      if (cached) state.playlists.set(playlistId, cached);
      else state.playlists.delete(playlistId);
    }
    throw error;
  });
  state.playlists.delete(playlistId);
  if (state.playlists.size >= 16) state.playlists.delete(state.playlists.keys().next().value);
  state.playlists.set(playlistId, entry);
  return entry;
}

function playlistPage(state, playlistId, cookie, options) {
  const { offset, limit, refresh, restore, snapshot } = options;
  const previous = refresh ? state.playlists.get(playlistId) : null;
  const entry = playlistSnapshot(state, playlistId, cookie, refresh);
  const task = entry.pending.then(async () => {
    const data = await entry.result;
    if (snapshot && snapshot !== data.version) throw fail('歌单曲目已刷新，请重新打开歌单', 409);
    if (state.cookie !== cookie) throw fail('网易云登录状态已改变，请重新打开歌单', 401);
    const end = Math.min(restore && data.rows.length ? data.rows.length : offset + limit, data.ids.length);
    const readFrom = Math.max(offset, Math.min(end, data.rows.length));
    let rows = data.rows.slice(offset, readFrom);
    let dirty = !entry.persisted;
    if (readFrom < end) {
      const ids = data.ids.slice(readFrom, end);
      const { body } = await call('song_detail', { ids: ids.join(',') }, cookie);
      const byId = new Map(tracks(check(body).songs).map(song => [song.id, song]));
      const batch = ids.map(key => byId.get(key) || null);
      if (state.cookie !== cookie) throw fail('网易云登录状态已改变，请重新打开歌单', 401);
      rows = rows.concat(batch);
      if (readFrom === data.rows.length) {
        data.rows.push(...batch);
        dirty = true;
      }
    }
    if (dirty) {
      await playlistCacheWrite(state, async () => {
        if (state.cookie === cookie && state.playlists.get(playlistId) === entry) {
          await writeJson(entry.file, data);
          entry.persisted = true;
        }
      }).catch(() => {});
    }
    if (state.cookie !== cookie) throw fail('网易云登录状态已改变，请重新打开歌单', 401);
    const nextOffset = Math.max(offset, end);
    return {
      tracks: rows.filter(Boolean), offset, limit, nextOffset, total: data.ids.length,
      more: nextOffset < data.ids.length, snapshot: data.version,
    };
  }).catch(error => {
    if (refresh && state.playlists.get(playlistId) === entry) {
      if (previous) state.playlists.set(playlistId, previous);
      else state.playlists.delete(playlistId);
    }
    throw error;
  });
  entry.pending = task.catch(() => {});
  return task;
}

const qqPython = path.join(store, 'qq-venv', 'bin', 'python');
const qqLauncher = path.join(store, 'qq-python');

function requireQQ(state) {
  if (!state.qqCredential?.musickey) throw fail('请先扫码登录 QQ 音乐', 401);
  return state.qqCredential;
}

async function qqRequest(operation, input = {}, { timeout = 25000, signal, onProgress } = {}) {
  const runner = await fs.access(qqLauncher, fs.constants.X_OK).then(() => qqLauncher, () => qqPython);
  return new Promise((resolve, reject) => {
    const process = spawn(runner, [path.join(__dirname, 'qqmusic.py')], {
      stdio: ['pipe', 'pipe', 'ignore'],
      timeout,
      signal,
      killSignal: 'SIGKILL',
    });
    let output = '';
    let lineStart = 0;
    process.stdin.on('error', () => {});
    process.stdout.setEncoding('utf8');
    process.stdout.on('data', chunk => {
      output += chunk;
      if (output.length > 1024 * 1024) {
        process.kill('SIGKILL');
        return;
      }
      while (onProgress) {
        const newline = output.indexOf('\n', lineStart);
        if (newline < 0) break;
        const line = output.slice(lineStart, newline);
        lineStart = newline + 1;
        try {
          const event = JSON.parse(line);
          if (event.progress) onProgress(event);
          else if (event.error) reject(fail(event.error, event.status || 502));
          else if (['DONE', 'REFUSE', 'TIMEOUT'].includes(event.state)) resolve(event);
        } catch {
          process.kill('SIGKILL');
          reject(fail('QQ 音乐返回了无法读取的授权进度', 502));
          break;
        }
      }
    });
    process.once('error', () => reject(fail('QQ 音乐依赖未安装，请按仓库说明安装', 503)));
    process.once('close', (status, signal) => {
      if (status !== 0) {
        reject(fail(signal ? 'QQ 音乐请求超时' : 'QQ 音乐依赖不可用，请按仓库说明重新安装', signal ? 504 : 503));
        return;
      }
      try {
        const reply = JSON.parse(onProgress ? output.trim().split('\n').at(-1) : output);
        if (reply.error) reject(fail(reply.error, reply.status || 502));
        else resolve(reply);
      } catch {
        reject(fail('QQ 音乐返回了无法读取的数据', 502));
      }
    });
    process.stdin.end(JSON.stringify({ operation, ...input }));
  });
}

// Keep only library metadata. No signed audio links or login data go into this cache.
async function qqLibrary(s, operation, args, refresh) {
  const credential = requireQQ(s);
  const key = crypto.createHash('sha256').update(JSON.stringify([credential.musicid, operation, args])).digest('hex');
  const dir = s.qqFile + '.library';
  const file = path.join(dir, key + '.json');
  const pending = s.qqPending ??= new Map();
  if (pending.has(key)) return pending.get(key);
  const job = (async () => {
    if (!refresh) {
      try {
        const cached = JSON.parse(await fs.readFile(file, 'utf8'));
        if (s.qqCredential === credential && cached.until > Date.now()) return cached.data;
      } catch { /* Cold cache. */ }
    }
    const data = await qqRequest(operation, { ...args, credential });
    if (s.qqCredential !== credential) throw fail('QQ 音乐登录状态已改变', 401);
    await writeJson(file, { data, until: Date.now() + 24 * 3600000 }).catch(() => {});
    if (s.qqCredential !== credential) throw fail('QQ 音乐登录状态已改变', 401);
    return data;
  })();
  pending.set(key, job);
  try { return await job; } finally { pending.delete(key); }
}

async function finishQQLogin(state, qr, result) {
  if (state.qqQr !== qr) return { state: 'TIMEOUT' };
  if (result.state !== 'DONE') return { state: result.state };
  if (!result.credential?.musickey) throw fail('QQ 音乐已确认授权，但没有返回登录凭证', 502);
  await writeJson(state.qqFile, result.credential);
  state.qqCredential = result.credential;
  state.qqAudio.clear();
  state.qqLinks?.clear();
  state.qqJob = null;
  state.qqQr = null;
  return { state: 'DONE' };
}

function startMobileQQ(state, qr) {
  return new Promise((resolve, reject) => {
    const readyTimeout = setTimeout(() => {
      const error = fail('未能在 30 秒内连上 QQ 音乐授权服务，请重新扫码', 504);
      qr.error = error;
      qr.controller.abort();
      reject(error);
    }, 30000);
    void qqRequest('qr-mobile', {}, {
      timeout: 173000,
      signal: qr.controller.signal,
      onProgress(event) {
        if (state.qqQr !== qr || qr.error) return;
        if (event.progress === 'READY' && !qr.image && /^data:image\/png;base64,/.test(event.image)) {
          clearTimeout(readyTimeout);
          qr.image = event.image;
          qr.until = Date.now() + 145000;
          resolve({ image: event.image });
        }
        if (event.progress === 'CONF') qr.scanned = true;
        if (event.progress === 'EXCHANGE') {
          qr.scanned = true;
          qr.exchanging = true;
        }
      },
    }).then(async reply => {
      if (!qr.image) throw fail('QQ 音乐授权连接未就绪，请重新扫码', 502);
      if (state.qqQr !== qr) return;
      state.qqBusy = true;
      try { qr.reply = await finishQQLogin(state, qr, reply); }
      finally { state.qqBusy = false; }
    }).catch(error => {
      qr.error ||= error.status ? error : fail('QQ 音乐已授权，但本地保存登录失败', 500);
      reject(qr.error);
    }).finally(() => clearTimeout(readyTimeout));
  });
}

// Signed URLs stay in this user's memory. Audio tickets are minted only on play.
const qqCacheLimit = 2000;
function qqCached(s, mid) {
  const hit = s.qqLinks?.get(mid);
  if (hit && hit.expires > Date.now() + 10000) return hit;
  s.qqLinks?.delete(mid);
}
function rememberQQ(s, mid, result) {
  const groups = new Map();
  for (const { url, type } of result.sources || [{ url: result.source, type: 'mp3' }]) {
    if (!['mp3', 'm4a'].includes(type)) continue;
    try {
      const safe = qqAudioUrl(url);
      const key = type + ':' + safe.pathname;
      if (!groups.has(key)) groups.set(key, { type, sources: [] });
      const sources = groups.get(key).sources;
      if (!sources.includes(safe.href) && sources.length < 4) sources.push(safe.href);
    } catch { /* Ignore untrusted nodes. */ }
  }
  if (!groups.size) throw fail('QQ 音乐未提供可用的 HTTPS 音频地址', 502);
  const expires = Date.now() + (number(result.expires, 900, 3600) || 900) * 1000;
  const entry = { groups: [...groups.values()], expires, web: result.web === true };
  const links = s.qqLinks ??= new Map();
  links.delete(mid);
  if (links.size >= qqCacheLimit) links.delete(links.keys().next().value);
  links.set(mid, entry);
  return entry;
}

async function prepareQQ(s, job, args) {
  const credential = requireQQ(s);
  const active = () => s.qqCredential === credential && s.qqJob === job && job.running;
  const seen = new Set();
  let empty = 0;
  let batchSize = 6;
  for (let page = 1; active(); page++) {
    const data = await qqLibrary(s, args.id ? 'playlist' : 'favorites', { ...args, page }, false);
    const tracks = [];
    for (const song of data.tracks) {
      if (!/^[a-zA-Z0-9]{8,32}$/.test(song.id) || seen.has(song.id)) continue;
      if (seen.size >= qqCacheLimit) break;
      seen.add(song.id);
      tracks.push(song);
    }
    if (!tracks.length) return;
    for (let i = 0; i < tracks.length && active();) {
      const batch = tracks.slice(i, i + batchSize);
      const missing = batch.filter(song => !qqCached(s, song.id));
      if (missing.length) {
        const results = await qqWebPlayback(missing, credential, {}).catch(() => null);
        if (!active()) return;
        if (!results?.size && batchSize > 1) {
          // Some accounts only get a response for one track at a time.
          batchSize = 1;
          continue;
        }
        for (const [mid, result] of results || []) rememberQQ(s, mid, result);
        if (!results?.size) {
          const song = missing[0];
          try {
            const result = await qqRequest('play', { mid: song.id, mediaMid: song.mediaMid, credential }, { timeout: 38000 });
            if (!active()) return;
            rememberQQ(s, song.id, result);
          } catch (error) {
            if (error.status !== 403) throw error;
          }
        }
        empty = missing.some(song => qqCached(s, song.id)) ? 0 : empty + 1;
      }
      for (const song of batch) {
        if (qqCached(s, song.id)) job.ids.push(song.id);
        else job.skipped++;
      }
      i += batch.length;
      if (empty >= 3) throw fail('连续多次未取得地址，已暂停。请在能正常点歌时重试');
      if (missing.length) await new Promise(resolve => setTimeout(resolve, 500));
    }
    if (!data.more) return;
    if (seen.size >= qqCacheLimit) { job.note = '已到本次上限'; return; }
  }
}

// The router can hot-reload while the original module retains its exit hook.
const wakeKey = Symbol.for('taomini.music.termuxWake');
const wake = globalThis[wakeKey] ??= { pending:Promise.resolve(), active:false };
const wakeFile = path.join(store, 'keep-awake');
const termux = (process.platform === 'android' || process.env.TERMUX_VERSION) && process.env.PREFIX;
function wakeTask(fn) {
  const job = wake.pending.then(fn);
  wake.pending = job.catch(() => {});
  return job;
}

async function setAwake(enabled) {
  if (wake.active === enabled) return;
  const command = path.join(termux, 'bin', enabled ? 'termux-wake-lock' : 'termux-wake-unlock');
  await require('node:util').promisify(require('node:child_process').execFile)(
    command, [], { timeout:6000, maxBuffer:65536 });
  wake.active = enabled;
}

async function mountWake(router) {
  if (termux) {
    await wakeTask(async () => {
      try { await fs.access(wakeFile); } catch { return; }
      await setAwake(true);
    }).catch(() => console.warn('[余音] 请检查 Termux 唤醒锁权限和 termux-tools'));
  }
  router.post('/keep-awake', async (req,res) => {
    res.set('Cache-Control','no-store');
    if (!termux || !req.user?.profile?.admin) return res.json({available:false});
    const enabled = req.body?.enabled;
    try {
      const active = await wakeTask(async () => {
        if (typeof enabled === 'boolean') {
          await fs.mkdir(store,{recursive:true,mode:0o700});
          const previous = wake.active;
          await setAwake(enabled);
          try {
            if (enabled) await fs.writeFile(wakeFile,'1',{mode:0o600});
            else await fs.rm(wakeFile,{force:true});
          } catch (error) {
            await setAwake(previous);
            throw error;
          }
        }
        return wake.active;
      });
      res.json({available:true,active});
    } catch {
      res.status(500).json({error:'无法切换保活，请检查 Termux 的 termux-tools 和文件权限'});
    }
  });
}

async function mount(router, sessions) {
  states = sessions;
  await mountWake(router);
  const imported = await import('@neteasecloudmusicapienhanced/api');
  api = { ...(imported.default || {}), ...imported };
  const route = (name, handler) => router.post('/' + name, async (req, res) => {
    res.set('Cache-Control', 'no-store');
    try {
      const state = await session(req);
      const result = await handler(state, req.body || {});
      res.json(result);
    } catch (e) { res.status(Number.isInteger(e.status) && e.status >= 400 && e.status < 600 ? e.status : 500).json({ error: e.status ? e.message : '本地音乐服务发生错误' }); }
  });
  route('qq/status', s => {
    const qr = s.qqQr;
    const pending = qr?.image && !qr.reply && !qr.error && Date.now() < qr.until;
    return { playbackApi: 2, loggedIn: Boolean(s.qqCredential?.musickey), ...(pending ? { image: qr.image } : {}) };
  });
  route('qq/qr/start', async s => {
    if (s.qqBusy || Date.now() - (s.qqLastStart || 0) < 4000) throw fail('请勿频繁生成 QQ 音乐二维码', 429);
    s.qqLastStart = Date.now();
    s.qqBusy = true;
    s.qqQr?.controller?.abort();
    s.qqQr = null;
    try {
      const qr = { controller: new AbortController() };
      s.qqQr = qr;
      return await startMobileQQ(s, qr);
    } finally { s.qqBusy = false; }
  });
  route('qq/qr/check', async s => {
    const qr = s.qqQr;
    if (!qr) return { state: s.qqCredential?.musickey ? 'DONE' : 'TIMEOUT' };
    const expired = { state: qr.scanned ? 'AUTH_TIMEOUT' : 'TIMEOUT' };
    if (Date.now() >= qr.until) return expired;
    if (s.qqBusy) return { state: 'SCAN' };
    s.qqBusy = true;
    try {
      if (qr.error) throw qr.error;
      const result = qr.reply;
      if (!result) return { state: qr.exchanging ? 'EXCHANGE' : qr.scanned ? 'CONF' : 'SCAN' };
      if (result.state === 'TIMEOUT') return expired;
      return result;
    } finally { s.qqBusy = false; }
  });
  route('qq/logout', async s => {
    if (s.qqBusy) throw fail('QQ 音乐正在授权，请稍后再退出', 409);
    s.qqQr?.controller?.abort();
    s.qqQr = null;
    s.qqCredential = null;
    s.qqPending = new Map();
    await fs.rm(s.qqFile + '.library', { recursive: true, force: true }).catch(() => {});
    s.qqAudio.clear();
    s.qqLinks?.clear();
    s.qqJob = null;
    await fs.rm(s.qqFile, { force: true });
    return { ok: true };
  });
  route('qq/search', (s, b) => {
    const query = typeof b.query === 'string' ? b.query.trim().slice(0, 120) : '';
    if (!query) throw fail('请输入歌名或歌手');
    return qqRequest('search', { query, credential: requireQQ(s) });
  });
  for (const operation of ['profile', 'playlists', 'favorites', 'saved', 'playlist']) {
    route('qq/' + operation, (s, b) => {
      const args = {};
      if (operation === 'playlist') {
        args.id = id(b.id);
        args.dirid = number(b.dirid, 0, 1000000000);
      }
      if (!['profile', 'playlists'].includes(operation)) args.page = Math.max(1, number(b.page, 1, 2000));
      return qqLibrary(s, operation, args, b.refresh === true);
    });
  }
  route('qq/lyric', (s, b) => {
    if (typeof b.id !== 'string' || !/^[a-zA-Z0-9]{8,32}$/.test(b.id)) throw fail('无效的 QQ 音乐歌曲 ID');
    return qqLyrics(b.id, requireQQ(s));
  });
  route('qq/prepare', (s, b) => {
    requireQQ(s);
    const args = b.id == null ? {} : { id: id(b.id), dirid: number(b.dirid, 0, 1000000000) };
    const list = args.id || 'favorites';
    if (b.action === 'stop' && s.qqJob?.list === list) {
      s.qqJob.running = false;
      s.qqJob.note = '已停止';
    }
    if (b.action === 'start' && !s.qqJob?.running) {
      const job = s.qqJob = { list, running: true, ids: [], skipped: 0 };
      void prepareQQ(s, job, args).catch(error => {
        if (job.running) job.note = error.status ? error.message : '读取中断，请重试';
      }).finally(() => { job.running = false; });
    }
    if (s.qqJob?.list === list) {
      const { ids, ...status } = s.qqJob;
      return { ...status, ready: ids.filter(mid => qqCached(s, mid)).length };
    }
    return { busy: Boolean(s.qqJob?.running) };
  });
  route('qq/play', async (s, b) => {
    if (typeof b.id !== 'string' || !/^[a-zA-Z0-9]{8,32}$/.test(b.id)) throw fail('无效的 QQ 音乐歌曲 ID');
    const credential = requireQQ(s);
    const mediaMid = typeof b.mediaMid === 'string' && /^[a-zA-Z0-9]{8,32}$/.test(b.mediaMid) ? b.mediaMid : undefined;
    if (b.nativeOnly === true || b.refresh === true) s.qqLinks?.delete(b.id);
    let entry = qqCached(s, b.id);
    const cached = Boolean(entry);
    if (!entry) {
      const diagnostic = { web: b.nativeOnly === true ? '音频加载失败' : '请求失败' };
      let result = null;
      if (b.nativeOnly !== true) {
        const batch = await qqWebPlayback([{ id: b.id, mediaMid }], credential, diagnostic).catch(() => null);
        result = batch?.get(b.id);
      }
      if (s.qqCredential !== credential) throw fail('QQ 音乐登录状态已改变', 401);
      if (!result) {
        try {
          result = await qqRequest('play', { mid: b.id, mediaMid, credential }, { timeout: 38000 });
        } catch (error) {
          if (error.status === 403) throw fail(error.message + ' · 网页 ' + diagnostic.web, 403);
          throw error;
        }
      }
      if (s.qqCredential !== credential) throw fail('QQ 音乐登录状态已改变', 401);
      entry = rememberQQ(s, b.id, result);
    }
    for (const [key, item] of s.qqAudio) if (item.expires <= Date.now()) s.qqAudio.delete(key);
    const urls = [];
    for (const group of entry.groups) {
      if (s.qqAudio.size >= 32) s.qqAudio.delete(s.qqAudio.keys().next().value);
      const key = crypto.randomBytes(24).toString('hex');
      s.qqAudio.set(key, { ...group, expires: entry.expires });
      urls.push('/api/plugins/' + info.id + '/qq/audio/' + key);
    }
    return { url: urls[0], alternatives: urls.slice(1), web: entry.web, cached };
  });
  router.get('/qq/audio/:ticket', (req, res) => streamAudio(req, res, true));
  route('settings', async s => ({ settings: await readSettings(s) }));
  route('settings/save', async (s, b) => {
    if (!b.patch || typeof b.patch !== 'object' || Array.isArray(b.patch)) throw fail('无效的播放器设置');
    const migrate = b.migrate === true;
    const patch = normalizeSettings(b.patch);
    if (!migrate && Object.keys(patch).length !== Object.keys(b.patch).length) throw fail('无效的播放器设置或背景过大');
    return { settings: await saveSettings(s, patch, migrate, b.fillMissing === true) };
  });
  route('status', async s => {
    if (!s.cookie) return { profile: null };
    return { profile: await cachedProfile(s) };
  });
  route('qr/start', async s => {
    if (s.busy || Date.now() - s.lastQr < 4000) throw fail('请勿频繁生成二维码', 429);
    s.lastQr = Date.now(); s.busy = true;
    try {
      const k = check((await call('login_qr_key', { timestamp: Date.now() })).body).data?.unikey;
      if (!k) throw fail('没有取得二维码密钥', 502);
      const d = check((await call('login_qr_create', { key: k, qrimg: true, timestamp: Date.now() })).body).data;
      if (!d?.qrimg || !/^data:image\/png;base64,/i.test(d.qrimg)) throw fail('二维码生成失败', 502);
      s.qr = { key: k, until: Date.now() + 180000 };
      return { image: d.qrimg, url: d.qrurl || '' };
    } finally { s.busy = false; }
  });
  route('qr/check', async s => {
    if (!s.qr || s.qr.until < Date.now()) { s.qr = null; return { code: 800 }; }
    if (s.busy || Date.now() - s.lastPoll < 1800) return { code: 801 };
    s.lastPoll = Date.now(); s.busy = true;
    try {
      const r = await call('login_qr_check', { key: s.qr.key, timestamp: Date.now(), noCookie: true });
      const code = Number(r.body.code);
      if (code === 803) {
        if (!r.cookie || !/(?:^|;\s*)MUSIC_U=/.test(r.cookie)) throw fail('登录成功但未取得有效会话，请重新扫码', 502);
        await save(s, r.cookie); s.qr = null;
      }
      if (code === 800) s.qr = null;
      return { code };
    } finally { s.busy = false; }
  });
  route('logout', async s => { if (s.busy) throw fail('登录操作正在进行', 409); s.qr = null; s.cookie = ''; s.audio.clear(); s.playlists.clear(); s.profile=null; s.profileAt=0; s.profileRequest=null; await fs.rm(s.file, { force: true }); await clearPlaylistCache(s); return { ok: true }; });
  route('search', async (s, b) => {
    const q = String(b.query || '').trim().slice(0, 120);
    if (!q) throw fail('请输入歌名或歌手');
    const offset = number(b.offset, 0, 10000), limit = 30;
    const { result } = check((await call('cloudsearch', { keywords: q, type: 1, offset, limit }, requireLogin(s))).body);
    return { tracks: tracks(result?.songs), total: Number(result?.songCount || 0), offset, limit };
  });
  route('recommend', async s => {
    const cookie = requireLogin(s);
    const [songs, resources] = await Promise.allSettled([
      call('recommend_songs', { timestamp: Date.now() }, cookie),
      call('recommend_resource', { timestamp: Date.now() }, cookie),
    ]);
    const sd = songs.status === 'fulfilled' ? songs.value.body : null;
    const rd = resources.status === 'fulfilled' ? resources.value.body : null;
    if ((!sd || Number(sd.code) !== 200) && (!rd || Number(rd.code) !== 200)) { if(songs.status==='rejected')throw songs.reason; if(resources.status==='rejected')throw resources.reason; throw fail('暂时无法读取网易云个性推荐', 502); }
    return {
      tracks: tracks(sd?.data?.dailySongs ?? sd?.recommend ?? []),
      playlists: (Array.isArray(rd?.recommend) ? rd.recommend : []).filter(p => p?.id).map(p => playlist({...p, coverImgUrl:p.picUrl || p.coverImgUrl})),
    };
  });
  route('playlists', async (s, b) => {
    const cookie = requireLogin(s);
    const p = await cachedProfile(s);
    if (!p) throw fail('登录已失效，请重新扫码', 401);
    const offset = number(b.offset, 0, 10000), limit = 50;
    const d = check((await call('user_playlist', { uid: p.id, offset, limit }, cookie)).body);
    return { playlists: (d.playlist || []).map(playlist), more: Boolean(d.more), offset, limit };
  });
  route('playlist', (s, b) => {
    const offset = number(b.offset, 0, 1000000);
    return playlistPage(s, id(b.id), requireLogin(s), {
      offset, limit: Math.max(1, number(b.limit, 100, 250)),
      refresh: offset === 0 && b.refresh === true,
      restore: offset === 0 && b.refresh !== true && b.restore === true,
      snapshot: offset > 0 && typeof b.snapshot === 'string' ? b.snapshot : null,
    });
  });
  route('play', async (s, b) => {
    const songId = id(b.id);
    const cookie = requireLogin(s);
    const { level, syncListening } = await readSettings(s) || {};
    const media = await playback(songId, levels.includes(level) ? level : 'standard', cookie);
    if (s.cookie !== cookie) throw fail('网易云登录状态已改变，请重新点播', 401);
    const ticket = crypto.randomBytes(24).toString('hex');
    for (const [key, item] of s.audio) if (item.expires <= Date.now()) s.audio.delete(key);
    if (s.audio.size >= 32) s.audio.delete(s.audio.keys().next().value);
    s.audio.set(ticket, { ...media, songId, trackListening: syncListening === true });
    return {
      url: '/api/plugins/' + info.id + '/audio/' + ticket, level: media.level, type: media.type,
      ...(syncListening === true ? { listenId: ticket } : {}),
    };
  });
  router.get('/audio/:ticket', (req, res) => streamAudio(req, res));
  route('listening', async (s, b) => {
    const cookie = requireLogin(s);
    const settings = await readSettings(s);
    const ticket = s.audio.get(b.ticket);
    if (settings?.syncListening !== true || s.cookie !== cookie || !ticket?.trackListening || !ticket.streamStartedAt ||
        ticket.reported || ticket.refusal) return { recorded: false };
    const requested = Number(b.seconds);
    if (!Number.isFinite(requested) || requested < 1) return { recorded: false };
    const elapsed = (Date.now() - ticket.streamStartedAt) / 1000;
    const duration = ticket.duration > 0 ? ticket.duration : Infinity;
    const seconds = Math.floor(Math.min(requested, Math.max(0, elapsed), duration));
    if (seconds < 1) return { recorded: false };
    ticket.reported = true;
    await reportListening(ticket.songId, seconds, b.ended === true, cookie);
    return { recorded: true };
  });
  route('lyric', async (s, b) => {
    const d = check((await call('lyric', { id: id(b.id) }, requireLogin(s))).body);
    return { lyric: d.lrc?.lyric || '', translation: d.tlyric?.lyric || '' };
  });
}

async function init(router) {
  const tavern = path.resolve(__dirname, '../..');
  const fromTavern = require('node:module').createRequire(path.join(tavern, 'package.json'));
  const { Router } = fromTavern('express');
  let active = Router();
  let loaded = await syncFrontend.revision(__dirname).catch(() => null);
  await syncFrontend(__dirname, globalThis.DATA_ROOT, store);
  await mount(active, states);

  async function activate(revision) {
    if (revision === loaded) return true;
    const files = await syncFrontend.changedFiles(__dirname, loaded, revision);
    if (files.some(file => !['index.js', 'manifest.json', 'server.cjs', 'qqmusic.py',
      'README.md', 'install.sh', 'install-qq-termux.sh', '.gitignore'].includes(file))) return false;
    if (files.includes('server.cjs')) {
      // Finish building the new routes before handing them any traffic.
      const next = Router();
      delete require.cache[__filename];
      const replacement = require(__filename);
      if (replacement.mountVersion !== 1) return false;
      await replacement.mount(next, states);
      active = next;
    }
    loaded = revision;
    console.info('[余音] 已在线更新到 ' + revision.slice(0, 7));
    return true;
  }

  let pending;
  async function checkForUpdate() {
    if (!loaded) return {};
    try {
      // A user can opt in for this plugin alone when global updates are off.
      const optedIn = await fs.access(path.join(store, 'auto-update')).then(() => true, () => false);
      if (!optedIn) {
        const { getConfigValue } = await import(require('node:url').pathToFileURL(path.join(tavern, 'src/util.js')).href);
        if (!getConfigValue('enableServerPluginsAutoUpdate', true, 'boolean')) return {};
      }
      pending ??= syncFrontend.updateOnEntry(__dirname, globalThis.DATA_ROOT, store, activate)
        .finally(() => { pending = null; });
      const result = await pending;
      if (result.restart) console.info('[余音] 新版已下载，需重启酒馆加载。');
      else if (result.revision) console.info('[余音] 后端已同步 ' + result.version + ' · ' + result.revision.slice(0, 7));
      else console.warn('[余音] 跳过后端更新，请检查同步开关、仓库来源、main 分支和本地改动。');
      return result;
    } catch (error) {
      console.warn('[余音] 后端自动更新未完成，保留当前版本。', error.killed ? 'Git 超时' : error.code || 'Git 请求失败');
      return { failed: true };
    }
  }
  router.post('/update-on-entry', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!req.user?.profile?.admin) return res.json({});
    res.json(await checkForUpdate());
  });
  // Do not depend on a particular front-end release or block Tavern startup.
  console.info('[余音] 当前后端 ' + require('./manifest.json').version + ' · ' + (loaded?.slice(0, 7) || '本地安装'));
  void checkForUpdate();
  router.use((req, res, next) => active(req, res, next));
  console.log('[桃桃 · 余音] 本地音乐服务已启动');
}
async function exit() {
  states.clear();
  if (termux) await wakeTask(() => setAwake(false)).catch(() => console.warn('[余音] 请用 termux-wake-unlock 释放唤醒锁'));
}
module.exports = { info, init, exit, mount, mountVersion: 1 };
