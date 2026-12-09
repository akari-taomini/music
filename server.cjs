'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const store = path.join(os.homedir(), '.taomini-music');
const states = new Map();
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
// v4.41.1 uses XEAPI for song_url_v1. The upstream standalone
// app initializes its public key, but importing main.js does not.
let xeapiReady = false;
let xeapiInit = null;
async function ensureXeapiKey() {
  if (xeapiReady) return;
  if (xeapiInit) return xeapiInit;
  const task = (async () => {
    const keyFile = path.join(os.tmpdir(), 'xeapi_public_key');
    let existing = {};
    try { existing = JSON.parse(await fs.readFile(keyFile, 'utf8')) || {}; } catch {}
    if (existing.sk) { xeapiReady = true; return; }
    const { getXeapiPublicKey } = require('@neteasecloudmusicapienhanced/api/util/xeapiKey.js');
    if (typeof getXeapiPublicKey !== 'function') throw new Error('XEAPI public key initializer unavailable');
    const key = await getXeapiPublicKey(existing, global.deviceId);
    if (!key?.sk) throw new Error('XEAPI public key response missing sk');
    const temp = keyFile + '.' + crypto.randomBytes(8).toString('hex') + '.tmp';
    try {
      await fs.writeFile(temp, JSON.stringify(key), { mode: 0o600, flag: 'wx' });
      await fs.rename(temp, keyFile);
    } finally { await fs.rm(temp, { force: true }).catch(() => {}); }
    xeapiReady = true;
    console.log('[余音] XEAPI 公钥初始化成功');
  })();
  xeapiInit = task;
  try { await task; }
  catch (e) {
    const msg = String(e?.message || '');
    const reason = /signature mismatch/i.test(msg) ? '公钥响应签名校验失败' : /missing sk/i.test(msg) ? '服务未返回公钥' : /MODULE_NOT_FOUND|Cannot find module|initializer unavailable/i.test(msg) ? '依赖初始化模块缺失' : /TLS|ECONN|timeout|ENOTFOUND/i.test(msg) ? '网络连接失败' : '公钥请求失败';
    console.warn('[余音] XEAPI 初始化失败：'+reason);
    throw fail('网易云 XEAPI 初始化失败：'+reason, 502);
  } finally { if (xeapiInit === task) xeapiInit = null; }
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
  return { body, cookie: cookieString(body.cookie) || cookieString(r?.cookie) };
}
async function session(req) {
  const handle = req.user?.profile?.handle;
  if (typeof handle !== 'string' || !handle) throw fail('请先登录酒馆；此插件需要酒馆的用户会话', 401);
  const key = crypto.createHash('sha256').update(String(req.user?.directories?.root || '') + '\0' + handle).digest('hex');
  if (!states.has(key)) {
    const state = { file: path.join(store, key + '.json'), cookie: '', qr: null, lastQr: 0, lastPoll: 0, busy: false, profile: null, profileAt: 0, profileRequest: null };
    states.set(key, state);
    state.ready = fs.readFile(state.file, 'utf8').then(x => { state.cookie = cookieString(JSON.parse(x).cookie); }).catch(() => {});
  }
  const state = states.get(key);
  await state.ready;
  return state;
}
async function save(state, cookie) {
  await fs.mkdir(store, { recursive: true, mode: 0o700 });
  const temp = state.file + '.' + crypto.randomBytes(8).toString('hex') + '.tmp';
  try {
    await fs.writeFile(temp, JSON.stringify({ cookie }), { mode: 0o600, flag: 'wx' });
    await fs.rename(temp, state.file);
    state.cookie = cookie; state.profile = null; state.profileAt = 0;
  } finally { await fs.rm(temp, { force: true }).catch(() => {}); }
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
async function init(router) {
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
  route('logout', async s => { if (s.busy) throw fail('登录操作正在进行', 409); s.qr = null; s.cookie = ''; s.profile=null; s.profileAt=0; s.profileRequest=null; await fs.rm(s.file, { force: true }); return { ok: true }; });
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
  route('playlist', async (s, b) => {
    const offset = number(b.offset, 0, 1000000), limit = 100;
    const d = check((await call('playlist_track_all', { id: id(b.id), offset, limit }, requireLogin(s))).body);
    return { tracks: tracks(d.songs), offset, limit };
  });
  route('play', async (s, b) => {
    const songId = id(b.id), cookie = requireLogin(s);
    const levels = ['standard','higher','exhigh','lossless'];
    const level = levels.includes(b.level) ? b.level : 'exhigh';
    await ensureXeapiKey();
    const d = check((await call('song_url_v1', { id: songId, level }, cookie)).body);
    const t = d.data?.find(x => String(x.id) === songId) ?? d.data?.[0];
    if (!t?.url || (t.code != null && Number(t.code) !== 200)) throw fail('此账号当前没有该歌曲的可播放权限，或歌曲已下架', 403);
    if (t.freeTrialInfo || t.freeTrialPrivilege?.cannotListenReason != null && Number(t.freeTrialPrivilege.cannotListenReason) !== 0) throw fail('该歌曲仅提供试听或不可完整播放', 403);
    const u = new URL(t.url);
    if (!['https:', 'http:'].includes(u.protocol) || u.username || u.password) throw fail('无效的音频地址', 502);
    if (u.protocol === 'http:' && /(^|\.)music\.126\.net$/i.test(u.hostname)) u.protocol = 'https:';
    return { url: u.href, level: t.level || level, type: t.type || '' };
  });
  route('lyric', async (s, b) => {
    const d = check((await call('lyric', { id: id(b.id) }, requireLogin(s))).body);
    return { lyric: d.lrc?.lyric || '', translation: d.tlyric?.lyric || '' };
  });
  console.log('[桃桃 · 余音] 本地音乐服务已启动');
}
async function exit() { states.clear(); }
module.exports = { info, init, exit };
