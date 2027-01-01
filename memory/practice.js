/* Three steps: one verse, three small games. Three thin rings around a gold cross, one for each step, filled from the inside out. */
GAME[2] = {
  name: ['Practica', 'Practice'], then: ['Ahora de memoria', 'Now by heart'],
  size: [19, 36],
  rounds: [
    { do: 'blanks', share: .5, ref: 'tap', say: ['Toca la palabra que falta.', 'Tap the missing word.'] },
    /* at most eight parts: a long verse gets longer ones */
    { do: 'order', lives: 3, ref: 'order', get pieces() { let p = 8; while (p > 3 && cut(now.text, p, 6).length > 8) p--; return p } },
    { do: 'letters', ref: 'type' }],
  top: `
    @keyframes g10draw{from{stroke-dashoffset:100px}}
    @keyframes g10in{from{opacity:0}}
    @keyframes g10up{from{opacity:0;transform:translateY(8px)}}
    @keyframes g10turn{from{transform:rotate(0)}to{transform:rotate(360deg)}}
    @keyframes g10light{0%{opacity:0}20%{opacity:1}65%{opacity:1}100%{opacity:0}}
    @keyframes g10bead{40%{transform:scale(1.9)}}
    @keyframes g10breath{from{opacity:.72}to{opacity:1}}`,
  css: `
    --tile:#2B4174;--tink:#fff;--line:rgba(200,212,240,.34);--tr:16px;--th:46px;--hand:clamp(208px,calc(100px + 18vh),256px);--d:150;
    background:radial-gradient(130% 62% at 26% 14%,#274078 0,#1A2C56 42%,#13213F 72%,#0F1A36 100%);

    /* the place for the rings, above the verse */
    .steps{position:relative;display:block;padding:0;height:calc(var(--d)*1px + 14px)}.steps>i{display:none}
    .rings{pointer-events:none;position:absolute;left:var(--gut);top:8px;width:200px;height:200px;overflow:visible;transform-origin:0 0;transform:scale(calc(var(--d)/200)) translateX(-8px);transition:transform .75s cubic-bezier(.45,.05,.15,1)}
    .rings *{fill:none}.rings .glow{fill:url(#g10b);opacity:.5;transition:opacity 1.2s}
    .track,.arc,.shade,.cross,.cross2{--w:3.2;stroke-width:calc(var(--w)*1px);transition:stroke-width .6s,stroke-dashoffset .45s cubic-bezier(.3,.7,.3,1),opacity .5s}
    .track{stroke:#C8D4F0;opacity:.24}
    .arc,.shade{stroke:url(#g10a);stroke-linecap:round;stroke-dasharray:100px 130px;stroke-dashoffset:calc((1 - var(--f,1))*100px)}
    .shade{stroke:#060D22;opacity:.4;transform:translate(1px,2.4px)}
    .r.zero .arc,.r.zero .shade,.r.zero .bead{opacity:0}
    .cross{--w:6;stroke:url(#g10a)}.cross2{--w:6;stroke:#060D22;opacity:.4;transform:translate(1px,2.4px)}
    .bead,.sheen{transform-origin:100px 100px}.bead{opacity:0;transform:rotate(calc(var(--f,0)*360deg));transition:transform .45s cubic-bezier(.3,.7,.3,1),opacity .3s}.bead circle{fill:#FFF3CF;transform-box:fill-box;transform-origin:center}
    .sheen{opacity:0}.sheen path{stroke:#FFF6DC;stroke-width:6px;stroke-linecap:round}
    .lead{transition:opacity .25s}.lead path{stroke:#DDBB66;stroke-width:1.3px;opacity:.62}.lead circle{fill:#F6E3AC}

    /* start: the three steps, each on the line of its ring */
    .lab li{position:absolute;left:calc(var(--gut) + var(--d)*1.1px + 8px);right:var(--gut);top:calc(8px + var(--d)*1px*(.5 + var(--k)*.23));transform:translateY(-50%);display:flex;align-items:baseline;gap:9px;line-height:1;white-space:nowrap;transition:opacity .2s}
    .lab b{font-size:21px;font-weight:800}.lab em{font-style:normal;font-size:17px;color:var(--soft);margin-left:auto}
    .cur,.lv{display:none}
    &[data-stage=read]{
      .r .arc{animation:g10draw .8s calc(var(--k)*.16s) cubic-bezier(.5,0,.2,1) backwards}.r .shade{animation:g10draw .8s calc(var(--k)*.16s) cubic-bezier(.5,0,.2,1) backwards}
      .lead{animation:g10in .5s .5s backwards}
    }
    &:not([data-stage=read]){.lab{display:none}.lead{opacity:0}}

    /* while playing: small, in the top area, with the name of the step */
    &[data-stage=play]{
      .track,.arc,.shade{--w:9.5}.cross,.cross2{--w:10}.track{opacity:.26}.shade{opacity:0}.rings .glow{opacity:.35}
      .r.at .bead{opacity:1}.r.at .track{opacity:.42}
      .r.tap .bead circle{animation:g10bead .3s}
      .verse{animation:g10in .5s}
      &.whole .rings{transform:scale(calc(var(--d)/174)) translateX(-8px)}
      .cur{display:block;position:absolute;left:calc(var(--gut) + var(--d)*1px + 16px);top:8px;height:calc(var(--d)*1px);display:grid;align-content:center;gap:3px}
      .cur b{font-size:25px;line-height:1;font-weight:800;animation:g10up .45s .12s backwards}.cur>span{font-size:17px;line-height:1.1;color:var(--soft);animation:g10up .45s .2s backwards}
    }
    &[data-stage=play][data-do=order] .lv{display:grid;justify-items:center;align-content:center;gap:6px;position:absolute;right:var(--gut);top:8px;height:calc(var(--d)*1px);font-size:16px;line-height:1;color:var(--soft);animation:g10up .45s .1s backwards}
    .lv p{display:flex;gap:8px;height:13px}.lv p u{width:13px;height:13px;border-radius:50%;background:var(--acc);box-shadow:inset 0 1px 0 rgba(255,255,255,.4);transition:transform .3s,opacity .3s}.lv u.out{transform:scale(.62);background:none;box-shadow:0 0 0 2.5px var(--line)}
    .say:has(+ .hand [data-go]) .peek{visibility:hidden}
    .lives{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
    .r.shut .sheen{animation:g10turn 1.15s cubic-bezier(.45,.1,.3,1),g10light 1.15s linear}

    /* the verse flows like normal text, also where it is still empty */
    .verse{line-height:1.34;text-wrap:balance}
    .u::before,.u::after{content:none!important}.u{display:inline}.cite{padding-bottom:8px}.cite .u,.cite .w{display:inline-block}.cite .w{text-align:center}
    .w{display:inline;border-radius:8px 8px 3px 3px;transition:color .35s;-webkit-box-decoration-break:clone;box-decoration-break:clone}
    .u.off .w{opacity:1;color:transparent;text-decoration:underline 2px var(--line);text-underline-offset:.14em;text-decoration-skip-ink:none}
    .u.now .w{text-decoration:underline 3px var(--acc);background:rgba(221,187,102,.17)}
    .u.shown .w{opacity:1;color:#DCE4F5}.u.land .w{opacity:0}
    &[data-do=letters] .u,&[data-do=letters] .w{display:inline-block}
    &[data-do=letters] .w{line-height:1.2}

    /* what you tap: two calm columns, so nothing moves while you look */
    .bank{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:minmax(min-content,76px);gap:8px;height:100%;align-content:safe center}.bank:not(.pieces,:has(.tile:nth-child(5))){grid-auto-rows:minmax(min-content,92px)}
    .tile,.key{background:linear-gradient(#31497F,#253A69);box-shadow:inset 0 0 0 1.5px rgba(190,206,244,.3),inset 0 2px 0 rgba(255,255,255,.1),0 5px 12px rgba(5,10,28,.34)}
    .tile{width:100%;padding:3px 10px 1px;text-wrap:balance}.tile:active,.key:active{background:#3A569A}
    .pieces .tile{min-height:46px;padding:5px 8px 3px}.pieces .tile:last-child:nth-child(odd){grid-column:1/-1}
    .tile.hint,.key.hint{box-shadow:0 0 0 2px var(--bg),0 0 0 5px var(--acc)}
    .fly{box-shadow:0 8px 20px rgba(5,10,28,.4)}
    .keys div{min-height:0;grid-auto-rows:minmax(44px,96px);align-content:safe center}.key{font-size:28px;border-radius:16px}
    .keys:has(.key:nth-child(11)){--c:4!important}
    .keys:has(.key:nth-child(13)) div{display:flex;flex-wrap:wrap;justify-content:center;align-content:center}.keys:has(.key:nth-child(13)) .key{flex:0 0 calc(20% - 6.5px);height:calc(33.3% - 6px);max-height:84px}.keys:has(.key:nth-child(16)) .key{flex-basis:calc(16.6% - 6.8px)}.keys:has(.key:nth-child(19)) .key{flex-basis:calc(14.28% - 7px)}
    .gold{background:linear-gradient(#EBCF87,#D6B056);box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 6px 18px rgba(5,10,28,.34)}

    /* the end: three closed rings, shining around the cross, and the word beside them */
    &[data-stage=end]{
      .track,.arc,.shade{--w:6}.cross,.cross2{--w:8}.rings .glow{opacity:1;animation:g10breath 2.6s .9s ease-in-out infinite alternate}
      .r .sheen{animation:g10turn 1.7s calc(.35s + var(--k)*.22s) cubic-bezier(.45,.1,.3,1) backwards,g10light 1.7s calc(.35s + var(--k)*.22s) linear backwards}
      .verse{animation:g10in .7s}
      .steps h2{position:absolute;left:calc(var(--gut) + var(--d)*1px + 4px);right:var(--gut);top:8px;height:calc(var(--d)*1px);display:grid;place-content:center;font-size:58px;line-height:1;font-weight:800;color:var(--acc);animation:g10up .7s .25s backwards}
      .board{padding-block:6px 18px}
    }
    @media (prefers-reduced-motion:reduce){.steps,.board,.verse,.verse *,.tray,.hand,.hand *{transition:none!important}}`,
  scene(el, c) {
    const slot = $('.steps', el), R = [50, 70, 90], Y = [54, 100, 146], ring = r => `M100 ${100 - r}a${r} ${r} 0 1 1 0 ${2 * r}a${r} ${r} 0 1 1 0 ${-2 * r}`, bit = r => { const a = .5, x = Math.sin(a) * r, y = Math.cos(a) * r; return `M${100 - x} ${100 - y}A${r} ${r} 0 0 1 ${100 + x} ${100 - y}` };
    const S = [[T('Toca', 'Tap'), T('Fácil', 'Easy')], [T('Ordena', 'Order'), T('Medio', 'Medium')], [T('Escribe', 'Type'), T('Difícil', 'Hard')]], X = 'M100 72V128M81 90H119';
    slot.removeAttribute('aria-hidden');
    slot.insertAdjacentHTML('beforeend', `<svg class="rings" viewBox="0 0 200 200" aria-hidden="true"><defs>
      <linearGradient id="g10a" gradientUnits="userSpaceOnUse" x1="62" y1="6" x2="138" y2="194"><stop stop-color="#FBEAB8"/><stop offset=".42" stop-color="#E2C170"/><stop offset="1" stop-color="#BE9140"/></linearGradient>
      <radialGradient id="g10b"><stop stop-color="#FFE7A6" stop-opacity=".5"/><stop offset=".3" stop-color="#E8C97C" stop-opacity=".24"/><stop offset=".62" stop-color="#DDBB66" stop-opacity=".08"/><stop offset="1" stop-color="#DDBB66" stop-opacity="0"/></radialGradient></defs>
      <circle class="glow" cx="100" cy="100" r="190"/><path class="cross2" d="${X}"/>
      ${R.map((r, i) => `<g class="r" style="--k:${i}"><path class="track" d="${ring(r)}"/><path class="shade" pathLength="100" d="${ring(r)}"/><path class="arc" pathLength="100" d="${ring(r)}"/><g class="bead"><circle cx="100" cy="${100 - r}" r="7.5"/></g><g class="sheen"><path d="${bit(r)}"/></g></g>`).join('')}
      <path class="cross" d="${X}"/><g class="lead">${R.map((r, i) => { const x = 100 + Math.sqrt(r * r - (Y[i] - 100) ** 2); return `<path d="M${x} ${Y[i]}H216"/><circle cx="${x}" cy="${Y[i]}" r="4.4"/>` }).join('')}</g></svg>
      <ol class="lab">${S.map((s, i) => `<li style="--k:${i - 1}"><b>${s[0]}</b><em>${s[1]}</em></li>`).join('')}</ol><div class="cur"></div><div class="lv" aria-hidden="true">${T('Intentos', 'Tries')}<p><u></u><u></u><u></u></p></div>`);
    const G = $$('.r', slot), again = (x, k) => { x.classList.remove(k); void x.getBoundingClientRect(); x.classList.add(k) };
    /* the rings take the place of the bars */
    c.steps = () => G.forEach((g, i) => { const f = el.dataset.stage === 'read' ? 1 : i < c.round ? 1 : i === c.round ? c.part || 0 : 0; g.style.setProperty('--f', f); g.classList.toggle('zero', !f); g.classList.toggle('at', i === c.round && f < 1) });
    /* large where there is room: the verse comes first, then the rings */
    const fit = c.fit, d = x => c.set('--d', x);
    c.fit = () => {
      const st = el.dataset.stage, H = el.clientHeight, b = c.board, p = c.verse; if (!p.isConnected) return;
      if (st === 'play') d(Math.round(Math.max(58, Math.min(92, H * .15 - 36))));
      else { const [hi, lo, px] = st === 'end' ? [Math.min(188, H * .24), 96, 23] : [Math.min(168, el.clientWidth * .44), 112, 27]; p.style.fontSize = px + 'px'; for (let x = Math.round(hi); ; x -= 4) { d(Math.max(x, lo)); const s = getComputedStyle(b); if (x <= lo || p.offsetHeight <= b.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom)) break } }
      fit();
    };
    c.steps();
    return {
      round(i) { $('.cur', slot).innerHTML = `<b>${S[i][0]}</b><span>${T(`Paso ${i + 1} de 3`, `Step ${i + 1} of 3`)} · ${S[i][1]}</span>`; if (!i) { c.part = 0; c.steps(); c.fit() } },
      right() { const g = G[c.round]; again(g, 'tap'); if (c.part > .999) again(g, 'shut') },
      lives(left) { $$('.lv u', slot).forEach((x, i) => x.classList.toggle('out', i >= left)) },
      end() { G.forEach(g => g.classList.remove('shut', 'at', 'tap')); const h = $('.done h2', el); if (h) slot.append(h); c.fit() },
      size() { c.fit() }
    };
  }
};
