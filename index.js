(() => {
  'use strict';
  const KEY = '__taominiMusic';
  window[KEY]?.destroy?.();

  const host = document.createElement('div');
  host.id = 'taomini-music-root';
  host.style.cssText = 'position:fixed!important;inset:0!important;width:auto!important;height:auto!important;display:block!important;z-index:2147483647!important;pointer-events:none!important;isolation:isolate!important;transform:none!important;overflow:visible!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;max-width:none!important;max-height:none!important';
  const root = host.attachShadow({ mode: 'open' });

  // Ultra-lightweight static SVG grain texture (cached once, zero runtime blur/filter cost)
  const GRAIN_SVG = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140' viewBox='0 0 140 140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='0.048'/%3E%3C/svg%3E\")";

  // Unified editorial hairline SVG icon set
  const ICONS = {
    play: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4.8 2.9L13.1 8l-8.3 5.1V2.9z"/></svg>',
    pause: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="square" aria-hidden="true"><path d="M5.4 3.2v9.6M10.6 3.2v9.6"/></svg>',
    prev: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="square" aria-hidden="true"><path d="M3.4 3.5v9M12.4 3.6L6.1 8l6.3 4.4V3.6z"/></svg>',
    next: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="square" aria-hidden="true"><path d="M12.6 3.5v9M3.6 3.6L9.9 8l-6.3 4.4V3.6z"/></svg>',
    queue: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="square" aria-hidden="true"><path d="M2.5 4h11M2.5 8h7.4M2.5 12h5.2"/><circle cx="12.6" cy="11.4" r="1.4" fill="currentColor" stroke="none"/></svg>',
    settings: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true"><circle cx="8" cy="8" r="2.3"/><path d="M8 1.6v2.1M8 12.3v2.1M1.6 8h2.1M12.3 8h2.1M3.5 3.5l1.5 1.5M11 11l1.5 1.5M12.5 3.5L11 5M5 11l-1.5 1.5"/></svg>',
    sun: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true"><circle cx="8" cy="8" r="2.7"/><path d="M8 1.8v1.7M8 12.5v1.7M1.8 8h1.7M12.5 8h1.7M3.6 3.6l1.2 1.2M11.2 11.2l1.2 1.2M12.4 3.6l-1.2 1.2M4.8 11.2l-1.2 1.2"/></svg>',
    moon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true"><path d="M12.4 9.9A5.2 5.2 0 0 1 6.1 3.6a5.4 5.4 0 1 0 6.3 6.3z"/><circle cx="11.6" cy="4.2" r="0.8" fill="currentColor" stroke="none"/></svg>',
    back: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="square" aria-hidden="true"><path d="M10.1 3.2L5.3 8l4.8 4.8"/></svg>',
    close: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="square" aria-hidden="true"><path d="M3.8 3.8l8.4 8.4M12.2 3.8l-8.4 8.4"/></svg>',
    search: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><circle cx="7.2" cy="7.2" r="4.6"/><path d="M10.7 10.7L14 14" stroke-linecap="square"/></svg>',
    refresh: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.4-3.5M13 2.8v2.6h-2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  // Dedicated, cohesive architectural & artistic SVG backdrops for every theme
  // Inactive layers are display:none so the browser only renders the active artwork.
  const BACKDROP_SVG = [
    '<svg class="art-backdrop" viewBox="0 0 376 632" preserveAspectRatio="xMidYMid slice" aria-hidden="true">',
      // Shared Bookplate Frame + Corner Registration Marks
      '<g class="art-frame" fill="none">',
        '<rect x="9" y="9" width="358" height="614" stroke="var(--frame-line)" stroke-width="0.7"/>',
        '<path d="M9 22V9h13M354 9h13v13M9 610v13h13M354 623h13v-13" stroke="var(--frame-mark)" stroke-width="1.05"/>',
        '<polygon points="188,6.5 190.5,9 188,11.5 185.5,9" fill="var(--accent)" opacity="0.55"/>',
        '<polygon points="188,620.5 190.5,623 188,625.5 185.5,623" fill="var(--accent)" opacity="0.45"/>',
      '</g>',

      // 1. Paper Gallery (纸本画廊 — 12-Petal Gothic Rose Window, Klein Swallows & Fluted Colonnade)
      '<g class="art-layer art-paper" fill="none">',
        '<g transform="translate(322 104)" opacity="0.64">',
          '<circle r="78" stroke="var(--art-stroke)" stroke-width="0.78"/>',
          '<circle r="72" stroke="var(--art-stroke-soft)" stroke-width="0.5"/>',
          '<circle r="48" stroke="var(--art-stroke)" stroke-width="0.58"/>',
          '<circle r="20" stroke="var(--art-accent)" stroke-width="0.75" opacity="0.48"/>',
          '<circle r="9" stroke="var(--art-accent)" stroke-width="0.55" opacity="0.38"/>',
          '<path d="M20.0 0.0L72.0 0.0 M17.3 10.0L62.4 36.0 M10.0 17.3L36.0 62.4 M0.0 20.0L0.0 72.0 M-10.0 17.3L-36.0 62.4 M-17.3 10.0L-62.4 36.0 M-20.0 0.0L-72.0 0.0 M-17.3 -10.0L-62.4 -36.0 M-10.0 -17.3L-36.0 -62.4 M-0.0 -20.0L-0.0 -72.0 M10.0 -17.3L36.0 -62.4 M17.3 -10.0L62.4 -36.0" stroke="var(--art-stroke-soft)" stroke-width="0.5"/><path d="M48.0 1.7Q67.6 18.1 42.4 22.5 M40.7 25.4Q49.5 49.5 25.4 40.7 M22.5 42.4Q18.1 67.6 1.7 48.0 M-1.7 48.0Q-18.1 67.6 -22.5 42.4 M-25.4 40.7Q-49.5 49.5 -40.7 25.4 M-42.4 22.5Q-67.6 18.1 -48.0 1.7 M-48.0 -1.7Q-67.6 -18.1 -42.4 -22.5 M-40.7 -25.4Q-49.5 -49.5 -25.4 -40.7 M-22.5 -42.4Q-18.1 -67.6 -1.7 -48.0 M1.7 -48.0Q18.1 -67.6 22.5 -42.4 M25.4 -40.7Q49.5 -49.5 40.7 -25.4 M42.4 -22.5Q67.6 -18.1 48.0 -1.7" stroke="var(--art-stroke)" stroke-width="0.68"/><circle cx="60.9" cy="16.3" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="44.5" cy="44.5" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="16.3" cy="60.9" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="-16.3" cy="60.9" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="-44.5" cy="44.5" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="-60.9" cy="16.3" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="-60.9" cy="-16.3" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="-44.5" cy="-44.5" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="-16.3" cy="-60.9" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="16.3" cy="-60.9" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="44.5" cy="-44.5" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="60.9" cy="-16.3" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          // Three sculpted Klein-blue swallows in flight with forked tails
          '<path d="M-64 28 C-56 20 -46 21 -39 27 C-46 27 -50 31 -52 38 C-54 32 -57 29 -64 28 Z M-46 28 L-37 33 L-43 29" fill="var(--art-accent)" opacity="0.6"/>',
          '<path d="M-42 48 C-36 42 -29 43 -24 47 C-29 47 -32 50 -33 55 C-35 51 -37 49 -42 48 Z" fill="var(--art-accent)" opacity="0.44"/>',
          '<path d="M-76 46 C-72 42 -66 43 -63 46 C-66 46 -68 48 -69 51 C-70 48 -72 47 -76 46 Z" fill="var(--art-accent)" opacity="0.34"/>',
        '</g>',
        // Classical Gallery Colonnade Arches with Capitals & Archivolts
        '<g opacity="0.58">',
          '<path d="M18 623V460A64 64 0 0 1 146 460V623" stroke="var(--art-stroke)" stroke-width="0.78"/>',
          '<path d="M26 623V462A56 56 0 0 1 138 462V623" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          '<path d="M124 623V486A64 64 0 0 1 252 486V623" stroke="var(--art-stroke-soft)" stroke-width="0.65"/>',
          '<path d="M230 623V460A64 64 0 0 1 358 460V623" stroke="var(--art-stroke)" stroke-width="0.78"/>',
          '<path d="M238 623V462A56 56 0 0 1 350 462V623" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          // Fluted pillar capitals & entablature hairline
          '<path d="M14 460h18M134 460h22M220 460h22M344 460h18" stroke="var(--art-stroke)" stroke-width="0.7"/>',
          '<line x1="18" y1="454" x2="358" y2="454" stroke="var(--art-stroke-soft)" stroke-width="0.48" stroke-dasharray="2 4"/>',
          '<polygon points="82,392 85,396 82,400 79,396" fill="var(--art-accent)" opacity="0.45"/>',
          '<polygon points="294,392 297,396 294,400 291,396" fill="var(--art-accent)" opacity="0.45"/>',
        '</g>',
        // Precision right-edge architectural vernier scale
        '<g stroke="var(--art-stroke)" stroke-width="0.6" opacity="0.45">',
          '<path d="M359 196h8M362 208h5M362 220h5M362 232h5M362 244h5M359 256h8M362 268h5M362 280h5M362 292h5M362 304h5M359 316h8"/>',
        '</g>',
      '</g>',

      // 2. Nocturne Astrolabe (暗夜星穹 — Engraved 36-Tick Armillary Sphere & Lunar Crest)
      '<g class="art-layer art-astrolabe" fill="none">',
        '<g transform="translate(188 264)" opacity="0.62">',
          '<circle r="158" stroke="var(--art-stroke)" stroke-width="0.75"/>',
          '<circle r="150" stroke="var(--art-stroke-soft)" stroke-width="0.5" stroke-dasharray="1.8 4.8"/>',
          '<circle r="114" stroke="var(--art-stroke)" stroke-width="0.68"/>',
          '<circle r="108" stroke="var(--art-stroke-soft)" stroke-width="0.45"/>',
          '<path d="M150.0 0.0L158.0 0.0 M151.7 26.7L155.6 27.4 M144.7 52.7L148.5 54.0 M129.9 75.0L136.8 79.0 M118.0 99.0L121.0 101.6 M99.0 118.0L101.6 121.0 M75.0 129.9L79.0 136.8 M52.7 144.7L54.0 148.5 M26.7 151.7L27.4 155.6 M0.0 150.0L0.0 158.0 M-26.7 151.7L-27.4 155.6 M-52.7 144.7L-54.0 148.5 M-75.0 129.9L-79.0 136.8 M-99.0 118.0L-101.6 121.0 M-118.0 99.0L-121.0 101.6 M-129.9 75.0L-136.8 79.0 M-144.7 52.7L-148.5 54.0 M-151.7 26.7L-155.6 27.4 M-150.0 0.0L-158.0 0.0 M-151.7 -26.7L-155.6 -27.4 M-144.7 -52.7L-148.5 -54.0 M-129.9 -75.0L-136.8 -79.0 M-118.0 -99.0L-121.0 -101.6 M-99.0 -118.0L-101.6 -121.0 M-75.0 -129.9L-79.0 -136.8 M-52.7 -144.7L-54.0 -148.5 M-26.7 -151.7L-27.4 -155.6 M-0.0 -150.0L-0.0 -158.0 M26.7 -151.7L27.4 -155.6 M52.7 -144.7L54.0 -148.5 M75.0 -129.9L79.0 -136.8 M99.0 -118.0L101.6 -121.0 M118.0 -99.0L121.0 -101.6 M129.9 -75.0L136.8 -79.0 M144.7 -52.7L148.5 -54.0 M151.7 -26.7L155.6 -27.4" stroke="var(--art-accent)" stroke-width="0.65" opacity="0.45"/>',
          '<ellipse rx="154" ry="52" transform="rotate(-24)" stroke="var(--art-stroke-soft)" stroke-width="0.68"/>',
          '<ellipse rx="154" ry="52" transform="rotate(24)" stroke="var(--art-stroke-soft)" stroke-width="0.48" stroke-dasharray="2 4"/>',
          '<polygon points="0,-114 98.7,57 -98.7,57" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          '<polygon points="0,114 98.7,-57 -98.7,-57" stroke="var(--art-stroke-soft)" stroke-width="0.42" opacity="0.7"/>',
          '<circle cx="139" cy="-62" r="2.6" fill="var(--art-accent)" opacity="0.68"/>',
          '<circle cx="-132" cy="70" r="1.8" fill="#ffffff" opacity="0.52"/>',
        '</g>',
        '<g class="astro-lunar" transform="translate(188 518)" opacity="0.48">',
          '<line x1="-120" y1="0" x2="120" y2="0" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          '<circle cx="-86" cy="0" r="5" stroke="var(--art-stroke)" stroke-width="0.75"/>',
          '<path d="M-43-5a5 5 0 0 1 0 10a3.4 5 0 0 0 0-10z" fill="var(--art-accent)" opacity="0.58"/>',
          '<circle cx="0" cy="0" r="7" stroke="var(--art-accent)" stroke-width="0.8"/>',
          '<circle cx="0" cy="0" r="3.8" fill="var(--art-accent)" opacity="0.72"/>',
          '<path d="M43-5a5 5 0 0 0 0 10a3.4 5 0 0 1 0-10z" fill="var(--art-accent)" opacity="0.58"/>',
          '<circle cx="86" cy="0" r="5" stroke="var(--art-stroke)" stroke-width="0.75"/>',
        '</g>',
        '<g opacity="0.58">',
          '<path d="M44 92L72 114L104 100L124 116" fill="none" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          '<path d="M330 98L302 120L334 142" fill="none" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          '<circle cx="44" cy="92" r="1.4" fill="var(--art-accent)"/><circle cx="72" cy="114" r="1.1" fill="var(--art-accent)"/><circle cx="104" cy="100" r="1.3" fill="var(--art-accent)"/><circle cx="124" cy="116" r="0.9" fill="var(--art-accent)"/>',
          '<circle cx="330" cy="98" r="1.4" fill="var(--art-accent)"/><circle cx="302" cy="120" r="1" fill="var(--art-accent)"/><circle cx="334" cy="142" r="1.2" fill="var(--art-accent)"/>',
        '</g>',
      '</g>',

      // 3. Celadon Song Scroll (天青汝瓷 — Baimiao Plum Blossom Branch, Ink-Wash Peaks & Ru Ice-Crackle)
      '<g class="art-layer art-celadon" fill="none">',
        '<defs>',
          '<linearGradient id="tm-celadon-mtn1" x1="0" y1="0" x2="0" y2="1">',
            '<stop offset="0%" stop-color="#5a7f8a" stop-opacity="0.16"/>',
            '<stop offset="100%" stop-color="#5a7f8a" stop-opacity="0"/>',
          '</linearGradient>',
          '<linearGradient id="tm-celadon-mtn2" x1="0" y1="0" x2="0" y2="1">',
            '<stop offset="0%" stop-color="#365963" stop-opacity="0.12"/>',
            '<stop offset="100%" stop-color="#365963" stop-opacity="0"/>',
          '</linearGradient>',
        '</defs>',
        // Pale Song full moon & fine calligraphic baimiao plum branch sweeping in from upper-right
        '<g opacity="0.72">',
          '<circle cx="306" cy="108" r="44" fill="rgba(255,255,255,0.44)" stroke="var(--art-stroke-soft)" stroke-width="0.65"/>',
          // Gnarled plum twig & side shoots
          '<path d="M367 74 Q336 92 308 106 Q278 122 238 144 M314 102 Q302 82 288 70 M282 118 Q266 112 252 104 M262 130 Q274 146 286 156" stroke="var(--art-stroke)" stroke-width="1.05" stroke-linecap="round"/>',
          // Three delicate 5-petal baimiao plum blossoms + unopened buds
          '<path d="M294.0 114.0 C303.5 106.0 306.1 116.6 294.0 114.0 Z" fill="rgba(255,255,255,0.58)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M294.0 114.0 C304.5 120.6 295.3 126.3 294.0 114.0 Z" fill="rgba(255,255,255,0.58)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M294.0 114.0 C291.0 126.0 282.7 119.0 294.0 114.0 Z" fill="rgba(255,255,255,0.58)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M294.0 114.0 C281.6 114.9 285.7 104.8 294.0 114.0 Z" fill="rgba(255,255,255,0.58)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M294.0 114.0 C289.4 102.5 300.2 103.3 294.0 114.0 Z" fill="rgba(255,255,255,0.58)" stroke="var(--art-accent)" stroke-width="0.72"/><line x1="294.0" y1="114.0" x2="298.7" y2="115.9" stroke="#b64b3c" stroke-width="0.45"/><circle cx="298.7" cy="115.9" r="0.75" fill="#b64b3c"/><line x1="294.0" y1="114.0" x2="293.6" y2="119.0" stroke="#b64b3c" stroke-width="0.45"/><circle cx="293.6" cy="119.0" r="0.75" fill="#b64b3c"/><line x1="294.0" y1="114.0" x2="289.1" y2="115.2" stroke="#b64b3c" stroke-width="0.45"/><circle cx="289.1" cy="115.2" r="0.75" fill="#b64b3c"/><line x1="294.0" y1="114.0" x2="291.3" y2="109.7" stroke="#b64b3c" stroke-width="0.45"/><circle cx="291.3" cy="109.7" r="0.75" fill="#b64b3c"/><line x1="294.0" y1="114.0" x2="297.2" y2="110.1" stroke="#b64b3c" stroke-width="0.45"/><circle cx="297.2" cy="110.1" r="0.75" fill="#b64b3c"/><circle cx="294.0" cy="114.0" r="1.4" fill="#b64b3c" opacity="0.8"/><path d="M252.0 134.0 C261.7 133.3 258.5 141.2 252.0 134.0 Z" fill="rgba(255,255,255,0.52)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M252.0 134.0 C255.6 143.0 247.2 142.4 252.0 134.0 Z" fill="rgba(255,255,255,0.52)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M252.0 134.0 C244.6 140.2 242.5 132.0 252.0 134.0 Z" fill="rgba(255,255,255,0.52)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M252.0 134.0 C243.8 128.9 251.0 124.4 252.0 134.0 Z" fill="rgba(255,255,255,0.52)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M252.0 134.0 C254.3 124.6 260.8 130.1 252.0 134.0 Z" fill="rgba(255,255,255,0.52)" stroke="var(--art-accent)" stroke-width="0.72"/><line x1="252.0" y1="134.0" x2="254.1" y2="137.3" stroke="#b64b3c" stroke-width="0.45"/><circle cx="254.1" cy="137.3" r="0.75" fill="#b64b3c"/><line x1="252.0" y1="134.0" x2="249.5" y2="137.0" stroke="#b64b3c" stroke-width="0.45"/><circle cx="249.5" cy="137.0" r="0.75" fill="#b64b3c"/><line x1="252.0" y1="134.0" x2="248.4" y2="132.5" stroke="#b64b3c" stroke-width="0.45"/><circle cx="248.4" cy="132.5" r="0.75" fill="#b64b3c"/><line x1="252.0" y1="134.0" x2="252.3" y2="130.1" stroke="#b64b3c" stroke-width="0.45"/><circle cx="252.3" cy="130.1" r="0.75" fill="#b64b3c"/><line x1="252.0" y1="134.0" x2="255.8" y2="133.0" stroke="#b64b3c" stroke-width="0.45"/><circle cx="255.8" cy="133.0" r="0.75" fill="#b64b3c"/><circle cx="252.0" cy="134.0" r="1.4" fill="#b64b3c" opacity="0.8"/><path d="M326.0 86.0 C334.4 83.3 333.3 90.9 326.0 86.0 Z" fill="rgba(255,255,255,0.52)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M326.0 86.0 C331.2 93.2 323.6 94.5 326.0 86.0 Z" fill="rgba(255,255,255,0.52)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M326.0 86.0 C320.8 93.2 317.2 86.3 326.0 86.0 Z" fill="rgba(255,255,255,0.52)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M326.0 86.0 C317.6 83.3 323.0 77.7 326.0 86.0 Z" fill="rgba(255,255,255,0.52)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M326.0 86.0 C326.0 77.2 333.0 80.6 326.0 86.0 Z" fill="rgba(255,255,255,0.52)" stroke="var(--art-accent)" stroke-width="0.72"/><line x1="326.0" y1="86.0" x2="328.6" y2="88.5" stroke="#b64b3c" stroke-width="0.45"/><circle cx="328.6" cy="88.5" r="0.75" fill="#b64b3c"/><line x1="326.0" y1="86.0" x2="324.4" y2="89.2" stroke="#b64b3c" stroke-width="0.45"/><circle cx="324.4" cy="89.2" r="0.75" fill="#b64b3c"/><line x1="326.0" y1="86.0" x2="322.4" y2="85.5" stroke="#b64b3c" stroke-width="0.45"/><circle cx="322.4" cy="85.5" r="0.75" fill="#b64b3c"/><line x1="326.0" y1="86.0" x2="325.4" y2="82.5" stroke="#b64b3c" stroke-width="0.45"/><circle cx="325.4" cy="82.5" r="0.75" fill="#b64b3c"/><line x1="326.0" y1="86.0" x2="329.2" y2="84.3" stroke="#b64b3c" stroke-width="0.45"/><circle cx="329.2" cy="84.3" r="0.75" fill="#b64b3c"/><circle cx="326.0" cy="86.0" r="1.4" fill="#b64b3c" opacity="0.8"/>',
          '<circle cx="288" cy="70" r="2.2" fill="#b64b3c" opacity="0.58"/>',
          '<circle cx="238" cy="144" r="1.9" fill="#b64b3c" opacity="0.52"/>',
          '<circle cx="286" cy="156" r="1.8" fill="#b64b3c" opacity="0.46"/>',
        '</g>',
        // Whisper-soft translucent ink-wash mountain ranges along bottom horizon
        '<path d="M10 622 V516 Q72 466 138 498 Q208 530 282 478 Q326 452 366 488 V622 Z" fill="url(#tm-celadon-mtn1)"/>',
        '<path d="M10 622 V546 Q96 504 184 536 Q268 564 366 518 V622 Z" fill="url(#tm-celadon-mtn2)"/>',
        '<path d="M10 516 Q72 466 138 498 Q208 530 282 478 Q326 452 366 488" stroke="var(--art-stroke-soft)" stroke-width="0.68"/>',
        // Authentic Ru-ware ice-crackle glaze network on upper-left margin
        '<path d="M10 152 L38 172 L24 206 L44 232 M38 172 L64 162 L78 184 M24 206 L10 218" stroke="var(--art-stroke-soft)" stroke-width="0.52" opacity="0.62"/>',
        // Miniature Song cinnabar seal mark in lower-right margin
        '<g opacity="0.46">',
          '<rect x="334" y="454" width="13" height="24" stroke="#b64b3c" stroke-width="0.8"/>',
          '<path d="M337.5 460h6M340.5 460v12M337.5 466h6M337.5 472h6" stroke="#b64b3c" stroke-width="0.6"/>',
        '</g>',
      '</g>',

      // 4. Velvet Baroque Gothic (暗红丝绒 — Cathedral Lancet Arch, Rose Vines & Thorns)
      '<g class="art-layer art-velvet" fill="none">',
        '<g opacity="0.66">',
          '<path d="M24 622 V232 Q24 84 188 26 Q352 84 352 232 V622" stroke="var(--art-stroke)" stroke-width="0.82"/>',
          '<path d="M36 622 V236 Q36 98 188 42 Q340 98 340 236 V622" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          // Pointed cusped cathedral tracery at apex (kept cleanly above Now Playing index)
          '<g class="velvet-apex" opacity="0.54">',
            '<circle cx="188" cy="68" r="15" stroke="var(--art-stroke)" stroke-width="0.62"/>',
            '<path d="M188 48 L190.4 65.6 L208 68 L190.4 70.4 L188 88 L185.6 70.4 L168 68 L185.6 65.6 Z" stroke="var(--art-accent)" stroke-width="0.62" opacity="0.68"/>',
            '<circle cx="188" cy="68" r="1.9" fill="var(--art-accent)" opacity="0.75"/>',
          '</g>',
          // Symmetrical creeping thorny rose vines hugging lower-left & lower-right gothic pillars
          '<g opacity="0.58">',
            '<path d="M24 548 Q42 512 30 472 Q18 436 34 398 M30 472 L46 462 M34 522 L48 516" stroke="var(--art-accent)" stroke-width="0.72"/>',
            '<path d="M46 462 Q58 454 54 444 Q44 448 46 462 Z M48 516 Q60 510 56 500 Q46 504 48 516 Z" stroke="var(--art-stroke)" stroke-width="0.6"/>',
            // Stylized line-art gothic rose bud at lower-left
            '<circle cx="38" cy="542" r="7" stroke="var(--art-accent)" stroke-width="0.72" fill="rgba(146,34,52,0.28)"/>',
            '<path d="M35 542 A3 3 0 1 1 41 542 A2 2 0 1 1 37 542" stroke="var(--art-accent)" stroke-width="0.6"/>',
            // Mirrored right thorny rose vine
            '<g transform="translate(376 0) scale(-1 1)">',
              '<path d="M24 548 Q42 512 30 472 Q18 436 34 398 M30 472 L46 462 M34 522 L48 516" stroke="var(--art-accent)" stroke-width="0.72"/>',
              '<path d="M46 462 Q58 454 54 444 Q44 448 46 462 Z M48 516 Q60 510 56 500 Q46 504 48 516 Z" stroke="var(--art-stroke)" stroke-width="0.6"/>',
              '<circle cx="38" cy="542" r="7" stroke="var(--art-accent)" stroke-width="0.72" fill="rgba(146,34,52,0.28)"/>',
              '<path d="M35 542 A3 3 0 1 1 41 542 A2 2 0 1 1 37 542" stroke="var(--art-accent)" stroke-width="0.6"/>',
            '</g>',
          '</g>',
        '</g>',
        // Symmetrical Baroque filigree crest near bottom border
        '<g transform="translate(188 552)" opacity="0.56">',
          '<path d="M-112 0 Q-56 -20 0 0 Q56 -20 112 0" stroke="var(--art-stroke)" stroke-width="0.72"/>',
          '<path d="M-112 0 Q-56 20 0 0 Q56 20 112 0" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          '<polygon points="0,-13 8.5,0 0,13 -8.5,0" stroke="var(--art-accent)" stroke-width="0.75" opacity="0.75"/>',
          '<circle cx="0" cy="0" r="2.1" fill="var(--art-accent)" opacity="0.8"/>',
          '<circle cx="-56" cy="0" r="1.4" fill="var(--art-accent)" opacity="0.5"/>',
          '<circle cx="56" cy="0" r="1.4" fill="var(--art-accent)" opacity="0.5"/>',
        '</g>',
      '</g>',

      // 5. Summer Peach Glasshouse (盛夏白桃 — Botanical Peach Blossom Sprig, Ripples & Conservatory Dome)
      '<g class="art-layer art-peach" fill="none">',
        '<g opacity="0.72">',
          // Sunlit pool ripples in upper right
          '<g transform="translate(314 114)">',
            '<circle r="88" stroke="var(--art-stroke-soft)" stroke-width="0.65"/>',
            '<circle r="66" stroke="var(--art-stroke)" stroke-width="0.7"/>',
            '<circle r="44" stroke="var(--art-accent)" stroke-width="0.6" stroke-dasharray="2.2 4.2" opacity="0.52"/>',
          '</g>',
          // Slender curving peach branch + veined slender leaves + 5-petal peach blossoms
          '<path d="M368 72 Q336 92 308 108 Q282 122 248 136" stroke="var(--art-stroke)" stroke-width="0.95" stroke-linecap="round"/>',
          '<path d="M332 94 Q346 112 332 132 Q322 114 332 94 Z M332 98 Q334 114 332 126" stroke="var(--art-accent)" stroke-width="0.65" fill="rgba(212,93,110,0.08)"/>',
          '<path d="M286 120 Q272 142 292 152 Q298 134 286 120 Z" stroke="var(--art-accent)" stroke-width="0.65" fill="rgba(212,93,110,0.07)"/>',
          '<path d="M306.0 108.0 C315.3 99.0 318.9 109.8 306.0 108.0 Z" fill="rgba(255,244,242,0.72)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M306.0 108.0 C317.5 114.1 308.3 120.8 306.0 108.0 Z" fill="rgba(255,244,242,0.72)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M306.0 108.0 C303.7 120.8 294.5 114.1 306.0 108.0 Z" fill="rgba(255,244,242,0.72)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M306.0 108.0 C293.1 109.8 296.7 99.0 306.0 108.0 Z" fill="rgba(255,244,242,0.72)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M306.0 108.0 C300.3 96.3 311.7 96.3 306.0 108.0 Z" fill="rgba(255,244,242,0.72)" stroke="var(--art-accent)" stroke-width="0.72"/><line x1="306.0" y1="108.0" x2="311.0" y2="109.6" stroke="var(--art-accent)" stroke-width="0.45"/><circle cx="311.0" cy="109.6" r="0.75" fill="var(--art-accent)"/><line x1="306.0" y1="108.0" x2="306.0" y2="113.3" stroke="var(--art-accent)" stroke-width="0.45"/><circle cx="306.0" cy="113.3" r="0.75" fill="var(--art-accent)"/><line x1="306.0" y1="108.0" x2="301.0" y2="109.6" stroke="var(--art-accent)" stroke-width="0.45"/><circle cx="301.0" cy="109.6" r="0.75" fill="var(--art-accent)"/><line x1="306.0" y1="108.0" x2="302.9" y2="103.7" stroke="var(--art-accent)" stroke-width="0.45"/><circle cx="302.9" cy="103.7" r="0.75" fill="var(--art-accent)"/><line x1="306.0" y1="108.0" x2="309.1" y2="103.7" stroke="var(--art-accent)" stroke-width="0.45"/><circle cx="309.1" cy="103.7" r="0.75" fill="var(--art-accent)"/><circle cx="306.0" cy="108.0" r="1.4" fill="var(--art-accent)" opacity="0.8"/><path d="M264.0 128.0 C273.4 128.3 269.5 135.6 264.0 128.0 Z" fill="rgba(255,244,242,0.64)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M264.0 128.0 C266.6 137.1 258.5 135.6 264.0 128.0 Z" fill="rgba(255,244,242,0.64)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M264.0 128.0 C256.2 133.3 255.0 125.1 264.0 128.0 Z" fill="rgba(255,244,242,0.64)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M264.0 128.0 C256.6 122.2 264.0 118.6 264.0 128.0 Z" fill="rgba(255,244,242,0.64)" stroke="var(--art-accent)" stroke-width="0.72"/><path d="M264.0 128.0 C267.2 119.1 273.0 125.1 264.0 128.0 Z" fill="rgba(255,244,242,0.64)" stroke="var(--art-accent)" stroke-width="0.72"/><line x1="264.0" y1="128.0" x2="265.7" y2="131.5" stroke="var(--art-accent)" stroke-width="0.45"/><circle cx="265.7" cy="131.5" r="0.75" fill="var(--art-accent)"/><line x1="264.0" y1="128.0" x2="261.2" y2="130.7" stroke="var(--art-accent)" stroke-width="0.45"/><circle cx="261.2" cy="130.7" r="0.75" fill="var(--art-accent)"/><line x1="264.0" y1="128.0" x2="260.6" y2="126.2" stroke="var(--art-accent)" stroke-width="0.45"/><circle cx="260.6" cy="126.2" r="0.75" fill="var(--art-accent)"/><line x1="264.0" y1="128.0" x2="264.7" y2="124.2" stroke="var(--art-accent)" stroke-width="0.45"/><circle cx="264.7" cy="124.2" r="0.75" fill="var(--art-accent)"/><line x1="264.0" y1="128.0" x2="267.8" y2="127.5" stroke="var(--art-accent)" stroke-width="0.45"/><circle cx="267.8" cy="127.5" r="0.75" fill="var(--art-accent)"/><circle cx="264.0" cy="128.0" r="1.4" fill="var(--art-accent)" opacity="0.8"/>',
          '<path d="M242 152 L243.6 156.4 L248 158 L243.6 159.6 L242 164 L240.4 159.6 L236 158 L240.4 156.4 Z" fill="var(--art-accent)" opacity="0.45"/>',
        '</g>',
        // Airy Victorian glass conservatory fanlight dome at bottom
        '<g opacity="0.62">',
          '<path d="M22 622 A166 144 0 0 1 354 622" stroke="var(--art-stroke)" stroke-width="0.78"/>',
          '<path d="M50 622 A138 118 0 0 1 326 622" stroke="var(--art-stroke-soft)" stroke-width="0.58"/>',
          '<path d="M84 622 A104 88 0 0 1 292 622" stroke="var(--art-stroke-soft)" stroke-width="0.48" stroke-dasharray="2 4"/>',
          '<line x1="188" y1="478" x2="188" y2="622" stroke="var(--art-stroke-soft)" stroke-width="0.5"/>',
          '<line x1="106" y1="504" x2="188" y2="622" stroke="var(--art-stroke-soft)" stroke-width="0.45"/>',
          '<line x1="270" y1="504" x2="188" y2="622" stroke="var(--art-stroke-soft)" stroke-width="0.45"/>',
          '<circle cx="188" cy="478" r="2.2" fill="var(--art-accent)" opacity="0.55"/>',
        '</g>',
      '</g>',

      // 6. Silver Halide 35mm Film (银盐胶片 — Precision Rangefinder Grid, Frame Marks & Sprockets)
      '<g class="art-layer art-film" fill="none">',
        '<g stroke="var(--art-stroke)" stroke-width="0.6" opacity="0.44">',
          '<rect x="13" y="88" width="5" height="9" rx="1"/><rect x="13" y="138" width="5" height="9" rx="1"/>',
          '<rect x="13" y="188" width="5" height="9" rx="1"/><rect x="13" y="238" width="5" height="9" rx="1"/>',
          '<rect x="13" y="288" width="5" height="9" rx="1"/><rect x="13" y="338" width="5" height="9" rx="1"/>',
          '<rect x="13" y="388" width="5" height="9" rx="1"/><rect x="13" y="438" width="5" height="9" rx="1"/>',
          '<rect x="13" y="488" width="5" height="9" rx="1"/><rect x="13" y="538" width="5" height="9" rx="1"/>',
          '<rect x="358" y="88" width="5" height="9" rx="1"/><rect x="358" y="138" width="5" height="9" rx="1"/>',
          '<rect x="358" y="188" width="5" height="9" rx="1"/><rect x="358" y="238" width="5" height="9" rx="1"/>',
          '<rect x="358" y="288" width="5" height="9" rx="1"/><rect x="358" y="338" width="5" height="9" rx="1"/>',
          '<rect x="358" y="388" width="5" height="9" rx="1"/><rect x="358" y="438" width="5" height="9" rx="1"/>',
          '<rect x="358" y="488" width="5" height="9" rx="1"/><rect x="358" y="538" width="5" height="9" rx="1"/>',
        '</g>',
        '<g stroke="var(--art-stroke-soft)" stroke-width="0.5" stroke-dasharray="2 6" opacity="0.65">',
          '<line x1="130" y1="54" x2="130" y2="578"/><line x1="246" y1="54" x2="246" y2="578"/>',
          '<line x1="26" y1="224" x2="350" y2="224"/><line x1="26" y1="408" x2="350" y2="408"/>',
        '</g>',
        '<g fill="var(--art-stroke)" font-family="ui-monospace,monospace" font-size="6.5" opacity="0.48">',
          '<text x="24" y="134">34A</text><text x="24" y="334">35A</text><text x="24" y="534">36A</text>',
        '</g>',
        '<g transform="translate(188 544)" opacity="0.58">',
          '<line x1="-84" y1="0" x2="84" y2="0" stroke="var(--art-stroke-soft)" stroke-width="0.6"/>',
          '<path d="M-84-4v8M-63-2v4M-42-3.5v7M-21-2v4M0-5.5v11M21-2v4M42-3.5v7M63-2v4M84-4v8" stroke="var(--art-stroke)" stroke-width="0.75"/>',
          '<polygon points="0,-10 3.2,-5.5 -3.2,-5.5" fill="var(--art-accent)" opacity="0.9"/>',
        '</g>',
      '</g>',

      // 7. Misty Silver Lace (雾霭银蕾 — Rococo Star Drapery, Filigree Rails & Ornate Domed Birdcage)
      '<g class="art-layer art-lace" fill="none">',
        // Ornate Rococo scalloped star drapery & fine double filigree side pilasters
        '<g opacity="0.66">',
          '<path d="M24 412 V74 Q24 60 38 60 H152 Q168 60 174 72" stroke="var(--art-stroke)" stroke-width="0.72"/>',
          '<path d="M352 412 V74 Q352 60 338 60 H224 Q208 60 202 72" stroke="var(--art-stroke)" stroke-width="0.72"/>',
          '<path d="M29 376 V84 M347 376 V84" stroke="var(--art-stroke-soft)" stroke-width="0.45" stroke-dasharray="2 4"/>',
          // Double layered swags with beaded edge
          '<path d="M24 76 Q88 124 156 76" stroke="var(--art-stroke)" stroke-width="0.78"/>',
          '<path d="M32 72 Q88 108 148 72" stroke="var(--art-stroke-soft)" stroke-width="0.55" stroke-dasharray="1.6 3.4"/>',
          '<path d="M220 76 Q288 124 352 76" stroke="var(--art-stroke)" stroke-width="0.78"/>',
          '<path d="M228 72 Q288 108 344 72" stroke="var(--art-stroke-soft)" stroke-width="0.55" stroke-dasharray="1.6 3.4"/>',
          // Hanging silver pearl threads & 4-point stars
          '<line x1="58" y1="90" x2="58" y2="132" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          '<line x1="92" y1="98" x2="92" y2="146" stroke="var(--art-stroke-soft)" stroke-width="0.5"/>',
          '<line x1="284" y1="98" x2="284" y2="146" stroke="var(--art-stroke-soft)" stroke-width="0.5"/>',
          '<line x1="318" y1="90" x2="318" y2="132" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          '<path d="M58 127 L59.6 131.4 L64 133 L59.6 134.6 L58 139 L56.4 134.6 L52 133 L56.4 131.4 Z" fill="#ffffff" opacity="0.82"/>',
          '<path d="M318 127 L319.6 131.4 L324 133 L319.6 134.6 L318 139 L316.4 134.6 L312 133 L316.4 131.4 Z" fill="#ffffff" opacity="0.82"/>',
          '<polygon points="92,144 94.2,148 92,152 89.8,148" fill="var(--art-accent)" opacity="0.68"/>',
          '<polygon points="284,144 286.2,148 284,152 281.8,148" fill="var(--art-accent)" opacity="0.68"/>',
          '<path d="M188 53 L190.5 61.5 L199 64 L190.5 66.5 L188 75 L185.5 66.5 L177 64 L185.5 61.5 Z" fill="#ffffff" opacity="0.76"/>',
        '</g>',
        // Finely detailed Victorian wrought-iron domed birdcage veiled in lower-right mist
        '<g class="lace-cage" transform="translate(284 404)" opacity="0.46">',
          // Hanging chain & scroll finial hook
          '<line x1="32" y1="-26" x2="32" y2="-4" stroke="var(--art-stroke-soft)" stroke-width="0.55" stroke-dasharray="1.8 2.2"/>',
          '<circle cx="32" cy="-2" r="3" stroke="var(--art-stroke)" stroke-width="0.7"/>',
          '<path d="M24 5 Q32 -1 40 5" stroke="var(--art-stroke)" stroke-width="0.7"/>',
          // Ornate domed cage body & curved ribs
          '<path d="M6 38 C6 14 20 5 32 5 C44 5 58 14 58 38 V92 H6 Z" stroke="var(--art-stroke)" stroke-width="0.85"/>',
          '<path d="M15 15 C15 24 15 38 15 92 M24 8 V92 M32 5 V92 M40 8 V92 M49 15 V92" stroke="var(--art-stroke-soft)" stroke-width="0.52"/>',
          // Horizontal ornate fretwork bands
          '<line x1="6" y1="38" x2="58" y2="38" stroke="var(--art-stroke)" stroke-width="0.75"/>',
          '<path d="M6 42 Q12.5 46 19 42 Q25.5 46 32 42 Q38.5 46 45 42 Q51.5 46 58 42" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          '<line x1="6" y1="78" x2="58" y2="78" stroke="var(--art-stroke)" stroke-width="0.65"/>',
          // Arched cage door & tiny perched bird silhouette
          '<path d="M23 78 V60 A9 9 0 0 1 41 60 V78" stroke="var(--art-stroke)" stroke-width="0.72"/>',
          '<path d="M29 66 Q33 62 37 64 Q35 68 30 69 L27 71" stroke="var(--art-accent)" stroke-width="0.65" opacity="0.72"/>',
          // Base pedestal & misty water reflection
          '<path d="M3 92 H61 L58 96 H6 Z" stroke="var(--art-stroke)" stroke-width="0.65"/>',
          '<ellipse cx="32" cy="100" rx="38" ry="4.5" stroke="var(--art-stroke-soft)" stroke-width="0.52"/>',
        '</g>',
        // Soft drifting mist ripples along lower horizon
        '<g opacity="0.34">',
          '<path d="M18 524 Q104 510 192 526 T358 518" stroke="var(--art-stroke-soft)" stroke-width="0.65"/>',
          '<path d="M18 544 Q132 534 238 548 T358 540" stroke="var(--art-stroke-soft)" stroke-width="0.5"/>',
          '<circle cx="42" cy="464" r="1.4" fill="var(--art-accent)" opacity="0.6"/>',
          '<circle cx="64" cy="492" r="1" fill="var(--art-accent)" opacity="0.45"/>',
        '</g>',
      '</g>',

      // 8. Starlight Glitter (点亮星光 — Multi-Layered Feathered Angel Wings & Deep Starfield)
      '<g class="art-layer art-stardust" fill="none">',
        '<g class="stardust-wings" opacity="0.68">',
          '<g><path d="M98 106 C76 92 48 76 22 72 C36 84 62 94 94 108 M94 108 C72 98 46 88 26 87 C40 97 64 104 90 110 M90 110 C68 104 46 98 32 100 C46 108 66 112 86 112 M85 112 C67 110 50 108 40 112 C52 118 68 119 82 115 M79 115 C65 116 54 117 48 122 C58 125 69 124 78 118 M96 102 C78 86 58 72 38 66 C52 74 72 86 92 103 M88 99 C74 88 60 80 48 78 C60 85 74 93 86 101" fill="rgba(217,231,255,0.08)" stroke="var(--art-accent)" stroke-width="0.72" stroke-linecap="round" stroke-linejoin="round"/><path d="M96 107 Q58 86 28 75 M92 109 Q58 95 33 90 M88 111 Q60 105 39 103 M82 114 Q62 114 47 115" fill="none" stroke="var(--art-stroke-soft)" stroke-width="0.45" stroke-linecap="round"/></g><g transform="translate(376 0) scale(-1 1)"><path d="M98 106 C76 92 48 76 22 72 C36 84 62 94 94 108 M94 108 C72 98 46 88 26 87 C40 97 64 104 90 110 M90 110 C68 104 46 98 32 100 C46 108 66 112 86 112 M85 112 C67 110 50 108 40 112 C52 118 68 119 82 115 M79 115 C65 116 54 117 48 122 C58 125 69 124 78 118 M96 102 C78 86 58 72 38 66 C52 74 72 86 92 103 M88 99 C74 88 60 80 48 78 C60 85 74 93 86 101" fill="rgba(217,231,255,0.08)" stroke="var(--art-accent)" stroke-width="0.72" stroke-linecap="round" stroke-linejoin="round"/><path d="M96 107 Q58 86 28 75 M92 109 Q58 95 33 90 M88 111 Q60 105 39 103 M82 114 Q62 114 47 115" fill="none" stroke="var(--art-stroke-soft)" stroke-width="0.45" stroke-linecap="round"/></g>',
          '<path d="M52 132 L53.4 136.6 L58 138 L53.4 139.4 L52 144 L50.6 139.4 L46 138 L50.6 136.6 Z" fill="#ffffff" opacity="0.78"/>',
          '<path d="M324 132 L325.4 136.6 L330 138 L325.4 139.4 L324 144 L322.6 139.4 L318 138 L322.6 136.6 Z" fill="#ffffff" opacity="0.74"/>',
        '</g>',
        '<g fill="#ffffff">',
          '<circle cx="34" cy="60" r="0.95" opacity="0.6"/><circle cx="114" cy="66" r="0.75" opacity="0.45"/>',
          '<circle cx="262" cy="62" r="0.88" opacity="0.52"/><circle cx="342" cy="68" r="1.05" opacity="0.64"/>',
          '<circle cx="26" cy="186" r="0.85" opacity="0.48"/><circle cx="350" cy="198" r="1" opacity="0.54"/>',
          '<circle cx="34" cy="342" r="1.05" opacity="0.45"/><circle cx="344" cy="358" r="0.9" opacity="0.5"/>',
          '<circle cx="48" cy="476" r="0.95" opacity="0.44"/><circle cx="328" cy="488" r="1.15" opacity="0.48"/>',
          '<circle cx="94" cy="540" r="0.75" opacity="0.38"/><circle cx="288" cy="534" r="0.85" opacity="0.42"/>',
          '<path d="M340 278 L341.2 281.4 L344.6 282.6 L341.2 283.8 L340 287.2 L338.8 283.8 L335.4 282.6 L338.8 281.4 Z" opacity="0.6"/>',
          '<path d="M36 266 L37.2 269.4 L40.6 270.6 L37.2 271.8 L36 275.2 L34.8 271.8 L31.4 270.6 L34.8 269.4 Z" opacity="0.54"/>',
        '</g>',
      '</g>',
    '</svg>'
  ].join('');

  const CSS = `
    :host {
      --font-serif: "Baskerville", "Palatino Linotype", "Georgia", "Songti SC", "STSong", "Noto Serif SC", "Source Han Serif SC", "SimSun", serif;
      --font-sans: var(--music-font, var(--mainFontFamily, -apple-system, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif));
      --font-mono: ui-monospace, "SF Mono", "Cascadia Mono", "Menlo", monospace;
      font: 12.5px/1.55 var(--font-sans);
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;

      /* ========== Theme 1: Atelier Paper & Klein Blue (纸本画廊) ========== */
      --bg: #f3f0e8;
      --bg-elevated: rgba(243, 240, 232, 0.92);
      --bg-surface: rgba(27, 29, 34, 0.028);
      --bg-card: rgba(255, 254, 250, 0.58);
      --fg: #1a1c22;
      --muted: #696b73;
      --faint: rgba(26, 28, 34, 0.42);
      --line: rgba(26, 28, 34, 0.12);
      --line-strong: rgba(26, 28, 34, 0.28);
      --accent: #1a3fd8;
      --accent-soft: rgba(26, 63, 216, 0.085);
      --accent-glow: rgba(26, 63, 216, 0.16);
      --accent-fg: #f6f4ee;
      --soft: rgba(26, 28, 34, 0.048);
      --error: #b8332a;
      --veil:
        linear-gradient(128deg, rgba(255, 253, 247, 0.72) 0%, rgba(255, 253, 247, 0) 42%),
        radial-gradient(ellipse 75% 48% at 88% 8%, rgba(26, 63, 216, 0.065), transparent 65%),
        radial-gradient(ellipse 85% 55% at 15% 96%, rgba(168, 152, 124, 0.11), transparent 70%);
      --frame-line: rgba(26, 28, 34, 0.09);
      --frame-mark: rgba(26, 28, 34, 0.36);
      --art-stroke: rgba(26, 28, 34, 0.15);
      --art-stroke-soft: rgba(26, 28, 34, 0.08);
      --art-accent: #1a3fd8;
      --ball-bg: rgba(244, 241, 234, 0.96);
      --panel-shadow: 0 22px 58px rgba(18, 22, 34, 0.18), 0 2px 10px rgba(18, 22, 34, 0.06);
      color: var(--fg);
    }

    /* ========== Theme 2: Nocturne Mist & Silver Astrolabe (暗夜星穹) ========== */
    :host([data-skin="astrolabe"]) {
      --bg: #111219;
      --bg-elevated: rgba(17, 18, 25, 0.93);
      --bg-surface: rgba(236, 234, 246, 0.036);
      --bg-card: rgba(26, 27, 38, 0.56);
      --fg: #edeaf4;
      --muted: #8f8da0;
      --faint: rgba(237, 234, 244, 0.38);
      --line: rgba(237, 234, 244, 0.12);
      --line-strong: rgba(237, 234, 244, 0.28);
      --accent: #cbc6f0;
      --accent-soft: rgba(203, 198, 240, 0.11);
      --accent-glow: rgba(203, 198, 240, 0.22);
      --accent-fg: #111219;
      --soft: rgba(237, 234, 244, 0.06);
      --error: #e89090;
      --veil:
        radial-gradient(ellipse 80% 54% at 20% 14%, rgba(132, 124, 176, 0.22), transparent 62%),
        radial-gradient(ellipse 74% 58% at 86% 78%, rgba(82, 92, 134, 0.19), transparent 64%),
        radial-gradient(ellipse 56% 40% at 50% 42%, rgba(186, 180, 224, 0.07), transparent 66%),
        linear-gradient(180deg, rgba(24, 24, 34, 0.55) 0%, rgba(13, 14, 20, 0.85) 100%);
      --frame-line: rgba(237, 234, 244, 0.09);
      --frame-mark: rgba(203, 198, 240, 0.42);
      --art-stroke: rgba(237, 234, 244, 0.16);
      --art-stroke-soft: rgba(237, 234, 244, 0.085);
      --art-accent: #cbc6f0;
      --ball-bg: rgba(18, 19, 27, 0.94);
      --panel-shadow: 0 26px 64px rgba(0, 0, 0, 0.58), 0 0 0 1px rgba(237, 234, 244, 0.14);
    }

    /* ========== Theme 3: Song Ru-Ware Celadon (天青汝瓷 · 烟雨瓷白) ========== */
    :host([data-skin="celadon"]) {
      --bg: #eef1f0;
      --bg-elevated: rgba(238, 241, 240, 0.94);
      --bg-surface: rgba(31, 43, 48, 0.028);
      --bg-card: rgba(252, 254, 253, 0.68);
      --fg: #1f2a2e;
      --muted: #6c7a7e;
      --faint: rgba(31, 42, 46, 0.42);
      --line: rgba(31, 42, 46, 0.11);
      --line-strong: rgba(31, 42, 46, 0.25);
      --accent: #3d6b76;
      --accent-soft: rgba(61, 107, 118, 0.085);
      --accent-glow: rgba(61, 107, 118, 0.16);
      --accent-fg: #f6f9f9;
      --soft: rgba(31, 42, 46, 0.045);
      --error: #b64b3c;
      --veil:
        linear-gradient(135deg, rgba(255, 255, 255, 0.82) 0%, rgba(255, 255, 255, 0) 48%),
        radial-gradient(ellipse 74% 50% at 86% 12%, rgba(124, 162, 174, 0.14), transparent 64%),
        radial-gradient(ellipse 84% 48% at 14% 94%, rgba(154, 176, 176, 0.16), transparent 68%);
      --frame-line: rgba(31, 42, 46, 0.085);
      --frame-mark: rgba(61, 107, 118, 0.42);
      --art-stroke: rgba(31, 42, 46, 0.14);
      --art-stroke-soft: rgba(31, 42, 46, 0.085);
      --art-accent: #3d6b76;
      --ball-bg: rgba(240, 243, 242, 0.96);
      --panel-shadow: 0 22px 58px rgba(22, 34, 38, 0.15), 0 2px 10px rgba(22, 34, 38, 0.05);
    }

    /* ========== Theme 4: Velvet Baroque Gothic (暗红丝绒) ========== */
    :host([data-skin="velvet"]) {
      --bg: #130c0f;
      --bg-elevated: rgba(19, 12, 15, 0.94);
      --bg-surface: rgba(240, 228, 218, 0.036);
      --bg-card: rgba(34, 19, 24, 0.56);
      --fg: #f2e8df;
      --muted: #9e8a87;
      --faint: rgba(242, 232, 223, 0.38);
      --line: rgba(212, 175, 122, 0.15);
      --line-strong: rgba(212, 175, 122, 0.34);
      --accent: #d4af7a;
      --accent-soft: rgba(212, 175, 122, 0.12);
      --accent-glow: rgba(176, 48, 66, 0.28);
      --accent-fg: #170d10;
      --soft: rgba(242, 232, 223, 0.06);
      --error: #e87a7a;
      --veil:
        radial-gradient(ellipse 76% 52% at 50% 10%, rgba(146, 34, 52, 0.26), transparent 64%),
        radial-gradient(ellipse 72% 54% at 85% 84%, rgba(112, 24, 42, 0.22), transparent 66%),
        radial-gradient(ellipse 56% 42% at 18% 72%, rgba(212, 175, 122, 0.075), transparent 64%),
        linear-gradient(180deg, rgba(28, 14, 19, 0.5) 0%, rgba(13, 8, 10, 0.88) 100%);
      --frame-line: rgba(212, 175, 122, 0.12);
      --frame-mark: rgba(212, 175, 122, 0.5);
      --art-stroke: rgba(212, 175, 122, 0.19);
      --art-stroke-soft: rgba(212, 175, 122, 0.095);
      --art-accent: #d4af7a;
      --ball-bg: rgba(21, 13, 16, 0.95);
      --panel-shadow: 0 28px 66px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(212, 175, 122, 0.18);
    }

    /* ========== Theme 5: Summer Peach Glasshouse (盛夏白桃) ========== */
    :host([data-skin="peach"]) {
      --bg: #faf2f0;
      --bg-elevated: rgba(250, 242, 240, 0.93);
      --bg-surface: rgba(58, 34, 38, 0.028);
      --bg-card: rgba(255, 251, 250, 0.68);
      --fg: #2f2023;
      --muted: #8a7074;
      --faint: rgba(47, 32, 35, 0.4);
      --line: rgba(168, 96, 106, 0.14);
      --line-strong: rgba(168, 96, 106, 0.3);
      --accent: #d45d6e;
      --accent-soft: rgba(212, 93, 110, 0.095);
      --accent-glow: rgba(212, 93, 110, 0.18);
      --accent-fg: #fff8f7;
      --soft: rgba(212, 93, 110, 0.055);
      --error: #c73848;
      --veil:
        linear-gradient(132deg, rgba(255, 252, 251, 0.78) 0%, rgba(255, 252, 251, 0) 46%),
        radial-gradient(ellipse 76% 52% at 88% 12%, rgba(244, 152, 162, 0.18), transparent 64%),
        radial-gradient(ellipse 84% 52% at 14% 90%, rgba(248, 198, 174, 0.22), transparent 68%);
      --frame-line: rgba(168, 96, 106, 0.11);
      --frame-mark: rgba(212, 93, 110, 0.46);
      --art-stroke: rgba(168, 96, 106, 0.18);
      --art-stroke-soft: rgba(168, 96, 106, 0.095);
      --art-accent: #d45d6e;
      --ball-bg: rgba(252, 245, 243, 0.96);
      --panel-shadow: 0 22px 58px rgba(84, 38, 46, 0.14), 0 2px 10px rgba(84, 38, 46, 0.05);
    }

    /* ========== Theme 6: Silver Halide 35mm Film (银盐胶片) ========== */
    :host([data-skin="film"]) {
      --bg: #141517;
      --bg-elevated: rgba(20, 21, 23, 0.94);
      --bg-surface: rgba(240, 242, 245, 0.035);
      --bg-card: rgba(30, 32, 36, 0.58);
      --fg: #edf0f2;
      --muted: #8b9098;
      --faint: rgba(237, 240, 242, 0.36);
      --line: rgba(237, 240, 242, 0.12);
      --line-strong: rgba(237, 240, 242, 0.28);
      --accent: #e05a3a;
      --accent-soft: rgba(224, 90, 58, 0.13);
      --accent-glow: rgba(224, 90, 58, 0.24);
      --accent-fg: #fdf9f7;
      --soft: rgba(237, 240, 242, 0.06);
      --error: #f0745a;
      --veil:
        radial-gradient(ellipse 76% 52% at 50% 42%, rgba(255, 255, 255, 0.05), transparent 66%),
        radial-gradient(ellipse 68% 48% at 88% 10%, rgba(224, 90, 58, 0.08), transparent 60%),
        linear-gradient(180deg, rgba(26, 28, 31, 0.5) 0%, rgba(14, 15, 17, 0.88) 100%);
      --frame-line: rgba(237, 240, 242, 0.1);
      --frame-mark: rgba(237, 240, 242, 0.42);
      --art-stroke: rgba(237, 240, 242, 0.16);
      --art-stroke-soft: rgba(237, 240, 242, 0.08);
      --art-accent: #e05a3a;
      --ball-bg: rgba(20, 21, 23, 0.95);
      --panel-shadow: 0 26px 64px rgba(0, 0, 0, 0.62), 0 0 0 1px rgba(237, 240, 242, 0.12);
    }

    /* ========== Theme 9: Misty Silver Lace (雾霭银蕾 · 银丝蝶影) ========== */
    :host([data-skin="lace"]) {
      --bg: #262b36;
      --bg-elevated: rgba(34, 39, 50, 0.93);
      --bg-surface: rgba(235, 241, 250, 0.045);
      --bg-card: rgba(46, 53, 66, 0.56);
      --fg: #eef2f8;
      --muted: #a6b0c2;
      --faint: rgba(238, 242, 248, 0.42);
      --line: rgba(216, 228, 245, 0.16);
      --line-strong: rgba(216, 228, 245, 0.34);
      --accent: #c5dcf5;
      --accent-soft: rgba(197, 220, 245, 0.13);
      --accent-glow: rgba(185, 212, 245, 0.26);
      --accent-fg: #1d222c;
      --soft: rgba(238, 242, 248, 0.07);
      --error: #f09c9c;
      --veil:
        radial-gradient(ellipse 84% 52% at 50% 100%, rgba(164, 174, 192, 0.34), transparent 68%),
        radial-gradient(ellipse 68% 48% at 50% 34%, rgba(197, 220, 245, 0.11), transparent 64%),
        linear-gradient(180deg, rgba(28, 32, 42, 0.86) 0%, rgba(46, 52, 66, 0.72) 56%, rgba(84, 92, 108, 0.72) 100%);
      --frame-line: rgba(216, 228, 245, 0.13);
      --frame-mark: rgba(216, 228, 245, 0.48);
      --art-stroke: rgba(226, 236, 250, 0.28);
      --art-stroke-soft: rgba(226, 236, 250, 0.15);
      --art-accent: #d8e9fc;
      --ball-bg: rgba(34, 39, 50, 0.94);
      --panel-shadow: 0 26px 64px rgba(10, 14, 24, 0.56), 0 0 0 1px rgba(216, 228, 245, 0.18);
    }

    /* ========== Theme 10: Starlight Glitter (点亮星光 · 漫天星尘) ========== */
    :host([data-skin="stardust"]) {
      --bg: #0c1226;
      --bg-elevated: rgba(12, 18, 38, 0.93);
      --bg-surface: rgba(224, 234, 255, 0.042);
      --bg-card: rgba(20, 30, 60, 0.56);
      --fg: #f1f5ff;
      --muted: #93a2c4;
      --faint: rgba(241, 245, 255, 0.4);
      --line: rgba(198, 218, 255, 0.15);
      --line-strong: rgba(198, 218, 255, 0.34);
      --accent: #d9e7ff;
      --accent-soft: rgba(217, 231, 255, 0.13);
      --accent-glow: rgba(164, 200, 255, 0.34);
      --accent-fg: #0c1226;
      --soft: rgba(241, 245, 255, 0.07);
      --error: #f09595;
      --veil:
        radial-gradient(ellipse 74% 48% at 50% 34%, rgba(104, 142, 232, 0.24), transparent 64%),
        radial-gradient(ellipse 76% 54% at 18% 82%, rgba(62, 86, 168, 0.24), transparent 66%),
        radial-gradient(ellipse 68% 46% at 84% 16%, rgba(124, 152, 224, 0.16), transparent 62%),
        linear-gradient(180deg, rgba(11, 17, 36, 0.72) 0%, rgba(18, 29, 62, 0.65) 54%, rgba(8, 12, 26, 0.92) 100%);
      --frame-line: rgba(198, 218, 255, 0.11);
      --frame-mark: rgba(217, 231, 255, 0.48);
      --art-stroke: rgba(217, 231, 255, 0.26);
      --art-stroke-soft: rgba(217, 231, 255, 0.13);
      --art-accent: #e8f1ff;
      --ball-bg: rgba(13, 20, 42, 0.95);
      --panel-shadow: 0 28px 66px rgba(0, 4, 18, 0.68), 0 0 0 1px rgba(198, 218, 255, 0.18);
    }

    /* ========== Theme 7: Tavern Editorial (跟随酒馆构成) ========== */
    :host([data-skin="tavern"]) {
      --bg: var(--SmartThemeBlurTintColor, #1e1f26);
      --bg-elevated: var(--SmartThemeBlurTintColor, #1e1f26);
      --bg-surface: color-mix(in srgb, var(--fg) 4%, transparent);
      --bg-card: color-mix(in srgb, var(--fg) 5.5%, transparent);
      --fg: var(--SmartThemeBodyColor, #ececef);
      --muted: color-mix(in srgb, var(--fg) 56%, transparent);
      --faint: color-mix(in srgb, var(--fg) 36%, transparent);
      --line: color-mix(in srgb, var(--fg) 14%, transparent);
      --line-strong: color-mix(in srgb, var(--fg) 30%, transparent);
      --accent: var(--SmartThemeQuoteColor, #9fb4ff);
      --accent-soft: color-mix(in srgb, var(--accent) 12%, transparent);
      --accent-glow: color-mix(in srgb, var(--accent) 22%, transparent);
      --accent-fg: var(--bg);
      --soft: color-mix(in srgb, var(--fg) 6.5%, transparent);
      --error: #ef9090;
      --veil: radial-gradient(ellipse 72% 48% at 82% 14%, color-mix(in srgb, var(--accent) 11%, transparent), transparent 64%);
      --frame-line: color-mix(in srgb, var(--fg) 10%, transparent);
      --frame-mark: color-mix(in srgb, var(--accent) 48%, transparent);
      --art-stroke: color-mix(in srgb, var(--fg) 15%, transparent);
      --art-stroke-soft: color-mix(in srgb, var(--fg) 8%, transparent);
      --art-accent: var(--accent);
      --ball-bg: var(--bg);
      --panel-shadow: 0 22px 54px rgba(0, 0, 0, 0.36);
    }

    /* ========== Theme 8: Crimson Editorial Paper (复古朱砂纸本) ========== */
    :host([data-skin="netease"]) {
      --bg: #f6f2eb;
      --bg-elevated: rgba(246, 242, 235, 0.93);
      --bg-surface: rgba(36, 26, 24, 0.028);
      --bg-card: rgba(255, 252, 246, 0.6);
      --fg: #231b19;
      --muted: #786b66;
      --faint: rgba(35, 27, 25, 0.42);
      --line: rgba(35, 27, 25, 0.12);
      --line-strong: rgba(35, 27, 25, 0.28);
      --accent: #bf3028;
      --accent-soft: rgba(191, 48, 40, 0.085);
      --accent-glow: rgba(191, 48, 40, 0.16);
      --accent-fg: #f7f3ec;
      --soft: rgba(35, 27, 25, 0.048);
      --error: #bf3028;
      --veil:
        linear-gradient(128deg, rgba(255, 251, 245, 0.72) 0%, rgba(255, 251, 245, 0) 44%),
        radial-gradient(ellipse 72% 48% at 88% 10%, rgba(191, 48, 40, 0.06), transparent 64%),
        radial-gradient(ellipse 80% 52% at 15% 94%, rgba(176, 146, 120, 0.12), transparent 68%);
      --frame-line: rgba(35, 27, 25, 0.09);
      --frame-mark: rgba(191, 48, 40, 0.4);
      --art-stroke: rgba(35, 27, 25, 0.14);
      --art-stroke-soft: rgba(35, 27, 25, 0.075);
      --art-accent: #bf3028;
      --ball-bg: rgba(246, 242, 235, 0.96);
      --panel-shadow: 0 22px 58px rgba(36, 20, 18, 0.18);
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
      transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease, transform 0.18s ease, opacity 0.18s ease;
    }
    button:hover { background: var(--soft); }
    button:active { opacity: 0.74; }
    button:disabled { opacity: 0.4; cursor: default; }
    button:focus-visible, input:focus-visible, select:focus-visible {
      outline: 1px solid var(--accent);
      outline-offset: 1px;
    }
    svg { display: block; }

    /* Pause animations inside closed panel to save battery & GPU */
    .panel:not([open]) * { animation-play-state: paused !important; }

    /* ========== Theme-Synchronized Bespoke Floating Charms (9 Artisan SVG Styles) ========== */
    .ball {
      position: absolute;
      z-index: 2;
      pointer-events: auto !important;
      touch-action: none;
      user-select: none;
      display: grid;
      place-items: center;
      width: 46px;
      height: 46px;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: var(--fg);
      padding: 0;
      overflow: visible;
      transition: width 0.22s ease, height 0.22s ease, transform 0.2s ease;
    }
    .ball:hover { background: transparent; transform: scale(1.06); }
    .ball:active { opacity: 0.88; transform: scale(0.95); }

    .ball-shell {
      position: relative;
      width: 100%;
      height: 100%;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: var(--ball-bg);
      border: 1px solid var(--line-strong);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.24), 0 0 0 1px rgba(255, 255, 255, 0.09) inset;
      transition: border-color 0.22s ease, box-shadow 0.22s ease, border-radius 0.22s ease;
    }
    .ball.playing .ball-shell {
      border-color: var(--accent);
      box-shadow: 0 6px 22px var(--accent-glow), 0 4px 14px rgba(0, 0, 0, 0.26);
    }

    /* Bespoke Theme Charm SVG Frame (exclusive active layer via display:none) */
    .ball-frame {
      position: absolute;
      inset: -11px;
      width: calc(100% + 22px);
      height: calc(100% + 22px);
      pointer-events: none;
      overflow: visible;
    }
    .ball-prog {
      transform: rotate(-90deg);
      transform-origin: 27px 27px;
      stroke-dasharray: 141.4;
      stroke-dashoffset: calc(141.4 - 141.4 * var(--ball-prog, 0));
      transition: stroke-dashoffset 0.25s linear;
    }
    .ball-charm { display: none; }
    .ball[data-ball-charm="swallow"] .bc-swallow { display: inline; }
    .ball[data-ball-charm="astrolabe"] .bc-astrolabe { display: inline; }
    .ball[data-ball-charm="lace"] .bc-lace { display: inline; }
    .ball[data-ball-charm="wings"] .bc-wings { display: inline; }
    .ball[data-ball-charm="jade"] .bc-jade { display: inline; }
    .ball[data-ball-charm="watch"] .bc-watch { display: inline; }
    .ball[data-ball-charm="blossom"] .bc-blossom { display: inline; }
    .ball[data-ball-charm="lens"] .bc-lens { display: inline; }
    .ball[data-ball-charm="seal"] .bc-seal { display: inline; }

    /* Subtle GPU animations per charm when playing */
    .ball-frame .bc-spin { transform-origin: 27px 27px; }
    .ball.playing .ball-frame .bc-spin {
      animation: spin-record 24s linear infinite;
      will-change: transform;
    }
    .ball-frame .bc-sway { transform-origin: 27px 50px; }
    .ball.playing .ball-frame .bc-sway {
      animation: gentle-sway 4s ease-in-out infinite;
    }
    .ball-frame .bc-float { transform-origin: 27px 27px; }
    .ball.playing .ball-frame .bc-float {
      animation: butterfly-float 3.2s ease-in-out infinite;
    }
    .ball.playing .ball-frame .bc-blink {
      animation: led-blink 1.6s ease-in-out infinite;
    }

    /* Miniature rotating album art cameo inside the ball */
    .ball-art {
      position: relative;
      width: 31px;
      height: 31px;
      border-radius: 50%;
      overflow: hidden;
      border: 1px solid var(--line-strong);
      display: grid;
      place-items: center;
      background: var(--bg-surface);
    }
    .ball-art img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 50%;
      display: block;
    }
    .ball.has-art.playing .ball-art img {
      animation: spin-record 18s linear infinite;
      will-change: transform;
    }
    .ball.has-art .ball-art::after {
      content: '';
      position: absolute;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--bg);
      border: 1.8px solid var(--accent);
      pointer-events: none;
    }
    .ball-sigil {
      width: 20px;
      height: 20px;
      color: var(--accent);
    }
    .ball.has-art .ball-sigil { display: none; }

    /* Special Jade Begonia square-softened shell accent */
    .ball[data-ball-charm="jade"] .ball-shell {
      border-radius: 13px;
    }
    .ball[data-ball-charm="lens"] .ball-shell {
      background: #141518;
      border-color: rgba(237, 240, 242, 0.34);
    }

    /* Live mini eq inside ball (Capsule mode + Edge Dock) */
    .ball-eq {
      display: none;
      align-items: flex-end;
      gap: 2px;
      height: 11px;
    }
    .ball-eq i {
      width: 1.8px;
      height: 100%;
      background: var(--accent);
      border-radius: 1px;
      transform-origin: bottom;
      transform: scaleY(0.35);
    }
    .ball.playing .ball-eq i:nth-child(1) { animation: eq-bar 0.85s ease-in-out infinite; }
    .ball.playing .ball-eq i:nth-child(2) { animation: eq-bar 0.68s ease-in-out 0.18s infinite; }
    .ball.playing .ball-eq i:nth-child(3) { animation: eq-bar 0.98s ease-in-out 0.1s infinite; }

    /* Optional Sleek Pill Capsule Charm */
    .ball[data-ball-charm="capsule"] {
      width: 66px;
      height: 36px;
      border-radius: 999px;
    }
    .ball[data-ball-charm="capsule"] .ball-shell {
      border-radius: 999px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 3px 10px 3px 4px;
      gap: 6px;
    }
    .ball[data-ball-charm="capsule"] .ball-frame { display: none; }
    .ball[data-ball-charm="capsule"] .ball-art {
      width: 27px;
      height: 27px;
      flex-shrink: 0;
    }
    .ball[data-ball-charm="capsule"] .ball-eq { display: inline-flex; }

    /* Docked Edge Bookmark Ribbon (Clean & Elegant for ALL Charms!) */
    .ball.dock-left,
    .ball.dock-right {
      width: 20px !important;
      height: 46px !important;
    }
    .ball.dock-left .ball-shell {
      border-radius: 0 11px 11px 0 !important;
      border-left: 0 !important;
      transform: none !important;
      padding: 0 !important;
      display: grid !important;
      place-items: center !important;
      background: var(--ball-bg) !important;
      box-shadow: 4px 4px 16px rgba(0, 0, 0, 0.22) !important;
    }
    .ball.dock-right .ball-shell {
      border-radius: 11px 0 0 11px !important;
      border-right: 0 !important;
      transform: none !important;
      padding: 0 !important;
      display: grid !important;
      place-items: center !important;
      background: var(--ball-bg) !important;
      box-shadow: -4px 4px 16px rgba(0, 0, 0, 0.22) !important;
    }
    .ball.dock-left .ball-frame,
    .ball.dock-right .ball-frame,
    .ball.dock-left .ball-art,
    .ball.dock-right .ball-art { display: none !important; }
    .ball.dock-left .ball-eq,
    .ball.dock-right .ball-eq {
      display: inline-flex !important;
      height: 14px;
    }

    @keyframes gentle-pulse {
      0%, 100% { opacity: 0.22; transform: scale(0.96); }
      50% { opacity: 0.65; transform: scale(1.03); }
    }

    /* ========== Dialog Panel & Theme-Specific Art Backdrops ========== */
    .panel::backdrop { background: rgba(10, 11, 18, 0.34); }
    .panel {
      pointer-events: auto !important;
      z-index: 3;
      position: fixed;
      inset: 0;
      margin: auto;
      padding: 0;
      width: min(376px, 90vw);
      height: min(632px, 82vh);
      height: min(632px, 82dvh);
      max-width: calc(100vw - 22px);
      max-height: calc(100dvh - 34px);
      min-width: 0;
      min-height: 0;
      background-color: var(--bg);
      background-image: var(--music-wallpaper, var(--veil));
      background-position: center;
      background-size: cover;
      color: var(--fg);
      border: 1px solid var(--line-strong);
      border-radius: 4px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      overscroll-behavior: none;
      touch-action: pan-y;
      box-shadow: var(--panel-shadow);
      isolation: isolate;
    }
    .panel.custom-wallpaper {
      --fg: #f5f4f9;
      --muted: rgba(245, 244, 249, 0.72);
      --faint: rgba(245, 244, 249, 0.45);
      --line: rgba(245, 244, 249, 0.2);
      --line-strong: rgba(245, 244, 249, 0.42);
      --soft: rgba(245, 244, 249, 0.12);
      --bg-surface: rgba(14, 16, 26, 0.36);
      --bg-card: rgba(14, 16, 26, 0.46);
      --bg-elevated: rgba(14, 16, 26, 0.76);
      --accent: #ffffff;
      --accent-soft: rgba(255, 255, 255, 0.16);
      --accent-glow: rgba(255, 255, 255, 0.24);
      --accent-fg: #12141c;
      --frame-line: rgba(255, 255, 255, 0.16);
      --frame-mark: rgba(255, 255, 255, 0.48);
    }
    .panel::before {
      content: '';
      position: absolute;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      background-image: ${GRAIN_SVG};
      background-size: 140px 140px;
      opacity: 0.92;
    }
    .panel.custom-wallpaper::before { opacity: 0.22; }
    .panel > * { min-width: 0; max-width: 100%; position: relative; z-index: 1; }

    .panel.opening {
      animation: panel-unfold 0.3s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    @keyframes panel-unfold {
      from { opacity: 0; transform: translateY(10px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .art-backdrop {
      position: absolute !important;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 0 !important;
      pointer-events: none;
      overflow: hidden;
      transition: opacity 0.3s ease;
    }
    .art-layer { display: none; }
    :host([data-skin="paper"]) .art-paper,
    :host([data-skin="tavern"]) .art-paper,
    :host([data-skin="netease"]) .art-paper,
    :host(:not([data-skin])) .art-paper { display: inline; }
    :host([data-skin="astrolabe"]) .art-astrolabe { display: inline; }
    :host([data-skin="celadon"]) .art-celadon { display: inline; }
    :host([data-skin="velvet"]) .art-velvet { display: inline; }
    :host([data-skin="peach"]) .art-peach { display: inline; }
    :host([data-skin="film"]) .art-film { display: inline; }
    :host([data-skin="lace"]) .art-lace { display: inline; }
    :host([data-skin="stardust"]) .art-stardust { display: inline; }

    .panel[data-page="home"] .art-layer,
    .panel[data-page="search"] .art-layer,
    .panel[data-page="lists"] .art-layer,
    .panel[data-page="queue"] .art-layer { opacity: 0.65; }
    .panel[data-page="now"] .velvet-apex { opacity: 0.28; }
    .panel[data-page="now"] .astro-lunar { opacity: 0.22; }
    .panel[data-page="lyrics"] .art-layer { opacity: 0.34; }
    .panel.custom-wallpaper .art-layer { opacity: 0.22; }
    .panel[data-page="official"] .art-backdrop { opacity: 0; }

    /* ========== Editorial Masthead Header ========== */
    .head {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      gap: 6px;
      min-height: 48px;
      padding: 10px 14px 9px;
      border-bottom: 1px solid var(--line);
      background: linear-gradient(to bottom, var(--bg-elevated) 70%, transparent);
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
      max-width: 28%;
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
      border-color: var(--line-strong);
      background: var(--soft);
    }
    .head .icon-btn svg { width: 14px; height: 14px; }
    .head .theme-toggle {
      color: var(--accent);
      border-color: var(--line);
      background: var(--bg-surface);
    }
    .head .theme-toggle:hover {
      border-color: var(--accent);
      background: var(--accent-soft);
    }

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
      padding: 14px 16px 18px;
      scrollbar-width: thin;
      scrollbar-color: var(--line-strong) transparent;
    }
    .body > * { min-width: 0; max-width: 100%; }
    .official-frame { width: 100%; min-height: 0; flex: 1; border: 0; }
    .official-play { align-self: flex-start; margin: 0 16px 8px; }
    .body::-webkit-scrollbar { width: 3px; }
    .body::-webkit-scrollbar-thumb { background: var(--line-strong); border-radius: 3px; }
    .body::-webkit-scrollbar-track { background: transparent; }

    /* ========== Status Message ========== */
    .message {
      flex-shrink: 0;
      padding: 4px 16px 6px;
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
      line-height: 1.65;
      overflow-wrap: anywhere;
    }
    .meta-tag {
      font-family: var(--font-mono);
      font-size: 9.5px;
      letter-spacing: 0.14em;
      color: var(--muted);
      text-transform: uppercase;
    }

    .primary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      border: 1px solid var(--line-strong);
      border-radius: 999px;
      background: var(--bg-card);
      padding: 7px 16px;
      font-family: var(--font-serif);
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
      background: var(--bg-surface);
    }
    .more:hover { border-color: var(--accent); color: var(--fg); background: var(--accent-soft); }

    .section-head {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 20px 0 11px;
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
      background: linear-gradient(to right, var(--line-strong), var(--line) 60%, transparent);
    }
    .section-head .en {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 9.5px;
      letter-spacing: 0.12em;
      color: var(--faint);
      flex-shrink: 0;
    }

    /* ========== Login Exhibition Prologue ========== */
    .login {
      text-align: center;
      padding: 20px 8px 12px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    .login-emblem {
      width: 44px;
      height: 44px;
      margin-bottom: 2px;
      color: var(--accent);
    }
    .login-eyebrow {
      font-family: var(--font-mono);
      font-size: 9.5px;
      letter-spacing: 0.2em;
      color: var(--muted);
    }
    .login h3 {
      margin: 0;
      font-family: var(--font-serif);
      font-weight: 500;
      font-size: 22px;
      letter-spacing: 0.06em;
      line-height: 1.3;
    }
    .login-sub {
      margin: -4px 0 4px;
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 11.5px;
      color: var(--muted);
      letter-spacing: 0.05em;
    }
    .qr-frame {
      position: relative;
      padding: 13px;
      border: 1px solid var(--line-strong);
      margin: 8px auto;
      background: var(--bg-card);
    }
    .qr-frame::before, .qr-frame::after {
      content: '';
      position: absolute;
      width: 10px;
      height: 10px;
      border-color: var(--accent);
      border-style: solid;
    }
    .qr-frame::before { top: -3px; left: -3px; border-width: 1.5px 0 0 1.5px; }
    .qr-frame::after { bottom: -3px; right: -3px; border-width: 0 1.5px 1.5px 0; }
    .login img {
      display: block;
      width: 158px;
      height: 158px;
      background: #fff;
      padding: 6px;
    }

    /* ========== Home View (Magazine Masthead & Gallery) ========== */
    .home-banner {
      position: relative;
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 10px;
      padding: 2px 0 13px;
      border-bottom: 1px solid var(--line-strong);
      margin-bottom: 14px;
    }
    .home-banner::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: -3px;
      height: 1px;
      background: var(--line);
    }
    .home-banner-main {
      font-family: var(--font-serif);
      font-size: 20px;
      font-weight: 500;
      line-height: 1.2;
      letter-spacing: 0.04em;
    }
    .home-banner-main em {
      display: block;
      font-size: 10px;
      font-style: italic;
      color: var(--muted);
      letter-spacing: 0.14em;
      margin-top: 4px;
    }
    .home-banner-meta {
      text-align: right;
      font-family: var(--font-mono);
      font-size: 9px;
      line-height: 1.55;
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
      min-height: 88px;
      text-align: left;
      background: var(--bg-card);
      border: 1px solid var(--line);
      border-radius: 3px;
      padding: 11px 12px 12px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 6px;
      overflow: hidden;
      overflow-wrap: anywhere;
    }
    .tile::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 24px;
      height: 1.5px;
      background: var(--accent);
      opacity: 0.7;
      transition: width 0.24s ease;
    }
    .tile:hover {
      border-color: var(--accent);
      background: var(--accent-soft);
      transform: translateY(-1px);
    }
    .tile:hover::before { width: 100%; }
    .tile-motif {
      position: absolute;
      right: -6px;
      bottom: -8px;
      width: 54px;
      height: 54px;
      color: var(--accent);
      opacity: 0.12;
      pointer-events: none;
      transition: opacity 0.22s ease, transform 0.28s ease;
    }
    .tile:hover .tile-motif { opacity: 0.24; transform: scale(1.06); }
    .tile-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--font-mono);
      font-size: 9px;
      letter-spacing: 0.12em;
      color: var(--muted);
    }
    .tile-top .arrow { color: var(--accent); font-size: 11px; }
    .tile strong {
      font-family: var(--font-serif);
      font-size: 14.5px;
      font-weight: 600;
      letter-spacing: 0.05em;
    }
    .tile small {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 10.5px;
      color: var(--muted);
    }

    /* Curated Playlist Exhibition Plates */
    .shelf {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      align-items: start;
      gap: 13px 10px;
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
    .shelf button:hover .shelf-img { transform: scale(1.045); }
    .shelf-frame {
      position: relative;
      padding: 3.5px;
      border: 1px solid var(--line);
      background: var(--bg-card);
      transition: border-color 0.2s ease;
    }
    .shelf-crop {
      width: 100%;
      aspect-ratio: 1;
      overflow: hidden;
      background: var(--soft);
    }
    .shelf .shelf-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .shelf-idx {
      position: absolute;
      bottom: 6px;
      right: 6px;
      padding: 1px 4px;
      font-family: var(--font-mono);
      font-size: 8px;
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
      margin-top: 6px;
      color: var(--fg);
    }

    /* ========== Track List (Editorial Index + Live Equalizer Bars) ========== */
    .list { display: flex; flex-direction: column; min-width: 0; }
    .item {
      display: flex;
      align-items: center;
      width: 100%;
      min-width: 0;
      text-align: left;
      gap: 10px;
      min-height: 52px;
      border-bottom: 1px solid var(--line);
      border-radius: 0;
      padding: 7px 4px;
      overflow: hidden;
      position: relative;
    }
    .item:hover { background: var(--soft); }
    .item-idx {
      flex: 0 0 22px;
      font-family: var(--font-mono);
      font-size: 9.5px;
      letter-spacing: 0.04em;
      color: var(--faint);
      text-align: center;
      font-variant-numeric: tabular-nums;
      display: grid;
      place-items: center;
    }
    .eq {
      display: inline-flex;
      align-items: flex-end;
      gap: 2px;
      height: 11px;
    }
    .eq i {
      display: block;
      width: 1.8px;
      height: 100%;
      background: var(--accent);
      transform-origin: bottom;
      transform: scaleY(0.35);
    }
    .eq.playing i:nth-child(1) { animation: eq-bar 0.9s ease-in-out infinite; }
    .eq.playing i:nth-child(2) { animation: eq-bar 0.72s ease-in-out 0.2s infinite; }
    .eq.playing i:nth-child(3) { animation: eq-bar 1.05s ease-in-out 0.1s infinite; }
    @keyframes eq-bar {
      0%, 100% { transform: scaleY(0.28); }
      50% { transform: scaleY(1); }
    }

    .item.current {
      background: linear-gradient(90deg, var(--accent-soft), transparent 92%);
      border-bottom-color: var(--accent);
    }
    .item.current .name { color: var(--accent); font-weight: 600; }
    .item .song-art, .item img {
      flex: 0 0 38px;
      width: 38px;
      height: 38px;
      object-fit: cover;
      border: 1px solid var(--line);
      padding: 1.5px;
      background: var(--bg-card);
    }
    .item.current .song-art { border-color: var(--accent); }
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
      font-size: 9.5px;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }
    .item .vip {
      display: inline-block;
      vertical-align: 1px;
      font-family: var(--font-mono);
      font-size: 7.5px;
      letter-spacing: 0.08em;
      color: var(--accent);
      border: 1px solid var(--accent);
      padding: 0 3px;
      line-height: 1.35;
      margin-left: 5px;
    }

    /* ========== Search View (Editorial Listening Index) ========== */
    .search {
      display: flex;
      align-items: center;
      gap: 7px;
      margin-bottom: 14px;
      padding: 5px 8px 5px 10px;
      border: 1px solid var(--line-strong);
      border-radius: 3px;
      background: var(--bg-card);
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .search-ic {
      width: 14px;
      height: 14px;
      color: var(--muted);
      flex-shrink: 0;
    }
    .search input {
      min-width: 0;
      flex: 1;
      padding: 5px 2px;
      border: 0;
      background: transparent;
      font-family: var(--font-serif);
      font-size: 13px;
      letter-spacing: 0.03em;
    }
    .search input::placeholder { color: var(--faint); font-style: italic; }
    .search input:focus-visible { outline: none; }
    .search:focus-within {
      border-color: var(--accent);
      box-shadow: 0 0 0 2px var(--accent-soft);
    }
    .search-clear {
      width: 22px;
      height: 22px;
      padding: 0;
      border-radius: 50%;
      display: grid;
      place-items: center;
      color: var(--muted);
      font-size: 13px;
      flex-shrink: 0;
    }
    .search .primary { padding: 4px 12px; font-size: 11px; flex-shrink: 0; }

    /* Curated Empty Search Lounge */
    .search-lounge {
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding-top: 2px;
    }
    .search-section-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
    }
    .search-section-top .link-btn {
      font-family: var(--font-mono);
      font-size: 9px;
      letter-spacing: 0.1em;
      color: var(--muted);
      padding: 2px 6px;
    }
    .search-section-top .link-btn:hover { color: var(--accent); }
    .chip-wrap {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
    }
    .tag-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 5px 11px;
      border: 1px solid var(--line);
      border-radius: 999px;
      background: var(--bg-card);
      font-family: var(--font-serif);
      font-size: 11.5px;
      letter-spacing: 0.04em;
      color: var(--fg);
    }
    .tag-chip .chip-num {
      font-family: var(--font-mono);
      font-size: 8.5px;
      color: var(--accent);
      opacity: 0.85;
    }
    .tag-chip:hover {
      border-color: var(--accent);
      background: var(--accent-soft);
      transform: translateY(-1px);
    }
    .search-colophon {
      margin-top: 8px;
      padding: 18px 14px;
      border: 1px dashed var(--line-strong);
      border-radius: 3px;
      background: var(--bg-surface);
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }
    .search-colophon svg {
      width: 34px;
      height: 34px;
      color: var(--accent);
      opacity: 0.72;
    }
    .search-colophon strong {
      font-family: var(--font-serif);
      font-size: 13px;
      font-weight: 500;
      letter-spacing: 0.12em;
    }
    .search-colophon small {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 10.5px;
      color: var(--muted);
      letter-spacing: 0.04em;
    }

    /* ========== Profile & Playlists (Editorial Ex-Libris Collector Card) ========== */
    .crumb {
      display: flex;
      align-items: center;
      gap: 9px;
      padding-bottom: 10px;
      margin-bottom: 10px;
      border-bottom: 1px solid var(--line);
    }
    .crumb button {
      border: 1px solid var(--line-strong);
      border-radius: 999px;
      padding: 3px 11px;
      font-size: 11px;
      flex-shrink: 0;
      background: var(--bg-card);
    }
    .crumb span {
      font-family: var(--font-serif);
      font-size: 14.5px;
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
      margin-bottom: 10px;
    }
    .playlist-meta-bar .primary { padding: 5px 13px; font-size: 11px; }

    /* Redesigned Ex-Libris Collector Pass */
    .profile-card {
      position: relative;
      border: 1px solid var(--line-strong);
      background: var(--bg-card);
      border-radius: 3px;
      margin-bottom: 10px;
      overflow: hidden;
    }
    .profile-card::before, .profile-card::after {
      content: '';
      position: absolute;
      width: 9px;
      height: 9px;
      border-color: var(--accent);
      border-style: solid;
      opacity: 0.65;
      pointer-events: none;
    }
    .profile-card::before { top: 4px; left: 4px; border-width: 1px 0 0 1px; }
    .profile-card::after { top: 4px; right: 4px; border-width: 1px 1px 0 0; }
    .profile-banner-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 7px 12px 6px;
      border-bottom: 1px dashed var(--line);
      font-family: var(--font-mono);
      font-size: 8.5px;
      letter-spacing: 0.16em;
      color: var(--muted);
    }
    .profile-banner-top b { color: var(--accent); font-weight: 600; }
    .profile-main {
      position: relative;
      display: flex;
      align-items: center;
      gap: 13px;
      padding: 13px 13px 12px;
      text-align: left;
    }
    .profile-ornament {
      position: absolute;
      right: -12px;
      top: -12px;
      width: 96px;
      height: 96px;
      color: var(--accent);
      opacity: 0.11;
      pointer-events: none;
    }
    .avatar-ring {
      position: relative;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      width: 64px;
      height: 64px;
      border: 1px solid var(--line-strong);
      border-radius: 50%;
      padding: 4px;
      background: var(--bg);
      box-shadow: 0 0 0 3px var(--bg-surface);
    }
    .avatar-ring::before {
      content: '';
      position: absolute;
      inset: -4px;
      border-radius: 50%;
      border: 1px dashed var(--line);
      pointer-events: none;
    }
    .avatar-ring::after {
      content: '';
      position: absolute;
      top: 2px;
      right: 2px;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--accent);
      box-shadow: 0 0 0 2px var(--bg);
    }
    .profile-card img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      display: block;
    }
    .profile-info {
      min-width: 0;
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .profile-card strong {
      display: block;
      font-family: var(--font-serif);
      font-size: 16.5px;
      font-weight: 600;
      letter-spacing: 0.05em;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .profile-sub {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 10.5px;
      color: var(--muted);
      letter-spacing: 0.05em;
    }
    .profile-stats {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-top: 4px;
      font-family: var(--font-mono);
      font-size: 9px;
      letter-spacing: 0.08em;
      color: var(--muted);
    }
    .profile-stats b { color: var(--fg); font-weight: 600; }
    .profile-actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      border-top: 1px solid var(--line);
      background: var(--bg-surface);
    }
    .profile-actions button {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      border-radius: 0;
      padding: 9px 8px;
      font-family: var(--font-serif);
      font-size: 11.5px;
      letter-spacing: 0.06em;
      color: var(--fg);
    }
    .profile-actions button:first-child {
      border-right: 1px solid var(--line);
    }
    .profile-actions button svg {
      width: 12.5px;
      height: 12.5px;
      color: var(--accent);
      flex-shrink: 0;
    }
    .profile-actions button:hover {
      background: var(--accent-soft);
      color: var(--accent);
    }

    /* ========================================================================
       NOW PLAYING — 6 DISTINCT PHYSICAL STAGE MODES (Zero Monotony!)
       1. gallery (画册展框)   2. jewel (透光 CD 盒)    3. film (35mm 胶片画幅)
       4. scroll  (宋韵团扇)   5. orb   (悬浮星仪)      6. vinyl (典藏黑胶)
    ======================================================================== */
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
      padding: 10px 18px 8px;
      text-align: center;
    }

    .now-index {
      font-family: var(--font-mono);
      font-size: 9px;
      letter-spacing: 0.2em;
      color: var(--muted);
      margin-bottom: 10px;
      flex-shrink: 0;
    }
    .now-index b { color: var(--accent); font-weight: 600; }

    .now-stage {
      position: relative;
      margin: 2px auto 15px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      cursor: pointer;
    }

    @keyframes spin-record { to { transform: rotate(360deg); } }
    @keyframes spin-reverse { to { transform: rotate(-360deg); } }
    @keyframes gentle-sway {
      0%, 100% { transform: rotate(-3.2deg); }
      50% { transform: rotate(3.2deg); }
    }
    @keyframes plumb-breathe {
      0%, 100% { opacity: 0.45; transform: translateY(0); }
      50% { opacity: 0.95; transform: translateY(3px); }
    }
    @keyframes led-blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }

    /* ---------- Stage Mode 1: VINYL (典藏黑胶 · 留声星盘) ---------- */
    .stage-vinyl {
      width: min(82%, 226px, 35dvh);
      aspect-ratio: 1;
    }
    .stage-vinyl::before {
      content: '';
      position: absolute;
      inset: 8%;
      border-radius: 50%;
      background: radial-gradient(circle, var(--accent-glow) 0%, transparent 72%);
      opacity: 0.55;
      pointer-events: none;
      transition: opacity 0.35s ease;
    }
    .stage-vinyl.is-playing::before { opacity: 0.9; }
    .stage-geo {
      position: absolute;
      inset: -3%;
      width: 106%;
      height: 106%;
      pointer-events: none;
      overflow: visible;
    }
    .stage-geo .astro-ring {
      transform-origin: 120px 120px;
      animation: spin-record 76s linear infinite;
      animation-play-state: paused;
    }
    .stage-geo.playing .astro-ring {
      animation-play-state: running;
      will-change: transform;
    }
    .record {
      position: relative;
      width: 68%;
      height: 68%;
      border-radius: 50%;
      padding: 11%;
      border: 1px solid var(--line-strong);
      background: repeating-radial-gradient(circle at center, rgba(16, 17, 22, 0.92) 0px, rgba(16, 17, 22, 0.92) 2px, rgba(36, 38, 46, 0.94) 3px, rgba(16, 17, 22, 0.92) 4.5px);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.24), 0 0 0 4px var(--bg), 0 0 0 5px var(--line);
      display: grid;
      place-items: center;
      animation: spin-record 26s linear infinite;
      animation-play-state: paused;
    }
    .record.playing {
      animation-play-state: running;
      will-change: transform;
      border-color: var(--accent);
      box-shadow: 0 14px 36px rgba(0, 0, 0, 0.28), 0 0 0 4px var(--bg), 0 0 0 5px var(--accent);
    }
    .record img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 50%;
      border: 1.5px solid rgba(255, 255, 255, 0.16);
      display: block;
    }
    .record::after {
      content: '';
      position: absolute;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: var(--bg);
      border: 2.5px solid var(--accent);
      box-shadow: 0 0 0 2px rgba(16, 17, 22, 0.72);
      pointer-events: none;
    }
    .record-needle {
      position: absolute;
      right: 1%;
      top: -1%;
      width: 34%;
      height: 46%;
      overflow: visible;
      transform-origin: 80% 11%;
      transform: rotate(19deg);
      transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      pointer-events: none;
    }
    .record-needle.playing { transform: rotate(0deg); }

    /* ---------- Stage Mode 2: GALLERY (画册展框 · 纸本构成，完全不转圈) ---------- */
    .stage-gallery {
      width: min(74%, 206px, 34dvh);
      padding: 10px 10px 24px;
      background: var(--bg-card);
      border: 1px solid var(--line-strong);
      box-shadow: 0 14px 34px rgba(0, 0, 0, 0.12);
    }
    .stage-gallery::before {
      content: '';
      position: absolute;
      inset: -8px;
      border: 1px dashed var(--line);
      pointer-events: none;
    }
    .stage-gallery.is-playing {
      border-color: var(--accent);
      box-shadow: 0 14px 36px var(--accent-glow);
    }
    .gallery-crop {
      position: relative;
      width: 100%;
      aspect-ratio: 1;
      overflow: hidden;
      border: 1px solid var(--line);
      background: var(--soft);
    }
    .gallery-crop img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .stage-gallery:hover .gallery-crop img { transform: scale(1.035); }
    .gallery-caption {
      position: absolute;
      left: 10px;
      right: 10px;
      bottom: 5px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--font-mono);
      font-size: 8px;
      letter-spacing: 0.14em;
      color: var(--muted);
    }
    .gallery-caption b { color: var(--accent); font-weight: 600; }
    .gallery-plumb {
      position: absolute;
      right: -18px;
      top: 8px;
      width: 14px;
      height: 82%;
      pointer-events: none;
    }
    .gallery-plumb.playing {
      animation: plumb-breathe 3.2s ease-in-out infinite;
    }

    /* ---------- Stage Mode 3: JEWEL (透明亚克力 CD 盒 + 探出的炫光 CD 碟) ---------- */
    .stage-jewel {
      width: min(88%, 248px);
      height: min(192px, 31dvh);
      display: flex;
      align-items: center;
      justify-content: flex-start;
      padding-left: 4%;
    }
    .jewel-case {
      position: relative;
      z-index: 2;
      height: 100%;
      aspect-ratio: 1;
      display: flex;
      border-radius: 3px;
      background: var(--bg-card);
      border: 1px solid var(--line-strong);
      box-shadow: 0 14px 32px rgba(0, 0, 0, 0.18), 0 0 0 1px rgba(255, 255, 255, 0.32) inset;
      overflow: hidden;
    }
    /* Translucent acrylic ribbed spine */
    .jewel-spine {
      width: 14px;
      flex-shrink: 0;
      border-right: 1px solid var(--line-strong);
      background:
        repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.22) 0px, rgba(255, 255, 255, 0.22) 1px, transparent 1px, transparent 3.5px),
        linear-gradient(to right, rgba(255, 255, 255, 0.16), rgba(0, 0, 0, 0.05));
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .jewel-spine span {
      writing-mode: vertical-rl;
      font-family: var(--font-mono);
      font-size: 7px;
      letter-spacing: 0.16em;
      color: var(--muted);
      opacity: 0.85;
    }
    .jewel-cover-wrap {
      position: relative;
      flex: 1;
      min-width: 0;
      height: 100%;
      overflow: hidden;
    }
    .jewel-cover-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    /* Crisp diagonal acrylic light sheen */
    .jewel-cover-wrap::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(125deg, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0.06) 34%, transparent 38%, transparent 72%, rgba(255, 255, 255, 0.14) 100%);
      pointer-events: none;
    }
    /* Holographic metallic CD disc peeking cleanly out to the right */
    .cd-disc {
      position: absolute;
      z-index: 1;
      right: 3%;
      height: 88%;
      aspect-ratio: 1;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.45);
      background:
        radial-gradient(circle at center, transparent 0 18%, rgba(255, 255, 255, 0.42) 18.5% 25%, transparent 25.5%),
        conic-gradient(from 25deg, #e7e4ee, #f8d8e0, #d4e8f8, #f7eed6, #dcd6f2, #e7e4ee, #f2d4df, #d2e4f4, #e7e4ee);
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.18);
      display: grid;
      place-items: center;
      animation: spin-record 14s linear infinite;
      animation-play-state: paused;
    }
    .cd-disc.playing {
      animation-play-state: running;
      will-change: transform;
    }
    .cd-disc::after {
      content: '';
      width: 24%;
      height: 24%;
      border-radius: 50%;
      background: var(--bg);
      border: 3px solid var(--accent);
      box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.65);
    }

    /* ---------- Stage Mode 4: FILM (35mm 电影胶片取景框) ---------- */
    .stage-film {
      width: min(88%, 250px);
      padding: 17px 11px 22px;
      border-radius: 3px;
      background: #141518;
      border: 1px solid var(--line-strong);
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.3);
      color: #e4e6ea;
    }
    /* Top & bottom 35mm sprocket holes via lightweight CSS gradient */
    .stage-film::before,
    .stage-film::after {
      content: '';
      position: absolute;
      left: 10px;
      right: 10px;
      height: 6px;
      background-image: repeating-linear-gradient(to right, rgba(255, 255, 255, 0.22) 0 9px, transparent 9px 18px);
      pointer-events: none;
    }
    .stage-film::before { top: 5px; }
    .stage-film::after { bottom: 13px; opacity: 0.45; height: 4px; }
    .film-window {
      position: relative;
      width: 100%;
      aspect-ratio: 4 / 3;
      overflow: hidden;
      background: #0c0d10;
      border: 1px solid rgba(255, 255, 255, 0.16);
    }
    .film-window img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    /* Subtle rangefinder brackets overlay */
    .film-hud {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background:
        linear-gradient(to bottom, rgba(0, 0, 0, 0.42) 0%, transparent 30%),
        radial-gradient(circle, transparent 58%, rgba(0, 0, 0, 0.32) 100%);
    }
    .film-hud-top {
      position: absolute;
      top: 6px;
      left: 8px;
      right: 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--font-mono);
      font-size: 7.5px;
      letter-spacing: 0.12em;
      color: rgba(255, 255, 255, 0.85);
      text-shadow: 0 1px 4px rgba(0, 0, 0, 0.7);
    }
    .film-led {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .film-led i {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--accent);
      display: inline-block;
      opacity: 0.45;
    }
    .film-led.playing i {
      opacity: 1;
      animation: led-blink 1.5s ease-in-out infinite;
    }
    .film-strip-meta {
      position: absolute;
      left: 11px;
      right: 11px;
      bottom: 2px;
      display: flex;
      justify-content: space-between;
      font-family: var(--font-mono);
      font-size: 7.5px;
      letter-spacing: 0.12em;
      color: rgba(224, 152, 92, 0.82);
    }

    /* ---------- Stage Mode 5: SCROLL (宋画册页 · 绫裱圆窗 + 玉坠细绦) ---------- */
    .stage-scroll {
      width: min(74%, 212px, 34dvh);
      display: flex;
      flex-direction: column;
      align-items: center;
      padding-bottom: 24px;
    }
    .fan-mat {
      position: relative;
      width: 100%;
      aspect-ratio: 1;
      padding: 13px;
      background: var(--bg-card);
      border: 1px solid var(--line-strong);
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.09);
      display: grid;
      place-items: center;
    }
    .fan-mat::before {
      content: '';
      position: absolute;
      inset: 5px;
      border: 1px solid var(--line);
      pointer-events: none;
    }
    .fan-face {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: 50%;
      overflow: hidden;
      border: 1px solid var(--line-strong);
      box-shadow: 0 0 0 3px var(--bg-card), 0 0 0 4px var(--line);
    }
    .stage-scroll.is-playing .fan-face {
      border-color: var(--accent);
    }
    .fan-face img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .fan-face::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: 50%;
      box-shadow: inset 0 0 18px rgba(0, 0, 0, 0.14);
      pointer-events: none;
    }
    /* Song cinnabar seal tucked inside silk mat top-right corner */
    .fan-seal {
      position: absolute;
      top: 10px;
      right: 10px;
      padding: 3px 2.5px;
      writing-mode: vertical-rl;
      font-family: var(--font-serif);
      font-size: 8.5px;
      line-height: 1;
      letter-spacing: 0.1em;
      color: #b64b3c;
      border: 1px solid rgba(182, 75, 60, 0.72);
      background: var(--bg-card);
    }
    .fan-pendant {
      position: absolute;
      bottom: -2px;
      left: 50%;
      width: 16px;
      height: 28px;
      margin-left: -8px;
      transform-origin: 50% 0;
      pointer-events: none;
    }
    .fan-pendant.playing {
      animation: gentle-sway 4.8s ease-in-out infinite;
    }

    /* ---------- Stage Mode 6: ORB (悬浮月相星仪 · 无黑胶边框) ---------- */
    .stage-orb {
      width: min(82%, 226px, 35dvh);
      aspect-ratio: 1;
    }
    .stage-orb::before {
      content: '';
      position: absolute;
      inset: 12%;
      border-radius: 50%;
      background: radial-gradient(circle, var(--accent-glow) 0%, transparent 72%);
      opacity: 0.65;
      pointer-events: none;
      transition: opacity 0.35s ease;
    }
    .stage-orb.is-playing::before { opacity: 1; }
    .orb-rings {
      position: absolute;
      inset: -4%;
      width: 108%;
      height: 108%;
      pointer-events: none;
      overflow: visible;
    }
    .orb-rings .orb-cw {
      transform-origin: 120px 120px;
      animation: spin-record 36s linear infinite;
      animation-play-state: paused;
    }
    .orb-rings .orb-ccw {
      transform-origin: 120px 120px;
      animation: spin-reverse 54s linear infinite;
      animation-play-state: paused;
    }
    .orb-rings.playing .orb-cw,
    .orb-rings.playing .orb-ccw {
      animation-play-state: running;
      will-change: transform;
    }
    .orb-moon {
      position: relative;
      width: 63%;
      height: 63%;
      border-radius: 50%;
      padding: 4px;
      border: 1px solid var(--line-strong);
      background: radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.22), transparent 65%);
      box-shadow: 0 0 34px var(--accent-glow), 0 12px 28px rgba(0, 0, 0, 0.28);
      overflow: hidden;
    }
    .orb-moon img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      display: block;
    }


    @keyframes star-twinkle {
      0%, 100% { opacity: 0.28; }
      50% { opacity: 0.95; }
    }
    @keyframes butterfly-float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-2.5px); }
    }

    /* ---------- Stage Mode 7: FILIGREE (精细银蕾浮雕框 · 24瓣蕾丝 + 纤细蝶影) ---------- */
    .stage-filigree {
      width: min(86%, 240px, 37dvh);
      aspect-ratio: 1;
      margin-top: 2px;
    }
    .stage-filigree::before {
      content: '';
      position: absolute;
      inset: 8%;
      border-radius: 50%;
      background: radial-gradient(circle, var(--accent-glow) 0%, transparent 70%);
      opacity: 0.55;
      pointer-events: none;
      transition: opacity 0.35s ease;
    }
    .stage-filigree.is-playing::before { opacity: 0.9; }
    .filigree-wreath {
      position: absolute;
      inset: -6%;
      width: 112%;
      height: 112%;
      pointer-events: none;
      overflow: visible;
    }
    .filigree-wreath .lace-spin {
      transform-origin: 120px 120px;
      animation: spin-record 96s linear infinite;
      animation-play-state: paused;
    }
    .filigree-wreath.playing .lace-spin {
      animation-play-state: running;
      will-change: transform;
    }
    .filigree-wreath .bfly-group { transform-origin: 120px 120px; }
    .filigree-wreath.playing .bfly-group {
      animation: butterfly-float 3.8s ease-in-out infinite;
    }
    .filigree-disc {
      position: relative;
      width: 59%;
      height: 59%;
      border-radius: 50%;
      padding: 3px;
      border: 1px solid var(--accent);
      background: var(--bg-card);
      box-shadow: 0 0 22px var(--accent-glow), 0 10px 26px rgba(0, 0, 0, 0.24);
      overflow: hidden;
      animation: spin-record 32s linear infinite;
      animation-play-state: paused;
    }
    .filigree-disc.playing {
      animation-play-state: running;
      will-change: transform;
    }
    .filigree-disc img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      display: block;
    }
    /* Sleek hairline jeweled top tonearm (well above the ring, delicate needle) */
    .top-arm {
      position: absolute;
      left: 50%;
      top: -9%;
      width: 42%;
      height: 44%;
      margin-left: -21%;
      overflow: visible;
      transform-origin: 50% 9%;
      transform: rotate(-16deg);
      transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      pointer-events: none;
      z-index: 3;
    }
    .top-arm.playing { transform: rotate(0deg); }

    /* ---------- Stage Mode 8: GLITTER (星光闪粉 · 柔光星云晕 + 无边框星尘 + 璀璨星雨) ---------- */
    .stage-glitter {
      width: min(86%, 242px, 37dvh);
      aspect-ratio: 1;
      margin-bottom: 24px;
    }
    /* Pure diffused soft-glow halo ring (NO hard plastic donut!) */
    .stage-glitter::before {
      content: '';
      position: absolute;
      inset: 2%;
      border-radius: 50%;
      background: radial-gradient(circle,
        transparent 38%,
        rgba(220, 236, 255, 0.14) 47%,
        rgba(240, 248, 255, 0.24) 55%,
        rgba(176, 208, 255, 0.14) 64%,
        transparent 74%);
      opacity: 0.82;
      pointer-events: none;
      transition: opacity 0.35s ease;
    }
    .stage-glitter.is-playing::before { opacity: 1; }
    .glitter-svg {
      position: absolute;
      inset: -8%;
      width: 116%;
      height: 130%;
      pointer-events: none;
      overflow: visible;
    }
    .glitter-svg .glitter-ring-a {
      transform-origin: 120px 120px;
      animation: spin-record 48s linear infinite;
      animation-play-state: paused;
    }
    .glitter-svg .glitter-ring-b {
      transform-origin: 120px 120px;
      animation: spin-reverse 70s linear infinite;
      animation-play-state: paused;
    }
    .glitter-svg.playing .glitter-ring-a,
    .glitter-svg.playing .glitter-ring-b {
      animation-play-state: running;
      will-change: transform;
    }
    .glitter-svg .rain-a { opacity: 0.78; }
    .glitter-svg .rain-b { opacity: 0.56; }
    .glitter-svg.playing .rain-a { animation: star-twinkle 2.8s ease-in-out infinite; }
    .glitter-svg.playing .rain-b { animation: star-twinkle 3.6s ease-in-out 1.1s infinite; }
    .glitter-disc {
      position: relative;
      z-index: 2;
      width: 57%;
      height: 57%;
      border-radius: 50%;
      padding: 2px;
      border: 1px solid rgba(255, 255, 255, 0.45);
      box-shadow: 0 0 28px rgba(180, 214, 255, 0.35), 0 0 10px rgba(255, 255, 255, 0.22);
      overflow: hidden;
      animation: spin-record 28s linear infinite;
      animation-play-state: paused;
    }
    .glitter-disc.playing {
      animation-play-state: running;
      will-change: transform;
    }
    .glitter-disc img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      display: block;
    }

    /* ---------- Now Playing Metadata & Action Row ---------- */
    .now-title {
      width: 100%;
      font-family: var(--font-serif);
      font-size: 18px;
      font-weight: 600;
      letter-spacing: 0.05em;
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
      letter-spacing: 0.06em;
      margin: 4px 0 11px;
      overflow-wrap: anywhere;
    }
    .now-actions {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    .now-stage.stage-swap {
      animation: stage-fade-in 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    @keyframes stage-fade-in {
      from { opacity: 0; transform: scale(0.96); }
      to { opacity: 1; transform: scale(1); }
    }
    .now-switch {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      min-height: 32px;
      border: 1px solid var(--line-strong);
      border-radius: 999px;
      padding: 5px 14px;
      color: var(--muted);
      background: var(--bg-card);
      font-family: var(--font-serif);
      font-size: 11px;
      letter-spacing: 0.06em;
      touch-action: manipulation;
      user-select: none;
    }
    .now-switch:hover { border-color: var(--accent); color: var(--fg); background: var(--accent-soft); }
    .now-switch b { color: var(--accent); font-weight: 600; }

    /* ========== Lyrics View (Cinematic Masked Poetic Page + Bilingual) ========== */
    .panel[data-page="lyrics"] .body {
      display: flex;
      flex-direction: column;
      padding: 10px 16px 6px;
      overflow: hidden;
    }
    .lyrics-head {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      padding: 6px 12px 11px;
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
    .lyrics-scroll {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      overflow-x: hidden;
      overscroll-behavior-y: contain;
      scrollbar-width: none;
      -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 11%, #000 86%, transparent 100%);
      mask-image: linear-gradient(to bottom, transparent 0%, #000 11%, #000 86%, transparent 100%);
    }
    .lyrics-scroll::-webkit-scrollbar { display: none; }
    .lyrics {
      white-space: pre-wrap;
      text-align: center;
      font-family: var(--font-serif);
      font-size: 13px;
      line-height: 1.95;
      color: var(--muted);
      padding: 36px 8px 96px;
      letter-spacing: 0.04em;
    }
    .lyrics .lrc-line {
      min-height: 1.7em;
      padding: 5px 8px;
      cursor: pointer;
      overflow-wrap: anywhere;
      transition: color 0.24s ease, opacity 0.24s ease, transform 0.24s ease;
      opacity: 0.62;
    }
    .lyrics .lrc-line:hover { opacity: 0.95; color: var(--fg); }
    .lyrics .lrc-trans {
      display: block;
      font-style: italic;
      font-size: 11px;
      color: var(--muted);
      opacity: 0.85;
      margin-top: 1px;
    }
    .lyrics .lrc-line.now {
      color: var(--fg);
      opacity: 1;
      font-weight: 600;
      font-size: 14.5px;
    }
    .lyrics .lrc-line.now .lrc-main::before {
      content: '◆ ';
      font-size: 8px;
      vertical-align: 2px;
      color: var(--accent);
    }
    .lyrics .lrc-line.now .lrc-main::after {
      content: ' ◆';
      font-size: 8px;
      vertical-align: 2px;
      color: var(--accent);
    }
    .lyrics .lrc-line.now .lrc-trans {
      color: var(--accent);
      opacity: 0.88;
      font-weight: 400;
    }

    /* ========== Player Footer (Mini Strip with Live Hairline Progress + Full Controls) ========== */
    .player {
      order: 4;
      flex-shrink: 0;
      position: relative;
      border-top: 1px solid var(--line);
      padding: 8px 13px 8px;
      background: var(--bg-elevated);
    }
    .mini-progress {
      position: absolute;
      top: -1px;
      left: 0;
      height: 1.5px;
      width: var(--progress, 0%);
      background: var(--accent);
      pointer-events: none;
      transition: width 0.25s linear;
    }
    .panel[data-page="now"] .mini-progress,
    .panel[data-page="lyrics"] .mini-progress { display: none; }

    .mini {
      display: flex;
      align-items: center;
      gap: 9px;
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
      width: 35px;
      height: 35px;
      border-radius: 50%;
      border: 1px solid var(--line-strong);
      padding: 2.5px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      background: #181920;
    }
    .mini-disc::after {
      content: '';
      position: absolute;
      width: 6.5px;
      height: 6.5px;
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
      width: 31px;
      height: 31px;
      padding: 0;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      border-radius: 50%;
      border: 1px solid var(--line);
      background: var(--bg-card);
    }
    .mini .mini-play { border-color: var(--line-strong); color: var(--accent); }
    .mini .mini-play:hover, .mini .mini-queue:hover { border-color: var(--accent); background: var(--accent-soft); }
    .mini .mini-play svg, .mini .mini-queue svg { width: 13px; height: 13px; }

    .full-controls { display: none; }
    .panel[data-page="now"] .player,
    .panel[data-page="lyrics"] .player {
      border-top: 1px solid var(--line);
      padding: 11px 18px 16px;
      background: linear-gradient(to top, var(--bg-elevated) 78%, transparent);
    }
    .seekrow {
      display: flex;
      align-items: center;
      gap: 9px;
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
      height: 10px;
      width: 10px;
      margin-top: -4.25px;
      border-radius: 50%;
      background: var(--accent);
      box-shadow: 0 0 0 2.5px var(--bg), 0 0 0 3.5px var(--accent-glow);
    }
    .seekrow input::-moz-range-track { height: 1.5px; background: var(--line-strong); }
    .seekrow input::-moz-range-progress { height: 1.5px; background: var(--accent); }
    .seekrow input::-moz-range-thumb {
      height: 10px;
      width: 10px;
      border: 2px solid var(--bg);
      border-radius: 50%;
      background: var(--accent);
    }

    .controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 9px;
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
      padding: 0 10px;
      font-family: var(--font-mono);
      font-size: 9.5px;
      letter-spacing: 0.08em;
      color: var(--muted);
      border: 1px solid var(--line);
      background: var(--bg-card);
    }
    .controls .mode:hover { border-color: var(--accent); color: var(--fg); }
    .controls .play {
      width: 46px;
      height: 46px;
      border: 1px solid var(--accent);
      background: var(--accent);
      color: var(--accent-fg);
      box-shadow: 0 0 0 3px var(--bg), 0 0 0 4px var(--line-strong), 0 6px 18px var(--accent-glow);
    }
    .controls .play svg { width: 17px; height: 17px; }
    .controls .play:hover { opacity: 0.92; background: var(--accent); transform: scale(1.03); }

    /* ========== Bottom Editorial Navigation ========== */
    .nav {
      order: 5;
      flex-shrink: 0;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      border-top: 1px solid var(--line);
      background: var(--bg-elevated);
      padding: 0 6px max(5px, env(safe-area-inset-bottom));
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
      font-size: 9.5px;
      letter-spacing: 0.16em;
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
      left: 26%;
      right: 26%;
      height: 1.5px;
      background: var(--accent);
    }
    .nav .active::after {
      content: '';
      position: absolute;
      top: -3px;
      left: 50%;
      width: 4px;
      height: 4px;
      margin-left: -2px;
      background: var(--accent);
      transform: rotate(45deg);
    }

    /* ========== Visual Settings View ========== */
    .settings { display: grid; gap: 11px; padding-top: 2px; }
    .settings-group-label {
      font-family: var(--font-serif);
      font-size: 11.5px;
      letter-spacing: 0.06em;
      color: var(--muted);
      margin-top: 4px;
    }
    .skin-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 7px;
    }
    .skin-card {
      display: flex;
      align-items: center;
      gap: 8px;
      text-align: left;
      padding: 8px 9px;
      border: 1px solid var(--line);
      border-radius: 3px;
      background: var(--bg-card);
      position: relative;
    }
    .skin-card.full-span { grid-column: 1 / -1; }
    .skin-card:hover { border-color: var(--line-strong); background: var(--soft); }
    .skin-card.active {
      border-color: var(--accent);
      background: var(--accent-soft);
    }
    .skin-swatch {
      flex-shrink: 0;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      border: 1px solid var(--line-strong);
      position: relative;
      overflow: hidden;
    }
    .skin-swatch.sw-auto { background: linear-gradient(135deg, #f3f0e8 50%, #111219 50%); }
    .skin-swatch.sw-paper { background: radial-gradient(circle at 62% 38%, #1a3fd8 26%, #f3f0e8 28%); }
    .skin-swatch.sw-astrolabe { background: radial-gradient(circle at 62% 38%, #cbc6f0 26%, #111219 28%); }
    .skin-swatch.sw-celadon { background: radial-gradient(circle at 62% 38%, #3d6b76 26%, #eef1f0 28%); }
    .skin-swatch.sw-velvet { background: radial-gradient(circle at 62% 38%, #d4af7a 26%, #331019 28%); }
    .skin-swatch.sw-peach { background: radial-gradient(circle at 62% 38%, #d45d6e 26%, #faf2f0 28%); }
    .skin-swatch.sw-film { background: radial-gradient(circle at 62% 38%, #e05a3a 26%, #16171a 28%); }
    .skin-swatch.sw-tavern { background: linear-gradient(135deg, var(--SmartThemeBlurTintColor, #333) 50%, var(--SmartThemeQuoteColor, #9fb4ff) 50%); }
    .skin-swatch.sw-netease { background: radial-gradient(circle at 62% 38%, #bf3028 26%, #f6f2eb 28%); }
    .skin-swatch.sw-lace { background: radial-gradient(circle at 62% 38%, #d8e9fc 26%, #333b4d 28%); }
    .skin-swatch.sw-stardust { background: radial-gradient(circle at 62% 38%, #e8f1ff 26%, #13214a 28%); }
    .skin-card-text { min-width: 0; flex: 1; }
    .skin-card-text strong {
      display: flex;
      align-items: center;
      gap: 4px;
      font-family: var(--font-serif);
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .skin-badge {
      font-family: var(--font-mono);
      font-size: 7.5px;
      letter-spacing: 0.06em;
      color: var(--accent);
      border: 1px solid var(--accent);
      padding: 0 3px;
      line-height: 1.3;
      flex-shrink: 0;
    }
    .skin-card-text small {
      display: block;
      font-size: 9.5px;
      color: var(--muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Stage Mode pills grid in Settings */
    .stage-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px;
    }
    .stage-pill {
      border: 1px solid var(--line);
      border-radius: 3px;
      padding: 7px 5px;
      text-align: center;
      background: var(--bg-card);
      color: var(--muted);
      font-family: var(--font-serif);
      font-size: 11px;
    }
    .stage-pill.full-span { grid-column: 1 / -1; }
    .stage-pill:hover { border-color: var(--line-strong); color: var(--fg); }
    .stage-pill.active {
      border-color: var(--accent);
      background: var(--accent-soft);
      color: var(--accent);
      font-weight: 600;
    }

    /* Segmented Quality Selector */
    .seg-group {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 6px;
    }
    .seg-btn {
      border: 1px solid var(--line);
      border-radius: 999px;
      padding: 6px 4px;
      font-family: var(--font-serif);
      font-size: 11px;
      text-align: center;
      background: var(--bg-card);
      color: var(--muted);
    }
    .seg-btn:hover { border-color: var(--line-strong); color: var(--fg); }
    .seg-btn.active {
      border-color: var(--accent);
      background: var(--accent-soft);
      color: var(--accent);
      font-weight: 600;
    }

    /* Editorial Toggle Switch Row */
    .toggle-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 11px;
      border: 1px solid var(--line);
      border-radius: 3px;
      background: var(--bg-card);
      cursor: pointer;
    }
    .toggle-row span { font-family: var(--font-serif); font-size: 12px; }
    .toggle-row input {
      appearance: none;
      -webkit-appearance: none;
      width: 34px;
      height: 18px;
      border-radius: 999px;
      border: 1px solid var(--line-strong);
      background: var(--bg-surface);
      position: relative;
      cursor: pointer;
      flex-shrink: 0;
      transition: background-color 0.2s ease, border-color 0.2s ease;
    }
    .toggle-row input::after {
      content: '';
      position: absolute;
      top: 2px;
      left: 2px;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: var(--muted);
      transition: transform 0.2s ease, background-color 0.2s ease;
    }
    .toggle-row input:checked {
      border-color: var(--accent);
      background: var(--accent-soft);
    }
    .toggle-row input:checked::after {
      transform: translateX(16px);
      background: var(--accent);
    }

    .settings .wallpaper-file {
      width: 100%;
      max-width: 100%;
      font-size: 11px;
      padding: 8px 9px;
      border: 1px dashed var(--line-strong);
      border-radius: 3px;
      background: var(--bg-card);
    }
    .settings .primary { width: 100%; margin-top: 2px; }
    .settings-divider {
      height: 1px;
      background: var(--line);
      margin: 4px 0;
    }

    /* ========== Responsive & Reduced Motion ========== */
    @media (max-height: 460px) {
      .panel { height: 88vh; height: 88dvh; max-height: calc(100dvh - 22px); }
      .stage-vinyl, .stage-orb, .stage-filigree, .stage-glitter { width: min(72%, 148px, 37dvh); }
      .stage-gallery, .stage-scroll { width: min(66%, 142px, 34dvh); }
      .stage-jewel { height: min(142px, 31dvh); }
      .now-stage { margin: 2px auto 8px; }
      .panel[data-page="now"] .body { padding-top: 4px; }
    }
    @media (max-width: 315px) {
      .panel { width: 93vw; max-width: calc(100vw - 14px); }
      .shelf { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .skin-grid { grid-template-columns: 1fr; }
      .stage-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .head .account { max-width: 22%; }
      .tile { padding: 9px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .panel.opening, .record.playing, .cd-disc.playing, .ball.playing .ball-orbit, .ball.playing .ball-halo,
      .stage-geo.playing .astro-ring, .orb-rings.playing .orb-cw, .orb-rings.playing .orb-ccw,
      .fan-pendant.playing, .gallery-plumb.playing, .filigree-wreath.playing .lace-spin, .ball.playing .ball-frame .bc-spin, .ball.playing .ball-frame .bc-sway, .ball.playing .ball-frame .bc-float, .ball.playing .ball-frame .bc-blink, .ball.has-art.playing .ball-art img, .ball.playing .ball-eq i, .film-led.playing i, .mini-disc.playing, .eq.playing i,
      .filigree-disc.playing, .filigree-wreath.playing .bfly-group, .glitter-disc.playing,
      .glitter-svg.playing .glitter-ring-a, .glitter-svg.playing .glitter-ring-b,
      .glitter-svg.playing .rain-a, .glitter-svg.playing .rain-b {
        animation: none !important;
      }
    }
  `;

  root.innerHTML = [
    '<style>', CSS, '</style>',
    '<button part="ball" type="button" class="ball" data-ball-charm="swallow" aria-label="网易云音乐" title="桃桃 · 余音">',
      '<span class="ball-shell">',
        '<svg class="ball-frame" viewBox="-7 -7 68 68" fill="none" aria-hidden="true">',
          // Live circular progress arc (shared across all round charms)
          '<circle class="ball-prog" cx="27" cy="27" r="22.5" stroke="var(--accent)" stroke-width="1.35" stroke-linecap="round"/>',

          // 1. Paper Gallery — 飞燕罗盘 (Drafting Compass + Klein-Blue Swallow)
          '<g class="ball-charm bc-swallow">',
            '<circle class="bc-spin" cx="27" cy="27" r="25.2" stroke="var(--line-strong)" stroke-width="0.65" stroke-dasharray="2 3.8"/>',
            '<path d="M27 -1.5v4.5M27 51v4.5M-1.5 27h4.5M51 27h4.5" stroke="var(--accent)" stroke-width="0.95"/>',
            '<path class="bc-float" d="M35 5 C41 0 48 1 52 5 C47 5 44 8 43 13 C42 8 39 6 35 5 Z" fill="var(--accent)"/>',
            '<circle cx="8" cy="46" r="1.5" fill="var(--accent)" opacity="0.72"/>',
          '</g>',

          // 2. Nocturne Astrolabe — 浑天星仪 (Armillary Sphere + Crescent Moon Node)
          '<g class="ball-charm bc-astrolabe">',
            '<circle class="bc-spin" cx="27" cy="27" r="25.5" stroke="var(--line-strong)" stroke-width="0.6" stroke-dasharray="1.5 3.5"/>',
            '<ellipse class="bc-spin" cx="27" cy="27" rx="29" ry="11" transform="rotate(-28 27 27)" stroke="var(--accent)" stroke-width="0.78" opacity="0.78"/>',
            '<path d="M44 8a4.2 4.2 0 1 0 4.6 6.2a3.3 3.3 0 1 1-4.6-6.2z" fill="var(--accent)"/>',
            '<path d="M9 44L10 46.5L12.5 47.5L10 48.5L9 51L8 48.5L5.5 47.5L8 46.5Z" fill="#ffffff" opacity="0.88"/>',
          '</g>',

          // 3. Misty Silver Lace — 银蕾蝶框 (16-Scallop Lace Bezel + Veined Butterfly + Pearl Drop)
          '<g class="ball-charm bc-lace">',
            '<path class="bc-spin" d="M48.2 27.0 Q52.9 32.2 46.6 35.1 Q49.0 41.7 42.0 42.0 Q41.7 49.0 35.1 46.6 Q32.2 52.9 27.0 48.2 Q21.8 52.9 18.9 46.6 Q12.3 49.0 12.0 42.0 Q5.0 41.7 7.4 35.1 Q1.1 32.2 5.8 27.0 Q1.1 21.8 7.4 18.9 Q5.0 12.3 12.0 12.0 Q12.3 5.0 18.9 7.4 Q21.8 1.1 27.0 5.8 Q32.2 1.1 35.1 7.4 Q41.7 5.0 42.0 12.0 Q49.0 12.3 46.6 18.9 Q52.9 21.8 48.2 27.0 Z" stroke="var(--accent)" stroke-width="0.78" opacity="0.82"/>',
            '<g class="bc-float" transform="translate(9 10) rotate(-26) scale(0.68)"><path d="M0 0 C-3 -10 -15 -9 -12 -1 C-10 4 -4 3 0 1 C-4 3 -10 7 -7 11 C-4 12 -1 7 0 2 C1 7 4 12 7 11 C10 7 4 3 0 1 C4 3 10 4 12 -1 C15 -9 3 -10 0 0 Z" fill="rgba(255,255,255,0.22)" stroke="#ffffff" stroke-width="0.72" stroke-linejoin="round"/><path d="M-1 -1 Q-7 -5 -9 -2 M1 -1 Q7 -5 9 -2 M-1 2 Q-5 6 -5 8 M1 2 Q5 6 5 8" fill="none" stroke="rgba(255,255,255,0.62)" stroke-width="0.4"/><path d="M0 -1 Q-2 -6 -4 -7 M0 -1 Q2 -6 4 -7" fill="none" stroke="#ffffff" stroke-width="0.45" stroke-linecap="round"/></g>',
            '<line x1="27" y1="50" x2="27" y2="57" stroke="var(--accent)" stroke-width="0.75"/>',
            '<polygon points="27,54.5 29.2,57.8 27,61 24.8,57.8" fill="#ffffff" stroke="var(--accent)" stroke-width="0.5"/>',
          '</g>',

          // 4. Starlight Glitter — 羽翼星环 (Paired Feathered Angel Wings + Top Diamond Star)
          '<g class="ball-charm bc-wings">',
            '<g class="bc-float">',
              // Left feathered wing
              '<path d="M4 22 C-2 17 -6 17 -6 21 C-3 22 0 23 3 25 M3 25 C-3 24 -6 26 -5 29 C-2 29 1 28 4 28 M4 28 C-1 30 -3 33 -1 35 C2 34 4 32 6 31" fill="rgba(217,231,255,0.22)" stroke="#ffffff" stroke-width="0.82" stroke-linecap="round" stroke-linejoin="round"/>',
              // Right feathered wing
              '<path d="M50 22 C56 17 60 17 60 21 C57 22 54 23 51 25 M51 25 C57 24 60 26 59 29 C56 29 53 28 50 28 M50 28 C55 30 57 33 55 35 C52 34 50 32 48 31" fill="rgba(217,231,255,0.22)" stroke="#ffffff" stroke-width="0.82" stroke-linecap="round" stroke-linejoin="round"/>',
            '</g>',
            '<path class="bc-blink" d="M27 -3.5L28.4 0.6L32.5 2L28.4 3.4L27 7.5L25.6 3.4L21.5 2L25.6 0.6Z" fill="#ffffff"/>',
            '<circle cx="27" cy="54" r="1.2" fill="#ffffff" opacity="0.8"/>',
            '<circle cx="22" cy="52" r="0.8" fill="var(--accent)" opacity="0.7"/>',
            '<circle cx="32" cy="52" r="0.8" fill="var(--accent)" opacity="0.7"/>',
          '</g>',

          // 5. Song Ru-Ware Celadon — 海棠玉佩 (Four-Lobed Song Begonia Frame + Cinnabar Knot + Swaying Tassel)
          '<g class="ball-charm bc-jade">',
            '<path d="M12 3 Q27 -3 42 3 Q57 12 51 27 Q57 42 42 51 Q27 57 12 51 Q-3 42 3 27 Q-3 12 12 3 Z" stroke="var(--accent)" stroke-width="0.95" opacity="0.78"/>',
            '<circle cx="27" cy="1.5" r="2.2" fill="#b64b3c"/>',
            '<g class="bc-sway">',
              '<line x1="27" y1="51.5" x2="27" y2="55.5" stroke="var(--accent)" stroke-width="0.85"/>',
              '<circle cx="27" cy="56.2" r="1.5" fill="#b64b3c"/>',
              '<path d="M27 57.5L25.4 64M27 57.5L27 65M27 57.5L28.6 64" stroke="var(--accent)" stroke-width="0.72" stroke-linecap="round"/>',
            '</g>',
          '</g>',

          // 6. Velvet Baroque Gothic — 哥特怀表 (Antique Gold Pocket-Watch Crown, Bail & Filigree Bezel)
          '<g class="ball-charm bc-watch">',
            // Pocket watch suspension bail ring + ribbed crown stem at top
            '<circle cx="27" cy="-2.2" r="4.2" stroke="var(--accent)" stroke-width="1.05"/>',
            '<rect x="24.2" y="1.4" width="5.6" height="3.2" rx="1" fill="var(--bg)" stroke="var(--accent)" stroke-width="0.95"/>',
            '<circle cx="27" cy="27" r="25.2" stroke="var(--accent)" stroke-width="0.75" stroke-dasharray="1.2 2.4" opacity="0.82"/>',
            '<polygon points="27,50 29,53.5 27,57 25,53.5" fill="var(--accent)"/>',
            '<circle cx="2" cy="27" r="1.4" fill="var(--accent)"/><circle cx="52" cy="27" r="1.4" fill="var(--accent)"/>',
          '</g>',

          // 7. Summer Peach Glasshouse — 白桃繁花 (Sunlit Ripple Halo + 5-Petal Peach Blossom & Leaves)
          '<g class="ball-charm bc-blossom">',
            '<circle cx="27" cy="27" r="25.6" stroke="var(--accent)" stroke-width="0.6" stroke-dasharray="2.4 3.6" opacity="0.62"/>',
            '<path d="M35 8 Q30 2 24 6 Q29 10 35 8 Z M46 17 Q53 19 50 25 Q45 22 46 17 Z" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="0.65"/>',
            '<path d="M42.5 11.5 C46.9 6.9 48.8 12.2 42.5 11.5 Z" fill="var(--bg)" stroke="var(--accent)" stroke-width="0.72"/><path d="M42.5 11.5 C48.2 14.3 43.8 17.7 42.5 11.5 Z" fill="var(--bg)" stroke="var(--accent)" stroke-width="0.72"/><path d="M42.5 11.5 C41.6 17.8 37.0 14.7 42.5 11.5 Z" fill="var(--bg)" stroke="var(--accent)" stroke-width="0.72"/><path d="M42.5 11.5 C36.2 12.6 37.8 7.2 42.5 11.5 Z" fill="var(--bg)" stroke="var(--accent)" stroke-width="0.72"/><path d="M42.5 11.5 C39.5 5.9 45.1 5.7 42.5 11.5 Z" fill="var(--bg)" stroke="var(--accent)" stroke-width="0.72"/><line x1="42.5" y1="11.5" x2="45.0" y2="12.2" stroke="var(--accent)" stroke-width="0.45"/><circle cx="45.0" cy="12.2" r="0.75" fill="var(--accent)"/><line x1="42.5" y1="11.5" x2="42.6" y2="14.1" stroke="var(--accent)" stroke-width="0.45"/><circle cx="42.6" cy="14.1" r="0.75" fill="var(--accent)"/><line x1="42.5" y1="11.5" x2="40.1" y2="12.4" stroke="var(--accent)" stroke-width="0.45"/><circle cx="40.1" cy="12.4" r="0.75" fill="var(--accent)"/><line x1="42.5" y1="11.5" x2="40.9" y2="9.5" stroke="var(--accent)" stroke-width="0.45"/><circle cx="40.9" cy="9.5" r="0.75" fill="var(--accent)"/><line x1="42.5" y1="11.5" x2="43.9" y2="9.4" stroke="var(--accent)" stroke-width="0.45"/><circle cx="43.9" cy="9.4" r="0.75" fill="var(--accent)"/><circle cx="42.5" cy="11.5" r="1.4" fill="var(--accent)" opacity="0.8"/>',
            '<path class="bc-blink" d="M8 42L9 44.5L11.5 45.5L9 46.5L8 49L7 46.5L4.5 45.5L7 44.5Z" fill="var(--accent)" opacity="0.75"/>',
          '</g>',

          // 8. Silver Halide 35mm Film — 35mm 镜头 (Rangefinder Knurled Lens Ring + Glowing REC Tally Light)
          '<g class="ball-charm bc-lens">',
            '<circle cx="27" cy="27" r="25.8" stroke="rgba(237,240,242,0.42)" stroke-width="0.8"/>',
            '<path class="bc-spin" d="M49.8 27.0L52.4 27.0 M49.8 33.1L51.5 33.6 M47.4 38.8L49.0 39.7 M43.7 43.7L45.0 45.0 M38.8 47.4L39.7 49.0 M33.1 49.8L33.6 51.5 M27.0 49.8L27.0 52.4 M20.9 49.8L20.4 51.5 M15.2 47.4L14.3 49.0 M10.3 43.7L9.0 45.0 M6.6 38.8L5.0 39.7 M4.2 33.1L2.5 33.6 M4.2 27.0L1.6 27.0 M4.2 20.9L2.5 20.4 M6.6 15.2L5.0 14.3 M10.3 10.3L9.0 9.0 M15.2 6.6L14.3 5.0 M20.9 4.2L20.4 2.5 M27.0 4.2L27.0 1.6 M33.1 4.2L33.6 2.5 M38.8 6.6L39.7 5.0 M43.7 10.3L45.0 9.0 M47.4 15.2L49.0 14.3 M49.8 20.9L51.5 20.4" stroke="rgba(237,240,242,0.55)" stroke-width="0.65"/>',
            '<circle class="bc-blink" cx="44" cy="9" r="2.6" fill="var(--accent)" stroke="#141518" stroke-width="0.8"/>',
          '</g>',

          // 9. Crimson Editorial Paper — 朱砂篆印 (Fluted Wax-Seal Ring)
          '<g class="ball-charm bc-seal">',
            '<circle cx="27" cy="27" r="25.4" stroke="var(--accent)" stroke-width="0.85" stroke-dasharray="3 2" opacity="0.78"/>',
            '<polygon points="27,0.5 29,3.5 27,5.5 25,3.5" fill="var(--accent)"/>',
            '<polygon points="27,53.5 29,50.5 27,48.5 25,50.5" fill="var(--accent)"/>',
          '</g>',
        '</svg>',
        '<span class="ball-art">',
          '<img class="ball-cover" hidden alt="">',
          '<svg class="ball-sigil" viewBox="0 0 24 24" fill="none" aria-hidden="true">',
            '<path d="M12 2.2L13.8 9.2L20.8 11L13.8 12.8L12 19.8L10.2 12.8L3.2 11L10.2 9.2Z" fill="currentColor"/>',
            '<circle cx="18.2" cy="5.6" r="1.15" fill="currentColor" opacity="0.65"/>',
          '</svg>',
        '</span>',
        '<span class="ball-eq" aria-hidden="true"><i></i><i></i><i></i></span>',
      '</span>',
    '</button>',
    '<dialog part="panel" class="panel" hidden aria-label="桃桃余音">',
      BACKDROP_SVG,
      '<header part="header" class="head">',
        '<button class="back icon-btn" hidden aria-label="返回" title="返回">', ICONS.back, '</button>',
        '<div class="head-brand"><span class="head-vol">VOL.01</span><strong>余音 · ECHO</strong></div>',
        '<span class="account">未登录</span>',
        '<button class="theme-toggle icon-btn" aria-label="切换昼夜主题" title="切换昼夜主题">', ICONS.moon, '</button>',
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
        '<div class="mini-progress" aria-hidden="true"></div>',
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

  // Appearance choices are defined by the frontend and stored per user on the server.
  const EXT_SKIN_KEY = 'taomini-music-ext-skin-v1';
  const STAGE_MODE_KEY = 'taomini-music-stage-mode-v1';
  const BALL_STYLE_KEY = 'taomini-music-ball-charm-v2';
  const SEARCH_HIST_KEY = 'taomini-music-search-hist-v1';
  const BALL_CHARMS = ['swallow', 'astrolabe', 'lace', 'wings', 'jade', 'watch', 'blossom', 'lens', 'capsule'];
  const BALL_CHARM_LABELS = {
    auto: '跟随主题自动换装',
    swallow: '飞燕罗盘',
    astrolabe: '浑天星仪',
    lace: '银蕾蝶框',
    wings: '羽翼星环',
    jade: '海棠玉佩',
    watch: '哥特怀表',
    blossom: '白桃繁花',
    lens: '35mm 镜头',
    seal: '朱砂印盘',
    capsule: '迷你律动音匣'
  };
  const THEME_DEFAULT_BALL = {
    paper: 'swallow',
    astrolabe: 'astrolabe',
    lace: 'lace',
    stardust: 'wings',
    celadon: 'jade',
    velvet: 'watch',
    peach: 'blossom',
    film: 'lens',
    netease: 'seal',
    tavern: 'swallow'
  };
  const DARK_SKINS = new Set(['astrolabe', 'lace', 'stardust', 'velvet', 'film']);
  const SKIN_LABELS = {
    paper: '纸本画廊',
    astrolabe: '暗夜星穹',
    lace: '雾霭银蕾',
    stardust: '点亮星光',
    celadon: '天青汝瓷',
    velvet: '暗红丝绒',
    peach: '盛夏白桃',
    film: '银盐胶片',
    tavern: '跟随酒馆',
    netease: '复古朱砂'
  };

  // Each theme pairs with its own distinct physical player object by default!
  const STAGE_MODES = ['filigree', 'glitter', 'gallery', 'jewel', 'film', 'scroll', 'orb', 'vinyl'];
  const STAGE_LABELS = {
    auto: '跟随主题',
    filigree: '银蕾花环',
    glitter: '星光闪粉',
    gallery: '画册展框',
    jewel: '透光 CD 盒',
    film: '35mm 电影帧',
    scroll: '宋画圆窗',
    orb: '悬浮星仪',
    vinyl: '典藏黑胶'
  };
  const THEME_DEFAULT_STAGE = {
    paper: 'gallery',
    astrolabe: 'orb',
    lace: 'filigree',
    stardust: 'glitter',
    celadon: 'scroll',
    velvet: 'vinyl',
    peach: 'jewel',
    film: 'film',
    tavern: 'gallery',
    netease: 'vinyl'
  };

  const skinModes = new Set(['auto', ...Object.keys(SKIN_LABELS)]);
  let stageJustSwapped = false;

  function readStorage(key) {
    for (const name of ['localStorage', 'sessionStorage']) {
      try {
        const value = window[name].getItem(key);
        if (value) return value;
      } catch {}
    }
    return '';
  }

  function writeStorage(key, value) {
    for (const name of ['localStorage', 'sessionStorage']) {
      try {
        const store = window[name];
        if (value) store.setItem(key, value);
        else store.removeItem(key);
      } catch {}
    }
  }

  let memBallPref = (() => {
    const v = readStorage(BALL_STYLE_KEY);
    return BALL_CHARMS.includes(v) ? v : 'auto';
  })();
  function getBallPref() { return memBallPref; }
  function getActiveBallCharm() {
    if (memBallPref !== 'auto') return memBallPref;
    return THEME_DEFAULT_BALL[getSkin()] || 'swallow';
  }
  function syncBallCharm() {
    const charm = getActiveBallCharm();
    ball.dataset.ballCharm = charm;
    ball.title = '桃桃 · 余音（' + (BALL_CHARM_LABELS[charm] || charm) + '）';
  }
  function setBallPref(v) {
    memBallPref = BALL_CHARMS.includes(v) ? v : 'auto';
    writeStorage(BALL_STYLE_KEY, memBallPref === 'auto' ? '' : memBallPref);
    syncBallCharm();
    position(pref.ball?.x, pref.ball?.y, pref.ball?.dock);
  }

  let searchHistory = (() => {
    try {
      const raw = readStorage(SEARCH_HIST_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter(x => typeof x === 'string' && x.trim()).slice(0, 8) : [];
    } catch { return []; }
  })();
  function pushSearchHistory(q) {
    const t = String(q || '').trim();
    if (!t) return;
    searchHistory = [t, ...searchHistory.filter(x => x !== t)].slice(0, 8);
    try { writeStorage(SEARCH_HIST_KEY, JSON.stringify(searchHistory)); } catch {}
  }
  function clearSearchHistory() {
    searchHistory = [];
    writeStorage(SEARCH_HIST_KEY, '');
  }

  let pref = {};
  let settingsLoad = null, settingsWrites = Promise.resolve();
  audio.volume = 1;

  function getSkinMode() {
    return skinModes.has(pref.skinMode) ? pref.skinMode : 'auto';
  }

  function getStagePref() {
    return STAGE_MODES.includes(pref.stageMode) ? pref.stageMode : 'auto';
  }

  function getSkin() {
    const m = getSkinMode();
    if (m && m !== 'auto') return m;
    const hour = new Date().getHours();
    return hour >= 6 && hour < 18 ? 'paper' : 'astrolabe';
  }

  function getActiveStageMode() {
    const chosen = getStagePref();
    if (chosen !== 'auto') return chosen;
    return THEME_DEFAULT_STAGE[getSkin()] || 'gallery';
  }

  function applySkin() {
    const skin = getSkin();
    const m = getSkinMode();
    host.dataset.skin = skin;
    syncBallCharm();
    try {
      const font = getComputedStyle(document.body).fontFamily;
      if (font) host.style.setProperty('--music-font', font);
    } catch {}
    const custom = typeof pref.wallpaper === 'string' && /^data:image\/(jpeg|png|webp);base64,/i.test(pref.wallpaper);
    panel.classList.toggle('custom-wallpaper', custom);
    if (custom) {
      panel.style.setProperty('--music-wallpaper', 'linear-gradient(rgba(12,14,22,.34),rgba(12,14,22,.76)),url("' + pref.wallpaper + '")');
    } else {
      panel.style.removeProperty('--music-wallpaper');
    }
    const toggleBtn = $('.theme-toggle');
    if (toggleBtn) {
      const isNight = DARK_SKINS.has(skin);
      toggleBtn.innerHTML = isNight ? ICONS.sun : ICONS.moon;
      const skinLabel = SKIN_LABELS[skin] || skin;
      toggleBtn.title = '当前：' + skinLabel + (m === 'auto' ? '（自动日夜）' : '（手动）') + ' · 点击切换昼夜';
    }
  }
  applySkin();
  function syncTimedSkin() {
    if (host.dataset.skin !== getSkin()) {
      applySkin();
      if (opened && tab === 'now' && getStagePref() === 'auto') renderView();
    }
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
  function greetingPair() {
    const h = new Date().getHours();
    if (h >= 5 && h < 11) return ['晨光序曲', 'MORNING PRELUDE'];
    if (h >= 11 && h < 14) return ['午间微风', 'NOON INTERLUDE'];
    if (h >= 14 && h < 18) return ['午后长廊', 'AFTERNOON GALLERY'];
    if (h >= 18 && h < 22) return ['暮色余音', 'TWILIGHT REVERIE'];
    return ['午夜星穹', 'MIDNIGHT NOCTURNE'];
  }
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

  function legacyAppearance() {
    const result = {};
    for (const storageName of ['localStorage', 'sessionStorage']) {
      try {
        const storage = window[storageName];
        const skinMode = storage.getItem(EXT_SKIN_KEY);
        const stageMode = storage.getItem(STAGE_MODE_KEY);
        if (!result.skinMode && skinModes.has(skinMode)) result.skinMode = skinMode;
        if (!result.stageMode && STAGE_MODES.includes(stageMode)) result.stageMode = stageMode;
      } catch {}
    }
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
    if (opened && (tab === 'settings' || tab === 'now')) renderView();
  }

  function loadPreferences() {
    if (!settingsLoad) {
      settingsLoad = (async () => {
        let { settings } = await api('settings');
        if (settings === null) {
          const patch = { ...legacyPreferences(), ...legacyAppearance() };
          if (Object.values(patch).some(value => value !== undefined && value !== null)) {
            ({ settings } = await api('settings/save', { patch, migrate: true }));
          }
        } else {
          const appearance = legacyAppearance();
          const patch = {};
          if (settings.skinMode === undefined && appearance.skinMode) patch.skinMode = appearance.skinMode;
          if (settings.stageMode === undefined && appearance.stageMode) patch.stageMode = appearance.stageMode;
          if (Object.keys(patch).length) ({ settings } = await api('settings/save', { patch, fillMissing: true }));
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

  function selectSkin(value) {
    if (skinModes.has(value)) void savePreferences({ skinMode: value });
  }

  // Ball positioning & dragging
  function position(x, y, dock = '') {
    const charm = getActiveBallCharm();
    const width = dock ? 20 : (charm === 'capsule' ? 66 : 46);
    const height = dock ? 46 : (charm === 'capsule' ? 36 : 46);
    x = Math.max(0, Math.min(window.innerWidth - width, Number.isFinite(x) ? x : window.innerWidth - width - 10));
    y = Math.max(0, Math.min(window.innerHeight - height, Number.isFinite(y) ? y : window.innerHeight * 0.65));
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
    openAnimTimer = setTimeout(() => panel.classList.remove('opening'), 360);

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
        panel.style.setProperty('width', 'min(376px,90vw)', 'important');
        panel.style.setProperty('height', 'min(632px,82dvh)', 'important');
      }
    });
  }

  listen(document, 'visibilitychange', syncTimedSkin);
  listen(window, 'focus', syncTimedSkin);
  listen($('.theme-toggle'), 'click', () => {
    selectSkin(DARK_SKINS.has(getSkin()) ? 'paper' : 'astrolabe');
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
    const emblem = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    emblem.setAttribute('viewBox', '0 0 44 44');
    emblem.setAttribute('class', 'login-emblem');
    emblem.setAttribute('aria-hidden', 'true');
    emblem.innerHTML = '<circle cx="22" cy="22" r="19" fill="none" stroke="currentColor" stroke-width="0.8" stroke-dasharray="2 3.5" opacity="0.6"/><circle cx="22" cy="22" r="11" fill="none" stroke="currentColor" stroke-width="0.9"/><path d="M22 3v6M22 35v6M3 22h6M35 22h6" stroke="currentColor" stroke-width="0.8" opacity="0.55"/><circle cx="22" cy="22" r="3" fill="currentColor"/>';

    box.append(
      emblem,
      node('div', 'login-eyebrow', '[ PROLOGUE · 01 / ∞ ]'),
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
    search: ['VOL.02', '乐库检索'],
    lists: ['VOL.03', '声纹藏馆'],
    queue: ['LIST*', '播放队列'],
    now: ['NOW*', '正在播放'],
    lyrics: ['TEXT*', '词页'],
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
    const [greetZh, greetEn] = greetingPair();
    const banner = node('div', 'home-banner');
    const bMain = node('div', 'home-banner-main');
    bMain.append(document.createTextNode(greetZh), node('em', '', greetEn));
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
    const dMotif = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    dMotif.setAttribute('viewBox', '0 0 54 54');
    dMotif.setAttribute('class', 'tile-motif');
    dMotif.setAttribute('aria-hidden', 'true');
    dMotif.innerHTML = '<circle cx="34" cy="34" r="24" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="34" cy="34" r="15" fill="none" stroke="currentColor" stroke-width="0.9" stroke-dasharray="2 3"/><circle cx="34" cy="34" r="4" fill="currentColor"/>';
    daily.append(dTop, node('strong', '', '每日推荐'), node('small', '', 'Daily Prelude · 今日序曲'), dMotif);

    const my = button('', () => switchTab('lists'), 'tile');
    const mTop = node('div', 'tile-top');
    mTop.innerHTML = '<span>[ 02* ]</span><span class="arrow">↗</span>';
    const mMotif = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    mMotif.setAttribute('viewBox', '0 0 54 54');
    mMotif.setAttribute('class', 'tile-motif');
    mMotif.setAttribute('aria-hidden', 'true');
    mMotif.innerHTML = '<path d="M12 52V28A18 18 0 0 1 48 28V52" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M19 52V29A11 11 0 0 1 41 29V52" fill="none" stroke="currentColor" stroke-width="0.9"/><circle cx="30" cy="18" r="2.2" fill="currentColor"/>';
    my.append(mTop, node('strong', '', '我的歌单'), node('small', '', 'Archive · 私人收藏'), mMotif);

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
        const crop = node('div', 'shelf-crop');
        const img = node('img', 'shelf-img');
        img.loading = 'lazy';
        img.decoding = 'async';
        image(img, p.cover);
        crop.append(img);
        frame.append(crop, node('span', 'shelf-idx', pad2(idx + 1)));
        b.append(frame, node('div', 'shelf-title', p.name));
        shelf.append(b);
      });
      body.append(shelf);
    }

    body.append(sectionHeader('II.', '每日推荐', 'DAILY'));
    renderTracks(body, recommendations.tracks || []);
  }

  // Build the active physical stage centerpiece (6 completely distinct visual forms)
  function buildStage(stageMode, isPlaying, posNum) {
    const stage = node('div', 'now-stage stage-' + stageMode + (isPlaying ? ' is-playing' : ''));
    stage.title = '点击查看词页';
    stage.addEventListener('click', () => switchTab('lyrics'));

    if (stageMode === 'filigree') {
      const wreath = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      wreath.setAttribute('viewBox', '0 0 240 240');
      wreath.setAttribute('class', 'filigree-wreath' + (isPlaying ? ' playing' : ''));
      wreath.setAttribute('aria-hidden', 'true');
      wreath.innerHTML = [
        // Slowly rotating precision 32-scallop etched Rococo silver lace border + pearls
        '<g class="lace-spin" fill="none">',
          '<path d="M203.0 120.0 Q216.0 129.5 201.4 136.2 Q212.3 148.0 196.7 151.8 Q205.1 165.5 189.0 166.1 Q194.6 181.2 178.7 178.7 Q181.2 194.6 166.1 189.0 Q165.5 205.1 151.8 196.7 Q148.0 212.3 136.2 201.4 Q129.5 216.0 120.0 203.0 Q110.5 216.0 103.8 201.4 Q92.0 212.3 88.2 196.7 Q74.5 205.1 73.9 189.0 Q58.8 194.6 61.3 178.7 Q45.4 181.2 51.0 166.1 Q34.9 165.5 43.3 151.8 Q27.7 148.0 38.6 136.2 Q24.0 129.5 37.0 120.0 Q24.0 110.5 38.6 103.8 Q27.7 92.0 43.3 88.2 Q34.9 74.5 51.0 73.9 Q45.4 58.8 61.3 61.3 Q58.8 45.4 73.9 51.0 Q74.5 34.9 88.2 43.3 Q92.0 27.7 103.8 38.6 Q110.5 24.0 120.0 37.0 Q129.5 24.0 136.2 38.6 Q148.0 27.7 151.8 43.3 Q165.5 34.9 166.1 51.0 Q181.2 45.4 178.7 61.3 Q194.6 58.8 189.0 73.9 Q205.1 74.5 196.7 88.2 Q212.3 92.0 201.4 103.8 Q216.0 110.5 203.0 120.0 Z" stroke="var(--accent)" stroke-width="0.72" opacity="0.74"/>',
          '<circle cx="120" cy="120" r="82" stroke="var(--line-strong)" stroke-width="0.62" opacity="0.78"/>',
          '<circle cx="120" cy="120" r="76" stroke="var(--line)" stroke-width="0.5" stroke-dasharray="1.6 3.2"/>',
          '<circle cx="216.7" cy="129.5" r="1.15" fill="#ffffff" opacity="0.82"/><circle cx="213.0" cy="148.2" r="0.65" fill="var(--accent)" opacity="0.6"/><circle cx="205.7" cy="165.8" r="1.15" fill="#ffffff" opacity="0.82"/><circle cx="195.1" cy="181.7" r="0.65" fill="var(--accent)" opacity="0.6"/><circle cx="181.7" cy="195.1" r="1.15" fill="#ffffff" opacity="0.82"/><circle cx="165.8" cy="205.7" r="0.65" fill="var(--accent)" opacity="0.6"/><circle cx="148.2" cy="213.0" r="1.15" fill="#ffffff" opacity="0.82"/><circle cx="129.5" cy="216.7" r="0.65" fill="var(--accent)" opacity="0.6"/><circle cx="110.5" cy="216.7" r="1.15" fill="#ffffff" opacity="0.82"/><circle cx="91.8" cy="213.0" r="0.65" fill="var(--accent)" opacity="0.6"/><circle cx="74.2" cy="205.7" r="1.15" fill="#ffffff" opacity="0.82"/><circle cx="58.3" cy="195.1" r="0.65" fill="var(--accent)" opacity="0.6"/><circle cx="44.9" cy="181.7" r="1.15" fill="#ffffff" opacity="0.82"/><circle cx="34.3" cy="165.8" r="0.65" fill="var(--accent)" opacity="0.6"/><circle cx="27.0" cy="148.2" r="1.15" fill="#ffffff" opacity="0.82"/><circle cx="23.3" cy="129.5" r="0.65" fill="var(--accent)" opacity="0.6"/><circle cx="23.3" cy="110.5" r="1.15" fill="#ffffff" opacity="0.82"/><circle cx="27.0" cy="91.8" r="0.65" fill="var(--accent)" opacity="0.6"/><circle cx="34.3" cy="74.2" r="1.15" fill="#ffffff" opacity="0.82"/><circle cx="44.9" cy="58.3" r="0.65" fill="var(--accent)" opacity="0.6"/><circle cx="58.3" cy="44.9" r="1.15" fill="#ffffff" opacity="0.82"/><circle cx="74.2" cy="34.3" r="0.65" fill="var(--accent)" opacity="0.6"/><circle cx="91.8" cy="27.0" r="1.15" fill="#ffffff" opacity="0.82"/><circle cx="110.5" cy="23.3" r="0.65" fill="var(--accent)" opacity="0.6"/><circle cx="129.5" cy="23.3" r="1.15" fill="#ffffff" opacity="0.82"/><circle cx="148.2" cy="27.0" r="0.65" fill="var(--accent)" opacity="0.6"/><circle cx="165.8" cy="34.3" r="1.15" fill="#ffffff" opacity="0.82"/><circle cx="181.7" cy="44.9" r="0.65" fill="var(--accent)" opacity="0.6"/><circle cx="195.1" cy="58.3" r="1.15" fill="#ffffff" opacity="0.82"/><circle cx="205.7" cy="74.2" r="0.65" fill="var(--accent)" opacity="0.6"/><circle cx="213.0" cy="91.8" r="1.15" fill="#ffffff" opacity="0.82"/><circle cx="216.7" cy="110.5" r="0.65" fill="var(--accent)" opacity="0.6"/>',
        '</g>',
        // Engraved Rococo acanthus scrolls framing the lower wreath + 3 teardrop silver pendants
        '<g fill="none">',
          '<path d="M38 158 C58 202 88 214 120 212 C152 214 182 202 202 158" stroke="var(--accent)" stroke-width="0.85" opacity="0.8"/>',
          '<path d="M56 184 C78 212 98 220 120 218 C142 220 162 212 184 184" stroke="var(--line-strong)" stroke-width="0.62"/>',
          // Acanthus scroll curls left & right
          '<path d="M50 176 Q40 184 48 192 Q56 196 62 188 M190 176 Q200 184 192 192 Q184 196 178 188" stroke="var(--accent)" stroke-width="0.68" opacity="0.7"/>',
          // Three hanging teardrop pearl & diamond pendants
          '<line x1="120" y1="212" x2="120" y2="231" stroke="var(--accent)" stroke-width="0.72" opacity="0.82"/>',
          '<polygon points="120,226.5 123,232 120,237.5 117,232" fill="#ffffff" stroke="var(--accent)" stroke-width="0.55" opacity="0.92"/>',
          '<line x1="88" y1="208" x2="88" y2="221" stroke="var(--line-strong)" stroke-width="0.58"/>',
          '<circle cx="88" cy="222.5" r="1.4" fill="#ffffff" opacity="0.75"/>',
          '<line x1="152" y1="208" x2="152" y2="221" stroke="var(--line-strong)" stroke-width="0.58"/>',
          '<circle cx="152" cy="222.5" r="1.4" fill="#ffffff" opacity="0.75"/>',
        '</g>',
        // Detailed veined translucent swallowtail butterflies perched gracefully on the wreath
        '<g class="bfly-group">',
          '<g transform="translate(49 63) rotate(-26) scale(0.95)"><path d="M0 0 C-3 -10 -15 -9 -12 -1 C-10 4 -4 3 0 1 C-4 3 -10 7 -7 11 C-4 12 -1 7 0 2 C1 7 4 12 7 11 C10 7 4 3 0 1 C4 3 10 4 12 -1 C15 -9 3 -10 0 0 Z" fill="rgba(255,255,255,0.22)" stroke="#ffffff" stroke-width="0.72" stroke-linejoin="round"/><path d="M-1 -1 Q-7 -5 -9 -2 M1 -1 Q7 -5 9 -2 M-1 2 Q-5 6 -5 8 M1 2 Q5 6 5 8" fill="none" stroke="rgba(255,255,255,0.62)" stroke-width="0.4"/><path d="M0 -1 Q-2 -6 -4 -7 M0 -1 Q2 -6 4 -7" fill="none" stroke="#ffffff" stroke-width="0.45" stroke-linecap="round"/></g>',
          '<g transform="translate(192 77) rotate(24) scale(0.74)"><path d="M0 0 C-3 -10 -15 -9 -12 -1 C-10 4 -4 3 0 1 C-4 3 -10 7 -7 11 C-4 12 -1 7 0 2 C1 7 4 12 7 11 C10 7 4 3 0 1 C4 3 10 4 12 -1 C15 -9 3 -10 0 0 Z" fill="rgba(255,255,255,0.22)" stroke="#ffffff" stroke-width="0.72" stroke-linejoin="round"/><path d="M-1 -1 Q-7 -5 -9 -2 M1 -1 Q7 -5 9 -2 M-1 2 Q-5 6 -5 8 M1 2 Q5 6 5 8" fill="none" stroke="rgba(255,255,255,0.62)" stroke-width="0.4"/><path d="M0 -1 Q-2 -6 -4 -7 M0 -1 Q2 -6 4 -7" fill="none" stroke="#ffffff" stroke-width="0.45" stroke-linecap="round"/></g>',
          '<g transform="translate(190 174) rotate(34) scale(0.54)" opacity="0.82"><path d="M0 0 C-3 -10 -15 -9 -12 -1 C-10 4 -4 3 0 1 C-4 3 -10 7 -7 11 C-4 12 -1 7 0 2 C1 7 4 12 7 11 C10 7 4 3 0 1 C4 3 10 4 12 -1 C15 -9 3 -10 0 0 Z" fill="rgba(255,255,255,0.22)" stroke="#ffffff" stroke-width="0.72" stroke-linejoin="round"/><path d="M-1 -1 Q-7 -5 -9 -2 M1 -1 Q7 -5 9 -2 M-1 2 Q-5 6 -5 8 M1 2 Q5 6 5 8" fill="none" stroke="rgba(255,255,255,0.62)" stroke-width="0.4"/><path d="M0 -1 Q-2 -6 -4 -7 M0 -1 Q2 -6 4 -7" fill="none" stroke="#ffffff" stroke-width="0.45" stroke-linecap="round"/></g>',
          '<path d="M35 96 L36.1 99.6 L39.8 100.7 L36.1 101.8 L35 105.4 L33.9 101.8 L30.2 100.7 L33.9 99.6 Z" fill="#ffffff" opacity="0.88"/>',
          '<path d="M204 146 L205 149 L208 150 L205 151 L204 154 L203 151 L200 150 L203 149 Z" fill="#ffffff" opacity="0.78"/>',
        '</g>'
      ].join('');

      const disc = node('div', 'filigree-disc' + (isPlaying ? ' playing' : ''));
      const img = node('img');
      image(img, current.cover);
      disc.append(img);

      const arm = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      arm.setAttribute('viewBox', '0 0 110 112');
      arm.setAttribute('class', 'top-arm' + (isPlaying ? ' playing' : ''));
      arm.innerHTML = [
        '<circle cx="55" cy="10" r="5.2" fill="var(--bg)" stroke="var(--accent)" stroke-width="1"/>',
        '<circle cx="55" cy="10" r="2" fill="#ffffff"/>',
        '<path d="M55 15.2 Q58 55 83 80" fill="none" stroke="#ffffff" stroke-width="1.35" stroke-linecap="round" opacity="0.92"/>',
        '<polygon points="83,80 79,73 86,75" fill="#ffffff"/>'
      ].join('');

      stage.append(wreath, disc, arm);
      return stage;
    }

    if (stageMode === 'glitter') {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 240 284');
      svg.setAttribute('class', 'glitter-svg' + (isPlaying ? ' playing' : ''));
      svg.setAttribute('aria-hidden', 'true');
      svg.innerHTML = [
        '<defs>',
          '<linearGradient id="tm-rain-grad" x1="0" y1="0" x2="0" y2="1">',
            '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.76"/>',
            '<stop offset="56%" stop-color="var(--accent)" stop-opacity="0.32"/>',
            '<stop offset="100%" stop-color="var(--accent)" stop-opacity="0"/>',
          '</linearGradient>',
        '</defs>',
        '<circle cx="120" cy="120" r="76" fill="none" stroke="rgba(255,255,255,0.26)" stroke-width="0.65"/>',
        '<circle cx="120" cy="120" r="89" fill="none" stroke="rgba(217,231,255,0.18)" stroke-width="0.5" stroke-dasharray="1.4 4.8"/>',
        '<g class="glitter-ring-a"><circle cx="195.5" cy="120.0" r="0.42" fill="var(--accent)" opacity="0.52"/><circle cx="127.4" cy="36.2" r="0.88" fill="#ffffff" opacity="0.74"/><circle cx="18.9" cy="102.1" r="0.32" fill="#ffffff" opacity="0.25"/><circle cx="98.6" cy="199.8" r="0.88" fill="var(--accent)" opacity="0.63"/><circle cx="210.9" cy="153.2" r="0.79" fill="#ffffff" opacity="0.28"/><circle cx="154.4" cy="46.5" r="0.88" fill="#ffffff" opacity="0.52"/><circle cx="39.0" cy="73.0" r="0.35" fill="var(--accent)" opacity="0.28"/><circle cx="74.2" cy="185.1" r="0.88" fill="#ffffff" opacity="0.96"/><circle cx="189.3" cy="178.4" r="0.57" fill="#ffffff" opacity="0.28"/><circle cx="175.4" cy="64.9" r="0.88" fill="var(--accent)" opacity="0.85"/><circle cx="63.9" cy="52.8" r="0.79" fill="#ffffff" opacity="0.28"/><circle cx="57.1" cy="163.8" r="0.88" fill="#ffffff" opacity="0.74"/><circle cx="162.4" cy="194.0" r="0.42" fill="var(--accent)" opacity="0.96"/><circle cx="217.8" cy="74.8" r="0.32" fill="#ffffff" opacity="0.34"/><circle cx="91.7" cy="41.2" r="0.42" fill="#ffffff" opacity="0.85"/><circle cx="22.4" cy="145.7" r="0.32" fill="var(--accent)" opacity="0.16"/><circle cx="133.9" cy="201.1" r="0.42" fill="#ffffff" opacity="0.74"/><circle cx="215.6" cy="112.1" r="0.57" fill="#ffffff" opacity="0.50"/><circle cx="120.4" cy="39.3" r="0.42" fill="var(--accent)" opacity="0.63"/><circle cx="27.5" cy="111.4" r="0.79" fill="#ffffff" opacity="0.50"/><circle cx="105.8" cy="198.0" r="0.42" fill="#ffffff" opacity="0.52"/><circle cx="206.6" cy="143.7" r="0.35" fill="var(--accent)" opacity="0.50"/><circle cx="147.0" cy="47.1" r="0.42" fill="#ffffff" opacity="0.96"/><circle cx="41.6" cy="82.8" r="0.57" fill="#ffffff" opacity="0.50"/><circle cx="81.4" cy="185.8" r="0.42" fill="var(--accent)" opacity="0.85"/><circle cx="189.2" cy="169.2" r="0.88" fill="#ffffff" opacity="0.52"/><circle cx="188.8" cy="39.2" r="0.32" fill="#ffffff" opacity="0.25"/><circle cx="61.5" cy="60.6" r="0.88" fill="var(--accent)" opacity="0.96"/><circle cx="43.5" cy="183.2" r="0.32" fill="#ffffff" opacity="0.34"/><circle cx="166.4" cy="187.4" r="0.88" fill="#ffffff" opacity="0.85"/><circle cx="202.8" cy="73.1" r="0.35" fill="var(--accent)" opacity="0.28"/><circle cx="86.6" cy="46.9" r="0.88" fill="#ffffff" opacity="0.74"/><circle cx="33.2" cy="150.8" r="0.57" fill="#ffffff" opacity="0.28"/><circle cx="139.7" cy="196.4" r="0.88" fill="var(--accent)" opacity="0.63"/><circle cx="207.9" cy="105.3" r="0.79" fill="#ffffff" opacity="0.28"/><circle cx="114.0" cy="42.9" r="0.88" fill="#ffffff" opacity="0.52"/><circle cx="34.0" cy="119.2" r="0.35" fill="var(--accent)" opacity="0.28"/><circle cx="112.6" cy="195.5" r="0.88" fill="#ffffff" opacity="0.96"/><circle cx="203.1" cy="135.5" r="0.42" fill="#ffffff" opacity="0.63"/><circle cx="148.1" cy="19.5" r="0.32" fill="var(--accent)" opacity="0.16"/><circle cx="42.3" cy="90.8" r="0.42" fill="#ffffff" opacity="0.52"/><circle cx="77.8" cy="207.9" r="0.32" fill="#ffffff" opacity="0.25"/><circle cx="190.1" cy="161.6" r="0.42" fill="var(--accent)" opacity="0.96"/><circle cx="175.1" cy="43.3" r="0.79" fill="#ffffff" opacity="0.50"/><circle cx="59.3" cy="67.8" r="0.42" fill="#ffffff" opacity="0.85"/><circle cx="54.6" cy="183.8" r="0.35" fill="var(--accent)" opacity="0.50"/><circle cx="169.7" cy="180.8" r="0.42" fill="#ffffff" opacity="0.74"/><circle cx="193.0" cy="70.3" r="0.57" fill="#ffffff" opacity="0.50"/><circle cx="82.4" cy="52.8" r="0.42" fill="var(--accent)" opacity="0.63"/><circle cx="41.9" cy="155.2" r="0.88" fill="#ffffff" opacity="0.85"/><circle cx="144.9" cy="191.3" r="0.42" fill="#ffffff" opacity="0.52"/><circle cx="201.6" cy="99.4" r="0.88" fill="var(--accent)" opacity="0.74"/><circle cx="103.6" cy="18.7" r="0.32" fill="#ffffff" opacity="0.34"/><circle cx="37.6" cy="126.0" r="0.88" fill="#ffffff" opacity="0.63"/><circle cx="118.6" cy="216.7" r="0.35" fill="var(--accent)" opacity="0.28"/><circle cx="200.7" cy="128.3" r="0.88" fill="#ffffff" opacity="0.52"/></g>',
        '<g class="glitter-ring-b"><circle cx="61.1" cy="173.9" r="0.65" fill="#ffffff" opacity="0.63"/><circle cx="175.4" cy="192.2" r="0.35" fill="var(--accent)" opacity="0.61"/><circle cx="186.1" cy="78.0" r="0.65" fill="#ffffff" opacity="0.52"/><circle cx="79.5" cy="42.0" r="0.57" fill="#ffffff" opacity="0.61"/><circle cx="49.0" cy="149.3" r="0.65" fill="var(--accent)" opacity="0.96"/><circle cx="145.6" cy="201.5" r="1.11" fill="#ffffff" opacity="0.63"/><circle cx="226.1" cy="96.7" r="0.56" fill="#ffffff" opacity="0.25"/><circle cx="109.2" cy="36.8" r="1.11" fill="var(--accent)" opacity="0.52"/><circle cx="18.3" cy="124.2" r="0.56" fill="#ffffff" opacity="0.34"/><circle cx="116.2" cy="202.3" r="1.11" fill="#ffffff" opacity="0.96"/><circle cx="215.5" cy="132.8" r="0.35" fill="var(--accent)" opacity="0.39"/><circle cx="137.8" cy="41.0" r="1.11" fill="#ffffff" opacity="0.85"/><circle cx="31.1" cy="91.6" r="0.57" fill="#ffffff" opacity="0.39"/><circle cx="89.3" cy="193.3" r="1.11" fill="var(--accent)" opacity="0.74"/><circle cx="199.9" cy="162.0" r="0.79" fill="#ffffff" opacity="0.39"/><circle cx="162.2" cy="54.4" r="1.11" fill="#ffffff" opacity="0.63"/><circle cx="51.1" cy="66.6" r="0.35" fill="var(--accent)" opacity="0.39"/><circle cx="68.1" cy="176.1" r="1.11" fill="#ffffff" opacity="0.52"/><circle cx="177.2" cy="183.0" r="0.65" fill="#ffffff" opacity="0.74"/><circle cx="205.2" cy="55.4" r="0.56" fill="var(--accent)" opacity="0.16"/><circle cx="75.5" cy="49.3" r="0.65" fill="#ffffff" opacity="0.63"/><circle cx="31.0" cy="165.7" r="0.56" fill="#ffffff" opacity="0.25"/><circle cx="150.9" cy="196.0" r="0.65" fill="var(--accent)" opacity="0.52"/><circle cx="211.3" cy="91.8" r="0.79" fill="#ffffff" opacity="0.61"/><circle cx="103.1" cy="41.2" r="0.65" fill="#ffffff" opacity="0.96"/><circle cx="28.2" cy="131.4" r="0.35" fill="var(--accent)" opacity="0.61"/><circle cx="122.9" cy="199.0" r="0.65" fill="#ffffff" opacity="0.85"/><circle cx="209.3" cy="124.6" r="0.57" fill="#ffffff" opacity="0.61"/><circle cx="130.7" cy="43.2" r="0.65" fill="var(--accent)" opacity="0.74"/><circle cx="35.8" cy="100.6" r="0.79" fill="#ffffff" opacity="0.61"/><circle cx="96.5" cy="192.4" r="0.65" fill="#ffffff" opacity="0.63"/><circle cx="198.0" cy="153.1" r="1.11" fill="var(--accent)" opacity="0.85"/><circle cx="169.4" cy="27.1" r="0.56" fill="#ffffff" opacity="0.34"/><circle cx="50.2" cy="74.7" r="1.11" fill="#ffffff" opacity="0.74"/><circle cx="59.4" cy="197.5" r="0.56" fill="var(--accent)" opacity="0.16"/><circle cx="179.7" cy="175.8" r="1.11" fill="#ffffff" opacity="0.63"/><circle cx="190.5" cy="56.6" r="0.57" fill="#ffffff" opacity="0.39"/><circle cx="71.8" cy="55.9" r="1.11" fill="var(--accent)" opacity="0.52"/><circle cx="42.1" cy="168.5" r="0.79" fill="#ffffff" opacity="0.39"/><circle cx="155.6" cy="190.2" r="1.11" fill="#ffffff" opacity="0.96"/><circle cx="202.3" cy="87.0" r="0.35" fill="var(--accent)" opacity="0.39"/><circle cx="97.6" cy="46.1" r="1.11" fill="#ffffff" opacity="0.85"/><circle cx="36.0" cy="137.6" r="0.65" fill="#ffffff" opacity="0.52"/><circle cx="129.0" cy="195.2" r="1.11" fill="var(--accent)" opacity="0.74"/><circle cx="204.3" cy="117.3" r="0.65" fill="#ffffff" opacity="0.96"/><circle cx="125.8" cy="16.7" r="0.56" fill="#ffffff" opacity="0.25"/><circle cx="38.0" cy="108.2" r="0.65" fill="var(--accent)" opacity="0.85"/><circle cx="97.8" cy="214.5" r="0.79" fill="#ffffff" opacity="0.61"/><circle cx="197.2" cy="145.5" r="0.65" fill="#ffffff" opacity="0.74"/><circle cx="157.2" cy="33.6" r="0.35" fill="var(--accent)" opacity="0.61"/><circle cx="49.7" cy="82.2" r="0.65" fill="#ffffff" opacity="0.63"/><circle cx="70.0" cy="196.0" r="0.57" fill="#ffffff" opacity="0.61"/><circle cx="181.4" cy="168.6" r="0.65" fill="var(--accent)" opacity="0.52"/><circle cx="180.3" cy="56.0" r="0.79" fill="#ffffff" opacity="0.61"/><circle cx="68.9" cy="62.6" r="0.65" fill="#ffffff" opacity="0.96"/><circle cx="51.4" cy="171.0" r="1.11" fill="var(--accent)" opacity="0.63"/><path d="M198.0 140.7 L198.8 144.5 L202.6 145.3 L198.8 146.2 L198.0 149.9 L197.2 146.2 L193.4 145.3 L197.2 144.5 Z" fill="#ffffff" opacity="0.94"/><path d="M162.3 196.6 L162.8 198.9 L165.2 199.5 L162.8 200.0 L162.3 202.4 L161.7 200.0 L159.4 199.5 L161.7 198.9 Z" fill="#ffffff" opacity="0.72"/><path d="M94.4 194.7 L95.1 198.2 L98.6 198.9 L95.1 199.7 L94.4 203.1 L93.6 199.7 L90.2 198.9 L93.6 198.2 Z" fill="#ffffff" opacity="0.88"/><path d="M40.9 155.2 L41.5 158.0 L44.3 158.6 L41.5 159.2 L40.9 162.0 L40.3 159.2 L37.5 158.6 L40.3 158.0 Z" fill="#ffffff" opacity="0.78"/><path d="M42.1 92.8 L43.0 96.8 L47.0 97.7 L43.0 98.6 L42.1 102.6 L41.3 98.6 L37.2 97.7 L41.3 96.8 Z" fill="#ffffff" opacity="0.95"/><path d="M79.2 40.1 L79.7 42.6 L82.3 43.2 L79.7 43.7 L79.2 46.3 L78.6 43.7 L76.1 43.2 L78.6 42.6 Z" fill="#ffffff" opacity="0.75"/><path d="M145.3 38.0 L146.1 41.3 L149.3 42.0 L146.1 42.7 L145.3 46.0 L144.6 42.7 L141.3 42.0 L144.6 41.3 Z" fill="#ffffff" opacity="0.86"/><path d="M199.5 74.5 L200.0 77.2 L202.7 77.7 L200.0 78.3 L199.5 80.9 L198.9 78.3 L196.3 77.7 L198.9 77.2 Z" fill="#ffffff" opacity="0.78"/></g>',
        '<g class="rain-a" stroke="url(#tm-rain-grad)"><line x1="72" y1="196.2" x2="72" y2="232.1" stroke-width="0.7"/><circle cx="72" cy="209.8" r="0.95" fill="#ffffff" stroke="none" opacity="0.84"/><line x1="85" y1="202.7" x2="85" y2="255.1" stroke-width="0.42"/><circle cx="85" cy="239.3" r="0.6" fill="#ffffff" stroke="none" opacity="0.84"/><line x1="97" y1="206.8" x2="97" y2="274.7" stroke-width="0.42"/><circle cx="97" cy="243.5" r="0.6" fill="#ffffff" stroke="none" opacity="0.84"/><line x1="108" y1="209.1" x2="108" y2="280.0" stroke-width="0.7"/><circle cx="108" cy="240.5" r="0.95" fill="#ffffff" stroke="none" opacity="0.84"/><line x1="118" y1="210.0" x2="118" y2="280.0" stroke-width="0.42"/><circle cx="118" cy="277.2" r="0.6" fill="#ffffff" stroke="none" opacity="0.84"/><line x1="126" y1="209.8" x2="126" y2="280.0" stroke-width="0.42"/><circle cx="126" cy="252.0" r="0.6" fill="#ffffff" stroke="none" opacity="0.84"/><line x1="137" y1="208.3" x2="137" y2="279.9" stroke-width="0.7"/><circle cx="137" cy="235.5" r="0.95" fill="#ffffff" stroke="none" opacity="0.84"/><line x1="149" y1="205.0" x2="149" y2="269.1" stroke-width="0.42"/><circle cx="149" cy="249.9" r="0.6" fill="#ffffff" stroke="none" opacity="0.84"/><line x1="161" y1="199.9" x2="161" y2="256.6" stroke-width="0.42"/><circle cx="161" cy="230.5" r="0.6" fill="#ffffff" stroke="none" opacity="0.84"/></g>',
        '<g class="rain-b" stroke="url(#tm-rain-grad)"><line x1="79" y1="199.9" x2="79" y2="253.6" stroke-width="0.42" stroke-dasharray="1.4 2.4"/><circle cx="79" cy="228.9" r="0.6" fill="#ffffff" stroke="none" opacity="0.56"/><line x1="91" y1="205.0" x2="91" y2="274.1" stroke-width="0.7" stroke-dasharray="1.4 2.4"/><circle cx="91" cy="231.2" r="0.95" fill="#ffffff" stroke="none" opacity="0.56"/><line x1="103" y1="208.3" x2="103" y2="274.9" stroke-width="0.42" stroke-dasharray="1.4 2.4"/><circle cx="103" cy="254.9" r="0.6" fill="#ffffff" stroke="none" opacity="0.56"/><line x1="114" y1="209.8" x2="114" y2="280.0" stroke-width="0.42" stroke-dasharray="1.4 2.4"/><circle cx="114" cy="253.7" r="0.6" fill="#ffffff" stroke="none" opacity="0.56"/><line x1="121" y1="210.0" x2="121" y2="280.0" stroke-width="0.7" stroke-dasharray="1.4 2.4"/><circle cx="121" cy="244.2" r="0.95" fill="#ffffff" stroke="none" opacity="0.56"/><line x1="132" y1="209.1" x2="132" y2="280.0" stroke-width="0.42" stroke-dasharray="1.4 2.4"/><circle cx="132" cy="267.6" r="0.6" fill="#ffffff" stroke="none" opacity="0.56"/><line x1="143" y1="206.8" x2="143" y2="280.0" stroke-width="0.42" stroke-dasharray="1.4 2.4"/><circle cx="143" cy="248.4" r="0.6" fill="#ffffff" stroke="none" opacity="0.56"/><line x1="155" y1="202.7" x2="155" y2="254.1" stroke-width="0.7" stroke-dasharray="1.4 2.4"/><circle cx="155" cy="222.2" r="0.95" fill="#ffffff" stroke="none" opacity="0.56"/><line x1="168" y1="196.2" x2="168" y2="239.1" stroke-width="0.42" stroke-dasharray="1.4 2.4"/><circle cx="168" cy="226.2" r="0.6" fill="#ffffff" stroke="none" opacity="0.56"/></g>'
      ].join('');

      const disc = node('div', 'glitter-disc' + (isPlaying ? ' playing' : ''));
      const img = node('img');
      image(img, current.cover);
      disc.append(img);

      const arm = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      arm.setAttribute('viewBox', '0 0 110 112');
      arm.setAttribute('class', 'top-arm' + (isPlaying ? ' playing' : ''));
      arm.innerHTML = [
        '<circle cx="55" cy="10" r="5" fill="rgba(217,231,255,0.18)" stroke="#ffffff" stroke-width="0.95"/>',
        '<circle cx="55" cy="10" r="2.2" fill="#ffffff"/>',
        '<path d="M55 15 Q58 55 83 80" fill="none" stroke="#ffffff" stroke-width="1.35" stroke-linecap="round" opacity="0.92"/>',
        '<polygon points="83,80 79,73 86,75" fill="#ffffff"/>'
      ].join('');

      stage.append(svg, disc, arm);
      return stage;
    }

    if (stageMode === 'gallery') {
      const crop = node('div', 'gallery-crop');
      const img = node('img');
      image(img, current.cover);
      crop.append(img);
      const cap = node('div', 'gallery-caption');
      cap.innerHTML = '<span>PLATE <b>' + posNum + '*</b></span><span>ARCHIVE</span>';
      const plumb = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      plumb.setAttribute('viewBox', '0 0 14 140');
      plumb.setAttribute('class', 'gallery-plumb' + (isPlaying ? ' playing' : ''));
      plumb.setAttribute('aria-hidden', 'true');
      plumb.innerHTML = '<line x1="7" y1="0" x2="7" y2="128" stroke="var(--accent)" stroke-width="0.85" opacity="0.65"/><circle cx="7" cy="36" r="2.2" fill="var(--accent)"/><circle cx="7" cy="84" r="1.4" fill="var(--accent)" opacity="0.6"/><path d="M4.5 122 L7 130 L9.5 122" fill="none" stroke="var(--accent)" stroke-width="0.9"/>';
      stage.append(crop, cap, plumb);
      return stage;
    }

    if (stageMode === 'jewel') {
      const jewel = node('div', 'jewel-case');
      const spine = node('div', 'jewel-spine');
      spine.append(node('span', '', 'ECHO · CD'));
      const wrap = node('div', 'jewel-cover-wrap');
      const img = node('img');
      image(img, current.cover);
      wrap.append(img);
      jewel.append(spine, wrap);
      const cd = node('div', 'cd-disc' + (isPlaying ? ' playing' : ''));
      stage.append(jewel, cd);
      return stage;
    }

    if (stageMode === 'film') {
      const win = node('div', 'film-window');
      const img = node('img');
      image(img, current.cover);
      const hud = node('div', 'film-hud');
      const hudTop = node('div', 'film-hud-top');
      const led = node('span', 'film-led' + (isPlaying ? ' playing' : ''));
      led.innerHTML = '<i></i><span>' + (isPlaying ? 'PLAY' : 'HOLD') + '</span>';
      hudTop.append(led, node('span', '', 'FRAME ' + posNum));
      hud.append(hudTop);
      win.append(img, hud);
      const stripMeta = node('div', 'film-strip-meta');
      stripMeta.innerHTML = '<span>35MM · ISO 400</span><span>F/1.4 · ECHO</span>';
      stage.append(win, stripMeta);
      return stage;
    }

    if (stageMode === 'scroll') {
      const mat = node('div', 'fan-mat');
      const face = node('div', 'fan-face');
      const img = node('img');
      image(img, current.cover);
      face.append(img);
      mat.append(face, node('span', 'fan-seal', '余音'));
      const pendant = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      pendant.setAttribute('viewBox', '0 0 16 28');
      pendant.setAttribute('class', 'fan-pendant' + (isPlaying ? ' playing' : ''));
      pendant.setAttribute('aria-hidden', 'true');
      pendant.innerHTML = '<line x1="8" y1="0" x2="8" y2="10" stroke="var(--accent)" stroke-width="0.85"/><circle cx="8" cy="11.5" r="2.1" fill="var(--bg)" stroke="var(--accent)" stroke-width="1"/><path d="M8 13.8 L6.2 26 M8 13.8 L8 27.5 M8 13.8 L9.8 26" stroke="var(--accent)" stroke-width="0.7" stroke-linecap="round" opacity="0.72"/>';
      stage.append(mat, pendant);
      return stage;
    }

    if (stageMode === 'orb') {
      const rings = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      rings.setAttribute('viewBox', '0 0 240 240');
      rings.setAttribute('class', 'orb-rings' + (isPlaying ? ' playing' : ''));
      rings.setAttribute('aria-hidden', 'true');
      rings.innerHTML = [
        '<g class="orb-cw" fill="none">',
          '<circle cx="120" cy="120" r="108" stroke="var(--line-strong)" stroke-width="0.7" stroke-dasharray="2 5.5"/>',
          '<ellipse cx="120" cy="120" rx="112" ry="44" transform="rotate(-26 120 120)" stroke="var(--accent)" stroke-width="0.75" opacity="0.58"/>',
          '<circle cx="218" cy="72" r="2.6" fill="var(--accent)"/>',
        '</g>',
        '<g class="orb-ccw" fill="none">',
          '<ellipse cx="120" cy="120" rx="108" ry="40" transform="rotate(28 120 120)" stroke="var(--line-strong)" stroke-width="0.6" stroke-dasharray="3 4" opacity="0.7"/>',
          '<circle cx="32" cy="172" r="1.9" fill="var(--fg)" opacity="0.7"/>',
          '<path d="M120 10 L121.8 14.2 L126 16 L121.8 17.8 L120 22 L118.2 17.8 L114 16 L118.2 14.2 Z" fill="var(--accent)" opacity="0.85"/>',
        '</g>'
      ].join('');
      const moon = node('div', 'orb-moon');
      const img = node('img');
      image(img, current.cover);
      moon.append(img);
      stage.append(rings, moon);
      return stage;
    }

    // Default / 'vinyl': Refined Classic Astrolabe Vinyl Disc
    const geo = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    geo.setAttribute('viewBox', '0 0 240 240');
    geo.setAttribute('class', 'stage-geo' + (isPlaying ? ' playing' : ''));
    geo.innerHTML = [
      '<g class="astro-ring" fill="none">',
        '<circle cx="120" cy="120" r="108" stroke="var(--line-strong)" stroke-width="0.7" stroke-dasharray="2.2 4.8"/>',
        '<circle cx="120" cy="120" r="97" stroke="var(--line)" stroke-width="0.6"/>',
        '<polygon points="120,23 204,168.5 36,168.5" stroke="var(--line)" stroke-width="0.5" opacity="0.62"/>',
        '<path d="M120 8v7M120 225v7M8 120h7M225 120h7" stroke="var(--accent)" stroke-width="0.95"/>',
        '<path d="M189 46 Q196 39 204 44 Q197 45 194 51 Q194 46 189 46 Z" fill="var(--accent)"/>',
        '<path d="M51 194 Q44 201 36 196 Q43 195 46 189 Q46 194 51 194 Z" fill="var(--accent)" opacity="0.7"/>',
        '<g fill="var(--faint)" font-family="Georgia,serif" font-size="7.2" text-anchor="middle">',
          '<text x="120" y="21">XII</text><text x="219" y="122.5">III</text>',
          '<text x="120" y="223">VI</text><text x="21" y="122.5">IX</text>',
        '</g>',
      '</g>'
    ].join('');
    const disc = node('div', 'record' + (isPlaying ? ' playing' : ''));
    const cover = node('img');
    image(cover, current.cover);
    disc.append(cover);
    const needle = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    needle.setAttribute('viewBox', '0 0 80 112');
    needle.setAttribute('class', 'record-needle' + (isPlaying ? ' playing' : ''));
    needle.innerHTML = [
      '<circle cx="64" cy="12" r="6" fill="var(--bg)" stroke="var(--line-strong)" stroke-width="1.15"/>',
      '<circle cx="64" cy="12" r="2.2" fill="var(--accent)"/>',
      '<path d="M64 18 L47 75 L29 94" fill="none" stroke="var(--fg)" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>',
      '<path d="M33 88 L24 98" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round"/>'
    ].join('');
    stage.append(geo, disc, needle);
    return stage;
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

    const posNum = at >= 0 && queue.length ? pad2(at + 1) : '01';
    const posStr = at >= 0 && queue.length ? posNum + ' / ' + pad2(queue.length) : '01 / 01';
    const idxLabel = node('div', 'now-index');
    idxLabel.innerHTML = '[ <b>' + posStr + '*</b> · CHRONICLE ]';
    body.append(idxLabel);

    const isPlaying = !audio.paused;
    const stageMode = getActiveStageMode();
    const stageEl = buildStage(stageMode, isPlaying, posNum);
    if (stageJustSwapped) {
      stageEl.classList.add('stage-swap');
      stageJustSwapped = false;
    }
    body.append(
      stageEl,
      node('div', 'now-title', current.name),
      node('div', 'now-artist', current.artist || 'Unknown Artist')
    );

    // Quick action bar: Lyrics + Instant Stage Mode cycler
    const actions = node('div', 'now-actions');
    actions.append(button('词页 · Lyrics ↗', () => switchTab('lyrics'), 'now-switch'));
    const modeBtn = node('button', 'now-switch');
    modeBtn.type = 'button';
    modeBtn.title = '点一下切换播放载体形态（8种风格循环）';
    modeBtn.innerHTML = '形态 · <b>' + (STAGE_LABELS[stageMode] || stageMode) + '</b> ↻';
    modeBtn.addEventListener('click', e => {
      e.stopPropagation();
      const idx = STAGE_MODES.indexOf(stageMode);
      const nextMode = STAGE_MODES[(idx >= 0 ? idx + 1 : 0) % STAGE_MODES.length];
      stageJustSwapped = true;
      void savePreferences({ stageMode: nextMode });
    });
    actions.append(modeBtn);
    body.append(actions);
  }

  function trackRow(t, collection, i) {
    const isCur = current?.id === t.id;
    const b = node('button', 'item' + (isCur ? ' current' : ''));
    b.type = 'button';
    const idx = node('span', 'item-idx');
    if (isCur) {
      const eq = node('span', 'eq' + (!audio.paused ? ' playing' : ''));
      eq.innerHTML = '<i></i><i></i><i></i>';
      idx.append(eq);
    } else {
      idx.textContent = pad2(i + 1);
    }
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

  const SEARCH_MOODS = ['City Pop', '纯音乐', 'J-Rock', '爵士', '后摇', '电影原声', '古典钢琴', '民谣', '夜雨'];

  function renderSearch() {
    const f = node('form', 'search');
    const ic = node('span', 'search-ic');
    ic.innerHTML = ICONS.search;
    const input = node('input');
    input.placeholder = '输入歌名、歌手或专辑…';
    input.value = search.query;
    input.required = true;
    input.maxLength = 120;
    const clearBtn = button('×', () => {
      search = { query: '', tracks: [], total: 0 };
      renderView();
      body.querySelector('.search input')?.focus();
    }, 'search-clear');
    clearBtn.hidden = !search.query;
    clearBtn.setAttribute('aria-label', '清空搜索');
    input.addEventListener('input', () => { clearBtn.hidden = !input.value; });
    const submit = node('button', 'primary', '检索');
    submit.type = 'submit';
    f.append(ic, input, clearBtn, submit);
    body.append(f);
    f.addEventListener('submit', e => { e.preventDefault(); void find(input.value.trim(), false); });

    if (search.query) {
      body.append(node('p', 'meta-tag', '[ ' + search.tracks.length + ' / ' + search.total + ' RESULTS ]'));
      renderTracks(body, search.tracks);
      if (search.tracks.length < search.total) {
        body.append(button('加载更多曲目 ↘', () => find(search.query, true), 'more'));
      }
      return;
    }

    const lounge = node('div', 'search-lounge');
    if (searchHistory.length) {
      const hSec = node('div');
      const hTop = node('div', 'search-section-top');
      hTop.append(node('span', 'meta-tag', '[ RECENT · 最近检索 ]'), button('清空', () => { clearSearchHistory(); renderView(); }, 'link-btn'));
      const hChips = node('div', 'chip-wrap');
      for (const kw of searchHistory) {
        const c = button(kw, () => void find(kw, false), 'tag-chip');
        hChips.append(c);
      }
      hSec.append(hTop, hChips);
      lounge.append(hSec);
    }

    const mSec = node('div');
    const mTop = node('div', 'search-section-top');
    mTop.append(node('span', 'meta-tag', '[ INDEX · 灵感词签 ]'));
    const mChips = node('div', 'chip-wrap');
    SEARCH_MOODS.forEach((kw, idx) => {
      const c = node('button', 'tag-chip');
      c.type = 'button';
      c.append(node('span', 'chip-num', pad2(idx + 1)), document.createTextNode(kw));
      c.addEventListener('click', () => void find(kw, false));
      mChips.append(c);
    });
    mSec.append(mTop, mChips);
    lounge.append(mSec);

    const colo = node('div', 'search-colophon');
    colo.innerHTML = '<svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><circle cx="18" cy="18" r="15" stroke="currentColor" stroke-width="0.7" stroke-dasharray="2 3.5"/><circle cx="18" cy="18" r="8" stroke="currentColor" stroke-width="0.75"/><path d="M18 3v5M18 28v5M3 18h5M28 18h5" stroke="currentColor" stroke-width="0.75"/><circle cx="18" cy="18" r="2.1" fill="currentColor"/></svg>';
    colo.append(node('strong', '', '听见下一首心动'), node('small', '', 'Search by title, artist, or mood · 点选任意词签即刻检索'));
    lounge.append(colo);
    body.append(lounge);
  }

  async function find(q, more) {
    if (!q) return;
    if (!more) pushSearchHistory(q);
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

    const totalSongs = lists.items.reduce((sum, p) => sum + (Number(p.count) || 0), 0);
    const card = node('div', 'profile-card');
    const bTop = node('div', 'profile-banner-top');
    bTop.innerHTML = '<span>EX LIBRIS · 声纹藏馆</span><b>NO.' + pad2(lists.items.length) + '*</b>';

    const mainRow = node('div', 'profile-main');
    const orn = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    orn.setAttribute('viewBox', '0 0 96 96');
    orn.setAttribute('class', 'profile-ornament');
    orn.setAttribute('aria-hidden', 'true');
    orn.innerHTML = '<circle cx="64" cy="32" r="42" fill="none" stroke="currentColor" stroke-width="0.9"/><circle cx="64" cy="32" r="30" fill="none" stroke="currentColor" stroke-width="0.7" stroke-dasharray="2 3.5"/><path d="M64 2v60M34 32h60" stroke="currentColor" stroke-width="0.6"/>';

    const ring = node('div', 'avatar-ring');
    const avatar = node('img');
    image(avatar, profile.avatar);
    ring.append(avatar);

    const info = node('div', 'profile-info');
    const stats = node('div', 'profile-stats');
    stats.innerHTML = '<span><b>' + lists.items.length + '</b> 歌单</span><span>·</span><span><b>' + totalSongs + '</b> 曲目</span>';
    info.append(
      node('strong', '', profile.name),
      node('span', 'profile-sub', 'Collector · 个人音乐典藏'),
      stats
    );
    mainRow.append(orn, ring, info);

    const actions = node('div', 'profile-actions');
    const setBtn = button('', () => switchTab('settings'));
    setBtn.innerHTML = ICONS.settings + '<span>外观与设置</span>';
    const refBtn = button('', () => loadLists(false));
    refBtn.innerHTML = ICONS.refresh + '<span>刷新歌单</span>';
    actions.append(setBtn, refBtn);

    card.append(bTop, mainRow, actions);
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
      im.loading = 'lazy';
      im.decoding = 'async';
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

  function parseLrcList(raw) {
    const out = [];
    for (const line of String(raw || '').split(/\r?\n/)) {
      const matches = [...line.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
      const text = line.replace(/\[[^\]]+\]/g, '').trim();
      for (const m of matches) {
        out.push({ time: Number(m[1]) * 60 + Number(m[2]), text });
      }
    }
    return out.sort((a, b) => a.time - b.time);
  }

  function parseLyrics(raw, rawTrans) {
    const base = parseLrcList(raw);
    const trans = parseLrcList(rawTrans);
    if (!trans.length) return base;
    let j = 0;
    for (const item of base) {
      while (j < trans.length - 1 && trans[j].time < item.time - 0.35) j++;
      if (j < trans.length && Math.abs(trans[j].time - item.time) <= 0.45 && trans[j].text) {
        item.trans = trans[j].text;
      }
    }
    return base;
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
    const scroller = node('div', 'lyrics-scroll');
    const box = node('div', 'lyrics');
    if (!lyrics.length) {
      box.textContent = '暂无歌词';
    } else {
      lyrics.forEach((l, i) => {
        const d = node('div', 'lrc-line' + (i === activeLyric ? ' now' : ''));
        d.dataset.line = String(i);
        d.append(node('span', 'lrc-main', l.text));
        if (l.trans) d.append(node('span', 'lrc-trans', l.trans));
        d.addEventListener('click', () => { if (Number.isFinite(audio.duration)) audio.currentTime = l.time; });
        box.append(d);
      });
    }
    scroller.append(box);
    body.append(scroller);
  }

  function renderSettings() {
    const box = node('div', 'settings');
    const currentSkinMode = getSkinMode();
    const currentStagePref = getStagePref();
    const currentLevel = pref.level || 'standard';

    const skinGrid = node('div', 'skin-grid');
    const skinOptions = [
      ['auto', '自动日夜', '06:00 纸本画廊 · 18:00 暗夜星穹', 'sw-auto', true, ''],
      ['lace', '雾霭银蕾', '银蕾蝶框 · 雕花鸟笼', 'sw-lace', false, 'SVG'],
      ['stardust', '点亮星光', '羽翼星环 · 银河星雨', 'sw-stardust', false, 'SVG'],
      ['paper', '纸本画廊', '玫瑰花窗 · 飞燕罗盘', 'sw-paper', false, ''],
      ['astrolabe', '暗夜星穹', '浑天星仪 · 银白月相', 'sw-astrolabe', false, ''],
      ['celadon', '天青汝瓷', '白描折梅 · 海棠玉佩', 'sw-celadon', false, 'SVG'],
      ['velvet', '暗红丝绒', '荆棘蔷薇 · 哥特怀表', 'sw-velvet', false, 'SVG'],
      ['peach', '盛夏白桃', '折枝桃花 · 透光 CD', 'sw-peach', false, 'SVG'],
      ['film', '银盐胶片', '35mm 镜头 · 暗房朱橙', 'sw-film', false, ''],
      ['tavern', '跟随酒馆', '自适应酒馆主题色', 'sw-tavern', false, ''],
      ['netease', '复古朱砂', '暖纸红印 · 书册风', 'sw-netease', false, '']
    ];
    for (const [val, title, desc, swCls, span, badge] of skinOptions) {
      const card = node('button', 'skin-card' + (span ? ' full-span' : '') + (currentSkinMode === val ? ' active' : ''));
      card.type = 'button';
      const sw = node('span', 'skin-swatch ' + swCls);
      const txt = node('span', 'skin-card-text');
      const strong = node('strong', '', title);
      if (badge) strong.append(node('span', 'skin-badge', badge));
      txt.append(strong, node('small', '', desc));
      card.append(sw, txt);
      card.addEventListener('click', () => selectSkin(val));
      skinGrid.append(card);
    }

    // Now Playing Physical Stage Mode selector (Follow Theme or mix & match!)
    const stageGrid = node('div', 'stage-grid');
    for (const val of ['auto', ...STAGE_MODES]) {
      const isAuto = val === 'auto';
      const label = isAuto ? '跟随当前主题自动匹配（推荐）' : STAGE_LABELS[val];
      const pill = button(label, () => void savePreferences({ stageMode: val }), 'stage-pill' + (isAuto ? ' full-span' : '') + (currentStagePref === val ? ' active' : ''));
      stageGrid.append(pill);
    }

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

    const segGroup = node('div', 'seg-group');
    for (const [val, label] of [['standard', '标准'], ['higher', '较高'], ['exhigh', '极高'], ['lossless', '无损']]) {
      const b = button(label, () => void savePreferences({ level: val }), 'seg-btn' + (currentLevel === val ? ' active' : ''));
      segGroup.append(b);
    }

    const syncRow = node('label', 'toggle-row');
    const sync = node('input');
    sync.type = 'checkbox';
    sync.checked = pref.syncListening === true;
    sync.addEventListener('change', () => void savePreferences({ syncListening: sync.checked }));
    syncRow.append(node('span', '', '同步听歌记录到网易云'), sync);

    const currentBallPref = getBallPref();
    const ballGrid = node('div', 'stage-grid');
    for (const val of ['auto', ...BALL_CHARMS]) {
      const isAuto = val === 'auto';
      const label = isAuto ? '跟随当前主题自动换装（推荐）' : BALL_CHARM_LABELS[val];
      const pill = button(label, () => {
        setBallPref(val);
        renderView();
      }, 'stage-pill' + (isAuto ? ' full-span' : '') + (currentBallPref === val ? ' active' : ''));
      ballGrid.append(pill);
    }

    box.append(
      node('p', 'meta-tag', '[ ACCOUNT · ' + profile.name + ' ]'),
      node('div', 'settings-group-label', '视觉主题典藏（顶栏日月图标可快速切换昼夜）'),
      skinGrid,
      node('div', 'settings-group-label', '播放页载体形态（也可在播放页点「形态 ↻」随时换）'),
      stageGrid,
      node('div', 'settings-group-label', '悬浮球专属挂饰（默认随主题换装，也可单独锁定）'),
      ballGrid,
      node('div', 'settings-group-label', '自定义背景图'),
      wallpaper,
      button('移除自定义背景', () => savePreferences({ wallpaper: null }, '已恢复主题底纹'), 'primary'),
      node('div', 'settings-divider'),
      node('div', 'settings-group-label', '播放音质（取决于账号权限）'),
      segGroup,
      syncRow,
      node('p', 'small', '开启后从下一首开始，按实际播放时长上报听歌记录。'),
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
    const ballCover = $('.ball-cover');
    if (ballCover) {
      image(ballCover, t?.cover);
      ball.classList.toggle('has-art', !ballCover.hidden);
    }
    const playIcon = isPlaying ? ICONS.pause : ICONS.play;
    $('.play').innerHTML = playIcon;
    $('.mini-play').innerHTML = playIcon;
    for (const el of root.querySelectorAll('.record,.record-needle,.stage-geo,.mini-disc,.eq,.cd-disc,.fan-pendant,.orb-rings,.film-led,.gallery-plumb,.filigree-disc,.filigree-wreath,.glitter-disc,.glitter-svg,.top-arm')) {
      el.classList.toggle('playing', isPlaying);
    }
    const ledText = root.querySelector('.film-led span');
    if (ledText) ledText.textContent = isPlaying ? 'PLAY' : 'HOLD';
    const stage = root.querySelector('.now-stage');
    if (stage) stage.classList.toggle('is-playing', isPlaying);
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
    $('.player').style.setProperty('--progress', '0%');
    ball.style.setProperty('--ball-prog', '0');
    paintPlayer();
    if (opened && !officialFrame) {
      if (tab === 'lyrics' || tab === 'now' || tab === 'queue') renderView();
      else if (tab === 'home' || tab === 'search' || (tab === 'lists' && selected)) {
        const prevScroll = body.scrollTop;
        renderView();
        body.scrollTop = prevScroll;
      }
    }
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
      lyrics = parseLyrics(d.lyric, d.translation);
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
    const pct = Number(val) / 10 + '%';
    const seek = $('.seek');
    seek.value = val;
    seek.style.setProperty('--progress', pct);
    $('.player').style.setProperty('--progress', pct);
    ball.style.setProperty('--ball-prog', String(Number(val) / 1000));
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
  console.info('[桃桃 · 余音] v0.2.13 全主题精雕 SVG × 专属悬浮挂饰典藏版已加载');
})();
