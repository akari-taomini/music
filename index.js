(() => {
  'use strict';
  const KEY = '__taominiMusic';
  window[KEY]?.destroy?.();
  const host = document.createElement('div');
  host.id = 'taomini-music-root';
  host.style.cssText = 'position:fixed!important;inset:0!important;width:auto!important;height:auto!important;display:block!important;z-index:2147483647!important;pointer-events:none!important;isolation:isolate!important;transform:none!important;overflow:visible!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;max-width:none!important;max-height:none!important';
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = [
    '<style>',
    ':host{font:13px/1.5 var(--music-font,var(--mainFontFamily,system-ui)),"Microsoft YaHei",sans-serif;color:var(--SmartThemeBodyColor,#eee);--bg:var(--SmartThemeBlurTintColor,#252528);--fg:var(--SmartThemeBodyColor,#eee);--muted:color-mix(in srgb,var(--fg) 58%,transparent);--line:color-mix(in srgb,var(--fg) 16%,transparent);--accent:var(--SmartThemeQuoteColor,#e45656);--soft:color-mix(in srgb,var(--fg) 7%,transparent)}',
    '.panel::backdrop{background:rgba(0,0,0,.15)}',
    ' :host([data-skin="netease"]){--bg:#fafafa;--fg:#292929;--accent:#e83b3b;--muted:#777;--line:#e9e9e9;--soft:#f1f1f1}',
    '*{box-sizing:border-box}[hidden]{display:none!important}button,input,select{font:inherit;color:inherit}button{cursor:pointer;background:transparent;border:0;border-radius:7px;padding:6px 9px}button:hover{background:var(--soft)}button:disabled{opacity:.45;cursor:default}button:focus-visible,input:focus-visible{outline:1px solid var(--accent)}',
    '.ball{position:absolute;z-index:2;pointer-events:auto!important;touch-action:none;user-select:none;display:grid;place-items:center;width:32px;height:32px;border:1px solid var(--line);border-radius:50%;background:var(--bg);color:var(--fg);padding:0;font-size:17px;box-shadow:none}.ball.dock-left{width:16px;border-radius:0 9px 9px 0}.ball.dock-right{width:16px;border-radius:9px 0 0 9px}.ball.playing{color:var(--accent)}',
    '.panel{pointer-events:auto!important;z-index:3;position:fixed;inset:0;margin:auto;padding:0;width:min(390px,calc(100vw - 24px));height:min(620px,calc(100vh - 48px));height:min(620px,calc(100dvh - 48px));max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);background:var(--bg);color:var(--fg);border:1px solid var(--line);border-radius:14px;display:flex;flex-direction:column;overflow:hidden;box-shadow:none}',
    '.head,.nav,.controls,.row,.seekrow{display:flex;align-items:center;gap:8px}.head{padding:10px 12px;border-bottom:1px solid var(--line)}.head strong{font-size:14px}.head .account{min-width:0;flex:1;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--muted);font-size:11px}.nav{padding:5px 9px;border-bottom:1px solid var(--line);justify-content:space-between}.nav button{flex:1;font-size:12px}.nav .active{color:var(--accent);background:var(--soft)}',
    '.body{min-height:0;flex:1;overflow:auto;overscroll-behavior:contain;padding:10px 12px}.login{text-align:center;padding:20px 4px}.login img{display:block;width:168px;height:168px;margin:14px auto;background:#fff;border:8px solid white;border-radius:6px}.small,.message{color:var(--muted);font-size:11px;overflow-wrap:anywhere}.message{padding:4px 12px;min-height:20px}.error{color:#ef9090}.primary{border:1px solid var(--line);background:var(--soft)}',
    '.search{display:flex;gap:6px;margin-bottom:9px}.search input{min-width:0;flex:1;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:transparent}.list{display:grid;gap:1px}.item{display:flex;align-items:center;width:100%;text-align:left;gap:8px;min-height:45px;border-bottom:1px solid var(--line);border-radius:0;padding:7px 2px}.item .words{min-width:0;flex:1}.item .name,.item .sub{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.item .sub{font-size:11px;color:var(--muted)}.item .duration{color:var(--muted);font-size:10px;white-space:nowrap}.item.current .name{color:var(--accent)}.item img,.cover{width:38px;height:38px;border-radius:5px;object-fit:cover;background:var(--soft)}.item .vip{color:var(--accent);font-size:9px;margin-left:5px}.more{width:100%;border:1px solid var(--line);margin:8px 0}.crumb{display:flex;align-items:center;gap:8px;padding-bottom:8px}.crumb span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lyrics{white-space:pre-wrap;text-align:center;line-height:2.1;color:var(--muted);padding:8px 0 90px}.lyrics .now{color:var(--fg);font-weight:600}.lyrics div{min-height:1.5em}',
    '.player{border-top:1px solid var(--line);padding:9px 12px 10px;background:var(--bg)}.playing-info{display:flex;gap:9px;align-items:center;min-width:0}.trackinfo{min-width:0;flex:1}.trackinfo strong,.trackinfo small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.trackinfo small{color:var(--muted);font-size:11px}.seekrow{margin-top:7px;font-size:10px;color:var(--muted);font-variant-numeric:tabular-nums}.seekrow input{min-width:0;flex:1;accent-color:var(--accent);height:14px}.controls{justify-content:space-around;margin-top:3px}.controls button{min-width:28px}.controls .play{width:36px;height:36px;border:1px solid var(--line);border-radius:50%;font-size:17px}.controls .mode{font-size:11px}.settings{display:grid;gap:12px}.settings select{border:1px solid var(--line);border-radius:6px;background:var(--bg);padding:5px}.settings input{accent-color:var(--accent)}',
    '.head{padding:10px 14px}.head strong{font-weight:650;letter-spacing:.2px}.nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:0;padding:4px 6px 0}.nav button{min-width:0;padding:10px 0 8px;white-space:nowrap;font-size:11px;border-radius:0;border-bottom:2px solid transparent}.nav .active{background:transparent;border-bottom-color:var(--accent);font-weight:600}.body{padding:10px 14px}.search input{background:var(--soft);border-color:transparent;border-radius:20px}.search .primary{border-radius:20px}.item{gap:10px;min-height:52px;padding:7px 0;border-bottom:0}.item img{width:40px;height:40px;border-radius:7px;flex-shrink:0}.item .name{font-weight:500}.player{padding:9px 14px 10px}.cover{width:42px;height:42px;border-radius:50%}.controls{margin-top:1px}.controls .play{width:39px;height:39px;border-color:var(--accent);background:var(--accent);color:var(--bg)}.controls .play:hover{opacity:.85}.seekrow input{appearance:none;-webkit-appearance:none;background:transparent;cursor:pointer}.seekrow input::-webkit-slider-runnable-track{height:3px;border-radius:4px;background:linear-gradient(to right,var(--accent) var(--progress,0%),var(--line) var(--progress,0%))}.seekrow input::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;height:9px;width:9px;margin-top:-3px;border-radius:50%;background:var(--accent)}.seekrow input::-moz-range-track{height:3px;background:var(--line)}.seekrow input::-moz-range-progress{height:3px;background:var(--accent)}.seekrow input::-moz-range-thumb{height:9px;width:9px;border:0;border-radius:50%;background:var(--accent)}.settings{gap:8px}.settings label{margin-top:6px}.settings select{padding:8px 10px;border-radius:8px}.settings .primary{margin-top:12px}.message:empty{display:none}.lyrics-cover{display:block;width:min(132px,40%);aspect-ratio:1;object-fit:cover;border-radius:50%;margin:12px auto 6px}.lyrics-heading{text-align:center;font-weight:600;margin:6px 0}.lyrics{padding-top:0}',
    '.panel{width:min(350px,86vw);height:min(590px,76vh);height:min(590px,76dvh);max-width:calc(100vw - 32px);max-height:calc(100dvh - 48px);border-radius:16px;background:var(--bg);background-image:var(--music-wallpaper,none);background-position:center;background-size:cover}.panel.custom-wallpaper{--fg:#fff;--muted:rgba(255,255,255,.68);--line:rgba(255,255,255,.16);--soft:rgba(255,255,255,.12);--accent:#fff}.head{border:0;min-height:48px}.head strong{flex:1;font-size:16px}.head .account{flex:0 1 45%}.nav{order:5;display:flex;justify-content:space-around;padding:6px 5px max(8px,env(safe-area-inset-bottom));border:0;background:var(--soft);flex-shrink:0}.nav button{display:flex;flex-direction:column;align-items:center;gap:2px;border:0;font-size:11px;padding:4px 8px;flex:1}.nav button span{font-size:20px;line-height:24px}.nav .active{color:var(--accent);font-weight:650}.body{padding:6px 14px 14px}.player{order:4;border:0;padding:0 10px 8px;background:transparent}.mini{display:flex;align-items:center;gap:8px;padding:6px 8px;background:var(--soft);border-radius:30px;min-height:50px}.playing-info{flex:1;cursor:pointer;min-width:0}.playing-info .cover{width:38px;height:38px;border:5px solid #181818}.trackinfo{font-size:12px}.mini .mini-play,.mini .mini-queue{width:34px;height:34px;padding:0;font-size:19px}.full-controls{display:none}.panel[data-page=now] .mini{display:none}.panel[data-page=now] .full-controls{display:block}.panel[data-page=now] .nav{display:none}.panel[data-page=now] .player{padding:0 18px 20px}.panel[data-page=now] .controls{margin-top:12px}.panel[data-page=now] .controls .play{width:50px;height:50px;font-size:25px}.panel[data-page=now] .body{display:flex;flex-direction:column;justify-content:center}.home-title{font-size:16px;font-weight:650;margin:18px 0 10px}.home-tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px}.tile{min-height:78px;text-align:left;background:var(--soft);border-radius:11px;padding:12px;display:flex;flex-direction:column;justify-content:center;gap:4px}.tile strong{font-size:15px}.tile small{font-size:11px;color:var(--muted)}.shelf{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:start;overflow:hidden;gap:12px 8px;min-width:0;width:100%}.shelf button{width:100%;min-width:0;max-width:100%;padding:0;text-align:left}.shelf img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:9px;background:var(--soft);display:block}.shelf .shelf-title{font-size:11px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:6px}.item .song-art{width:42px;height:42px;object-fit:cover;border-radius:6px;background:var(--soft)}.profile-card{text-align:center;padding:20px 0 16px}.profile-card img{width:76px;height:76px;border-radius:50%;object-fit:cover;margin-bottom:8px}.profile-card strong{display:block;font-size:18px}.profile-actions{display:flex;justify-content:center;gap:10px;margin-top:12px}.profile-actions button{background:var(--soft);border-radius:20px}.section-label{font-size:15px;font-weight:600;padding:12px 0 4px}.record-stage{position:relative;width:min(100%,300px);aspect-ratio:1;margin:14px auto 22px;flex-shrink:0}.record{position:absolute;inset:6%;border-radius:50%;background:repeating-radial-gradient(circle at center,#171717 0px,#161616 2px,#222 3px,#171717 5px);box-shadow:0 0 0 8px rgba(120,120,120,.16);display:grid;place-items:center;animation:spin-record 28s linear infinite;animation-play-state:paused}.record.playing{animation-play-state:running}.record img{width:68%;height:68%;object-fit:cover;border-radius:50%}.record-needle{position:absolute;left:50%;top:-5%;width:35%;height:47%;overflow:visible;transform-origin:0 0;transform:rotate(-12deg);transition:transform .35s;pointer-events:none}.record-needle.playing{transform:rotate(0)}@keyframes spin-record{to{transform:rotate(360deg)}}.now-title{font-size:19px;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.now-artist{color:var(--muted);font-size:13px;margin:5px 0 10px}.now-switch{align-self:center;color:var(--muted);font-size:11px}.panel[data-page=lyrics] .mini{display:none}.panel[data-page=lyrics] .full-controls{display:block}.panel[data-page=lyrics] .nav{display:none}.wallpaper-file{max-width:100%;font-size:11px}',
    '.panel{min-width:0;min-height:0;overflow:hidden;overscroll-behavior:none;touch-action:pan-y}.panel>*{min-width:0;max-width:100%}.head,.nav,.player{flex-shrink:0}.head{min-height:42px;padding:6px 12px;gap:5px}.head strong{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px}.head .account{max-width:35%}.head button{flex-shrink:0;padding:5px 7px}.body{width:100%;min-width:0;min-height:0;overflow-x:hidden;overflow-y:auto;overscroll-behavior-x:none;overscroll-behavior-y:contain;touch-action:pan-y;padding:8px 12px 12px;scrollbar-width:thin}.body>*{min-width:0;max-width:100%}.home-tiles{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.tile{min-width:0;min-height:62px;padding:9px;overflow-wrap:anywhere}.tile strong{font-size:13px}.tile small{font-size:10px}.home-title{font-size:14px;margin:13px 0 8px}.shelf .shelf-title{overflow-wrap:anywhere}.list,.item,.item .words,.settings,.search,.crumb,.profile-card,.profile-actions,.lyrics,.now-artist{min-width:0;max-width:100%}.item{width:100%;min-height:46px;gap:8px;overflow:hidden}.item .song-art,.item img{flex:0 0 36px;width:36px;height:36px}.item .duration{flex-shrink:0}.search input,.settings select,.wallpaper-file{min-width:0;max-width:100%}.settings select,.settings .primary{width:100%}.profile-card strong,.lyrics div,.now-artist{overflow-wrap:anywhere}.profile-card{padding:12px 0}.profile-card img{width:64px;height:64px}.profile-actions{flex-wrap:wrap;gap:6px}.nav{padding:4px 5px 7px}.nav button{padding:3px 5px;min-width:0}.nav button span{font-size:18px;line-height:20px}.player{padding:0 9px 6px}.mini{gap:5px;min-height:44px;padding:4px 6px}.mini .mini-play,.mini .mini-queue{width:30px;height:30px;flex-shrink:0}.playing-info{gap:6px}.playing-info .cover{width:32px;height:32px;flex-shrink:0}.panel[data-page=now] .body{justify-content:flex-start;padding-top:12px}.record-stage{width:min(90%,220px,36dvh);margin:10px auto 15px}.now-title{font-size:16px;flex-shrink:0}.now-artist{margin:3px 0 5px}.panel[data-page=now] .player,.panel[data-page=lyrics] .player{padding:0 12px 12px}.panel[data-page=now] .controls{margin-top:5px}.panel[data-page=now] .controls .play{width:40px;height:40px;font-size:19px}.controls{gap:3px}.controls button{min-width:0;padding:5px 6px}.seekrow{gap:5px}.seekrow input{touch-action:none}.message{max-height:52px;overflow-x:hidden;overflow-y:auto;overflow-wrap:anywhere}.lyrics-cover{width:min(100px,36%)}.lyrics{padding-bottom:45px}',
    '@media(max-height:450px){.panel{height:82vh;height:82dvh;max-height:calc(100dvh - 32px)}.record-stage{width:min(75%,150px,40dvh)}.panel[data-page=now] .body{padding-top:6px}}',
    '@media(max-width:300px){.panel{width:88vw;max-width:calc(100vw - 20px)}.shelf{grid-template-columns:repeat(2,minmax(0,1fr))}.head .account{max-width:25%}.tile{padding:6px}}',
    '</style>',
    '<button part="ball" type="button" class="ball" aria-label="网易云音乐" title="网易云音乐">♫</button>',
    '<dialog part="panel" class="panel" hidden aria-label="桃桃余音">',
    '<header part="header" class="head"><button class="back" hidden aria-label="返回">‹</button><strong>余音 · 网易云</strong><span class="account">未登录</span><button class="settings-entry" hidden aria-label="设置">⚙</button><button class="close" aria-label="收起">×</button></header>',
    '<nav part="nav" class="nav" hidden><button data-tab="home"><span>⌂</span>首页</button><button data-tab="search"><span>⌕</span>搜索</button><button data-tab="lists"><span>♧</span>我的</button></nav>',
    '<main part="body" class="body"></main><div class="message" role="status" aria-live="polite"></div>',
    '<footer part="player" class="player" hidden><div class="mini"><div class="playing-info" role="button" tabindex="0"><img class="cover" hidden alt=""><div class="trackinfo"><strong>还没有播放歌曲</strong><small>选择一首歌</small></div></div><button class="mini-play" aria-label="播放暂停">▶</button><button class="mini-queue" aria-label="播放队列">☰</button></div><div class="full-controls">',
    '<div class="seekrow"><span class="elapsed">0:00</span><input class="seek" aria-label="进度" type="range" min="0" max="1000" value="0"><span class="duration-total">0:00</span></div>',
    '<div class="controls"><button class="mode">顺序</button><button class="prev" aria-label="上一首">|‹</button><button class="play" aria-label="播放或暂停">▶</button><button class="next" aria-label="下一首">›|</button><button class="queue-button" aria-label="播放列表">☰</button></div></div></footer></dialog>'
  ].join('');
  document.documentElement.append(host);
  // The ball stays in its own layer; the player uses the browser's native modal top layer.
  const $ = s => root.querySelector(s);
  const ball = $('.ball'), panel = $('.panel'), body = $('.body'), audio = new Audio();
  audio.preload = 'metadata';
  const local = 'taomini-music-v1';
  let pref = {};
  try { pref = JSON.parse(localStorage.getItem(local) || '{}') || {}; } catch {}
  function remember() { try { localStorage.setItem(local, JSON.stringify(pref)); } catch {} }
  audio.volume = 1;
  delete pref.volume;
  function applySkin(){host.dataset.skin=pref.skin==='netease'?'netease':'tavern';try{const font=getComputedStyle(document.body).fontFamily;if(font)host.style.setProperty('--music-font',font);}catch{}const p=root.querySelector('.panel');const custom=typeof pref.wallpaper==='string'&&/^data:image\/(jpeg|png|webp);base64,/i.test(pref.wallpaper);p.classList.toggle('custom-wallpaper',custom);if(custom)p.style.setProperty('--music-wallpaper','linear-gradient(rgba(12,20,42,.18),rgba(12,20,42,.72)),url("'+pref.wallpaper+'")');else p.style.removeProperty('--music-wallpaper');}
  applySkin();
  let dead = false, opened = false, profile = null, tab = 'home', viewRev = 0, playRev = 0, qrRev = 0, qrTimer, csrf = null;
  let recommendations=null, recommendLoading=false, recommendError='', listLoading=false, listLoaded=false, returnTab='home', listReturn='lists', accountRev=0, playlistLoading=null, fullQueueLoading=false;
  let search = {query:'',tracks:[],total:0}, lists = {items:[],more:true}, selected = null;
  let queue = [], at = -1, current = null, lyrics = [], activeLyric = -1, mode = pref.mode || 'order';
  const listeners = [];
  let menuButton=null, settingsButton=null, menuObserver=null;
  const aborter = new AbortController();
  function listen(el, event, fn) { el.addEventListener(event, fn); listeners.push(() => el.removeEventListener(event,fn)); }
  function node(tag, cls, txt) { const n = document.createElement(tag); if(cls)n.className=cls; if(txt!=null)n.textContent=txt; return n; }
  function button(txt, fn, cls='') { const b=node('button',cls,txt); b.type='button'; b.addEventListener('click',fn); return b; }
  function message(t='', error=false) { $('.message').textContent=t; $('.message').classList.toggle('error',error); }
  function clock(s) { s=Number(s); if(!Number.isFinite(s)||s<0)return '0:00'; return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'); }
  function image(el, url) { try { const u=new URL(url); if(!/^https?:$/.test(u.protocol))throw 0; u.protocol='https:'; el.src=u.href; el.hidden=false; } catch { el.removeAttribute('src'); el.hidden=true; } }
  async function api(path, data={}, retry=true) {
    const ctx = window.SillyTavern?.getContext?.();
    let headers = {'Content-Type':'application/json'};
    if(typeof ctx?.getRequestHeaders === 'function') headers = {...ctx.getRequestHeaders(), ...headers};
    if(!Object.keys(headers).some(k=>k.toLowerCase()==='x-csrf-token')) {
      if(!csrf) {
        const r=await fetch('/csrf-token',{credentials:'same-origin',signal:aborter.signal});
        if(r.ok) csrf=(await r.json()).token;
      }
      if(csrf)headers['X-CSRF-Token']=csrf;
    }
    const res=await fetch('/api/plugins/taomini-music/'+path,{method:'POST',headers,body:JSON.stringify(data),credentials:'same-origin',signal:aborter.signal,cache:'no-store'});
    if(res.status===403 && retry){csrf=null; if(!res.headers.get('content-type')?.includes('json'))return api(path,data,false);}
    let result; try{result=await res.json();}catch{throw new Error(res.status===404?'未安装或未启用余音服务端插件，请按 README 安装并重启酒馆。':'酒馆服务返回 HTTP '+res.status);}
    if(!res.ok)throw new Error(result.error||'请求失败 '+res.status);
    return result;
  }
  function position(x,y,dock='') {
    const width=dock?16:32;
    x=Math.max(0,Math.min(window.innerWidth-width,Number.isFinite(x)?x:window.innerWidth-40));
    y=Math.max(0,Math.min(window.innerHeight-32,Number.isFinite(y)?y:window.innerHeight*.65));
    if(dock==='left')x=0; if(dock==='right')x=Math.max(0,window.innerWidth-width);
    ball.classList.toggle('dock-left',dock==='left');ball.classList.toggle('dock-right',dock==='right');
    ball.style.left=x+'px';ball.style.top=y+'px';
    pref.ball={x,y,dock};
  }
  position(pref.ball?.x,pref.ball?.y,pref.ball?.dock);
  listen(window,'resize',()=>position(pref.ball?.x,pref.ball?.y,pref.ball?.dock));
  let drag=null, lastPointerAction=-Infinity;
  listen(ball,'pointerdown',e=>{
    if(e.pointerType==='mouse' && e.button!==0)return;
    e.stopPropagation();
    const r=ball.getBoundingClientRect();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top,moved:false};
  });
  listen(ball,'pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved && Math.hypot(dx,dy)>10){drag.moved=true;try{ball.setPointerCapture(e.pointerId);}catch{}}
    if(drag.moved){e.stopPropagation();position(drag.left+dx,drag.top+dy);}
  });
  function release(e,cancel=false){
    if(!drag||e.pointerId!==drag.id)return;
    const moved=drag.moved;drag=null;e.stopPropagation();
    try{if(ball.hasPointerCapture(e.pointerId))ball.releasePointerCapture(e.pointerId);}catch{}
    if(moved){const r=ball.getBoundingClientRect();position(r.left,r.top,r.left<20?'left':window.innerWidth-r.right<20?'right':'');remember();}
    else if(!cancel){lastPointerAction=performance.now();void toggle();}
    if(moved)lastPointerAction=performance.now();
  }
  listen(ball,'pointerup',e=>release(e));listen(ball,'pointercancel',e=>release(e,true));
  // Click also supports WebViews and keyboard activation. Suppress the duplicate click after pointerup/drag.
  listen(ball,'click',e=>{e.stopPropagation();e.preventDefault();if(performance.now()-lastPointerAction<350)return;lastPointerAction=performance.now();void toggle();});
  function cancelQr(){qrRev++;clearTimeout(qrTimer);}
  async function toggle(force){
    if(dead)return;
    const next=force??!opened;
    if(next===opened && (!next || panel.open))return;
    opened=next;ball.setAttribute('aria-expanded',String(opened));
    if(!opened){cancelQr();if(panel.open&&typeof panel.close==='function')panel.close();panel.hidden=true;panel.style.setProperty('display','none','important');return;}
    applySkin();panel.hidden=false;panel.style.setProperty('display','flex','important');
    try {if(typeof panel.showModal==='function'&&!panel.open)panel.showModal();else if(!panel.open)panel.setAttribute('open','');}
    catch(e){panel.setAttribute('open','');console.warn('[余音] 原生弹窗不可用，使用固定面板',e);}
    try {if(profile){render();}else{renderLogin();void refreshAccount();}}catch(e){body.textContent='播放器界面初始化失败：'+e.message;console.error('[余音]',e);}
    requestAnimationFrame(()=>{if(!opened||dead)return;const b=panel.getBoundingClientRect();const css=getComputedStyle(panel);console.info('[余音] 面板诊断', {open:panel.open,hidden:panel.hidden,display:css.display,visibility:css.visibility,rect:[b.x,b.y,b.width,b.height]});if(b.width<10||b.height<10||css.visibility==='hidden'){panel.style.setProperty('visibility','visible','important');panel.style.setProperty('width','min(350px,86vw)','important');panel.style.setProperty('height','min(590px,76dvh)','important');}});
  }
  listen($('.close'),'click',()=>toggle(false));
  // Do not use a document-level outside-click handler: theme handlers can retarget the opening event.
  listen(panel,'cancel',e=>{e.preventDefault();void toggle(false);});
  listen(panel,'click',e=>{if(e.target!==panel)return;const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)void toggle(false);});
  async function refreshAccount(){message('正在连接本地网易云…');try{profile=(await api('status')).profile;if(dead||!opened)return;message();render();}catch(e){if(dead||!opened)return;renderLogin(e.message);message(e.message,true);}}
  function renderLogin(error='') {
    $('.nav').hidden=true;$('.player').hidden=true;$('.settings-entry').hidden=true;$('.back').hidden=true;panel.dataset.page='login';$('.head strong').textContent='余音 · 网易云';$('.account').textContent='未登录';body.replaceChildren();
    const box=node('div','login');box.append(node('h3','','登录你的网易云音乐'),node('p','small','使用网易云 App 扫码确认。账号凭证仅保存在自己的酒馆服务端。'));
    const q=node('img');q.hidden=true;q.alt='网易云登录二维码';
    const status=node('p','small',error||'点击获取二维码');
    const start=button('获取登录二维码',async()=>{
      cancelQr();const rev=qrRev;start.disabled=true;q.hidden=true;status.textContent='正在生成…';
      try{
        const d=await api('qr/start');if(rev!==qrRev||dead||!opened)return;
        q.src=d.image;q.hidden=false;status.textContent='等待扫码；扫码后请在网易云 App 确认';
        let attempts=0;
        const poll=async()=>{if(rev!==qrRev||dead||!opened)return;try{
          const x=await api('qr/check');if(rev!==qrRev||dead||!opened)return;
          if(x.code===803){cancelQr();await refreshAccount();return;}
          if(x.code===800||++attempts>60){status.textContent='二维码已过期，请重新获取';start.disabled=false;return;}
          status.textContent=x.code===802?'已扫码，等待手机确认':'等待扫码';qrTimer=setTimeout(poll,3000);
        }catch(e){if(rev!==qrRev||dead)return;status.textContent=e.message;start.disabled=false;}};
        qrTimer=setTimeout(poll,3000);
      }catch(e){if(rev===qrRev){status.textContent=e.message;start.disabled=false;}}
    },'primary');
    box.append(start,q,status,node('p','small','同一台手机可截图二维码，在网易云扫一扫中尝试从相册识别；若不支持，请用另一块屏幕显示二维码。'));
    body.append(box);
  }
  function render(){if(!profile){renderLogin();return;}$('.account').textContent=profile.name;$('.nav').hidden=false;$('.player').hidden=false;renderView();}
  function switchTab(t){if(['home','search','lists'].includes(tab))returnTab=tab;if(t==='lists'&&tab!=='lists'&&selected&&listReturn==='home')selected=null;tab=t;viewRev++;renderView();}
  listen($('.settings-entry'),'click',()=>switchTab('settings'));listen($('.back'),'click',()=>{if(tab==='lists'&&selected){selected=null;viewRev++;tab=listReturn;renderView();return;}switchTab(tab==='lyrics'?'now':returnTab);});listen($('.playing-info'),'click',()=>switchTab('now'));listen($('.playing-info'),'keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();switchTab('now');}});listen($('.mini-play'),'click',()=>$('.play').click());listen($('.mini-queue'),'click',()=>switchTab('queue'));
  for(const b of root.querySelectorAll('[data-tab]'))listen(b,'click',()=>switchTab(b.dataset.tab));
  function renderView(){if(!profile)return;panel.dataset.page=tab;$('.settings-entry').hidden=tab==='settings'||tab==='now'||tab==='lyrics';$('.back').hidden=['home','search'].includes(tab)||(tab==='lists'&&!selected);$('.head strong').textContent={home:'推荐',search:'搜索',lists:'我的',queue:'播放队列',now:'正在播放',lyrics:'歌词',settings:'设置'}[tab]||'余音';for(const b of root.querySelectorAll('[data-tab]'))b.classList.toggle('active',b.dataset.tab===tab);body.replaceChildren();
    if(tab==='home')renderHome();
    else if(tab==='now')renderNow();
    else if(tab==='search')renderSearch();
    else if(tab==='lists')renderLists();
    else if(tab==='queue'){body.append(node('p','small',queue.length+' 首 · 点击切歌'));renderTracks(body,queue);}
    else if(tab==='lyrics')renderLyrics();
    else if(tab==='settings')renderSettings();
  }
  function openList(p){listReturn=tab==='home'?'home':'lists';if(tab!=='lists')returnTab=tab;tab='lists';viewRev++;selected={...p,tracks:[],more:true};renderView();void loadPlaylist(false);}
  async function loadRecommendations(){if(recommendLoading)return;const rev=accountRev;recommendLoading=true;recommendError='';try{const result=await api('recommend');if(rev===accountRev&&!dead)recommendations=result;}catch(e){if(rev===accountRev)recommendError=e.message;}finally{if(rev===accountRev){recommendLoading=false;if(opened&&tab==='home'&&!dead)renderView();}}}
  function renderHome(){
    const tiles=node('div','home-tiles');const daily=button(' ',()=>{if(recommendations?.tracks?.length){queue=recommendations.tracks.slice();void playAt(0);switchTab('now');}else if(!recommendLoading)void loadRecommendations();},'tile');daily.textContent='';daily.append(node('strong','','每日推荐  ▶'),node('small','','今日为你推荐的好歌'));
    const my=button(' ',()=>switchTab('lists'),'tile');my.textContent='';my.append(node('strong','','我的歌单'),node('small','','听自己的收藏'));tiles.append(daily,my);body.append(tiles);
    if(!recommendations&&!recommendError&&!recommendLoading){void loadRecommendations();}
    if(recommendLoading)body.append(node('p','small','正在读取网易云推荐…'));
    if(recommendError){body.append(node('p','small',recommendError),button('重新读取推荐',()=>{recommendError='';void loadRecommendations();renderView();},'primary'));return;}
    if(!recommendations)return;
    if(recommendations.playlists?.length){body.append(node('div','home-title','推荐歌单'));const shelf=node('div','shelf');for(const p of recommendations.playlists){const b=button('',()=>openList(p));const img=node('img');image(img,p.cover);b.append(img,node('div','shelf-title',p.name));shelf.append(b);}body.append(shelf);}
    body.append(node('div','home-title','每日推荐'));renderTracks(body,recommendations.tracks||[]);
  }
  function renderNow(){if(!current){body.append(node('p','small','还没有播放歌曲'),button('去搜歌',()=>switchTab('search'),'primary'));return;}
    const stage=node('div','record-stage');const disc=node('div','record'+(!audio.paused?' playing':''));const cover=node('img');image(cover,current.cover);disc.append(cover);stage.append(disc);
    const needle=document.createElementNS('http://www.w3.org/2000/svg','svg');needle.setAttribute('viewBox','0 0 100 140');needle.setAttribute('class','record-needle'+(!audio.paused?' playing':''));needle.innerHTML='<circle cx="12" cy="12" r="9" fill="#eee"/><path d="M12 12 Q28 80 38 91 L78 124" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><rect x="69" y="114" width="18" height="12" rx="2" fill="#eee" transform="rotate(40 78 120)"/>';stage.append(needle);body.append(stage,node('div','now-title',current.name),node('div','now-artist',current.artist),button('查看歌词',()=>switchTab('lyrics'),'now-switch'));
  }
  function trackRow(t, collection, i) {
    const b=node('button','item'+(current?.id===t.id?' current':''));b.type='button';const words=node('span','words');const name=node('span','name',t.name);if(t.fee===1||t.fee===4)name.append(node('span','vip','VIP'));words.append(name,node('span','sub',[t.artist,t.album].filter(Boolean).join(' · ')));const cover=node('img','song-art');image(cover,t.cover);b.append(cover,words,node('span','duration',clock(t.duration/1000)));b.addEventListener('click',()=>{queue=collection.slice();at=i;void playAt(i);});return b;
  }
  function renderTracks(parent, songs){const list=node('div','list');songs.forEach((t,i)=>list.append(trackRow(t,songs,i)));parent.append(list);if(!songs.length)parent.append(node('p','small','暂无歌曲'));}
  function renderSearch(){const f=node('form','search'),input=node('input');input.placeholder='搜索歌曲 / 歌手';input.value=search.query;input.required=true;input.maxLength=120;const submit=node('button','primary','搜索');submit.type='submit';f.append(input,submit);body.append(f);f.addEventListener('submit',e=>{e.preventDefault();void find(input.value.trim(),false);});if(search.query){body.append(node('p','small','已加载 '+search.tracks.length+' / '+search.total+' 首'));renderTracks(body,search.tracks);if(search.tracks.length<search.total)body.append(button('加载更多',()=>find(search.query,true),'more'));}}
  async function find(q,more){if(!q)return;const rev=++viewRev;message('搜索中…');try{const d=await api('search',{query:q,offset:more?search.tracks.length:0});if(rev!==viewRev||dead)return;search={query:q,tracks:more?[...search.tracks,...d.tracks]:d.tracks,total:d.total};renderView();message();}catch(e){if(rev===viewRev)message(e.message,true);}}
  function renderLists(){if(selected){const row=node('div','crumb');row.append(button('‹ 返回',()=>{selected=null;viewRev++;tab=listReturn;renderView();}),node('span','',selected.name));body.append(row,node('p','small','已加载 '+selected.tracks.length+' 首 / '+selected.count+' 首'));if(selected.tracks.length){const all=button(fullQueueLoading?'正在读取完整歌单…':'播放全部',()=>playEntirePlaylist(),'primary');all.disabled=fullQueueLoading;body.append(all);}renderTracks(body,selected.tracks);if(selected.more)body.append(button('加载更多歌曲',()=>loadPlaylist(true),'more'));return;}
    const card=node('div','profile-card'),avatar=node('img');image(avatar,profile.avatar);card.append(avatar,node('strong','',profile.name));const actions=node('div','profile-actions');actions.append(button('设置',()=>switchTab('settings')),button('刷新歌单',()=>loadLists(false)));card.append(actions);body.append(card,node('div','section-label','我的音乐 · 创建与收藏'));if(!lists.items.length){if(!listLoading&&!listLoaded)void loadLists(false);body.append(node('p','small',listLoading?'正在读取歌单…':'暂无歌单'),button('读取我的歌单',()=>loadLists(false),'primary'));return;}
    for(const p of lists.items){const b=node('button','item'),im=node('img');image(im,p.cover);const words=node('span','words');words.append(node('span','name',p.name),node('span','sub',p.count+' 首'));b.append(im,words);b.addEventListener('click',()=>openList(p));body.append(b);}if(lists.more)body.append(button('加载更多歌单',()=>loadLists(true),'more'));body.append(button('刷新歌单',()=>loadLists(false),'more'));
  }
  async function loadLists(more){if(listLoading)return;listLoading=true;const rev=accountRev;message('读取歌单…');try{const d=await api('playlists',{offset:more?lists.items.length:0});if(rev!==accountRev||dead)return;lists={items:more?[...lists.items,...d.playlists]:d.playlists,more:d.more};listLoaded=true;message();}catch(e){if(rev===accountRev){listLoaded=true;message(e.message,true);}}finally{if(rev===accountRev){listLoading=false;if(opened&&tab==='lists'&&!selected)renderView();}}}
  async function loadPlaylist(more){if(!selected||playlistLoading===selected)return;const p=selected,rev=accountRev;playlistLoading=p;message('读取歌曲…');try{const d=await api('playlist',{id:p.id,offset:more?(p.offset||p.tracks.length):0});if(rev!==accountRev||dead||selected!==p)return;p.tracks=more?[...p.tracks,...d.tracks]:d.tracks;p.offset=d.offset+d.limit;p.more=d.tracks.length===d.limit&&(!p.count||p.offset<p.count);if(opened&&tab==='lists')renderView();message();}catch(e){if(rev===accountRev&&selected===p)message(e.message,true);}finally{if(playlistLoading===p)playlistLoading=null;}}
  async function playEntirePlaylist(){
    const p=selected,rev=accountRev;if(!p||!p.tracks.length||fullQueueLoading||playlistLoading===p)return;
    fullQueueLoading=true;renderView();
    let songs=p.tracks.slice(), offset=p.offset||songs.length, more=p.more;
    try{
      while(more){
        if(dead||rev!==accountRev||selected!==p||tab!=='lists') return;
        message('读取完整歌单 '+songs.length+(p.count?' / '+p.count:'')+' 首');
        const d=await api('playlist',{id:p.id,offset});
        if(dead||rev!==accountRev||selected!==p||tab!=='lists')return;
        const page=d.tracks||[];if(!page.length){more=false;break;}
        const seen=new Set(songs.map(t=>t.id));const fresh=page.filter(t=>!seen.has(t.id));if(!fresh.length){more=false;break;}
        songs.push(...fresh);offset=d.offset+d.limit;more=page.length===d.limit&&(!p.count||offset<p.count);
      }
      if(dead||rev!==accountRev||selected!==p||tab!=='lists')return;
      p.tracks=songs;p.offset=offset;p.more=more;queue=songs.slice();void playAt(0);switchTab('now');
    }catch(e){if(rev===accountRev&&selected===p)message('完整歌单读取失败：'+e.message,true);}
    finally{if(rev===accountRev){fullQueueLoading=false;if(opened&&tab==='lists'&&selected===p)renderView();}}
  }
  function parseLyrics(raw){const out=[];for(const line of String(raw||'').split(/\r?\n/)){const matches=[...line.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];for(const m of matches)out.push({time:Number(m[1])*60+Number(m[2]),text:line.replace(/\[[^\]]+\]/g,'').trim()});}return out.sort((a,b)=>a.time-b.time);}
  function renderLyrics(){if(current){const cover=node('img','lyrics-cover');image(cover,current.cover);body.append(cover,node('div','lyrics-heading',current.name));}const box=node('div','lyrics');if(!lyrics.length)box.textContent='暂无歌词';else lyrics.forEach((l,i)=>{const d=node('div',i===activeLyric?'now':'',l.text);d.dataset.line=String(i);d.addEventListener('click',()=>{if(Number.isFinite(audio.duration))audio.currentTime=l.time;});box.append(d);});body.append(box);}
  function renderSettings(){const box=node('div','settings');const wallpaper=node('input','wallpaper-file');wallpaper.type='file';wallpaper.accept='image/*';wallpaper.addEventListener('change',async()=>{const f=wallpaper.files?.[0];if(!f)return;let url;try{url=URL.createObjectURL(f);const im=new Image();im.src=url;await im.decode();const ratio=Math.min(1,1200/Math.max(im.width,im.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(im.width*ratio));canvas.height=Math.max(1,Math.round(im.height*ratio));canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);const data=canvas.toDataURL('image/jpeg',.82);const next={...pref,wallpaper:data};localStorage.setItem(local,JSON.stringify(next));pref=next;applySkin();message('背景已保存到当前浏览器');}catch(e){message('无法保存背景：'+e.message,true);}finally{if(url)URL.revokeObjectURL(url);}});const skin=node('select');for(const [v,t] of [['tavern','跟随酒馆主题'],['netease','网易云红白']]){const o=node('option','',t);o.value=v;skin.append(o);}skin.value=pref.skin==='netease'?'netease':'tavern';skin.addEventListener('change',()=>{pref.skin=skin.value;remember();applySkin();});const level=node('select');for(const [v,t] of [['standard','标准'],['higher','较高'],['exhigh','极高'],['lossless','无损']]){const o=node('option','',t);o.value=v;level.append(o);}level.value=pref.level||'exhigh';level.addEventListener('change',()=>{pref.level=level.value;remember();});box.append(node('p','small','已登录：'+profile.name),node('label','','播放器外观'),skin,node('label','','自定义皮肤背景'),wallpaper,button('移除自定义背景',()=>{delete pref.wallpaper;remember();applySkin();},'primary'),node('label','','播放音质（取决于账号权限）'),level,button('退出网易云登录',async()=>{try{await api('logout');accountRev++;playRev++;viewRev++;audio.pause();audio.removeAttribute('src');audio.load();profile=null;queue=[];at=-1;current=null;lyrics=[];search={query:'',tracks:[],total:0};lists={items:[],more:true};selected=null;recommendations=null;recommendError='';recommendLoading=false;listLoaded=false;listLoading=false;playlistLoading=null;fullQueueLoading=false;tab='home';paintPlayer();renderLogin();message('已退出本地登录');}catch(e){message(e.message,true);}},'primary'));body.append(box);}
  function paintPlayer(){const t=current;$('.trackinfo strong').textContent=t?.name||'还没有播放歌曲';$('.trackinfo small').textContent=t?.artist||'选择一首歌';image($('.cover'),t?.cover);$('.play').textContent=audio.paused?'▶':'Ⅱ';$('.mini-play').textContent=$('.play').textContent;for(const el of root.querySelectorAll('.record,.record-needle'))el.classList.toggle('playing',!audio.paused);ball.classList.toggle('playing',!audio.paused);$('.mode').textContent={order:'顺序',list:'列表',one:'单曲',shuffle:'随机'}[mode]||'顺序';}
  async function playAt(i){if(i<0||i>=queue.length)return;const rev=++playRev;at=i;current=queue[i];audio.pause();audio.removeAttribute('src');audio.load();lyrics=[];activeLyric=-1;paintPlayer();if(opened&&(tab==='lyrics'||tab==='now'||tab==='queue'))renderView();message('正在获取播放地址…');
    try{const d=await api('play',{id:current.id,level:pref.level||'exhigh'});if(rev!==playRev||dead)return;audio.src=d.url;await audio.play();if(rev!==playRev)return;message('');paintPlayer();}
    catch(e){if(rev===playRev&&!dead){message(e.name==='NotAllowedError'?'浏览器阻止自动播放，请点击播放键':e.message,true);paintPlayer();}}
    if(rev!==playRev||dead)return;try{const d=await api('lyric',{id:current.id});if(rev!==playRev||dead)return;lyrics=parseLyrics(d.lyric);if(opened&&tab==='lyrics')renderView();}catch{}
  }
  function step(dir,automatic=false){if(!queue.length)return;if(mode==='one'&&automatic){audio.currentTime=0;void audio.play().catch(e=>message(e.message,true));return;}let i=at+dir;if(mode==='shuffle'&&queue.length>1)i=(at+1+Math.floor(Math.random()*(queue.length-1)))%queue.length;else if(mode==='list'||!automatic)i=(i+queue.length)%queue.length;if(i>=0&&i<queue.length)void playAt(i);}
  listen($('.prev'),'click',()=>step(-1));listen($('.next'),'click',()=>step(1));listen($('.queue-button'),'click',()=>switchTab('queue'));listen($('.mode'),'click',()=>{const a=['order','list','one','shuffle'];mode=a[(a.indexOf(mode)+1)%a.length];pref.mode=mode;remember();paintPlayer();});
  listen($('.play'),'click',()=>{if(!current){if(queue.length)void playAt(0);return;}if(!audio.src){void playAt(at);return;}if(audio.paused)void audio.play().catch(e=>message(e.message,true));else audio.pause();});
  listen(audio,'play',paintPlayer);listen(audio,'pause',paintPlayer);listen(audio,'ended',()=>step(1,true));listen(audio,'error',()=>{if(audio.src)message('音频载入失败，可能是网络、地区限制或链接过期，请重新选择歌曲。',true);});
  listen(audio,'loadedmetadata',()=>{if(current?.duration>60000&&Number.isFinite(audio.duration)&&audio.duration*1000<current.duration-15000){audio.pause();audio.removeAttribute('src');audio.load();message('实际音频明显短于原曲，已停止试听片段。',true);} });
  listen(audio,'timeupdate',()=>{const t=audio.currentTime,d=audio.duration;$('.elapsed').textContent=clock(t);$('.duration-total').textContent=clock(d);$('.seek').value=Number.isFinite(d)&&d>0?String(Math.round(t/d*1000)):'0';$('.seek').style.setProperty('--progress',Number($('.seek').value)/10+'%');if(opened&&tab==='lyrics'&&lyrics.length){let i=lyrics.findIndex(x=>x.time>t)-1;if(i===-2)i=lyrics.length-1;if(i!==activeLyric){activeLyric=i;for(const el of body.querySelectorAll('[data-line]'))el.classList.toggle('now',Number(el.dataset.line)===i);body.querySelector('[data-line="'+i+'"]')?.scrollIntoView({block:'center',behavior:'smooth'});}}});
  listen($('.seek'),'input',()=>{if(Number.isFinite(audio.duration))audio.currentTime=audio.duration*Number($('.seek').value)/1000;});
  function addEntries(){
    if(dead)return;
    const menu=document.querySelector('#extensionsMenu');
    if(menu&&!menuButton?.isConnected){menuButton=node('div','list-group-item flex-container flexGap5 interactable','♫ 桃桃 · 余音');menuButton.id='taomini-music-menu';menuButton.tabIndex=0;menuButton.setAttribute('role','button');menuButton.addEventListener('click',e=>{e.stopPropagation();lastPointerAction=performance.now();void toggle(true);});menuButton.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();void toggle(true);}});menu.append(menuButton);}
    const settings=document.querySelector('#extensions_settings2')||document.querySelector('#extensions_settings');
    if(settings&&!settingsButton?.isConnected){settingsButton=node('button','menu_button','♫ 打开桃桃 · 余音');settingsButton.type='button';settingsButton.id='taomini-music-settings';settingsButton.addEventListener('click',e=>{e.stopPropagation();lastPointerAction=performance.now();void toggle(true);});settings.append(settingsButton);}
  }
  window[KEY]={open:()=>toggle(true),destroy(){menuObserver?.disconnect();menuButton?.remove();settingsButton?.remove();dead=true;cancelQr();viewRev++;playRev++;aborter.abort();audio.pause();audio.removeAttribute('src');audio.load();listeners.forEach(fn=>fn());host.remove();delete window[KEY];}};
  paintPlayer();
  addEntries();
  menuObserver=new MutationObserver(addEntries);menuObserver.observe(document.body,{childList:true,subtree:true});
  console.info('[桃桃 · 余音] v0.2.1 前端已加载');
})();