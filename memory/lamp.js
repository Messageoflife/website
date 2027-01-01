/* The lamp. The verse is ink on a page in a dark room. A soft disc of light slides BEHIND the letters, so they show as dark ink on a lit page:
   only transforms and opacity move, no mask and no filter. */
GAME[5] = (() => {
  const LAMP = `<svg viewBox="0 0 200 124" aria-hidden="true"><defs>
    <linearGradient id="g9oil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD271"/><stop offset=".3" stop-color="#E79E31"/><stop offset="1" stop-color="#8E4A0C"/></linearGradient>
    <linearGradient id="g9brass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6E4D16"/><stop offset=".42" stop-color="#F3D58A"/><stop offset=".6" stop-color="#C6983F"/><stop offset="1" stop-color="#4E350D"/></linearGradient>
    <linearGradient id="g9fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9A33"/><stop offset=".45" stop-color="#FFC95C"/><stop offset=".85" stop-color="#FFE9AE"/><stop offset="1" stop-color="#7FA0E8"/></linearGradient>
    <linearGradient id="g9rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFEBC2" stop-opacity=".95"/><stop offset="1" stop-color="#FFEBC2" stop-opacity=".34"/></linearGradient>
    <radialGradient id="g9sh"><stop offset="0" stop-color="#FFC25E" stop-opacity=".75"/><stop offset=".5" stop-color="#C9802B" stop-opacity=".3"/><stop offset="1" stop-color="#C9802B" stop-opacity="0"/></radialGradient>
    <clipPath id="g9in"><path d="M93 57C84 60 61 63 53 79C47.5 92 57 109.5 77 113H123C143 109.5 152.500 92 147 79C139 63 116 60 107 57Z"/></clipPath></defs>
    <ellipse class="cast" cx="100" cy="119" rx="92" ry="5" fill="url(#g9sh)"/>
    <path d="M91 54C82 57 58 60 50 78C44 92 54 112 76 116H124C146 112 156 92 150 78C142 60 118 57 109 54Z" fill="#FFE2AC" fill-opacity=".07"/>
    <g clip-path="url(#g9in)"><g class="oil"><rect x="40" y="65" width="120" height="110" fill="url(#g9oil)"/><rect x="40" y="64" width="120" height="2.200" fill="#FFF0C4"/></g></g>
    <path d="M100 54C100 74 94 84 99 96S104 106 112 108" fill="none" stroke="#FFF1CF" stroke-opacity=".62" stroke-width="2.600" stroke-linecap="round"/>
    <path d="M91 54C82 57 58 60 50 78C44 92 54 112 76 116H124C146 112 156 92 150 78C142 60 118 57 109 54Z" fill="none" stroke="url(#g9rim)" stroke-width="1.700"/>
    <path d="M61.500 74C56.500 82 57 93 63 101" fill="none" stroke="#fff" stroke-opacity=".62" stroke-width="2.600" stroke-linecap="round"/>
    <rect x="74" y="115" width="52" height="5" rx="2.500" fill="url(#g9brass)"/><rect x="88" y="51" width="24" height="5" rx="2.200" fill="url(#g9brass)"/><rect x="93.500" y="43" width="13" height="9" rx="1.500" fill="url(#g9brass)"/>
    <g class="grow"><g class="breath"><path d="M100 45C89.500 45 87.500 35 91 27.500C94 21 99.500 15 100.500 3C102 15 107.500 20 109.500 27C112 36 110 45 100 45Z" fill="url(#g9fl)"/><path d="M100 43.500C94.500 43.500 93.500 37 95.500 32.500C97 29 99.500 26 100.200 19C101.200 26 104 29 105 32.500C106.500 37.500 105 43.500 100 43.500Z" fill="#FFFBEC"/></g></g>
  </svg>`;

  /* wide: how far the light reaches, in letters. oil: how full the lamp is. secs: how long that oil burns, longer for a long verse */
  const play = async (c, r) => {
    const L = c.lamp; if (!c.t0) c.t0 = Date.now();
    if (!$('.lamp', c.hand)) { c.hand.innerHTML = `<div class="lamp"><div class="glow"></div>${LAMP}</div><div class="do"></div>`; L.ready() }
    const box = $('.do', c.hand); let missed = false, told = false; $$('.cite .u', c.el).forEach(x => x.classList.remove('got'));
    let keys = false; const ask = html => new Promise(done => {
      box.innerHTML = html; const B = $$('button', box); B.forEach(b => b.disabled = true);   // a second, hasty tap must not answer the next question
      setTimeout(() => c.alive() && (B.forEach(b => b.disabled = false), keys && B[B.length - 1].focus()), 420);
      box.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; keys = e.detail === 0; B.forEach(x => x.disabled = true); box.onclick = null; done(b.className) };
    });
    for (;;) {
      if (missed) c.tip('Otra vez, sin prisa.', 'Once more, no hurry.');
      L.night(r, c.round === 0 && !missed);
      await ask(`<button type="button" class="gold" data-right>${T('Lo dije', 'I said it')}</button>`); if (!c.alive()) return;
      /* where is it written? The right answers turn the light on */
      if (!told) { L.still(); await REF.ask(c, { ref: r.ask, n: r.n, hide: false, box, share: .6 }); if (!c.alive()) return; delete c.el.dataset.ref; told = true }
      L.day(); c.tip('Compara. ¿Lo dijiste bien?', 'Compare. Did you get it right?');
      const a = await ask(`<button type="button" class="line">${T('Me faltó algo', 'I missed something')}</button><button type="button" class="gold" data-right>${T('Lo dije bien', 'I got it right')}</button>`); if (!c.alive()) return;
      if (a === 'gold') break; missed = true;
    }
    c.begin(1); if (missed) c.slip = 1; c.right(-1);
  };

  const mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
  return {
    name: ['De memoria', 'By heart'], nofly: true,
    size: [16, 40],
    rounds: [
      { play, ask: 'tap', wide: 4.3, oil: 1, secs: n => 6 + n * .5, say: mouse ? ['Dilo de memoria. Si te trabas, mantén presionada la página.', 'Say it from memory. If you get stuck, press and hold the page.'] : ['Dilo de memoria. Si te trabas, alumbra la página con el dedo.', 'Say it from memory. If you get stuck, light the page with your finger.'] },
      { play, ask: 'tap', n: 6, wide: 2.9, oil: .5, secs: n => 3 + n * .17, say: ['Otra vez, con una luz más pequeña.', 'Again, with a smaller light.'] },
      { play, ask: 'type', wide: 2.2, oil: .17, secs: n => 1.4 + n * .05, say: ['Y ahora, casi sin aceite.', 'And now, with almost no oil.'] }
    ],
    top: `@keyframes g9breath{0%,100%{transform:scale(1,1) skewX(0)}30%{transform:scale(.97,1.07) skewX(-1.6deg)}62%{transform:scale(1.03,.95) skewX(1.4deg)}}@keyframes g9swell{0%,100%{transform:scale(1)}30%{transform:scale(1.03)}62%{transform:scale(.985)}}@keyframes g9joy{0%{opacity:0}25%{opacity:1}100%{opacity:0}}`,
    css: `
    --bg:#070D1E;--soft:#D3D9E6;--line:rgba(255,255,255,.24);--ob:#13213F;
    @media (min-height:760px){--hand:222px}
    .room{position:absolute;inset:0;background:linear-gradient(#1B2C56,#13213F 45%,#0B1530);transition:opacity .6s}
    &[data-light=night] .room{opacity:0}
    .spill{position:absolute;left:-200px;top:-200px;width:400px;height:400px;opacity:0;will-change:transform,opacity;background:radial-gradient(closest-side,rgba(214,140,58,.5),rgba(176,106,42,.24) 42%,rgba(120,72,34,.08) 72%,transparent)}
    /* the page */
    .board{margin:12px var(--gut) 6px;padding:22px 20px;border-radius:5px;background:#0D162E;box-shadow:0 0 0 1px rgba(221,187,102,.26),0 16px 34px rgba(2,5,14,.5)}
    &[data-stage=play] .board{cursor:pointer}&[data-light=night]{touch-action:none}
    .verse{position:relative;color:#0D162E;   /* exactly the dark of the page: without light there is nothing to read */
      text-wrap:pretty}
    .verse,.verse *,.board,.tray{transition:none}   /* with reduced motion every size change is a tiny transition, and the engine would measure the old size */
    &.whole .u .w{color:inherit}
    /* the reference on the same page: dark like the words until it is known, then it glows */
    .cite{position:relative;color:#0D162E;padding-bottom:8px}.cite .w{transition:none}
    .cite .u.got .w,.cite .typed{color:#F0CF83}&[data-light=day] .cite .u.got .w,&[data-stage=end] .cite .w,&[data-stage=read] .cite .w{color:#7A5A12}
    &[data-ref] .cite .u:not(.got)::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:rgba(221,187,102,.4)}.cite .u.now::before{background:rgba(221,187,102,.24);inset:0 -2px;border-radius:5px 5px 0 0}&[data-ref] .cite .pu{color:#8C7B4E}&[data-light=day] .cite .pu,&[data-stage=end] .cite .pu,&[data-stage=read] .cite .pu{color:#7A5A12}&[data-ref] .cite .u.now::after{height:3px;background:#DDBB66}
    .do:has(.pick,.keys){display:block}.do .pick .tile{min-height:50px}.do .pick{gap:8px}.do .keys{height:112px}.do .key{min-height:50px}
    .lit{position:absolute;inset:0;overflow:hidden;border-radius:inherit}
    .full{position:absolute;inset:0;background:radial-gradient(130% 110% at 50% 108%,#FFF9EA,#F8EBCC 48%,#EAD5A6 84%,#DFC48C);transition:opacity .5s}
    &[data-light=night] .full{opacity:0}
    .disc{position:absolute;left:-100px;top:-100px;width:200px;height:200px;opacity:0;will-change:transform,opacity}
    .disc i{display:block;width:100%;height:100%;border-radius:50%;background:radial-gradient(closest-side,#FFF6DA,#FFE9B4 30%,#F7CE80 52%,rgba(231,168,84,.84) 66%,rgba(184,114,48,.5) 79%,rgba(122,74,38,.18) 91%,transparent);animation:g9swell 3.4s infinite ease-in-out}
    .bloom{position:absolute;inset:0;opacity:0;background:radial-gradient(90% 90% at 50% 100%,#fff,rgba(255,255,255,0))}.bloom.go{animation:g9joy .8s ease-out}
    .lit::after{content:"";position:absolute;inset:9px;border:1px solid rgba(12,20,42,.34);border-radius:2px}
    .touch{position:absolute;left:-22px;top:-22px;width:44px;height:44px;border-radius:50%;opacity:0;border:2px solid rgba(12,20,43,.75);background:rgba(255,255,255,.4);transition:opacity .3s}
    /* the lamp */
    &[data-stage=play] .hand{display:flex;flex-direction:column;gap:10px;transition:none}.hand.rest{opacity:1}.hand.rest .do{opacity:0}
    .lamp{flex:1;min-height:0;position:relative;display:flex;justify-content:center}.lamp svg{height:100%;width:auto;overflow:visible;position:relative}
    .glow{position:absolute;left:50%;top:26%;width:420px;height:420px;margin:-210px;pointer-events:none;background:radial-gradient(closest-side,rgba(255,190,96,.5),rgba(226,146,58,.2) 24%,rgba(176,104,44,.08) 55%,transparent);opacity:.62;transition:opacity .35s}
    .oil{will-change:transform}
    .grow{transform-box:fill-box;transform-origin:50% 100%;transform:scale(.8);transition:transform .35s cubic-bezier(.3,1.3,.5,1)}.breath{transform-box:fill-box;transform-origin:50% 100%;animation:g9breath 3.4s infinite ease-in-out}.cast{transition:opacity .35s;opacity:.7}
    .lamp[data-f=on] .grow{transform:scale(1.1)}.lamp[data-f=on] .glow,.lamp[data-f=on] .cast{opacity:1}
    .lamp[data-f=day] .grow{transform:scale(.95)}.lamp[data-f=day] .glow{opacity:.5}
    .lamp[data-f=joy] .grow{transform:scale(1.3)}.lamp[data-f=joy] .glow,.lamp[data-f=joy] .cast{opacity:1}
    .lamp[data-f=dry] .grow{transform:scale(.3)}.lamp[data-f=dry] .glow{opacity:.2}.lamp[data-f=dry] .cast{opacity:.25}
    .lamp.no svg{animation:no .35s}
    .do{display:grid;grid-template-columns:auto 1fr;gap:8px;flex:none;position:relative;transition:opacity .25s}.do .gold:only-child{grid-column:1/3;font-size:21px}.do .gold,.do .line{padding-inline:12px;font-size:18.5px;transition:opacity .25s}.do button:disabled{opacity:.55}
    .tip{font-size:19px;color:#E6E9F1}.tray{padding-top:2px}&[data-stage=end] .tray{padding-top:8px}`,

    scene: (el, c) => {
      const S = $('.scene', el); S.innerHTML = '<div class="room"></div><div class="spill"></div>'; const lit = document.createElement('div'); lit.className = 'lit'; lit.innerHTML = '<div class="full"></div><div class="disc"><i></i></div><div class="bloom"></div><div class="touch"></div>'; lit.setAttribute('aria-hidden', 'true'); c.board.prepend(lit);
      /* a verse that is taller than the page: the paper is as long as the words, and light held near an edge moves the page along */
      const fit = c.fit; c.fit = () => { fit(); lit.style.height = ''; if (c.board.scrollHeight > c.board.clientHeight + 1) lit.style.height = c.board.scrollHeight + 'px' };
      const along = dt => { const b = c.board, H = letters() * 2, y = Q.y - b.scrollTop, k = y > b.clientHeight - H ? 1 : y < H ? -1 : 0, was = b.scrollTop; if (!k || b.scrollHeight <= b.clientHeight + 1) return; b.scrollTop += k * Math.max(1, dt * 90); Q.y += b.scrollTop - was };
      const disc = $('.disc', lit), spill = $('.spill', S), dot = $('.touch', lit), words = c.text.split(/\s+/).length;
      const P = { x: 0, y: 0, r: 100, a: 0 }, Q = { ...P }; let lamp, oilEl, R = null, oil = 1, oilTo = 1, rate = 0, held = null, since = 0, tail = 0, demo = 0, going = false, last = 0;
      const letters = () => parseFloat(c.verse.style.fontSize) || 28, reach = () => R ? Math.max(R.wide * letters(), [0, 88, 66, 52][c.round + 1] || 52) : 100, flame = f => { if (lamp) lamp.dataset.f = f };
      const draw = () => { disc.style.transform = `translate3d(${P.x}px,${P.y}px,0) scale(${P.r / 100})`; disc.style.opacity = P.a; spill.style.transform = `translate3d(${P.x + lit.offsetLeft + c.board.offsetLeft}px,${P.y + c.board.offsetTop - c.board.scrollTop}px,0) scale(${Math.min(4, P.r / 92)})`; spill.style.opacity = P.r > 400 ? 0 : P.a; if (oilEl) oilEl.style.transform = `translateY(${((1 - oil) * 50).toFixed(2)}px)` };
      const step = t => {
        if (!c.alive()) return; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
        if (demo) { const k = (t - demo) / 1000, H = letters() * 1.32, top = c.verse.offsetTop + H * .5, W = lit.clientWidth; if (k > 2.9) { demo = 0; Q.a = 0; dot.style.opacity = 0; flame('rest') } else if (!c.calm) { const s = Math.max(0, Math.min(1, (k - .7) / 1.9)), e = s * s * (3 - 2 * s); Q.x = W * (.3 + .42 * e); Q.y = top + H * .25 } dot.style.transform = `translate(${P.x}px,${P.y + (mouse ? 0 : 46)}px)` }
        if (held !== null && held !== 'tap' && !demo) along(dt);
        if (held && oil > 0) { oil = oilTo = Math.max(0, oil - dt * rate); Q.r = reach() * Math.min(1, .6 + .4 * oil / (R.oil * .25)); if (!oil) { Q.a = 0; flame('dry'); c.tip('Se acabó el aceite. Termina de memoria.', 'The oil is gone. Finish from memory.') } }
        const k = (v, to, f) => c.calm || Math.abs(to - v) < .004 ? to : v + (to - v) * (1 - Math.exp(-dt * f));
        P.x = k(P.x, Q.x, demo ? 9 : 26); P.y = k(P.y, Q.y, demo ? 9 : 26); P.r = k(P.r, Q.r, 9); P.a = k(P.a, Q.a, 13); oil = k(oil, oilTo, 5); draw();
        if (held || demo || P.a !== Q.a || P.r !== Q.r || oil !== oilTo || P.x !== Q.x || P.y !== Q.y) requestAnimationFrame(step); else going = false;
      };
      const go = () => { if (!going) { going = true; last = performance.now(); requestAnimationFrame(step) } };
      /* on a phone the light sits just above the fingertip, so the finger never hides the words */
      const aim = e => { const b = lit.getBoundingClientRect(), up = e.pointerType === 'mouse' ? 0 : 46; Q.x = Math.max(0, Math.min(b.width, e.clientX - b.left)); const y0 = c.board.scrollTop; Q.y = Math.max(y0 + letters() * .8, Math.min(y0 + Math.min(b.height, c.board.clientHeight) - letters() * .5, e.clientY - b.top - up)) };
      const off = () => { clearTimeout(tail); if (held === null) return; held = null; Q.a = 0; if (oil > 0) flame('rest'); go() };
      /* a short tap still gives most of a second of light */
      const lift = e => { if (e.pointerId !== held) return; const left = 850 - (performance.now() - since); if (left < 450) return off(); held = 'tap'; tail = setTimeout(off, left) };
      el.addEventListener('pointerdown', e => {
        if (!R || held !== null && held !== 'tap' || e.button > 0 || !e.target.closest('.board,.say')) return; e.preventDefault();
        if (oil <= 0) { lamp.classList.remove('no'); void lamp.offsetWidth; lamp.classList.add('no'); return }
        if (demo) { demo = 0; dot.style.opacity = 0 } clearTimeout(tail); held = e.pointerId; since = performance.now(); oil = oilTo; try { el.setPointerCapture(held) } catch (x) {} aim(e); if (P.a < .1) { P.x = Q.x; P.y = Q.y; P.r = reach() * .7 } Q.r = reach(); Q.a = 1; flame('on'); go();
      });
      el.addEventListener('pointermove', e => { if (e.pointerId === held) aim(e) }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => el.addEventListener(n, lift));
      el.addEventListener('touchmove', e => { if (el.dataset.light === 'night' && e.cancelable) e.preventDefault() }, { passive: false }); el.addEventListener('contextmenu', e => R && e.preventDefault());
      /* in the dark a screen reader must not read the verse out either */
      const dark = on => [c.verse, c.cite].forEach(x => on ? x.setAttribute('aria-hidden', 'true') : x.removeAttribute('aria-hidden'));
      c.lamp = {
        ready() { lamp = $('.lamp', c.hand); oilEl = $('.oil', lamp); oil = oilTo = 1; draw() },
        night(r, show) {
          R = r; off(); rate = r.oil / r.secs(words); oilTo = r.oil; if (c.calm) oil = oilTo; el.dataset.light = 'night'; dark(true); flame('rest'); c.fit(); c.board.scrollTop = 0; const W = lit.clientWidth, H = lit.clientHeight;
          P.x = W / 2; P.y = H * .7; P.r = Math.hypot(W, H) * 1.2; P.a = 1; Q.r = reach();
          if (show) { flame('on'); P.x = Q.x = W * .3; P.y = Q.y = c.verse.offsetTop + letters() * 1; P.r = W * 1.1; Q.a = 1; demo = performance.now(); dot.style.opacity = 1 } else { Q.x = W / 2; Q.y = H; Q.a = 0; if (c.calm) P.a = 0 } go();
        },
        still() { off(); demo = 0; dot.style.opacity = 0; Q.a = 0; go() },
        day() { off(); R = null; demo = 0; dot.style.opacity = 0; el.dataset.light = 'day'; dark(false); flame('day'); c.board.scrollTop = 0; const W = lit.clientWidth, H = lit.clientHeight; if (P.a < .1) { P.x = W / 2; P.y = H; P.r = 60 } Q.x = W / 2; Q.y = H * .7; Q.r = Math.hypot(W, H) * 1.3; Q.a = 1; go(); setTimeout(() => { if (c.alive() && !R) { Q.a = 0; go() } }, 700) }
      };
      return {
        right() { flame('joy'); const b = $('.bloom', lit); b.classList.remove('go'); void b.offsetWidth; b.classList.add('go') },
        end() { R = null; el.dataset.light = 'day'; dark(false) },
        size() { draw() }
      };
    }
  };
})();
