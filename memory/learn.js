/* OPEN BIBLE. A page seen close up: the fold and a gold ribbon on the left, the chapter figure, ink that fades and comes back fresh.
   Light comes from the top left. The textures are drawn once; nothing is redrawn while playing. */
(() => {
const uri = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
/* the lower edge of the pages: it dips at the fold and swells where the paper rises. Gilt edge, then the leather */
const E = (y, h = 0) => `M-2,${18 + y}C2,${20 + y} 7,${22 + y} 10,${23 + y}C22,${20 + y} 52,${8 + y} 132,${6 + y}S330,${8 + y} 402,${12 + y}` + (h ? `V40H-2Z` : '');
const EDGE = uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 32" preserveAspectRatio="none"><linearGradient id="g2s" gradientUnits="userSpaceOnUse" x1="0" y1="24" x2="0" y2="32"><stop stop-color="#0A1229"/><stop offset="1" stop-color="#0A1229" stop-opacity="0"/></linearGradient><path d="${E(0, 1)}" fill="url(#g2s)"/><g fill="none"><path d="${E(3.6)}" stroke="#B18A37" stroke-width="7"/><path d="${E(1.2)}" stroke="#E9CF8C" stroke-width="1.1"/><path d="${E(3.1)}" stroke="#DDBB66" stroke-width="1"/><path d="${E(4.9)}" stroke="#8C6A22" stroke-width=".8"/><path d="${E(6.6)}" stroke="#6B4F18" stroke-width="1"/><path d="${E(-.1)}" stroke="#FFFDF6" stroke-width="1.3"/></g></svg>`);
const bare = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); f(g, n); return `url(${c.toDataURL()})` };
/* leather: small rounded cells with fine creases, lit from the top left */
const leather = (g, n) => {
  const s = 9, m = n / s, P = Array.from({ length: m * m }, () => [Math.random(), Math.random()]), H = new Float32Array(n * n), im = g.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let a = 1e9, b = 1e9; const cx = Math.floor(x / s), cy = Math.floor(y / s);
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const p = P[((cy + j + m) % m) * m + (cx + i + m) % m], d = Math.hypot((cx + i + p[0]) * s - x, (cy + j + p[1]) * s - y); if (d < a) { b = a; a = d } else if (d < b) b = d }
    H[y * n + x] = Math.min(1, (b - a) / 4.5) ** .7;
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (y * n + x) * 4, h = H[y * n + x], v = h - H[((y + n - 1) % n) * n + (x + n - 1) % n], lit = v > .05; im.data[k] = im.data[k + 1] = im.data[k + 2] = lit ? 190 : 0; im.data[k + 3] = lit ? Math.min(15, v * 30) : Math.min(46, (1 - h) * 24 - v * 30) }
  g.putImageData(im, 0, 0);
};
/* paper: a breath of grain */
const paper = (g, n) => {
  const im = g.createImageData(n, n); for (let k = 0; k < im.data.length; k += 4) { im.data[k] = 96; im.data[k + 1] = 74; im.data[k + 2] = 38; im.data[k + 3] = Math.random() * 13 } g.putImageData(im, 0, 0);
};
let TEX;

GAME[1] = {
  name: ['Aprende', 'Learn'], then: ['Ahora practica', 'Now practice'],
  size: [19, 46], tone: 'light',
  /* the reference fades with the words: first the book, then the chapter too, then all three */
  rounds: [{ do: 'blanks', share: .2, ref: 'tap', parts: ['b'] }, { do: 'blanks', share: .5, ref: 'tap', parts: ['b', 'c'] }, { do: 'blanks', share: .8, ref: 'tap' }, { do: 'blanks', share: 1, ref: 'tap', n: 6 }],
  scene(el, c) {
    TEX = TEX || [bare(256, paper), bare(252, leather)]; c.set('--pap', TEX[0]); c.set('--lea', TEX[1]);
    /* the ribbon hangs on the tray, so that it always reaches exactly to the end of the page */
    const r = document.createElement('i'); r.className = 'rib'; r.innerHTML = '<b></b>'; r.setAttribute('aria-hidden', 'true'); $('.tray', el).append(r);
    /* the chapter figure and the verse number stand before the words */
    const { c: ch, v: vn } = spot(c.v), paint = c.paint, fit = c.fit;
    const dress = () => {
      if (!$('.ch', c.verse)) c.verse.insertAdjacentHTML('afterbegin', `<b class="ch d${ch.length} u" data-i="c"><span class="w">${ch}</span></b><span class="vn u" data-i="v"><span class="w">${vn}</span></span>`);
      $$('.u', c.board).forEach(x => { const w = $('.w', x); x.dataset.t = w.textContent.split(' ').map(s => /\d/.test(s) ? '8'.repeat(s.length) : mixed([...s.toLowerCase()]).join('')).join(' ');   /* faded ink, but never a word you could still read */
        x.style.setProperty('--l', (w.offsetLeft / parseFloat(getComputedStyle(w).fontSize)).toFixed(3) + 'em') });
    };
    c.fit = () => { fit(); const f = $('.ch', c.verse), u = $('.u:not(.ch,.vn)', c.verse), p = c.verse; if (!f || !u) return; let z = parseFloat(p.style.fontSize); while (z > 19 && u.offsetTop > f.offsetTop + z * .9) p.style.fontSize = --z + 'px' };
    /* on this page the chapter and the verse number stand where a Bible has them, so the line above keeps only the book */
    c.cite.innerHTML = c.u('b').outerHTML;
    const state = () => ['c', 'v'].map(p => c.u(p)?.className);
    c.paint = (...a) => { const was = state(); paint(...a); dress(); if (el.dataset.stage === 'play') ['c', 'v'].forEach((p, i) => { if (was[i]) c.u(p).className = was[i] }); c.fit() }; dress();
    /* the letters can arrive after the first look: measure the verse once more then */
    Promise.all([500, 700].map(w => document.fonts.load(`${w} 30px "${lang === 'es' ? 'Alegreya' : 'Alegreya Sans'}"`))).then(() => { if (c.alive()) { dress(); c.fit() } }).catch(() => {});
    /* a short verse needs only two rows of slips: more page, less empty leather */
    if (cut(c.text, 14, 3).length < 10) el.classList.add('brief');
  },
  top: `
    @keyframes g2ghost{from{opacity:0}}
    @keyframes g2ink{from{opacity:1;transform:scale(.55,.7)}to{opacity:0;transform:scale(1.12)}}
    @keyframes g2lay{from{opacity:0;transform:translateY(12px)}}`,
  css: `
    --bg:#F4F1EA;--ink:#13213F;--soft:#5A5140;--acc:#8A6716;--line:rgba(74,60,32,.3);--print:#4A4236;--fresh:#0C1B49;--tile:#F7F3E9;--tink:#13213F;--tr:3px;--hand:180px;
    background:
      linear-gradient(180deg,rgba(255,255,255,.3),transparent 34%,rgba(92,70,30,.05)),
      var(--pap,none) 0 0/128px,
      linear-gradient(90deg,#DDD4C0 0,#A3967A 6px,#5C503A 9.5px,#8F8266 11.5px,#B9AD92 17px,#D5CBB5 28px,#E8E0CF 48px,#F3EEE2 84px,#FAF7EF 150px,#F8F4EB 62%,#EDE6D7 100%);

    &.brief{--hand:130px}@media (max-height:660px){--hand:166px;&.brief{--hand:130px}}

    /* the head of the page */
    .top{padding:9px 16px 7px 32px}.ref{font-weight:700;color:var(--ink)}
    .ring{border:1px solid rgba(19,33,63,.34);color:var(--ink)}
    .steps{padding:2px 20px 0 36px;gap:5px}.steps i{height:3px;border-radius:0}.steps i::after{border-radius:0}

    .board{justify-content:flex-start;padding:20px 20px 30px 36px}
    .verse{display:flow-root;color:var(--print);font-weight:500;line-height:1.34;text-wrap:pretty}
    .ch{float:left;font-size:3.3em;line-height:.8;height:.78em;margin:0 .09em 0 -.03em;font-weight:500;letter-spacing:-.035em;color:var(--acc);font-variant-numeric:lining-nums}
    .ch.d3{letter-spacing:-.06em}
    .vn{font-size:max(16px,.46em);line-height:0;font-weight:700;color:var(--acc);position:relative;top:-.62em;margin-right:.3em}

    /* the name of the book heads the page */
    .cite{font-size:clamp(25px,4.4vh,33px);line-height:1;font-weight:700;padding:0 0 12px;letter-spacing:-.005em}
    .cite .w,.cite .u.got .w,&.whole .cite .w,.ch .w,.ch.got .w,.vn .w,.vn.got .w,&.whole :is(.ch,.vn) .w{color:var(--acc)!important;-webkit-text-stroke:0}
    .ch.u{display:block}.ch.off::after{text-decoration:none!important}:is(.ch,.vn,.cite .u).off .w{transition:opacity .3s}.ch.now::before{inset:0 -.03em -.06em}.vn .w{min-width:.6em;text-align:center}.vn.now::before{inset:auto -.22em;top:-.82em;height:1.62em;background:rgba(221,187,102,.55);border-bottom:2.5px solid var(--acc)}.vn.now::after{text-decoration:none!important}.vn.off::after{line-height:0}

    /* ink: printed, faded, fresh */
    .board,.tray,.verse,.verse :not(.w,.pu){transition:none}  /* with reduced motion every size change would count as a transition and the verse would be measured wrong */
    .w{transition:opacity .25s,color .6s}
    .u.off .w{transition:opacity .9s cubic-bezier(.3,0,.6,1)}
    .u.off::after,.u.off:has(.pu:last-child)::after{content:attr(data-t);content:attr(data-t) / "";inset:0 -2px 0 var(--l,0);height:auto;background:none;border-radius:0;color:transparent;text-shadow:0 0 max(.44em,13px) rgba(96,72,30,.56);text-decoration:underline 1.5px rgba(84,64,28,.62);text-underline-offset:.2em;text-decoration-skip-ink:none;animation:g2ghost .9s}
    .u.now::before{inset:.1em -.08em .02em;border-radius:3px;background:rgba(221,187,102,.42)}
    .u.off.now::after{text-decoration:underline 3px #8A6716}
    .u.off.shown .w{opacity:.8;transition:opacity .12s}.u.off.shown::after{text-shadow:none}
    .u .pu{transition:color .6s}.u.got .pu,.u.got .w,&.whole .u .w,&.whole .u .pu,&[data-stage=end] .u{color:var(--fresh)}
    .u.got .w{-webkit-text-stroke:.35px var(--fresh)}
    .u.got::before{content:"";position:absolute;inset:-.12em -.45em;background:radial-gradient(closest-side,rgba(19,33,63,.34),rgba(19,33,63,.12) 60%,transparent);opacity:0;animation:g2ink .65s .08s ease-out backwards}

    /* the cover */
    .tray{--bg:#13213F;--ink:#fff;--soft:#D3DAEA;--acc:#DDBB66;--line:rgba(255,255,255,.3);color:#fff;padding-top:8px;
      background:linear-gradient(#0A1229 1px,rgba(10,18,41,.55) 14px,transparent 38px),var(--lea,none) 0 0/126px,radial-gradient(130% 110% at 22% 0,#263C72,#182A55 45%,#0D1834)}
    .tray::before{content:"";position:absolute;left:0;right:0;bottom:calc(100% - 9px);height:32px;background:${EDGE} 0 0/100% 100% no-repeat}
    .say,.hand{position:relative}

    /* slips of the same paper */
    .bank{gap:11px 12px}
    .tile,&>.fly{font-weight:600;background:linear-gradient(168deg,#FFFDF7,#F4EFE3 60%,#E9E1D0);box-shadow:inset 0 0 0 .5px rgba(120,96,50,.35),1px 1px 1px rgba(3,7,18,.5),3px 7px 12px rgba(3,7,18,.42)}
    .tile{padding-inline:15px;rotate:-.7deg;transition:opacity .25s,transform .12s,translate .4s cubic-bezier(.2,.8,.3,1)}
    .tile:nth-child(2n){rotate:.6deg}.tile:nth-child(3n){rotate:-.3deg}.tile:nth-child(5n){rotate:1deg}
    &.brief .tile{min-height:max(54px,var(--th));font-size:var(--ts,23px);padding-inline:18px}&.brief .bank{gap:12px 14px}&.brief>.fly{font-size:23px}
    .tile.new{animation:g2lay .3s}
    .tile.hint{box-shadow:0 0 0 3px #13213F,0 0 0 6px #DDBB66}
    @starting-style{.tile{opacity:0;translate:0 16px}}
    .gold{background:linear-gradient(#E8CC80,#D9B45C);box-shadow:inset 0 1px 0 rgba(255,255,255,.45),2px 5px 12px rgba(3,7,18,.4)}

    /* the ribbon */
    .rib{position:absolute;left:8px;bottom:calc(100% - 2px);width:13px;height:calc(100dvh - 100% + 40px);transform-origin:50% 0;rotate:-.7deg;pointer-events:none;transform:translateY(calc((var(--p,0) - 1)*(100% - 168px)));transition:transform .7s cubic-bezier(.25,.8,.3,1)}
    .rib::before{content:"";position:absolute;inset:0 -7px 5px 9px;background:linear-gradient(90deg,rgba(58,40,8,.5),rgba(58,40,8,.16) 40%,transparent)}
    .rib b{position:absolute;inset:0;background:repeating-linear-gradient(rgba(110,78,14,.1) 0 1px,transparent 1px 3px),linear-gradient(90deg,#BD9440 0,#D9B65F 14%,#E9CF88 42%,#DDBB66 74%,#BF9743 100%);clip-path:polygon(0 0,100% 0,100% calc(100% - 9px),0 100%)}
    &[data-stage=end] .rib{transform:translateY(26px)}

    &[data-stage=end] .tray{padding-top:22px}
    @media (max-height:660px){&[data-stage=end] .tray{padding-top:16px}&[data-stage=end] .board{padding-top:14px}}`
};
})();
