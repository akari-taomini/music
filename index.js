(() => {
  'use strict';
  const KEY = '__taominiMusic';
  window[KEY]?.destroy?.();

  const host = document.createElement('div');
  host.id = 'taomini-music-root';
  host.style.cssText = 'position:fixed!important;inset:0!important;width:auto!important;height:auto!important;display:block!important;z-index:2147483647!important;pointer-events:none!important;isolation:isolate!important;transform:none!important;overflow:visible!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;max-width:none!important;max-height:none!important';
  const root = host.attachShadow({ mode: 'open' });

  // Lightweight static SVG grain texture (cached once, zero runtime cost)
  const GRAIN_SVG = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.055'/%3E%3C/svg%3E\")";

  // Crisp hairline SVG icons (minimal editorial strokes)
  const ICONS = {
    play: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4.6 2.8L13 8l-8.4 5.2V2.8z"/></svg>',
    pause: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" aria-hidden="true"><path d="M5.5 3.2v9.6M10.5 3.2v9.6"/></svg>',
    prev: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="square" aria-hidden="true"><path d="M3.5 3.5v9M12.5 3.5L6.2 8l6.3 4.5V3.5z"/></svg>',
    next: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="square" aria-hidden="true"><path d="M12.5 3.5v9M3.5 3.5L9.8 8l-6.3 4.5V3.5z"/></svg>',
    queue: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="square" aria-hidden="true"><path d="M2.5 4h11M2.5 8h7.5M2.5 12h5.5"/><circle cx="12.5" cy="11.2" r="1.3" fill="currentColor" stroke="none"/></svg>',
    settings: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true"><circle cx="8" cy="8" r="2.2"/><path d="M8 1.8v2M8 12.2v2M1.8 8h2M12.2 8h2M3.6 3.6l1.4 1.4M11 11l1.4 1.4M12.4 3.6L11 5M5 11l-1.4 1.4"/></svg>',
    theme: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><path d="M8 2.5A5.5 5.5 0 0 1 8 13.5Z" fill="currentColor" stroke="none"/></svg>',
    back: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="square" aria-hidden="true"><path d="M10 3.2L5.2 8 10 12.8"/></svg>',
    close: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="square" aria-hidden="true"><path d="M3.8 3.8l8.4 8.4M12.2 3.8l-8.4 8.4"/></svg>',
    ball: '<svg class="ball-svg" viewBox="0 0 36 36" fill="none" aria-hidden="true"><circle class="ball-orbit" cx="18" cy="18" r="14.5" stroke="currentColor" stroke-width="0.9" stroke-dasharray="2.5 3.5"/><path class="ball-arc" d="M6 21.5Q18 26.5 30 16.5" stroke="currentColor" stroke-width="1.05"/><line class="ball-plumb" x1="18" y1="4.5" x2="18" y2="31.5" stroke="var(--accent)" stroke-width="0.75" opacity="0.65"/><circle class="ball-iris" cx="18" cy="18" r="4.2" fill="var(--accent)"/><circle cx="18" cy="18" r="1.4" fill="var(--bg)"/><circle class="ball-sat" cx="26.5" cy="9.5" r="1.4" fill="var(--accent)"/></svg>'
  };

  const CSS = `
    :host {
      --font-serif: "Baskerville", "Palatino Linotype", "Georgia", "Songti SC", "STSong", "Noto Serif SC", "Source Han Serif SC", "SimSun", serif;
      --font-sans: var(--music-font, var(--mainFontFamily, -apple-system, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif));
      --font-mono: ui-monospace, "SF Mono", "Cascadia Mono", "Menlo", monospace;
      font: 12.5px/1.55 var(--font-sans);
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;

      /* Default: Atelier Paper & Klein Blue (纸本 · 克莱因蓝) */
      --bg: #f4f2ec;
      --bg-elevated: rgba(244, 242, 236, 0.94);
      --bg-surface: rgba(28, 29, 32, 0.032);
      --fg: #1b1c20;
      --muted: #6c6d73;
      --faint: rgba(27, 28, 32, 0.42);
      --line: rgba(27, 28, 32, 0.14);
      --line-strong: rgba(27, 28, 32, 0.34);
      --accent: #1b3fd6;
      --accent-soft: rgba(27, 63, 214, 0.09);
      --accent-fg: #f4f2ec;
      --soft: rgba(27, 28, 32, 0.05);
      --error: #b8332a;
      --veil: radial-gradient(circle at 86% 12%, rgba(27, 63, 214, 0.055), transparent 46%), radial-gradient(circle at 14% 88%, rgba(27, 28, 32, 0.04), transparent 52%);
      --ball-bg: rgba(244, 242, 236, 0.95);
      --panel-shadow: 0 18px 48px rgba(18, 20, 28, 0.16), 0 0 0 1px var(--line-strong);
      color: var(--fg);
    }

    /* Nocturne Fog & Silver Astrolabe (暗夜 · 雾面星盘) */
    :host([data-skin="astrolabe"]) {
      --bg: #121218;
      --bg-elevated: rgba(18, 18, 24, 0.95);
      --bg-surface: rgba(238, 236, 244, 0.04);
      --fg: #eceaf2;
      --muted: #8f8d9c;
      --faint: rgba(236, 234, 242, 0.38);
      --line: rgba(236, 234, 242, 0.14);
      --line-strong: rgba(236, 234, 242, 0.32);
      --accent: #c9c4eb;
      --accent-soft: rgba(201, 196, 235, 0.12);
      --accent-fg: #121218;
      --soft: rgba(236, 234, 242, 0.065);
      --error: #e68c8c;
      --veil: radial-gradient(circle at 22% 18%, rgba(138, 130, 170, 0.16), transparent 54%), radial-gradient(circle at 82% 76%, rgba(92, 96, 128, 0.14), transparent 52%);
      --ball-bg: rgba(18, 18, 24, 0.92);
      --panel-shadow: 0 22px 56px rgba(0, 0, 0, 0.52), 0 0 0 1px var(--line-strong);
    }

    /* Tavern Theme Editorial (跟随酒馆构成) */
    :host([data-skin="tavern"]) {
      --bg: var(--SmartThemeBlurTintColor, #1f2026);
      --bg-elevated: var(--SmartThemeBlurTintColor, #1f2026);
      --bg-surface: color-mix(in srgb, var(--fg) 4%, transparent);
      --fg: var(--SmartThemeBodyColor, #ececef);
      --muted: color-mix(in srgb, var(--fg) 56%, transparent);
      --faint: color-mix(in srgb, var(--fg) 36%, transparent);
      --line: color-mix(in srgb, var(--fg) 16%, transparent);
      --line-strong: color-mix(in srgb, var(--fg) 34%, transparent);
      --accent: var(--SmartThemeQuoteColor, #9fb4ff);
      --accent-soft: color-mix(in srgb, var(--accent) 12%, transparent);
      --accent-fg: var(--bg);
      --soft: color-mix(in srgb, var(--fg) 7%, transparent);
      --error: #ef9090;
      --veil: none;
      --ball-bg: var(--bg);
      --panel-shadow: 0 18px 48px rgba(0, 0, 0, 0.34), 0 0 0 1px var(--line-strong);
    }

    /* Crimson Editorial Paper (复古红纸) */
    :host([data-skin="netease"]) {
      --bg: #f7f5f1;
      --bg-elevated: rgba(247, 245, 241, 0.95);
      --bg-surface: rgba(34, 28, 26, 0.032);
      --fg: #221c1a;
      --muted: #766d68;
      --faint: rgba(34, 28, 26, 0.4);
      --line: rgba(34, 28, 26, 0.14);
      --line-strong: rgba(34, 28, 26, 0.32);
      --accent: #c5312a;
      --accent-soft: rgba(197, 49, 42, 0.09);
      --accent-fg: #f7f5f1;
      --soft: rgba(34, 28, 26, 0.05);
      --error: #c5312a;
      --veil: radial-gradient(circle at 86% 14%, rgba(197, 49, 42, 0.05), transparent 48%);
      --ball-bg: rgba(247, 245, 241, 0.95);
      --panel-shadow: 0 18px 48px rgba(34, 20, 18, 0.16), 0 0 0 1px var(--line-strong);
    }

    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    button, input, select { font: inherit; color: inherit; }
    button {
      cursor: pointer;
      background: transparent;
      border: 0;
      border-radius: 2px;
      padding: 6px 8px;
      transition: background-color 0.18s ease, color 0.18s ease, border-color 0.18s ease, opacity 0.18s ease;
    }
    button:hover { background: var(--soft); }
    button:active { opacity: 0.72; }
    button:disabled { opacity: 0.4; cursor: default; }
    button:focus-visible, input:focus-visible, select:focus-visible {
      outline: 1px solid var(--accent);
      outline-offset: 1px;
    }
    svg { display: block; }

    /* ========== Floating Constructive Ball ========== */
    .ball {
      position: absolute;
      z-index: 2;
      pointer-events: auto !important;
      touch-action: none;
      user-select: none;
      display: grid;
      place-items: center;
      width: 36px;
      height: 36px;
      border: 1px solid var(--line-strong);
      border-radius: 50%;
      background: var(--ball-bg);
      color: var(--fg);
      padding: 0;
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.16);
      overflow: hidden;
      transition: width 0.2s ease, border-radius 0.2s ease, border-color 0.2s ease;
    }
    .ball:hover { background: var(--ball-bg); border-color: var(--accent); }
    .ball .ball-svg { width: 32px; height: 32px; }
    .ball .ball-orbit { transform-origin: 18px 18px; }
    .ball.playing { border-color: var(--accent); }
    .ball.playing .ball-orbit {
      animation: spin-record 18s linear infinite;
      will-change: transform;
    }
    .ball.dock-left {
      width: 18px;
      border-radius: 0 10px 10px 0;
      border-left: 0;
    }
    .ball.dock-right {
      width: 18px;
      border-radius: 10px 0 0 10px;
      border-right: 0;
    }
    .ball.dock-left .ball-svg,
    .ball.dock-right .ball-svg { width: 16px; height: 24px; }
    .ball.dock-left .ball-orbit,
    .ball.dock-right .ball-orbit,
    .ball.dock-left .ball-arc,
    .ball.dock-right .ball-arc,
    .ball.dock-left .ball-sat,
    .ball.dock-right .ball-sat { opacity: 0; }

    /* ========== Dialog Panel & Constructive Art Backdrop ========== */
    .panel::backdrop { background: rgba(10, 11, 16, 0.28); }
    .panel {
      pointer-events: auto !important;
      z-index: 3;
      position: fixed;
      inset: 0;
      margin: auto;
      padding: 0;
      width: min(368px, 89vw);
      height: min(620px, 80vh);
      height: min(620px, 80dvh);
      max-width: calc(100vw - 24px);
      max-height: calc(100dvh - 36px);
      min-width: 0;
      min-height: 0;
      background-color: var(--bg);
      background-image: var(--music-wallpaper, var(--veil));
      background-position: center;
      background-size: cover;
      color: var(--fg);
      border: 1px solid var(--line-strong);
      border-radius: 3px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      overscroll-behavior: none;
      touch-action: pan-y;
      box-shadow: var(--panel-shadow);
      isolation: isolate;
    }
    .panel.custom-wallpaper {
      --fg: #f4f4f8;
      --muted: rgba(244, 244, 248, 0.72);
      --faint: rgba(244, 244, 248, 0.45);
      --line: rgba(244, 244, 248, 0.2);
      --line-strong: rgba(244, 244, 248, 0.42);
      --soft: rgba(244, 244, 248, 0.12);
      --bg-surface: rgba(14, 16, 26, 0.34);
      --bg-elevated: rgba(14, 16, 26, 0.72);
      --accent: #ffffff;
      --accent-soft: rgba(255, 255, 255, 0.16);
      --accent-fg: #12141c;
    }
    .panel::before {
      content: '';
      position: absolute;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      background-image: ${GRAIN_SVG};
      background-size: 120px 120px;
      opacity: 0.9;
    }
    .panel.custom-wallpaper::before { opacity: 0.25; }
    .panel > * { min-width: 0; max-width: 100%; position: relative; z-index: 1; }

    /* Constructive entrance transition (GPU only, buttery smooth) */
    .panel.opening {
      animation: panel-unfold 0.32s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    @keyframes panel-unfold {
      from { opacity: 0; transform: translateY(8px) scale(0.982); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    /* Ambient architectural blueprint SVG layer */
    .geo-backdrop {
      position: absolute !important;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 0 !important;
      pointer-events: none;
      overflow: hidden;
    }
    .geo-backdrop path,
    .geo-backdrop line,
    .geo-backdrop circle {
      vector-effect: non-scaling-stroke;
    }
    .geo-draw {
      stroke-dasharray: 520;
      stroke-dashoffset: 0;
    }
    .panel.opening .geo-draw {
      animation: draw-hairline 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .panel.opening .geo-draw.d2 { animation-delay: 0.08s; }
    .panel.opening .geo-draw.d3 { animation-delay: 0.15s; }
    @keyframes draw-hairline {
      from { stroke-dashoffset: 520; opacity: 0.2; }
      to { stroke-dashoffset: 0; opacity: 1; }
    }
    .geo-astrolabe { opacity: 0; transition: opacity 0.35s ease; }
    :host([data-skin="astrolabe"]) .geo-astrolabe { opacity: 1; }
    :host([data-skin="astrolabe"]) .geo-paper { opacity: 0.35; }

    /* ========== Editorial Header ========== */
    .head {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      gap: 6px;
      min-height: 46px;
      padding: 8px 12px;
      border-bottom: 1px solid var(--line);
      background: linear-gradient(to bottom, var(--bg-elevated), transparent);
    }
    .head-brand {
      min-width: 0;
      flex: 1;
      display: flex;
      align-items: baseline;
      gap: 7px;
      overflow: hidden;
    }
    .head-vol {
      font-family: var(--font-mono);
      font-size: 9px;
      letter-spacing: 0.14em;
      color: var(--accent);
      flex-shrink: 0;
      text-transform: uppercase;
    }
    .head strong {
      min-width: 0;
      font-family: var(--font-serif);
      font-weight: 600;
      font-size: 14.5px;
      letter-spacing: 0.06em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .head .account {
      min-width: 0;
      max-width: 30%;
      flex: 0 1 auto;
      text-align: right;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--muted);
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 11px;
      padding-right: 2px;
    }
    .head .icon-btn {
      flex-shrink: 0;
      width: 28px;
      height: 28px;
      padding: 0;
      display: grid;
      place-items: center;
      color: var(--fg);
      border: 1px solid transparent;
      border-radius: 50%;
    }
    .head .icon-btn:hover {
      border-color: var(--line);
      background: var(--soft);
    }
    .head .icon-btn svg { width: 14px; height: 14px; }
    .head .theme-toggle { color: var(--accent); }

    /* ========== Body & Scrollbar ========== */
    .body {
      width: 100%;
      min-width: 0;
      min-height: 0;
      flex: 1;
      overflow-x: hidden;
      overflow-y: auto;
      overscroll-behavior-x: none;
      overscroll-behavior-y: contain;
      touch-action: pan-y;
      padding: 12px 15px 16px;
      scrollbar-width: thin;
      scrollbar-color: var(--line-strong) transparent;
    }
    .body > * { min-width: 0; max-width: 100%; }
    .official-frame { width: 100%; min-height: 0; flex: 1; border: 0; }
    .official-play { align-self: flex-start; margin: 0 15px 8px; }
    .body::-webkit-scrollbar { width: 3px; }
    .body::-webkit-scrollbar-thumb { background: var(--line-strong); }
    .body::-webkit-scrollbar-track { background: transparent; }

    /* ========== Status Message ========== */
    .message {
      flex-shrink: 0;
      padding: 4px 15px 6px;
      font-size: 11px;
      font-family: var(--font-serif);
      color: var(--muted);
      max-height: 52px;
      overflow-x: hidden;
      overflow-y: auto;
      overflow-wrap: anywhere;
      letter-spacing: 0.03em;
    }
    .message:empty { display: none; }
    .error { color: var(--error); }

    /* ========== Shared Editorial Components ========== */
    .small {
      color: var(--muted);
      font-size: 11px;
      line-height: 1.6;
      overflow-wrap: anywhere;
    }
    .meta-tag {
      font-family: var(--font-mono);
      font-size: 10px;
      letter-spacing: 0.12em;
      color: var(--muted);
      text-transform: uppercase;
    }
    .meta-tag .star { color: var(--accent); }

    /* Pill button inspired by Fig 1 "执笔落款 :" */
    .primary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      border: 1px solid var(--line-strong);
      border-radius: 999px;
      background: var(--bg-surface);
      padding: 7px 16px;
      font-size: 12px;
      letter-spacing: 0.06em;
    }
    .primary::after {
      content: '';
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: var(--accent);
      flex-shrink: 0;
    }
    .primary:hover {
      border-color: var(--accent);
      background: var(--accent-soft);
      color: var(--fg);
    }

    .more {
      width: 100%;
      border: 1px dashed var(--line-strong);
      border-radius: 2px;
      padding: 9px 12px;
      margin: 10px 0 4px;
      font-family: var(--font-serif);
      font-size: 12px;
      letter-spacing: 0.08em;
      color: var(--muted);
    }
    .more:hover { border-color: var(--accent); color: var(--fg); background: var(--accent-soft); }

    .section-head {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 18px 0 10px;
    }
    .section-head .roman {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 12px;
      color: var(--accent);
      flex-shrink: 0;
    }
    .section-head .title {
      font-family: var(--font-serif);
      font-size: 13.5px;
      font-weight: 600;
      letter-spacing: 0.08em;
      white-space: nowrap;
    }
    .section-head .rule {
      flex: 1;
      height: 1px;
      background: var(--line);
    }
    .section-head .en {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 10px;
      letter-spacing: 0.1em;
      color: var(--faint);
      flex-shrink: 0;
    }

    /* ========== Login Exhibition Page ========== */
    .login {
      text-align: center;
      padding: 14px 6px 10px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    .login-eyebrow {
      font-family: var(--font-mono);
      font-size: 10px;
      letter-spacing: 0.18em;
      color: var(--muted);
    }
    .login h3 {
      margin: 0;
      font-family: var(--font-serif);
      font-weight: 500;
      font-size: 21px;
      letter-spacing: 0.04em;
      line-height: 1.3;
    }
    .login-sub {
      margin: -4px 0 4px;
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 11.5px;
      color: var(--muted);
      letter-spacing: 0.04em;
    }
    .qr-frame {
      position: relative;
      padding: 12px;
      border: 1px dashed var(--line-strong);
      margin: 6px auto;
      background: var(--bg-surface);
    }
    .qr-frame::before, .qr-frame::after {
      content: '';
      position: absolute;
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--accent);
    }
    .qr-frame::before { top: -3px; left: -3px; }
    .qr-frame::after { bottom: -3px; right: -3px; }
    .login img {
      display: block;
      width: 158px;
      height: 158px;
      background: #fff;
      padding: 6px;
    }

    /* ========== Home View (Asymmetric Editorial Gallery) ========== */
    .home-banner {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 8px;
      padding: 2px 0 12px;
      border-bottom: 1px solid var(--line);
      margin-bottom: 13px;
    }
    .home-banner-main {
      font-family: var(--font-serif);
      font-size: 19px;
      font-weight: 500;
      line-height: 1.25;
      letter-spacing: 0.03em;
    }
    .home-banner-main em {
      display: block;
      font-size: 10.5px;
      font-style: italic;
      color: var(--muted);
      letter-spacing: 0.09em;
      margin-top: 2px;
    }
    .home-banner-meta {
      text-align: right;
      font-family: var(--font-mono);
      font-size: 9px;
      line-height: 1.5;
      color: var(--muted);
      letter-spacing: 0.1em;
      flex-shrink: 0;
    }
    .home-banner-meta b { color: var(--accent); font-weight: 600; }

    .home-tiles {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .tile {
      position: relative;
      min-width: 0;
      min-height: 82px;
      text-align: left;
      background: var(--bg-surface);
      border: 1px dashed var(--line-strong);
      border-radius: 2px;
      padding: 10px 11px 11px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 6px;
      overflow-wrap: anywhere;
    }
    .tile::before {
      content: '';
      position: absolute;
      top: -2.5px;
      right: 12px;
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--accent);
    }
    .tile:hover {
      border-style: solid;
      border-color: var(--accent);
      background: var(--accent-soft);
    }
    .tile-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--font-mono);
      font-size: 9.5px;
      letter-spacing: 0.12em;
      color: var(--muted);
    }
    .tile-top .arrow { color: var(--accent); font-size: 11px; }
    .tile strong {
      font-family: var(--font-serif);
      font-size: 14px;
      font-weight: 600;
      letter-spacing: 0.05em;
    }
    .tile small {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 10.5px;
      color: var(--muted);
    }

    /* Playlist Gallery Shelf */
    .shelf {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      align-items: start;
      gap: 12px 9px;
      width: 100%;
      min-width: 0;
    }
    .shelf button {
      width: 100%;
      min-width: 0;
      padding: 0;
      text-align: left;
      position: relative;
      border-radius: 0;
    }
    .shelf button:hover { background: transparent; }
    .shelf button:hover .shelf-frame { border-color: var(--accent); }
    .shelf-frame {
      position: relative;
      padding: 3px;
      border: 1px solid var(--line);
      background: var(--bg-surface);
      transition: border-color 0.18s ease;
    }
    .shelf img {
      width: 100%;
      aspect-ratio: 1;
      object-fit: cover;
      display: block;
      background: var(--soft);
    }
    .shelf-idx {
      position: absolute;
      top: 5px;
      left: 5px;
      padding: 1px 4px;
      font-family: var(--font-mono);
      font-size: 8.5px;
      letter-spacing: 0.08em;
      background: var(--bg-elevated);
      color: var(--fg);
      border: 1px solid var(--line);
    }
    .shelf .shelf-title {
      font-family: var(--font-serif);
      font-size: 11px;
      line-height: 1.45;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      overflow-wrap: anywhere;
      margin-top: 5px;
      color: var(--fg);
    }

    /* ========== Track List (Editorial Index Rows) ========== */
    .list { display: flex; flex-direction: column; min-width: 0; }
    .item {
      display: flex;
      align-items: center;
      width: 100%;
      min-width: 0;
      text-align: left;
      gap: 9px;
      min-height: 50px;
      border-bottom: 1px solid var(--line);
      border-radius: 0;
      padding: 7px 3px;
      overflow: hidden;
      position: relative;
    }
    .item:hover { background: var(--soft); }
    .item-idx {
      flex: 0 0 22px;
      font-family: var(--font-mono);
      font-size: 10px;
      letter-spacing: 0.04em;
      color: var(--faint);
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    .item.current {
      background: var(--accent-soft);
      border-bottom-color: var(--accent);
    }
    .item.current .item-idx {
      color: var(--accent);
      font-weight: 700;
    }
    .item.current .name {
      color: var(--accent);
    }
    .item .song-art, .item img {
      flex: 0 0 36px;
      width: 36px;
      height: 36px;
      object-fit: cover;
      border: 1px solid var(--line);
      padding: 1.5px;
      background: var(--bg-surface);
    }
    .item .words { min-width: 0; flex: 1; }
    .item .name, .item .sub {
      display: block;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .item .name {
      font-family: var(--font-serif);
      font-size: 13px;
      font-weight: 500;
      letter-spacing: 0.02em;
    }
    .item .sub {
      font-size: 10.5px;
      color: var(--muted);
      margin-top: 1px;
    }
    .item .duration {
      flex-shrink: 0;
      font-family: var(--font-mono);
      font-size: 10px;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }
    .item .vip {
      display: inline-block;
      vertical-align: 1px;
      font-family: var(--font-mono);
      font-size: 8px;
      letter-spacing: 0.08em;
      color: var(--accent);
      border: 1px solid var(--accent);
      padding: 0 3px;
      line-height: 1.35;
      margin-left: 5px;
    }

    /* ========== Search View ========== */
    .search {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--line-strong);
    }
    .search input {
      min-width: 0;
      flex: 1;
      padding: 6px 4px;
      border: 0;
      background: transparent;
      font-family: var(--font-serif);
      font-size: 13px;
      letter-spacing: 0.03em;
    }
    .search input::placeholder { color: var(--faint); font-style: italic; }
    .search input:focus-visible { outline: none; }
    .search:focus-within { border-bottom-color: var(--accent); }
    .search .primary { padding: 5px 13px; font-size: 11.5px; flex-shrink: 0; }

    /* ========== Profile & Playlists ========== */
    .crumb {
      display: flex;
      align-items: center;
      gap: 8px;
      padding-bottom: 10px;
      margin-bottom: 8px;
      border-bottom: 1px solid var(--line);
    }
    .crumb button {
      border: 1px solid var(--line);
      border-radius: 999px;
      padding: 3px 10px;
      font-size: 11px;
      flex-shrink: 0;
    }
    .crumb span {
      font-family: var(--font-serif);
      font-size: 14px;
      font-weight: 600;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .playlist-meta-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
    }
    .profile-card {
      text-align: center;
      padding: 16px 0 14px;
      border-bottom: 1px dashed var(--line-strong);
      margin-bottom: 6px;
    }
    .avatar-ring {
      position: relative;
      display: inline-grid;
      place-items: center;
      width: 72px;
      height: 72px;
      border: 1px dashed var(--line-strong);
      border-radius: 50%;
      padding: 4px;
      margin-bottom: 8px;
    }
    .avatar-ring::after {
      content: '';
      position: absolute;
      top: 4px;
      right: 4px;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--accent);
    }
    .profile-card img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      display: block;
    }
    .profile-card strong {
      display: block;
      font-family: var(--font-serif);
      font-size: 16px;
      font-weight: 600;
      letter-spacing: 0.05em;
      overflow-wrap: anywhere;
    }
    .profile-actions {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 10px;
    }
    .profile-actions button {
      border: 1px solid var(--line-strong);
      border-radius: 999px;
      padding: 4px 13px;
      font-size: 11px;
      letter-spacing: 0.05em;
    }
    .profile-actions button:hover {
      border-color: var(--accent);
      background: var(--accent-soft);
    }

    /* ========== Now Playing Stage (Astrolabe + Plumb Line + Iris Disc) ========== */
    .panel[data-page="now"] .mini,
    .panel[data-page="lyrics"] .mini,
    .panel[data-page="now"] .nav,
    .panel[data-page="lyrics"] .nav { display: none; }
    .panel[data-page="now"] .full-controls,
    .panel[data-page="lyrics"] .full-controls { display: block; }
    .panel[data-page="now"] .body {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 8px 18px 6px;
      text-align: center;
    }

    .now-index {
      font-family: var(--font-mono);
      font-size: 9.5px;
      letter-spacing: 0.18em;
      color: var(--muted);
      margin-bottom: 2px;
    }
    .now-index b { color: var(--accent); font-weight: 600; }

    .record-stage {
      position: relative;
      width: min(88%, 236px, 37dvh);
      aspect-ratio: 1;
      margin: 6px auto 12px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
    }

    /* Constructive Astrolabe & Plumb-Line SVG Overlay */
    .stage-geo {
      position: absolute;
      inset: -6%;
      width: 112%;
      height: 112%;
      pointer-events: none;
      overflow: visible;
    }
    .stage-geo .astro-ring {
      transform-origin: 120px 120px;
      animation: spin-record 72s linear infinite;
      animation-play-state: paused;
    }
    .stage-geo.playing .astro-ring {
      animation-play-state: running;
      will-change: transform;
    }
    .stage-geo .plumb-drop {
      transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      transform-origin: 120px 120px;
    }
    .stage-geo.playing .plumb-drop { transform: translateY(3px); }

    /* Rotating Editorial Disc (Iris Core + Cover) */
    .record {
      position: relative;
      width: 66%;
      height: 66%;
      border-radius: 50%;
      padding: 6px;
      border: 1px solid var(--line-strong);
      background:
        radial-gradient(circle at center, transparent 58%, var(--accent-soft) 59%, transparent 62%),
        var(--bg-elevated);
      display: grid;
      place-items: center;
      animation: spin-record 28s linear infinite;
      animation-play-state: paused;
    }
    .record.playing {
      animation-play-state: running;
      will-change: transform;
      border-color: var(--accent);
    }
    .record img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 50%;
      border: 1px solid var(--line);
      display: block;
    }
    /* Tiny central spindle eye (Klein Blue / Starlight) */
    .record::after {
      content: '';
      position: absolute;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: var(--bg);
      border: 2.5px solid var(--accent);
      box-shadow: 0 0 0 2px var(--bg);
      pointer-events: none;
    }

    /* Hairline Geometric Meridian Needle */
    .record-needle {
      position: absolute;
      right: 4%;
      top: 0;
      width: 34%;
      height: 46%;
      overflow: visible;
      transform-origin: 80% 10%;
      transform: rotate(16deg);
      transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
      pointer-events: none;
    }
    .record-needle.playing { transform: rotate(0deg); }

    @keyframes spin-record { to { transform: rotate(360deg); } }

    .now-title {
      width: 100%;
      font-family: var(--font-serif);
      font-size: 17px;
      font-weight: 600;
      letter-spacing: 0.04em;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .now-artist {
      width: 100%;
      font-family: var(--font-serif);
      font-style: italic;
      color: var(--muted);
      font-size: 12px;
      letter-spacing: 0.05em;
      margin: 3px 0 10px;
      overflow-wrap: anywhere;
    }
    .now-switch {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: 1px solid var(--line-strong);
      border-radius: 999px;
      padding: 4px 13px;
      color: var(--muted);
      font-family: var(--font-serif);
      font-size: 11px;
      letter-spacing: 0.08em;
    }
    .now-switch:hover { border-color: var(--accent); color: var(--fg); background: var(--accent-soft); }

    /* ========== Lyrics View (Cinematic Poetic Page) ========== */
    .lyrics-head {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      padding: 4px 0 12px;
      margin-bottom: 6px;
      border-bottom: 1px solid var(--line);
      cursor: pointer;
    }
    .lyrics-cover {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      object-fit: cover;
      border: 1px solid var(--line-strong);
      padding: 2px;
      flex-shrink: 0;
    }
    .lyrics-meta { min-width: 0; text-align: left; }
    .lyrics-heading {
      font-family: var(--font-serif);
      font-size: 13.5px;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .lyrics-sub {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 10.5px;
      color: var(--muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .lyrics {
      white-space: pre-wrap;
      text-align: center;
      font-family: var(--font-serif);
      font-size: 13px;
      line-height: 2.35;
      color: var(--muted);
      padding: 16px 6px 80px;
      letter-spacing: 0.04em;
    }
    .lyrics div {
      min-height: 1.6em;
      padding: 2px 8px;
      cursor: pointer;
      overflow-wrap: anywhere;
      transition: color 0.22s ease, opacity 0.22s ease;
      opacity: 0.68;
    }
    .lyrics div:hover { opacity: 0.95; color: var(--fg); }
    .lyrics .now {
      color: var(--fg);
      opacity: 1;
      font-weight: 600;
      font-size: 14px;
    }
    .lyrics .now::before {
      content: '· ';
      color: var(--accent);
      font-weight: 700;
    }
    .lyrics .now::after {
      content: ' ·';
      color: var(--accent);
      font-weight: 700;
    }

    /* ========== Player Footer (Mini Strip & Full Controls) ========== */
    .player {
      order: 4;
      flex-shrink: 0;
      border-top: 1px solid var(--line);
      padding: 7px 12px 8px;
      background: var(--bg-elevated);
    }
    .mini {
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 40px;
    }
    .playing-info {
      display: flex;
      align-items: center;
      gap: 9px;
      flex: 1;
      min-width: 0;
      cursor: pointer;
    }
    .mini-disc {
      position: relative;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 1px solid var(--line-strong);
      padding: 2px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      background: var(--bg-surface);
    }
    .mini-disc::after {
      content: '';
      position: absolute;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--bg);
      border: 1.5px solid var(--accent);
      pointer-events: none;
    }
    .playing-info .cover {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      display: block;
    }
    .playing-info .mini-disc.playing {
      border-color: var(--accent);
      animation: spin-record 16s linear infinite;
      will-change: transform;
    }
    .trackinfo { min-width: 0; flex: 1; }
    .trackinfo strong, .trackinfo small {
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .trackinfo strong {
      font-family: var(--font-serif);
      font-size: 12.5px;
      font-weight: 600;
      letter-spacing: 0.02em;
    }
    .trackinfo small {
      font-family: var(--font-serif);
      font-style: italic;
      color: var(--muted);
      font-size: 10.5px;
    }
    .mini .mini-play, .mini .mini-queue {
      width: 30px;
      height: 30px;
      padding: 0;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      border-radius: 50%;
      border: 1px solid var(--line);
    }
    .mini .mini-play { border-color: var(--line-strong); color: var(--accent); }
    .mini .mini-play svg, .mini .mini-queue svg { width: 13px; height: 13px; }

    /* Full Controls (Surveyor's Hairline Scale + Transport) */
    .full-controls { display: none; }
    .panel[data-page="now"] .player,
    .panel[data-page="lyrics"] .player {
      border-top: 1px dashed var(--line);
      padding: 10px 16px 14px;
    }
    .seekrow {
      display: flex;
      align-items: center;
      gap: 8px;
      font-family: var(--font-mono);
      font-size: 9.5px;
      letter-spacing: 0.06em;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }
    .seekrow input {
      min-width: 0;
      flex: 1;
      height: 18px;
      appearance: none;
      -webkit-appearance: none;
      background: transparent;
      cursor: pointer;
      touch-action: none;
    }
    .seekrow input::-webkit-slider-runnable-track {
      height: 1.5px;
      background: linear-gradient(to right, var(--accent) var(--progress, 0%), var(--line-strong) var(--progress, 0%));
    }
    .seekrow input::-webkit-slider-thumb {
      appearance: none;
      -webkit-appearance: none;
      height: 9px;
      width: 9px;
      margin-top: -3.75px;
      border-radius: 50%;
      background: var(--accent);
      box-shadow: 0 0 0 2.5px var(--bg);
    }
    .seekrow input::-moz-range-track { height: 1.5px; background: var(--line-strong); }
    .seekrow input::-moz-range-progress { height: 1.5px; background: var(--accent); }
    .seekrow input::-moz-range-thumb {
      height: 9px;
      width: 9px;
      border: 2px solid var(--bg);
      border-radius: 50%;
      background: var(--accent);
    }

    .controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 8px;
      gap: 4px;
    }
    .controls button {
      min-width: 34px;
      height: 34px;
      padding: 0 6px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      color: var(--fg);
    }
    .controls button svg { width: 15px; height: 15px; }
    .controls .mode {
      border-radius: 999px;
      height: 26px;
      padding: 0 9px;
      font-family: var(--font-mono);
      font-size: 10px;
      letter-spacing: 0.08em;
      color: var(--muted);
      border: 1px solid var(--line);
    }
    .controls .mode:hover { border-color: var(--accent); color: var(--fg); }
    .controls .play {
      width: 44px;
      height: 44px;
      border: 1px solid var(--accent);
      background: var(--accent);
      color: var(--accent-fg);
      box-shadow: 0 0 0 3px var(--bg), 0 0 0 4px var(--line);
    }
    .controls .play svg { width: 17px; height: 17px; }
    .controls .play:hover { opacity: 0.9; background: var(--accent); }

    /* ========== Bottom Editorial Navigation ========== */
    .nav {
      order: 5;
      flex-shrink: 0;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      border-top: 1px solid var(--line);
      background: var(--bg-elevated);
      padding: 0 4px max(4px, env(safe-area-inset-bottom));
    }
    .nav button {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1px;
      padding: 8px 4px 7px;
      border-radius: 0;
      color: var(--muted);
    }
    .nav button:hover { background: var(--soft); color: var(--fg); }
    .nav .nav-roman {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 10px;
      letter-spacing: 0.14em;
      line-height: 1.2;
    }
    .nav .nav-label {
      font-family: var(--font-serif);
      font-size: 11.5px;
      letter-spacing: 0.08em;
    }
    .nav .active {
      color: var(--fg);
      font-weight: 600;
    }
    .nav .active .nav-roman { color: var(--accent); }
    .nav .active::before {
      content: '';
      position: absolute;
      top: -1px;
      left: 24%;
      right: 24%;
      height: 1.5px;
      background: var(--accent);
    }

    /* ========== Settings View ========== */
    .settings { display: grid; gap: 10px; padding-top: 4px; }
    .settings label {
      font-family: var(--font-serif);
      font-size: 11.5px;
      letter-spacing: 0.06em;
      color: var(--muted);
      margin-top: 4px;
    }
    .settings select {
      width: 100%;
      border: 1px solid var(--line-strong);
      border-radius: 2px;
      background: var(--bg);
      color: var(--fg);
      padding: 8px 10px;
      font-size: 12px;
    }
    .settings .wallpaper-file {
      width: 100%;
      max-width: 100%;
      font-size: 11px;
      padding: 7px 8px;
      border: 1px dashed var(--line-strong);
      background: var(--bg-surface);
    }
    .settings .primary { width: 100%; margin-top: 4px; }
    .settings-divider {
      height: 1px;
      background: var(--line);
      margin: 6px 0;
    }

    /* ========== Responsive & Reduced Motion ========== */
    @media (max-height: 460px) {
      .panel { height: 86vh; height: 86dvh; max-height: calc(100dvh - 24px); }
      .record-stage { width: min(74%, 152px, 38dvh); margin: 4px auto 8px; }
      .panel[data-page="now"] .body { padding-top: 4px; }
    }
    @media (max-width: 310px) {
      .panel { width: 92vw; max-width: calc(100vw - 16px); }
      .shelf { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .head .account { max-width: 22%; }
      .tile { padding: 8px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .panel.opening, .panel.opening .geo-draw, .record.playing, .ball.playing .ball-orbit, .stage-geo.playing .astro-ring, .mini-disc.playing {
        animation: none !important;
      }
    }
  `;

  root.innerHTML = [
    '<style>', CSS, '</style>',
    '<button part="ball" type="button" class="ball" aria-label="网易云音乐" title="桃桃 · 余音">', ICONS.ball, '</button>',
    '<dialog part="panel" class="panel" hidden aria-label="桃桃余音">',
      // Ambient Constructive Geometry Layer (Paper Horizon + Klein Plumb + Nocturne Astrolabe)
      '<svg class="geo-backdrop" viewBox="0 0 368 620" preserveAspectRatio="none" aria-hidden="true">',
        '<g class="geo-paper" fill="none">',
          // Delicate horizon curve & tangent diagonal (Figs 4-7)
          '<path class="geo-draw" d="M-24 148 Q 170 218 392 108" stroke="var(--line)" stroke-width="0.9"/>',
          '<line class="geo-draw d2" x1="258" y1="0" x2="112" y2="275" stroke="var(--line)" stroke-width="0.65"/>',
          // Subtle vertical plumb line with Klein-blue anchor nodes on right margin
          '<line class="geo-draw d3" x1="344" y1="48" x2="344" y2="254" stroke="var(--accent)" stroke-width="0.7" opacity="0.48"/>',
          '<circle cx="344" cy="126" r="2" fill="var(--accent)" opacity="0.6"/>',
          '<circle cx="344" cy="184" r="1.4" fill="var(--accent)" opacity="0.45"/>',
          '<path d="M341.5 248 L344 256 L346.5 248" stroke="var(--accent)" stroke-width="0.85" opacity="0.58"/>',
          // Corner crosshairs (+)
          '<path d="M14 58h8M18 54v8M344 552h8M348 548v8" stroke="var(--line-strong)" stroke-width="0.65" opacity="0.55"/>',
        '</g>',
        // Nocturne Astrolabe Layer (Fig 3 — softly visible in Astrolabe dark skin)
        '<g class="geo-astrolabe" fill="none" stroke="var(--line)" stroke-width="0.7">',
          '<circle cx="184" cy="296" r="154" stroke-dasharray="2 5" opacity="0.65"/>',
          '<circle cx="184" cy="296" r="118" opacity="0.45"/>',
          '<polygon points="184,180 284,354 84,354" opacity="0.34"/>',
          '<rect x="108" y="220" width="152" height="152" transform="rotate(45 184 296)" opacity="0.24"/>',
          '<line x1="0" y1="296" x2="368" y2="296" opacity="0.22"/>',
          '<line x1="184" y1="46" x2="184" y2="560" opacity="0.22"/>',
        '</g>',
      '</svg>',
      '<header part="header" class="head">',
        '<button class="back icon-btn" hidden aria-label="返回" title="返回">', ICONS.back, '</button>',
        '<div class="head-brand"><span class="head-vol">VOL.01</span><strong>余音 · ECHO</strong></div>',
        '<span class="account">未登录</span>',
        '<button class="theme-toggle icon-btn" aria-label="切换纸本/暗夜主题" title="切换纸本 / 暗夜星盘">', ICONS.theme, '</button>',
        '<button class="settings-entry icon-btn" hidden aria-label="设置" title="设置">', ICONS.settings, '</button>',
        '<button class="close icon-btn" aria-label="收起" title="收起">', ICONS.close, '</button>',
      '</header>',
      '<nav part="nav" class="nav" hidden>',
        '<button data-tab="home"><span class="nav-roman">I.</span><span class="nav-label">首页</span></button>',
        '<button data-tab="search"><span class="nav-roman">II.</span><span class="nav-label">搜索</span></button>',
        '<button data-tab="lists"><span class="nav-roman">III.</span><span class="nav-label">我的</span></button>',
      '</nav>',
      '<main part="body" class="body"></main>',
      '<div class="message" role="status" aria-live="polite"></div>',
      '<button class="official-play primary" type="button" hidden>在余音内打开官网播放器</button>',
      '<footer part="player" class="player" hidden>',
        '<div class="mini">',
          '<div class="playing-info" role="button" tabindex="0">',
            '<div class="mini-disc"><img class="cover" hidden alt=""></div>',
            '<div class="trackinfo"><strong>还没有播放歌曲</strong><small>Select a melody</small></div>',
          '</div>',
          '<button class="mini-play" aria-label="播放暂停">', ICONS.play, '</button>',
          '<button class="mini-queue" aria-label="播放队列">', ICONS.queue, '</button>',
        '</div>',
        '<div class="full-controls">',
          '<div class="seekrow"><span class="elapsed">0:00</span><input class="seek" aria-label="进度" type="range" min="0" max="1000" value="0"><span class="duration-total">0:00</span></div>',
          '<div class="controls">',
            '<button class="mode" aria-label="播放模式">顺序</button>',
            '<button class="prev" aria-label="上一首">', ICONS.prev, '</button>',
            '<button class="play" aria-label="播放或暂停">', ICONS.play, '</button>',
            '<button class="next" aria-label="下一首">', ICONS.next, '</button>',
            '<button class="queue-button" aria-label="播放列表">', ICONS.queue, '</button>',
          '</div>',
        '</div>',
      '</footer>',
    '</dialog>'
  ].join('');

  document.documentElement.append(host);

  const $ = s => root.querySelector(s);
  const ball = $('.ball'), panel = $('.panel'), body = $('.body'), audio = new Audio();
  audio.preload = 'metadata';

  let pref = {};
  let settingsLoad = null, settingsWrites = Promise.resolve();
  audio.volume = 1;

  function getSkin() {
    if (pref.skinMode && pref.skinMode !== 'auto') return pref.skinMode;
    const hour = new Date().getHours();
    return hour >= 6 && hour < 18 ? 'paper' : 'astrolabe';
  }

  function applySkin() {
    const skin = getSkin();
    host.dataset.skin = skin;
    try {
      const font = getComputedStyle(document.body).fontFamily;
      if (font) host.style.setProperty('--music-font', font);
    } catch {}
    const custom = typeof pref.wallpaper === 'string' && /^data:image\/(jpeg|png|webp);base64,/i.test(pref.wallpaper);
    panel.classList.toggle('custom-wallpaper', custom);
    if (custom) {
      panel.style.setProperty('--music-wallpaper', 'linear-gradient(rgba(12,14,22,.32),rgba(12,14,22,.74)),url("' + pref.wallpaper + '")');
    } else {
      panel.style.removeProperty('--music-wallpaper');
    }
    const toggleBtn = $('.theme-toggle');
    if (toggleBtn) {
      toggleBtn.title = '当前：' + (skin === 'astrolabe' ? '暗夜星盘' : skin === 'paper' ? '纸本克莱因蓝' : skin) + (!pref.skinMode || pref.skinMode === 'auto' ? '（自动日夜）' : '（手动）') + ' · 点击切换';
    }
  }
  applySkin();
  function syncTimedSkin() {
    if (host.dataset.skin !== getSkin()) applySkin();
  }
  const skinTimer = setInterval(syncTimedSkin, 15000);

  let dead = false, opened = false, profile = null, tab = 'home', viewRev = 0, playRev = 0, qrRev = 0, qrTimer, csrf = null;
  let recommendations = null, recommendLoading = false, recommendError = '', listLoading = false, listLoaded = false;
  let returnTab = 'home', listReturn = 'lists', accountRev = 0, queuePlaylist = null;
  let search = { query: '', tracks: [], total: 0 }, lists = { items: [], more: true }, selected = null;
  let queue = [], at = -1, current = null, lyrics = [], activeLyric = -1, mode = 'order';
  const listeners = [];
  let menuButton = null, settingsButton = null, menuObserver = null, openAnimTimer = null;
  const aborter = new AbortController();

  function listen(el, event, fn, options) { el.addEventListener(event, fn, options); listeners.push(() => el.removeEventListener(event, fn, options)); }
  function node(tag, cls, txt) { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function button(txt, fn, cls = '') { const b = node('button', cls, txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function message(t = '', error = false) {
    $('.official-play').hidden = true;
    const el = $('.message');
    el.textContent = t;
    el.classList.toggle('error', error);
  }
  function clock(s) { s = Number(s); if (!Number.isFinite(s) || s < 0) return '0:00'; return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function image(el, url) {
    try {
      const u = new URL(url);
      if (!/^https?:$/.test(u.protocol)) throw 0;
      u.protocol = 'https:';
      el.src = u.href;
      el.hidden = false;
    } catch {
      el.removeAttribute('src');
      el.hidden = true;
    }
  }

  async function api(path, data = {}, retry = true) {
    const ctx = window.SillyTavern?.getContext?.();
    let headers = { 'Content-Type': 'application/json' };
    if (typeof ctx?.getRequestHeaders === 'function') headers = { ...ctx.getRequestHeaders(), ...headers };
    if (!Object.keys(headers).some(k => k.toLowerCase() === 'x-csrf-token')) {
      if (!csrf) {
        const r = await fetch('/csrf-token', { credentials: 'same-origin', signal: aborter.signal });
        if (r.ok) csrf = (await r.json()).token;
      }
      if (csrf) headers['X-CSRF-Token'] = csrf;
    }
    const res = await fetch('/api/plugins/taomini-music/' + path, {
      method: 'POST', headers, body: JSON.stringify(data),
      credentials: 'same-origin', signal: aborter.signal, cache: 'no-store', keepalive: path === 'listening'
    });
    if (res.status === 403 && retry) {
      csrf = null;
      if (!res.headers.get('content-type')?.includes('json')) return api(path, data, false);
    }
    let result;
    try { result = await res.json(); }
    catch { throw new Error(res.status === 404 ? '未安装或未启用余音服务端插件，请按 README 安装并重启酒馆。' : '酒馆服务返回 HTTP ' + res.status); }
    if (!res.ok) throw new Error(result.error || '请求失败 ' + res.status);
    return result;
  }

  function legacyPreferences() {
    try {
      const key = 'taomini-music-v1';
      const old = JSON.parse(localStorage.getItem(key) || '{}') || {};
      return {
        skinMode: localStorage.getItem(key + '-skin-mode') || old.skin,
        wallpaper: old.wallpaper,
        ball: old.ball,
        level: old.level,
        mode: old.mode,
      };
    } catch {
      return {};
    }
  }

  function applyPreferences(settings, moveBall) {
    pref = settings;
    if (!pref.syncListening) listenId = null;
    mode = pref.mode || 'order';
    applySkin();
    paintPlayer();
    if (moveBall && !drag) position(pref.ball?.x, pref.ball?.y, pref.ball?.dock);
    if (opened && tab === 'settings') renderView();
  }

  function loadPreferences() {
    if (!settingsLoad) {
      settingsLoad = (async () => {
        let { settings } = await api('settings');
        if (settings === null) {
          const patch = legacyPreferences();
          if (Object.values(patch).some(value => value !== undefined && value !== null)) {
            ({ settings } = await api('settings/save', { patch, migrate: true }));
          }
        }
        if (!dead) applyPreferences(settings || {}, true);
      })().catch(error => {
        settingsLoad = null;
        throw error;
      });
    }
    return settingsLoad;
  }

  function savePreferences(updates, success = '') {
    const task = settingsWrites.then(async () => {
      await loadPreferences();
      const patch = typeof updates === 'function' ? updates() : updates;
      const { settings } = await api('settings/save', { patch });
      if (!dead) {
        applyPreferences(settings, Object.hasOwn(patch, 'ball'));
        if (success) message(success);
      }
    });
    settingsWrites = task.catch(error => {
      if (!dead) {
        if (!drag) position(pref.ball?.x, pref.ball?.y, pref.ball?.dock);
        if (opened && tab === 'settings') renderView();
        message('保存设置失败：' + error.message, true);
      }
    });
    return settingsWrites;
  }

  // Ball positioning & dragging
  function position(x, y, dock = '') {
    const width = dock ? 18 : 36;
    x = Math.max(0, Math.min(window.innerWidth - width, Number.isFinite(x) ? x : window.innerWidth - 44));
    y = Math.max(0, Math.min(window.innerHeight - 36, Number.isFinite(y) ? y : window.innerHeight * 0.65));
    if (dock === 'left') x = 0;
    if (dock === 'right') x = Math.max(0, window.innerWidth - width);
    ball.classList.toggle('dock-left', dock === 'left');
    ball.classList.toggle('dock-right', dock === 'right');
    ball.style.left = x + 'px';
    ball.style.top = y + 'px';
    return { x, y, dock };
  }
  position(pref.ball?.x, pref.ball?.y, pref.ball?.dock);
  listen(window, 'resize', () => position(pref.ball?.x, pref.ball?.y, pref.ball?.dock));

  let drag = null, lastPointerAction = -Infinity;
  listen(ball, 'pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();
    const r = ball.getBoundingClientRect();
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, left: r.left, top: r.top, moved: false };
    try { ball.setPointerCapture(e.pointerId); } catch {}
  });
  listen(ball, 'pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 10) drag.moved = true;
    if (drag.moved) { e.stopPropagation(); position(drag.left + dx, drag.top + dy); }
  });
  function release(e, cancel = false) {
    if (!drag || e.pointerId !== drag.id) return;
    const moved = drag.moved;
    drag = null;
    e.stopPropagation();
    try { if (ball.hasPointerCapture(e.pointerId)) ball.releasePointerCapture(e.pointerId); } catch {}
    if (moved) {
      const r = ball.getBoundingClientRect();
      const ballPosition = position(r.left, r.top, r.left < 20 ? 'left' : window.innerWidth - r.right < 20 ? 'right' : '');
      void savePreferences({ ball: ballPosition });
    } else if (!cancel) {
      lastPointerAction = performance.now();
      void toggle();
    }
    if (moved) lastPointerAction = performance.now();
  }
  listen(ball, 'pointerup', e => release(e));
  listen(ball, 'pointercancel', e => release(e, true));
  listen(ball, 'click', e => {
    e.stopPropagation();
    e.preventDefault();
    if (performance.now() - lastPointerAction < 350) return;
    lastPointerAction = performance.now();
    void toggle();
  });

  function cancelQr() { qrRev++; clearTimeout(qrTimer); }

  async function toggle(force) {
    if (dead) return;
    const next = force ?? !opened;
    if (next === opened && (!next || panel.open)) return;
    opened = next;
    ball.setAttribute('aria-expanded', String(opened));
    clearTimeout(openAnimTimer);
    if (!opened) {
      cancelQr();
      panel.classList.remove('opening');
      if (panel.open && typeof panel.close === 'function') panel.close();
      panel.hidden = true;
      panel.style.setProperty('display', 'none', 'important');
      return;
    }
    void loadPreferences().catch(error => {
      if (opened && !dead) message('读取设置失败：' + error.message, true);
    });
    applySkin();
    panel.hidden = false;
    panel.style.setProperty('display', 'flex', 'important');
    panel.classList.remove('opening');
    void panel.offsetWidth;
    panel.classList.add('opening');
    openAnimTimer = setTimeout(() => panel.classList.remove('opening'), 720);

    try {
      if (typeof panel.showModal === 'function' && !panel.open) panel.showModal();
      else if (!panel.open) panel.setAttribute('open', '');
    } catch (e) {
      panel.setAttribute('open', '');
      console.warn('[余音] 原生弹窗不可用，使用固定面板', e);
    }
    try {
      if (profile) { render(); }
      else { renderLogin(); void refreshAccount(); }
    } catch (e) {
      body.textContent = '播放器界面初始化失败：' + e.message;
      console.error('[余音]', e);
    }
    requestAnimationFrame(() => {
      if (!opened || dead) return;
      const b = panel.getBoundingClientRect();
      const css = getComputedStyle(panel);
      if (b.width < 10 || b.height < 10 || css.visibility === 'hidden') {
        panel.style.setProperty('visibility', 'visible', 'important');
        panel.style.setProperty('width', 'min(368px,89vw)', 'important');
        panel.style.setProperty('height', 'min(620px,80dvh)', 'important');
      }
    });
  }

  // Header switch explicitly chooses a persistent manual theme.
  listen(document, 'visibilitychange', syncTimedSkin);
  listen(window, 'focus', syncTimedSkin);
  listen($('.theme-toggle'), 'click', () => {
    void savePreferences(() => ({ skinMode: getSkin() === 'astrolabe' ? 'paper' : 'astrolabe' }));
  });

  listen($('.close'), 'click', () => toggle(false));
  listen(panel, 'cancel', e => { e.preventDefault(); void toggle(false); });
  listen(panel, 'click', e => {
    if (e.target !== panel) return;
    const r = panel.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) void toggle(false);
  });

  async function refreshAccount() {
    message('正在连接本地网易云…');
    try {
      profile = (await api('status')).profile;
      if (dead || !opened) return;
      message();
      render();
    } catch (e) {
      if (dead || !opened) return;
      renderLogin(e.message);
      message(e.message, true);
    }
  }

  function sectionHeader(roman, title, en) {
    const h = node('div', 'section-head');
    h.append(node('span', 'roman', roman), node('span', 'title', title), node('span', 'rule'), node('span', 'en', en));
    return h;
  }

  function renderLogin(error = '') {
    $('.nav').hidden = true;
    $('.player').hidden = true;
    $('.settings-entry').hidden = true;
    $('.back').hidden = true;
    panel.dataset.page = 'login';
    $('.head-vol').textContent = '[ 00* ]';
    $('.head strong').textContent = '余音 · ECHO';
    $('.account').textContent = '未登录';
    body.replaceChildren();

    const box = node('div', 'login');
    box.append(
      node('div', 'login-eyebrow', '[ VIENS PAR ICI — 01 / ∞ ]'),
      node('h3', '', '由你而始 · 余音'),
      node('p', 'login-sub', 'Every melody leaves us altered.'),
      node('p', 'small', '使用网易云 App 扫码确认，登录凭证仅保存在本地酒馆服务端。')
    );

    const frame = node('div', 'qr-frame');
    frame.hidden = true;
    const q = node('img');
    q.alt = '网易云登录二维码';
    frame.append(q);

    const status = node('p', 'small', error || '点击下方按钮生成二维码');
    const start = button('获取登录二维码', async () => {
      cancelQr();
      const rev = qrRev;
      start.disabled = true;
      frame.hidden = true;
      status.textContent = '正在生成二维码…';
      try {
        const d = await api('qr/start');
        if (rev !== qrRev || dead || !opened) return;
        q.src = d.image;
        frame.hidden = false;
        status.textContent = '等待扫码；扫码后请在网易云 App 确认';
        let attempts = 0;
        const poll = async () => {
          if (rev !== qrRev || dead || !opened) return;
          try {
            const x = await api('qr/check');
            if (rev !== qrRev || dead || !opened) return;
            if (x.code === 803) { cancelQr(); await refreshAccount(); return; }
            if (x.code === 800 || ++attempts > 60) {
              status.textContent = '二维码已过期，请重新获取';
              start.disabled = false;
              return;
            }
            status.textContent = x.code === 802 ? '已扫码，等待手机确认' : '等待扫码';
            qrTimer = setTimeout(poll, 3000);
          } catch (e) {
            if (rev !== qrRev || dead) return;
            status.textContent = e.message;
            start.disabled = false;
          }
        };
        qrTimer = setTimeout(poll, 3000);
      } catch (e) {
        if (rev === qrRev) { status.textContent = e.message; start.disabled = false; }
      }
    }, 'primary');

    box.append(start, frame, status, node('p', 'small', '同一台手机可截图二维码，在网易云扫一扫中从相册识别；若不支持，请使用另一块屏幕扫码。'));
    body.append(box);
  }

  function render() {
    if (!profile) { renderLogin(); return; }
    $('.account').textContent = profile.name;
    $('.nav').hidden = false;
    $('.player').hidden = false;
    renderView();
  }

  function switchTab(t) {
    if (['home', 'search', 'lists'].includes(tab)) returnTab = tab;
    if (t === 'lists' && tab !== 'lists' && selected && listReturn === 'home') selected = null;
    tab = t;
    viewRev++;
    renderView();
  }

  listen($('.settings-entry'), 'click', () => switchTab('settings'));
  listen($('.back'), 'click', () => {
    if (officialFrame) {
      officialFrame.remove();
      officialFrame = null;
      renderView();
      return;
    }
    if (tab === 'lists' && selected) {
      selected = null;
      viewRev++;
      tab = listReturn;
      renderView();
      return;
    }
    switchTab(tab === 'lyrics' ? 'now' : returnTab);
  });
  listen($('.playing-info'), 'click', () => switchTab('now'));
  listen($('.playing-info'), 'keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); switchTab('now'); } });
  listen($('.mini-play'), 'click', () => $('.play').click());
  listen($('.mini-queue'), 'click', () => switchTab('queue'));
  for (const b of root.querySelectorAll('[data-tab]')) listen(b, 'click', () => switchTab(b.dataset.tab));

  const TAB_META = {
    home: ['VOL.01', '余音 · 推荐'],
    search: ['VOL.02', '检索 · Search'],
    lists: ['VOL.03', '收藏 · Archive'],
    queue: ['LIST*', '播放队列'],
    now: ['NOW*', '正在播放'],
    lyrics: ['TEXT*', '词页 · Lyrics'],
    settings: ['PREF*', '外观与设置']
  };

  let officialFrame = null;
  listen($('.official-play'), 'click', () => {
    const songId = current?.id;
    if (!/^\d{1,20}$/.test(songId || '')) return;
    playRev++;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    message();
    const frame = node('iframe', 'official-frame');
    frame.title = '网易云音乐官方播放器';
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms');
    frame.setAttribute('allow', 'autoplay');
    frame.src = 'https://music.163.com/m/song?id=' + songId;
    officialFrame = frame;
    body.after(frame);
    renderView();
  });

  function renderView() {
    if (!profile) return;
    const official = Boolean(officialFrame);
    const back = $('.back');
    const backLabel = official ? '停止网页播放并返回' : '返回';
    back.setAttribute('aria-label', backLabel);
    back.title = backLabel;
    body.hidden = official;
    $('.nav').hidden = official;
    $('.player').hidden = official;
    if (official) {
      panel.dataset.page = 'official';
      $('.settings-entry').hidden = true;
      back.hidden = false;
      $('.head-vol').textContent = 'WEB*';
      $('.head strong').textContent = '网易云网页播放';
      return;
    }
    panel.dataset.page = tab;
    $('.settings-entry').hidden = tab === 'settings' || tab === 'now' || tab === 'lyrics';
    $('.back').hidden = ['home', 'search'].includes(tab) || (tab === 'lists' && !selected);
    const [vol, title] = TAB_META[tab] || ['VOL.01', '余音'];
    $('.head-vol').textContent = vol;
    $('.head strong').textContent = title;
    for (const b of root.querySelectorAll('[data-tab]')) b.classList.toggle('active', b.dataset.tab === tab);
    body.replaceChildren();
    if (tab === 'home') renderHome();
    else if (tab === 'now') renderNow();
    else if (tab === 'search') renderSearch();
    else if (tab === 'lists') renderLists();
    else if (tab === 'queue') {
      body.append(node('p', 'meta-tag queue-count', '[ ' + pad2(queue.length) + ' TRACKS · 点击切歌 ]'));
      renderTracks(body, queue);
    }
    else if (tab === 'lyrics') renderLyrics();
    else if (tab === 'settings') renderSettings();
  }

  function openList(p) {
    listReturn = tab === 'home' ? 'home' : 'lists';
    if (tab !== 'lists') returnTab = tab;
    tab = 'lists';
    viewRev++;
    selected = { ...p, tracks: [], offset: 0, more: true, revision: accountRev };
    renderView();
    void loadPlaylist(selected);
  }

  async function loadRecommendations() {
    if (recommendLoading) return;
    const rev = accountRev;
    recommendLoading = true;
    recommendError = '';
    try {
      const result = await api('recommend');
      if (rev === accountRev && !dead) recommendations = result;
    } catch (e) {
      if (rev === accountRev) recommendError = e.message;
    } finally {
      if (rev === accountRev) {
        recommendLoading = false;
        if (opened && tab === 'home' && !dead) renderView();
      }
    }
  }

  function renderHome() {
    const nowDate = new Date();
    const dateStr = nowDate.getFullYear() + '.' + pad2(nowDate.getMonth() + 1) + '.' + pad2(nowDate.getDate());
    const banner = node('div', 'home-banner');
    const bMain = node('div', 'home-banner-main');
    bMain.append(document.createTextNode('由你而始'), node('em', '', 'COME AS YOU ARE'));
    const bMeta = node('div', 'home-banner-meta');
    bMeta.innerHTML = '<span>' + dateStr + '</span><br><b>[ 01 / ∞ ]</b>';
    banner.append(bMain, bMeta);
    body.append(banner);

    const tiles = node('div', 'home-tiles');
    const daily = button('', () => {
      if (recommendations?.tracks?.length) {
        queuePlaylist = null;
        queue = recommendations.tracks.slice();
        void playAt(0);
        switchTab('now');
      } else if (!recommendLoading) {
        void loadRecommendations();
      }
    }, 'tile');
    const dTop = node('div', 'tile-top');
    dTop.innerHTML = '<span>[ 01* ]</span><span class="arrow">↗</span>';
    daily.append(dTop, node('strong', '', '每日推荐'), node('small', '', 'Daily Prelude · 今日序曲'));

    const my = button('', () => switchTab('lists'), 'tile');
    const mTop = node('div', 'tile-top');
    mTop.innerHTML = '<span>[ 02* ]</span><span class="arrow">↗</span>';
    my.append(mTop, node('strong', '', '我的歌单'), node('small', '', 'Archive · 私人收藏'));

    tiles.append(daily, my);
    body.append(tiles);

    if (!recommendations && !recommendError && !recommendLoading) void loadRecommendations();
    if (recommendLoading) body.append(node('p', 'small', '正在读取网易云推荐…'));
    if (recommendError) {
      body.append(node('p', 'small', recommendError), button('重新读取推荐', () => { recommendError = ''; void loadRecommendations(); renderView(); }, 'primary'));
      return;
    }
    if (!recommendations) return;

    if (recommendations.playlists?.length) {
      body.append(sectionHeader('I.', '推荐歌单', 'CURATED'));
      const shelf = node('div', 'shelf');
      recommendations.playlists.forEach((p, idx) => {
        const b = button('', () => openList(p));
        const frame = node('div', 'shelf-frame');
        const img = node('img');
        image(img, p.cover);
        frame.append(img, node('span', 'shelf-idx', pad2(idx + 1)));
        b.append(frame, node('div', 'shelf-title', p.name));
        shelf.append(b);
      });
      body.append(shelf);
    }

    body.append(sectionHeader('II.', '每日推荐', 'DAILY'));
    renderTracks(body, recommendations.tracks || []);
  }

  function renderNow() {
    if (!current) {
      const empty = node('div', 'login');
      empty.append(
        node('div', 'login-eyebrow', '[ SILENT FALL ]'),
        node('p', 'small', '此刻尚未播放乐曲'),
        button('前往检索', () => switchTab('search'), 'primary')
      );
      body.append(empty);
      return;
    }

    const idxLabel = node('div', 'now-index');
    const posStr = at >= 0 && queue.length ? pad2(at + 1) + ' / ' + pad2(queue.length) : '01 / 01';
    idxLabel.innerHTML = '[ <b>' + posStr + '*</b> · CHRONICLE ]';
    body.append(idxLabel);

    const stage = node('div', 'record-stage');

    // Geometric Astrolabe + Klein-Blue/Silver Plumb Line SVG
    const isPlaying = !audio.paused;
    const geo = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    geo.setAttribute('viewBox', '0 0 240 240');
    geo.setAttribute('class', 'stage-geo' + (isPlaying ? ' playing' : ''));
    geo.innerHTML = [
      // Outer rotating fine astrolabe ring with Roman numerals & orbital chevrons
      '<g class="astro-ring" fill="none">',
        '<circle cx="120" cy="120" r="108" stroke="var(--line-strong)" stroke-width="0.7" stroke-dasharray="2.5 5"/>',
        '<circle cx="120" cy="120" r="95" stroke="var(--line)" stroke-width="0.65"/>',
        '<polygon points="120,25 202,168 38,168" stroke="var(--line)" stroke-width="0.55" opacity="0.65"/>',
        // Four cardinal hairline ticks
        '<path d="M120 8v7M120 225v7M8 120h7M225 120h7" stroke="var(--accent)" stroke-width="0.9"/>',
        // Minimalist orbiting swallow silhouettes & accent node (Figs 1 & 7)
        '<path d="M188 46 Q195 39 203 44 Q196 45 193 51 Q193 46 188 46 Z" fill="var(--accent)"/>',
        '<path d="M51 193 Q44 200 36 195 Q43 194 46 188 Q46 193 51 193 Z" fill="var(--accent)" opacity="0.72"/>',
        '<circle cx="44" cy="44" r="1.8" fill="var(--fg)" opacity="0.5"/>',
        // Subtle Roman numerals
        '<g fill="var(--faint)" font-family="Georgia,serif" font-size="7.5" text-anchor="middle">',
          '<text x="120" y="21">XII</text><text x="220" y="123">III</text>',
          '<text x="120" y="224">VI</text><text x="20" y="123">IX</text>',
        '</g>',
      '</g>',
      // Static editorial arc & vertical Klein-blue/silver plumb line (Figs 4-7)
      '<path d="M16 140 Q 120 178 224 108" fill="none" stroke="var(--line-strong)" stroke-width="0.8" opacity="0.55"/>',
      '<g class="plumb-drop">',
        '<line x1="120" y1="196" x2="120" y2="236" stroke="var(--accent)" stroke-width="0.85"/>',
        '<circle cx="120" cy="210" r="2.1" fill="var(--accent)"/>',
        '<path d="M117.5 230 L120 237 L122.5 230" fill="none" stroke="var(--accent)" stroke-width="0.9"/>',
      '</g>'
    ].join('');
    stage.append(geo);

    const disc = node('div', 'record' + (isPlaying ? ' playing' : ''));
    const cover = node('img');
    image(cover, current.cover);
    disc.append(cover);
    stage.append(disc);

    // Delicate geometric meridian needle
    const needle = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    needle.setAttribute('viewBox', '0 0 80 110');
    needle.setAttribute('class', 'record-needle' + (isPlaying ? ' playing' : ''));
    needle.innerHTML = [
      '<circle cx="64" cy="12" r="5" fill="var(--bg)" stroke="var(--line-strong)" stroke-width="1.2"/>',
      '<circle cx="64" cy="12" r="2" fill="var(--accent)"/>',
      '<path d="M64 17 L44 74 L26 94" fill="none" stroke="var(--fg)" stroke-width="1.35" stroke-linecap="round"/>',
      '<polygon points="26,94 31,87 23,89" fill="var(--accent)"/>'
    ].join('');
    stage.append(needle);

    body.append(
      stage,
      node('div', 'now-title', current.name),
      node('div', 'now-artist', current.artist || 'Unknown Artist'),
      button('词页 · Lyrics ↗', () => switchTab('lyrics'), 'now-switch')
    );
  }

  function trackRow(t, collection, i) {
    const isCur = current?.id === t.id;
    const b = node('button', 'item' + (isCur ? ' current' : ''));
    b.type = 'button';
    const idx = node('span', 'item-idx', isCur ? '●' : pad2(i + 1));
    const words = node('span', 'words');
    const name = node('span', 'name', t.name);
    if (t.fee === 1 || t.fee === 4) name.append(node('span', 'vip', 'VIP'));
    words.append(name, node('span', 'sub', [t.artist, t.album].filter(Boolean).join(' · ')));
    const cover = node('img', 'song-art');
    cover.loading = 'lazy';
    cover.decoding = 'async';
    image(cover, t.cover);
    b.append(idx, cover, words, node('span', 'duration', clock(t.duration / 1000)));
    b.addEventListener('click', () => {
      if (collection === selected?.tracks) {
        playPlaylist(selected, i);
        return;
      }
      if (collection !== queue) {
        queuePlaylist = null;
        queue = collection.slice();
      }
      void playAt(i);
    });
    return b;
  }

  function renderTracks(parent, songs) {
    const list = node('div', 'list');
    songs.forEach((t, i) => list.append(trackRow(t, songs, i)));
    parent.append(list);
    if (!songs.length) parent.append(node('p', 'small tracks-empty', '暂无歌曲'));
  }

  function renderSearch() {
    const f = node('form', 'search');
    const input = node('input');
    input.placeholder = '输入歌名、歌手或专辑…';
    input.value = search.query;
    input.required = true;
    input.maxLength = 120;
    const submit = node('button', 'primary', '检索');
    submit.type = 'submit';
    f.append(input, submit);
    body.append(f);
    f.addEventListener('submit', e => { e.preventDefault(); void find(input.value.trim(), false); });

    if (search.query) {
      body.append(node('p', 'meta-tag', '[ ' + search.tracks.length + ' / ' + search.total + ' RESULTS ]'));
      renderTracks(body, search.tracks);
      if (search.tracks.length < search.total) {
        body.append(button('加载更多曲目 ↘', () => find(search.query, true), 'more'));
      }
    } else {
      body.append(node('p', 'small', '支持网易云曲库关键词搜索；点击任意曲目即刻加入队列播放。'));
    }
  }

  async function find(q, more) {
    if (!q) return;
    const rev = ++viewRev;
    message('检索中…');
    try {
      const d = await api('search', { query: q, offset: more ? search.tracks.length : 0 });
      if (rev !== viewRev || dead) return;
      search = { query: q, tracks: more ? [...search.tracks, ...d.tracks] : d.tracks, total: d.total };
      renderView();
      message();
    } catch (e) {
      if (rev === viewRev) message(e.message, true);
    }
  }

  function renderLists() {
    if (selected) {
      const row = node('div', 'crumb');
      row.append(
        button('‹ 返回', () => { selected = null; viewRev++; tab = listReturn; renderView(); }),
        node('span', '', selected.name)
      );
      body.append(row);

      const metaBar = node('div', 'playlist-meta-bar');
      const count = node('span', 'meta-tag playlist-count');
      const all = button('播放全部', () => {
        playPlaylist(selected, 0, true);
        switchTab('now');
      }, 'primary playlist-play-all');
      const refresh = button('刷新曲目', () => refreshPlaylist(selected), 'primary playlist-refresh');
      metaBar.append(count, all, refresh);
      body.append(metaBar);

      renderTracks(body, selected.tracks);
      body.append(button('加载更多歌曲 ↘', () => loadPlaylist(selected), 'more playlist-more'));
      updatePlaylistView(selected);
      return;
    }

    const card = node('div', 'profile-card');
    const ring = node('div', 'avatar-ring');
    const avatar = node('img');
    image(avatar, profile.avatar);
    ring.append(avatar);
    card.append(ring, node('strong', '', profile.name));
    const actions = node('div', 'profile-actions');
    actions.append(button('外观与设置', () => switchTab('settings')), button('刷新歌单', () => loadLists(false)));
    card.append(actions);
    body.append(card, sectionHeader('III.', '创建与收藏', 'ARCHIVE'));

    if (!lists.items.length) {
      if (!listLoading && !listLoaded) void loadLists(false);
      body.append(node('p', 'small', listLoading ? '正在读取歌单…' : '暂无歌单'), button('读取我的歌单', () => loadLists(false), 'primary'));
      return;
    }

    const listEl = node('div', 'list');
    lists.items.forEach((p, idx) => {
      const b = node('button', 'item');
      b.type = 'button';
      const im = node('img');
      image(im, p.cover);
      const words = node('span', 'words');
      words.append(node('span', 'name', p.name), node('span', 'sub', p.count + ' 首 · PLAYLIST'));
      b.append(node('span', 'item-idx', pad2(idx + 1)), im, words, node('span', 'duration', '↗'));
      b.addEventListener('click', () => openList(p));
      listEl.append(b);
    });
    body.append(listEl);

    if (lists.more) body.append(button('加载更多歌单 ↘', () => loadLists(true), 'more'));
    body.append(button('刷新歌单列表', () => loadLists(false), 'more'));
  }

  async function loadLists(more) {
    if (listLoading) return;
    listLoading = true;
    const rev = accountRev;
    message('读取歌单…');
    try {
      const d = await api('playlists', { offset: more ? lists.items.length : 0 });
      if (rev !== accountRev || dead) return;
      lists = { items: more ? [...lists.items, ...d.playlists] : d.playlists, more: d.more };
      listLoaded = true;
      message();
    } catch (e) {
      if (rev === accountRev) { listLoaded = true; message(e.message, true); }
    } finally {
      if (rev === accountRev) {
        listLoading = false;
        if (opened && tab === 'lists' && !selected) renderView();
      }
    }
  }

  function updatePlaylistView(p) {
    if (!opened || officialFrame) return;
    const viewingPlaylist = tab === 'lists' && selected === p;
    if (!viewingPlaylist && !(tab === 'queue' && queue === p.tracks)) return;
    const list = body.querySelector('.list');
    if (list) {
      const rows = document.createDocumentFragment();
      for (let i = list.childElementCount; i < p.tracks.length; i++) {
        rows.append(trackRow(p.tracks[i], p.tracks, i));
      }
      list.append(rows);
      if (p.tracks.length) body.querySelector('.tracks-empty')?.remove();
    }
    if (viewingPlaylist) {
      body.querySelector('.playlist-count').textContent = '[ ' + p.tracks.length + ' / ' + p.count + ' ]';
      body.querySelector('.playlist-play-all').hidden = !p.tracks.length;
      const refresh = body.querySelector('.playlist-refresh');
      refresh.disabled = Boolean(p.pending || p.refreshing);
      refresh.textContent = p.refreshing ? '正在刷新…' : '刷新曲目';
      const more = body.querySelector('.playlist-more');
      more.hidden = !p.more;
      more.disabled = Boolean(p.pending || p.refreshing);
      more.textContent = p.pending ? '正在加载…' : p.failed ? '加载失败，点击重试' : '加载更多歌曲 ↘';
    } else {
      body.querySelector('.queue-count').textContent = '[ ' + pad2(queue.length) + ' TRACKS · 点击切歌 ]';
    }
  }

  function nextPlaylistPage(p, refresh = false) {
    if (p.pending) return p.pending;
    p.failed = false;
    const task = (async () => {
      const offset = p.offset;
      const data = await api('playlist', {
        id: p.id, offset, limit: offset ? 250 : 100,
        restore: !offset && !refresh, refresh, snapshot: p.snapshot,
      });
      if (dead || p.revision !== accountRev) return;
      p.tracks.push(...data.tracks);
      p.offset = data.nextOffset ?? data.offset + data.limit;
      p.count = data.total ?? p.count;
      p.snapshot = data.snapshot;
      p.more = p.offset > offset && (data.more ?? (data.tracks.length === data.limit && (!p.count || p.offset < p.count)));
    })().catch(error => {
      p.failed = true;
      throw error;
    }).finally(() => {
      p.pending = null;
      if (!dead && p.revision === accountRev) updatePlaylistView(p);
    });
    p.pending = task;
    updatePlaylistView(p);
    return task;
  }

  function loadPlaylist(p) {
    if (!p?.more || p.pending || p.refreshing) return;
    void nextPlaylistPage(p).catch(() => {});
  }

  async function refreshPlaylist(p) {
    if (!p || p.pending || p.refreshing) return;
    p.refreshing = true;
    updatePlaylistView(p);
    const updated = { id: p.id, name: p.name, count: p.count, tracks: [], offset: 0, more: true, revision: p.revision };
    try {
      await nextPlaylistPage(updated, true);
      if (!dead && selected === p && p.revision === accountRev) {
        selected = updated;
        if (opened && tab === 'lists') {
          renderView();
          body.scrollTop = 0;
        }
      }
    } catch (error) {
      if (!dead && selected === p && p.revision === accountRev) message('刷新歌单失败：' + error.message, true);
    } finally {
      p.refreshing = false;
      if (!dead && p.revision === accountRev) updatePlaylistView(p);
    }
  }

  listen(body, 'scroll', () => {
    const p = selected;
    if (tab === 'lists' && p?.more && !p.failed &&
        body.scrollHeight - body.scrollTop - body.clientHeight < body.clientHeight) loadPlaylist(p);
  }, { passive: true });

  async function fillPlaylist(p) {
    if (p.filling) return;
    p.filling = true;
    try {
      while (!dead && p.revision === accountRev && queue === p.tracks && p.more) await nextPlaylistPage(p);
    } catch (error) {
      if (!dead && queue === p.tracks && !$('.message').classList.contains('error')) {
        message('歌单后续加载失败：' + error.message, true);
      }
    } finally {
      p.filling = false;
    }
  }

  function playPlaylist(p, index, fill = false) {
    if (!p?.tracks[index]) return;
    queuePlaylist = p;
    queue = p.tracks;
    void playAt(index);
    if (fill) void fillPlaylist(p);
  }

  function parseLyrics(raw) {
    const out = [];
    for (const line of String(raw || '').split(/\r?\n/)) {
      const matches = [...line.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
      for (const m of matches) {
        out.push({ time: Number(m[1]) * 60 + Number(m[2]), text: line.replace(/\[[^\]]+\]/g, '').trim() });
      }
    }
    return out.sort((a, b) => a.time - b.time);
  }

  function renderLyrics() {
    if (current) {
      const head = node('div', 'lyrics-head');
      head.title = '返回唱片页';
      head.addEventListener('click', () => switchTab('now'));
      const cover = node('img', 'lyrics-cover');
      image(cover, current.cover);
      const meta = node('div', 'lyrics-meta');
      meta.append(node('div', 'lyrics-heading', current.name), node('div', 'lyrics-sub', current.artist || ''));
      head.append(cover, meta);
      body.append(head);
    }
    const box = node('div', 'lyrics');
    if (!lyrics.length) {
      box.textContent = '暂无歌词';
    } else {
      lyrics.forEach((l, i) => {
        const d = node('div', i === activeLyric ? 'now' : '', l.text);
        d.dataset.line = String(i);
        d.addEventListener('click', () => { if (Number.isFinite(audio.duration)) audio.currentTime = l.time; });
        box.append(d);
      });
    }
    body.append(box);
  }

  function renderSettings() {
    const box = node('div', 'settings');
    const wallpaper = node('input', 'wallpaper-file');
    wallpaper.type = 'file';
    wallpaper.accept = 'image/*';
    wallpaper.addEventListener('change', async () => {
      const f = wallpaper.files?.[0];
      if (!f) return;
      let url;
      try {
        url = URL.createObjectURL(f);
        const im = new Image();
        im.src = url;
        await im.decode();
        const ratio = Math.min(1, 1200 / Math.max(im.width, im.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(im.width * ratio));
        canvas.height = Math.max(1, Math.round(im.height * ratio));
        canvas.getContext('2d').drawImage(im, 0, 0, canvas.width, canvas.height);
        const data = canvas.toDataURL('image/jpeg', 0.82);
        await savePreferences({ wallpaper: data }, '背景已保存');
      } catch (e) {
        message('无法保存背景：' + e.message, true);
      } finally {
        if (url) URL.revokeObjectURL(url);
      }
    });

    const skin = node('select');
    for (const [v, t] of [
      ['auto', '自动日夜 · 06:00–18:00 白天'],
      ['paper', '纸本 · 克莱因蓝（固定白天）'],
      ['astrolabe', '暗夜 · 雾面星盘（固定夜间）'],
      ['tavern', '跟随酒馆主题（构成版）'],
      ['netease', '复古红纸（构成版）']
    ]) {
      const o = node('option', '', t);
      o.value = v;
      skin.append(o);
    }
    skin.value = pref.skinMode || 'auto';
    skin.addEventListener('change', () => void savePreferences({ skinMode: skin.value }));

    const sync = node('input');
    sync.type = 'checkbox';
    sync.checked = pref.syncListening === true;
    sync.addEventListener('change', () => void savePreferences({ syncListening: sync.checked }));
    const syncLabel = node('label');
    syncLabel.append(sync, document.createTextNode(' 同步听歌记录到网易云'));
    const level = node('select');
    for (const [v, t] of [['standard', '标准'], ['higher', '较高'], ['exhigh', '极高'], ['lossless', '无损']]) {
      const o = node('option', '', t);
      o.value = v;
      level.append(o);
    }
    level.value = pref.level || 'standard';
    level.addEventListener('change', () => void savePreferences({ level: level.value }));

    box.append(
      node('p', 'meta-tag', '[ ACCOUNT · ' + profile.name + ' ]'),
      node('label', '', '播放器主题（顶栏 ◐ 手动切换；在此恢复自动日夜）'),
      skin,
      node('label', '', '自定义背景图'),
      wallpaper,
      button('移除自定义背景', () => savePreferences({ wallpaper: null }, '已恢复主题底纹'), 'primary'),
      node('div', 'settings-divider'),
      node('label', '', '播放音质（取决于账号权限）'),
      level,
      syncLabel,
      node('p', 'small', '开启后从下一首开始，按实际播放时长同步。'),
      button('退出网易云登录', async () => {
        try {
          await finishListening(false);
          await api('logout');
          accountRev++; playRev++; viewRev++;
          audio.pause(); audio.removeAttribute('src'); audio.load();
          profile = null; queue = []; at = -1; current = null; lyrics = [];
          search = { query: '', tracks: [], total: 0 };
          lists = { items: [], more: true };
          selected = null; recommendations = null; recommendError = ''; recommendLoading = false;
          listLoaded = false; listLoading = false; queuePlaylist = null;
          tab = 'home';
          paintPlayer();
          renderLogin();
          message('已退出本地登录');
        } catch (e) {
          message(e.message, true);
        }
      }, 'primary')
    );
    body.append(box);
  }

  function paintPlayer() {
    const t = current;
    const isPlaying = !audio.paused;
    $('.trackinfo strong').textContent = t?.name || '还没有播放歌曲';
    $('.trackinfo small').textContent = t?.artist || 'Select a melody';
    image($('.cover'), t?.cover);
    const playIcon = isPlaying ? ICONS.pause : ICONS.play;
    $('.play').innerHTML = playIcon;
    $('.mini-play').innerHTML = playIcon;
    for (const el of root.querySelectorAll('.record,.record-needle,.stage-geo,.mini-disc')) {
      el.classList.toggle('playing', isPlaying);
    }
    ball.classList.toggle('playing', isPlaying);
    $('.mode').textContent = { order: '顺序', list: '列表', one: '单曲', shuffle: '随机' }[mode] || '顺序';
  }

  let startingAudio = 0, listenId = null;

  function finishListening(ended) {
    const ticket = listenId;
    listenId = null;
    if (!ticket || !pref.syncListening) return;
    let elapsed = 0;
    const ranges = audio.played;
    for (let i = 0; i < ranges.length; i++) elapsed += ranges.end(i) - ranges.start(i);
    const seconds = Math.floor(elapsed);
    if (seconds < 1) return;
    return api('listening', { ticket, seconds, ended }).catch(error => {
      console.warn('[余音] 听歌记录未同步：' + error.message);
    });
  }

  listen(window, 'pagehide', event => {
    if (!event.persisted) void finishListening(false);
  });

  async function reportMediaError(rev) {
    const source = audio.getAttribute('src');
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    paintPlayer();
    let detail = '音频加载失败，请点击播放重试';
    let cdnRefused = false;
    if (source?.startsWith('/api/plugins/taomini-music/audio/')) {
      try {
        const res = await fetch(source, {
          headers: { Range: 'bytes=0-0' },
          signal: aborter.signal,
          cache: 'no-store',
        });
        if (!res.ok && res.headers.get('content-type')?.includes('application/json')) {
          detail = (await res.json()).error || detail;
          cdnRefused = res.status === 403 && detail.startsWith('网易云音频 CDN');
        } else {
          await res.body?.cancel();
        }
      } catch {}
    }
    if (rev === playRev && !dead && !audio.getAttribute('src')) {
      message(detail, true);
      $('.official-play').hidden = !cdnRefused;
    }
  }

  async function playAt(i) {
    if (i < 0 || i >= queue.length) return;
    void finishListening(false);
    const rev = ++playRev;
    startingAudio = rev;
    at = i;
    current = queue[i];
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    lyrics = [];
    activeLyric = -1;
    paintPlayer();
    if (opened && (tab === 'lyrics' || tab === 'now' || tab === 'queue')) renderView();
    message('正在获取播放地址…');
    try {
      const d = await api('play', { id: current.id });
      if (rev !== playRev || dead) return;
      listenId = d.listenId || null;
      audio.src = d.url;
      await audio.play();
      if (rev !== playRev) return;
      message('');
      paintPlayer();
    } catch (e) {
      if (rev === playRev && !dead) {
        if (e.name === 'NotAllowedError') {
          message('浏览器阻止自动播放，请点击播放键', true);
        } else if (audio.getAttribute('src')) {
          void reportMediaError(rev);
        } else if (e.name !== 'AbortError') {
          message(e.message, true);
        }
        paintPlayer();
      }
    } finally {
      if (startingAudio === rev) startingAudio = 0;
    }
    if (rev !== playRev || dead) return;
    try {
      const d = await api('lyric', { id: current.id });
      if (rev !== playRev || dead) return;
      lyrics = parseLyrics(d.lyric);
      if (opened && tab === 'lyrics') renderView();
    } catch {}
  }

  async function step(dir, automatic = false) {
    if (!queue.length) return;
    if (mode === 'one' && automatic) {
      audio.currentTime = 0;
      void audio.play().catch(e => message(e.message, true));
      return;
    }
    const p = queuePlaylist;
    if (dir > 0 && mode !== 'shuffle' && at === queue.length - 1 && p?.more) {
      const rev = playRev;
      try {
        while (p.more && rev === playRev && queue === p.tracks && at === queue.length - 1) {
          await nextPlaylistPage(p);
        }
      } catch (error) {
        if (rev === playRev && queue === p.tracks) message('读取下一首失败：' + error.message, true);
        return;
      }
      if (dead || rev !== playRev || queue !== p.tracks) return;
    }
    let i = at + dir;
    if (mode === 'shuffle' && queue.length > 1) i = (at + 1 + Math.floor(Math.random() * (queue.length - 1))) % queue.length;
    else if (mode === 'list' || !automatic) i = (i + queue.length) % queue.length;
    if (i >= 0 && i < queue.length) void playAt(i);
  }

  listen($('.prev'), 'click', () => step(-1));
  listen($('.next'), 'click', () => step(1));
  listen($('.queue-button'), 'click', () => switchTab('queue'));
  listen($('.mode'), 'click', () => {
    const a = ['order', 'list', 'one', 'shuffle'];
    void savePreferences(() => ({ mode: a[(a.indexOf(mode) + 1) % a.length] }));
  });
  listen($('.play'), 'click', () => {
    if (!current) { if (queue.length) void playAt(0); return; }
    if (!audio.src) { void playAt(at); return; }
    if (!audio.paused) { audio.pause(); return; }
    const rev = playRev;
    void audio.play().then(() => {
      if (rev === playRev) message();
    }).catch(e => {
      if (rev === playRev && e.name !== 'AbortError') message(e.message, true);
    });
  });

  listen(audio, 'play', paintPlayer);
  listen(audio, 'pause', paintPlayer);
  listen(audio, 'ended', () => {
    void finishListening(true);
    step(1, true);
  });
  listen(audio, 'error', () => {
    if (audio.getAttribute('src') && startingAudio !== playRev) void reportMediaError(playRev);
  });
  listen(audio, 'loadedmetadata', () => {
    if (current?.duration > 60000 && Number.isFinite(audio.duration) && audio.duration * 1000 < current.duration - 15000) {
      listenId = null;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      message('实际音频明显短于原曲，已停止试听片段。', true);
    }
  });
  listen(audio, 'timeupdate', () => {
    const t = audio.currentTime, d = audio.duration;
    $('.elapsed').textContent = clock(t);
    $('.duration-total').textContent = clock(d);
    const val = Number.isFinite(d) && d > 0 ? String(Math.round(t / d * 1000)) : '0';
    const seek = $('.seek');
    seek.value = val;
    seek.style.setProperty('--progress', Number(val) / 10 + '%');
    if (opened && tab === 'lyrics' && lyrics.length) {
      let i = lyrics.findIndex(x => x.time > t) - 1;
      if (i === -2) i = lyrics.length - 1;
      if (i !== activeLyric) {
        activeLyric = i;
        for (const el of body.querySelectorAll('[data-line]')) el.classList.toggle('now', Number(el.dataset.line) === i);
        body.querySelector('[data-line="' + i + '"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }
  });
  listen($('.seek'), 'input', () => {
    if (Number.isFinite(audio.duration)) audio.currentTime = audio.duration * Number($('.seek').value) / 1000;
  });

  function addEntries() {
    if (dead) return;
    const menu = document.querySelector('#extensionsMenu');
    if (menu && !menuButton?.isConnected) {
      menuButton = node('div', 'list-group-item flex-container flexGap5 interactable', '♫ 桃桃 · 余音');
      menuButton.id = 'taomini-music-menu';
      menuButton.tabIndex = 0;
      menuButton.setAttribute('role', 'button');
      menuButton.addEventListener('click', e => { e.stopPropagation(); lastPointerAction = performance.now(); void toggle(true); });
      menuButton.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); void toggle(true); } });
      menu.append(menuButton);
    }
    const settings = document.querySelector('#extensions_settings2') || document.querySelector('#extensions_settings');
    if (settings && !settingsButton?.isConnected) {
      settingsButton = node('button', 'menu_button', '♫ 打开桃桃 · 余音');
      settingsButton.type = 'button';
      settingsButton.id = 'taomini-music-settings';
      settingsButton.addEventListener('click', e => { e.stopPropagation(); lastPointerAction = performance.now(); void toggle(true); });
      settings.append(settingsButton);
    }
  }

  window[KEY] = {
    open: () => toggle(true),
    destroy() {
      clearTimeout(openAnimTimer);
      clearInterval(skinTimer);
      menuObserver?.disconnect();
      menuButton?.remove();
      settingsButton?.remove();
      dead = true;
      cancelQr();
      viewRev++; playRev++;
      aborter.abort();
      audio.pause(); audio.removeAttribute('src'); audio.load();
      listeners.forEach(fn => fn());
      host.remove();
      delete window[KEY];
    }
  };

  paintPlayer();
  addEntries();
  menuObserver = new MutationObserver(addEntries);
  menuObserver.observe(document.body, { childList: true, subtree: true });
  void loadPreferences().catch(() => {});
  console.info('[桃桃 · 余音] v0.2.11 构成美学 · 酒馆内播放已加载');
})();
