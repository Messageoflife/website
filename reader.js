/* The Bible on the page: the shelf with its dials, the box to type a book and a verse, this week's sermon verses, and the chapter to read.
   It lives in #full (menu.js opens and closes that). bible.js finds and fetches the text, shelf.js and room.js draw the books.
   READER.now() says which verse is open: { r: [Spanish, English], es, en }, or null when a whole chapter is open. 'reader' is sent to the document whenever that changes. */
window.READER = (() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], root = document.documentElement, calm = PAGE.calm, full = MENU.full, es = () => root.lang === 'es', say = (a, b) => es() ? a : b, P2 = (a, b) => pair([a, b]), lim = (x, a, b) => Math.min(b, Math.max(a, x));
  const toast = (a, b) => MENU.toast([a, b]), lost = () => MENU.toast(navigator.onLine === false ? 'nobook' : 'nobible');
  /* S: what is being read (from: which of the sermon's verses, -1 = none). pick: where the dials stand. The phone remembers the last place */
  const S = { b: 43, c: 3, v: 0, to: 0, from: -1 }, pick = { b: 43, c: 3, v: 16, l: '' }; let view = '', turnNo = 0;
  try { const m = (localStorage.getItem('bible') || '').split('.').map(Number); if (BOOKS[m[0] - 1] && m[1] > 0 && m[1] <= BOOKS[m[0] - 1].ch && m[2] > 0) Object.assign(pick, { b: m[0], c: m[1], v: m[2], l: /en$/.test(localStorage.getItem('bible')) ? 'en' : 'es' }) } catch (e) {}
  const remember = () => { pick.l = root.lang; try { localStorage.setItem('bible', `${pick.b}.${pick.c}.${pick.v}.${pick.l}`) } catch (e) {} };
  /* the language may have changed outside the Bible: the dials then go to the same verse, with its number in the other language */
  const settle = () => { if (pick.l && pick.l !== root.lang) [pick.c, pick.v] = BIBLE.swap(pick.b, pick.c, pick.v, root.lang); pick.l = root.lang };

  /* ---------- this week's sermon, from church.js. The numbers there are the Spanish Bible's ---------- */
  const WEEKLY = CHURCH.week || {}, READ = (WEEKLY.verses || []).map(s => { const r = BIBLE.parse(s); if (!r) console.warn('church.js, week: this verse is not understood:', s); return r }).filter(Boolean);
  const mine = r => es() ? { b: r.b, c: r.c, v: r.v || 0, to: r.v ? r.to || r.v : 0 } : BIBLE.span(r, 'en'), both = r => P2(BIBLE.ref(r, 'es'), BIBLE.ref(BIBLE.span(r, 'en'), 'en'));
  const marked = (b, c, v) => READ.some(r => { const q = mine(r); return q.b === b && q.c === c && v >= q.v && v <= q.to });

  /* ---------- the pieces of the first page. room.js puts them together ---------- */
  const head = () => `<div class="bar0"><h2>${pair('bible')}</h2><button type="button" class="tl" data-do="lang"><span class="t" lang="es"><span lang="en">English</span></span><span class="t" lang="en"><span lang="es">Español</span></span></button><button type="button" class="ring" data-go="close">${ICON.close}<span class="sr">${pair('close')}</span></button></div>`;
  const field = (v = '') => `<form class="find"><i>${ICON.find}</i><input type="text" inputmode="text" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="go" value="${v}" placeholder="${say('Libro y versículo', 'Book and verse')}" aria-label="${say('Escribe libro y versículo', 'Type a book and verse')}"><button type="button" class="wipe" data-do="wipe" aria-label="${say('Borrar', 'Clear')}"${v ? '' : ' hidden'}>${ICON.close}</button></form><div class="hits" hidden></div>`;
  const wheel = (k, a, b) => `<div class="wh" data-w="${k}" role="spinbutton" tabindex="0" aria-label="${say(a, b)}"></div>`;
  const PART = {
    get find() { return field() }, get b() { return wheel('b', 'Libro', 'Book') }, get c() { return wheel('c', 'Capítulo', 'Chapter') }, get v() { return wheel('v', 'Versículo', 'Verse') }, get open() { return `<button type="button" class="gold go" data-do="dialgo"><span>${P2('Abrir', 'Open')}</span></button>` },
    get nums() { return `<div class="nums2"><div><small>${P2('Capítulo', 'Chapter')}</small>${PART.c}</div><div><small>${P2('Versículo', 'Verse')}</small>${PART.v}</div></div>` },
    get week() { return READ.length ? `<div class="week"><h3>${P2('Prédica de esta semana', 'This week’s sermon')}</h3>${WEEKLY.title ? `<p class="st">${pair(WEEKLY.title)}</p>` : ''}<div class="vs">${READ.map((r, i) => `<button type="button" data-read="${i}"><b>${both(r)}</b><span data-first="${i}"></span><i>${ICON.next}</i></button>`).join('')}</div></div>` : '' },
    get note() { return `<p class="ver">${pair('bibles')}. <span data-kept></span></p>` }
  };
  /* how much of the Bible is on this phone */
  const kept = () => { const n = BIBLE.part(); $$('[data-kept]', full).forEach(x => { x.innerHTML = n < 0 ? '' : n >= .999 ? P2('Toda la Biblia está guardada en este teléfono. Se abre sin señal.', 'The whole Bible is saved on this phone. It opens without signal.') : navigator.onLine === false ? P2(`Sin señal: ${Math.round(n * 100)}&nbsp;% de la Biblia está en este teléfono. El resto se guarda cuando vuelva la señal.`, `No signal: ${Math.round(n * 100)}% of the Bible is on this phone. The rest is saved when the signal is back.`) : BIBLE.stuck() ? P2(`El ${Math.round(n * 100)}&nbsp;% de la Biblia está en este teléfono. El resto no se pudo guardar.`, `${Math.round(n * 100)}% of the Bible is on this phone. The rest could not be saved.`) : P2(`Guardando la Biblia en este teléfono: ${Math.round(n * 100)}&nbsp;%`, `Saving the Bible on this phone: ${Math.round(n * 100)}%`) }) }; BIBLE.onPart(kept);
  /* the signal is back: the rest of the Bible goes on by itself */
  addEventListener('offline', kept); addEventListener('online', async () => { kept(); const c = navigator.connection, left = () => BIBLE.part() >= 0 && BIBLE.part() < .999 && navigator.onLine !== false; for (let i = 0; i < 3 && left() && !(c && c.saveData); i++) { await BIBLE.keep(root.lang); if (left()) await new Promise(ok => setTimeout(ok, 3000)) } });

  /* ---------- a chapter ---------- */
  const shown = v => `${v >= S.v && v <= S.to && S.v ? ' sel' : ''}${marked(S.b, S.c, v) ? ' hl' : ''}`;
  const foot = () => { const K = BOOKS[S.b - 1], more = S.from >= 0 && S.from < READ.length - 1; return `<div class="ft2"><div class="tools"></div><div class="row2"><button type="button" class="ring" data-do="prev" aria-label="${say('Capítulo anterior', 'Previous chapter')}"${S.b === 1 && S.c === 1 ? ' disabled' : ''}>${ICON.prev}</button>${more ? `<button type="button" class="nx full2" data-read="${S.from + 1}"><span>${P2('Siguiente de la prédica', 'Next in the sermon')}</span><b>${both(READ[S.from + 1])}</b></button>` : `<button type="button" class="nx" data-do="start"><b>${P2('Buscar otro versículo', 'Find another verse')}</b></button>`}<button type="button" class="ring" data-do="nextc" aria-label="${say('Capítulo siguiente', 'Next chapter')}"${S.b === 66 && S.c === K.ch ? ' disabled' : ''}>${ICON.next}</button></div></div>` };
  const readView = main => { const l = root.lang, d = main.c[S.c - 1], t = main.t && main.t[S.c]; if (S.v > d.length) S.v = S.to = d.length; S.to = Math.min(S.to, d.length);
    return `${head()}<div class="hd0">${field(BIBLE.ref(S, l))}</div><div class="sc text"><h2 class="ch">${BOOKS[S.b - 1][l]} <b>${S.c}</b></h2><article>${t ? `<p class="ttl">${t}</p>` : ''}${d.map((x, i) => `<span class="vr${shown(i + 1)}" data-v="${i + 1}"><sup>${i + 1}</sup>${x}</span> `).join('')}</article><p class="ver">${pair('bibles')}. ${P2('Dominio público, texto de eBible.org.', 'Public domain, text from eBible.org.')}</p></div>${foot()}` };
  const seek = near => { const s = near ? $(`.vr[data-v="${near}"]`, full) : $('.text .sel', full), box = $('.text', full); if (s && box) box.scrollTop = s.offsetTop - (near ? 6 : box.clientHeight * .18) };
  /* the first verse that begins on the screen, 1 at the beginning of a chapter */
  const top = () => { const box = $('.text', full); if (!box || box.scrollTop < 40) return 1; const y = box.getBoundingClientRect().top - 8, x = $$('.vr', box).find(e => e.getClientRects()[0].top > y); return x ? +x.dataset.v : 1 };
  /* the verse that is open can be passed on. The row with its button (.tools) is there only then */
  const tools = () => { const t = $('.ft2 .tools', full); if (!t) return; t.innerHTML = S.v ? `<button type="button" class="thin" data-do="send">${ICON.share}<span>${P2('Compartir', 'Share')} ${BIBLE.ref(S, root.lang)}</span></button>${typeof MEMORY !== 'undefined' && S.to - S.v < 3 ? `<button type="button" class="thin" data-go="memory" data-verse="open">${ICON.memory}<span>${pair('learnit')}</span></button>` : ''}` : ''; document.dispatchEvent(new Event('reader')) };
  const text = (d, c, v, to) => d.c[c - 1].slice(v - 1, to).join(' ');
  async function now() { if (view !== 'read' || !S.v) return null; const o = es() ? 'en' : 'es', a = { b: S.b, c: S.c, v: S.v, to: S.to }, b = BIBLE.span(a, o), [x, y] = await Promise.all([BIBLE.load(root.lang, S.b), BIBLE.load(o, S.b)]), p = text(x, a.c, a.v, a.to), q = text(y, b.c, b.v, b.to), [E, N, e, n] = es() ? [a, b, p, q] : [b, a, q, p]; return { r: [BIBLE.ref(E, 'es'), BIBLE.ref(N, 'en')], es: e, en: n } }

  /* ---------- showing things ---------- */
  const put = (k, html, el, at) => { view = k.split(' ')[0]; MENU.openFull('bib ' + k, el, html, say('Biblia', 'Bible'), at || view); wire(); kept() };
  let saving; const save = () => { clearTimeout(saving); saving = setTimeout(() => { const c = navigator.connection; if (!(c && c.saveData)) BIBLE.keep(root.lang) }, 1500) };
  function openStart(el, more = '', show = null, at) { turnNo++; want = trip = null; coming = show; settle(); put('start' + more, `${head()}<div class="sc">${ROOM3D.html(PART)}</div>`, el, at); tell0(); save() }
  /* l: the language to read it in. Until the text is there, the page that is open stays as it is, with its own verses */
  let want = null;
  async function openRead(r, from = -1, el, l = root.lang) {
    const n = ++turnNo, slow = setTimeout(() => n === turnNo && full.classList.add('busy'), 350); want = r; let main;
    try { main = await BIBLE.load(l, r.b) } catch (e) { clearTimeout(slow); if (n !== turnNo) return; want = null; full.classList.remove('busy', 'leaving'); lost(); if (view === 'read' && full.classList.contains('on')) return; Object.assign(pick, { b: r.b, c: r.c, v: r.v || 1, l }); return openStart(el) }
    clearTimeout(slow); if (n !== turnNo) return; want = null; if (l !== root.lang) MENU.speak(l);
    Object.assign(S, { b: r.b, c: r.c, v: r.v || 0, to: r.to || r.v || 0, from }); const h = readView(main); Object.assign(pick, { b: S.b, c: S.c, v: S.v || r.near || 1 }); remember(); put('read', h, el); seek(S.v ? 0 : r.near); tools(); save();
  }
  /* ---------- the way in: every verse that is looked up, tapped or sent from another page is fetched from the shelf. The camera faces the wall, goes to the book, takes it out, opens it and goes into the page.
     A tap skips the trip. With less motion, or where 3D can't run, the page opens right away. near: the book already stands in front */
  let trip = null, shelfUp = null, coming = null;
  async function go(r, from = -1, el, near) {
    if (trip) return; if (full.classList.contains('on') && MENU.step) MENU.step('read'); if (calm || !SHELF.can()) return openRead(r, from, el);      // for Back the chapter counts from the tap on
    const text = BIBLE.load(root.lang, r.b), here = view === 'start' && ROOM3D.s && ROOM3D.s.live, page = view === 'read'; text.catch(() => {});
    if (!here) { const up = new Promise(ok => { shelfUp = ok }); openStart(el, page ? ' page' : '', null, 'read'); trip = { up } } else trip = { up: Promise.resolve() };
    const me = trip, n = turnNo, stop = new Promise(ok => { me.stop = ok }); full.classList.remove('typing'); full.classList.add('leaving', 'trip'); const a = document.activeElement; if (a && a.blur) a.blur();
    full.insertAdjacentHTML('beforeend', `<button type="button" class="skip2" data-do="skip"><b>${BIBLE.ref(r, root.lang)}</b><span>${P2('Saltar', 'Skip')}</span></button>`); $('.skip2', full).focus({ preventScroll: true });
    /* the book is slow to arrive: a line moves, and the X is back */ const wait = setTimeout(() => n === turnNo && full.classList.add('busy'), 2600), never = () => new Promise(() => {}); text.then(() => { clearTimeout(wait); if (n === turnNo) full.classList.remove('busy') }, () => clearTimeout(wait));
    let bad = false; try { await Promise.race([stop, text.then(never), me.up.then(() => n !== turnNo ? never() : ROOM3D.fly({ i: r.b - 1, c: r.c, v: r.v || 0, to: r.to || r.v || 0, text, near, white: page })), new Promise(ok => setTimeout(ok, 12000))]) } catch (e) { bad = true }
    clearTimeout(wait); if (trip === me) trip = null; if (n !== turnNo || !view) return; if (!bad) return openRead(r, from, el); Object.assign(pick, { b: r.b, c: r.c, v: r.v || 1, l: root.lang }); lost(); openStart(el);
  }
  const tell0 = () => document.dispatchEvent(new Event('reader'));
  /* at: a place to open right away, such as 'Isaías 41:10', with the Spanish Bible's numbers */
  const open = (el, at, show) => { const r = at && BIBLE.parse(at); return r ? go(mine(r), -1, el) : openStart(el, show ? ' show' : '', show) }, off = () => { if (window.WAY) WAY.off(); turnNo++; want = trip = null; view = ''; SHELF.stop(); tell0() };
  const step = d => { let { b, c } = want || S; c += d; if (c < 1) { if (b === 1) return; b--; c = BOOKS[b - 1].ch } else if (c > BOOKS[b - 1].ch) { if (b === 66) return; b++; c = 1 } openRead({ b, c }) };

  /* ---------- typing a book and a verse ---------- */
  function wire() {
    const f = $('.find', full); if (f) {
      const q = $('input', f), hits = f.nextElementSibling, wipe = $('.wipe', f), here = q.value; let ask = 0;
      const show = async () => {
        const n = ++ask, s = q.value.trim(), r = BIBLE.read(s), l = root.lang; wipe.hidden = !q.value; full.classList.toggle('typing', !!s && s !== here); if (!s || s === here) { hits.hidden = true; return } hits.hidden = false;
        if (!r.list.length) { hits.innerHTML = `<p>${say('No encuentro ese libro. Escribe, por ejemplo, <b>Juan 3:16</b> o <b>Salmos 23</b>.', 'I can’t find that book. Type, for example, <b>John 3:16</b> or <b>Psalms 23</b>.')}</p>`; return }
        const top = r.list[0], many = r.list.slice(0, r.ch ? 3 : 4); let html = many.map((b, i) => { const x = { b: b.n, c: Math.min(r.ch, b.ch), v: r.v, to: r.to }; return `<button type="button" class="hit" data-hit='${JSON.stringify(x)}'><b>${r.ch ? BIBLE.ref(x, l) : b[l]}</b><span${i ? '' : ' class="first"'}></span><i>${ICON.next}</i></button>` }).join('');
        if (r.ch > top.ch) html = `<p>${say(`${top.es} tiene ${top.ch} ${top.ch > 1 ? 'capítulos' : 'capítulo'}.`, `${top.en} has ${top.ch} ${top.ch > 1 ? 'chapters' : 'chapter'}.`)}</p>` + html;
        if (!r.ch) html += `<div class="nums"><p>${P2(`${top.es}: toca un capítulo`, `${top.en}: tap a chapter`)}</p>${Array.from({ length: top.ch }, (_, i) => `<button type="button" data-hit='${JSON.stringify({ b: top.n, c: i + 1, v: 0, to: 0 })}'>${i + 1}</button>`).join('')}</div>`;
        hits.innerHTML = html; if (r.ch && r.ch <= top.ch) try { const d = (await BIBLE.load(l, top.n)).c[r.ch - 1], x = $('.first', hits); if (n === ask && x) x.textContent = r.v > d.length ? say(`Ese capítulo tiene ${d.length} versículos.`, `That chapter has ${d.length} verses.`) : d[(r.v || 1) - 1] } catch (e) {}
      };
      q.oninput = show; q.onfocus = () => { if (q.value) setTimeout(() => q.select(), 0) }; $('.wipe', f).onclick = () => { q.value = ''; q.focus(); show() };
      f.onsubmit = e => { e.preventDefault(); const r = BIBLE.read(q.value), b = r.list[0]; if (!b) { if (!q.value.trim() && view === 'start') return DO.dialgo(); return toast('Escribe, por ejemplo, Juan 3:16', 'Type, for example, John 3:16') } q.blur(); go({ b: b.n, c: lim(r.ch, 1, b.ch), v: r.v, to: r.to }) };
    }
    $$('[data-first]', full).forEach(async n => { const r = mine(READ[n.dataset.first]); try { const s = (await BIBLE.load(root.lang, r.b)).c[r.c - 1][(r.v || 1) - 1]; n.textContent = s.length > 74 ? s.slice(0, s.lastIndexOf(' ', 72)).replace(/[,;:.]$/, '') + '…' : s } catch (e) {} });
    if ($('.wh', full)) dials();
  }

  /* ---------- the dials ----------
     Each one is an ordinary scroller, so it turns with a finger like anything else on the phone. Every label gets --d, its distance from the middle (0 in the middle, -1 the one before), and --a, the same without the sign.
     The phone's own snapping looks at where things are drawn, so it snaps to the .itm boxes, which never move, and not to the bent labels inside them. */
  function dials() {
    const box = full, o = ROOM3D, D = {}, l = root.lang, me = turnNo, AX = k => (o.axis && o.axis[k]) || 'y', ST = k => (o.step && o.step[k]) || 44, FAR = o.far || 4, nums = n => Array.from({ length: n }, (_, i) => i + 1), live = () => me === turnNo && full.contains(D.b.w);
    const bend = k => { const x = D[k], at = x.w[x.s] / x.st, lo = Math.floor(at) - FAR - 1, hi = Math.ceil(at) + FAR + 1; for (let i = Math.max(0, Math.min(lo, x.lo)); i <= Math.min(x.n - 1, Math.max(hi, x.hi)); i++) { const e = x.el[i], d = i - at, off = Math.abs(d) > FAR + .5; if (off) { if (!e.off) { e.off = 1; e.style.visibility = 'hidden'; e.classList.remove('on') } continue } if (e.off !== 0) { e.off = 0; e.style.visibility = '' } e.style.setProperty('--d', d.toFixed(3)); e.style.setProperty('--a', Math.abs(d).toFixed(3)); e.classList.toggle('on', Math.abs(d) < .5) } x.lo = lo; x.hi = hi; if (o.turn) o.turn(box, k, at, pick) };
    const fill = (k, list, at) => { const w = $(`.wh[data-w=${k}]`, box), y = AX(k) === 'y', st = ST(k), len = y ? w.clientHeight : w.clientWidth, pad = Math.max(0, (len - st) / 2); w.classList.toggle('x', !y); w.innerHTML = `<div class="tr" style="${y ? 'padding-block' : 'padding-inline'}:${pad}px">${list.map((t, i) => `<div class="itm" style="${y ? 'height' : 'width'}:${st}px"><button type="button" tabindex="-1" data-i="${i}" style="visibility:hidden">${t}</button></div>`).join('')}</div>`; const x = D[k] = { w, st, s: y ? 'scrollTop' : 'scrollLeft', y, n: list.length, el: $$('button', w), lo: 0, hi: list.length }; x.el.forEach(e => { e.off = 1 }); w[x.s] = (at - 1) * st; bend(k); x.lo = 0; x.hi = list.length; aria(k, at) };
    const aria = (k, at) => { const w = D[k].w; w.setAttribute('aria-valuemin', 1); w.setAttribute('aria-valuemax', D[k].n); w.setAttribute('aria-valuenow', at); w.setAttribute('aria-valuetext', D[k].el[at - 1].textContent) };
    const spinTo = (k, at, quick) => { const x = D[k]; x.w.scrollTo({ [x.y ? 'top' : 'left']: (lim(at, 1, x.n) - 1) * x.st, behavior: calm || quick ? 'auto' : 'smooth' }) };
    const verses = async () => { const at = `${pick.b}.${pick.c}`, n = (await BIBLE.load(l, pick.b)).c[pick.c - 1].length; if (!live() || at !== `${pick.b}.${pick.c}`) return; pick.v = lim(pick.v, 1, n); fill('v', nums(n), pick.v) };
    const tell = () => { if (!live()) return; remember(); const q = $('.find input', box); if (q && !q.value) q.placeholder = BIBLE.ref(pick, l); if (o.told) o.told(box, pick) };
    const wireOne = k => { const w = $(`.wh[data-w=${k}]`, box); let w8, raf = 0; const settle = async () => { if (!live() || !w.clientWidth) return; const at = lim(Math.round(w[D[k].s] / D[k].st) + 1, 1, D[k].n); if (pick[k] === at) return; pick[k] = at; aria(k, at); if (k === 'b') { pick.c = Math.min(pick.c, BOOKS[at - 1].ch); fill('c', nums(BOOKS[at - 1].ch), pick.c) } if (k !== 'v') try { await verses() } catch (e) { return lost() } tell() };
      w.onclick = e => { const b = e.target.closest('button'); if (b) spinTo(k, +b.dataset.i + 1) }; w.onscroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (live() && D[k] && w.clientWidth) bend(k) }); clearTimeout(w8); w8 = setTimeout(settle, 120) }; w.onkeydown = e => { const m = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1, PageDown: 10, PageUp: -10 }[e.key]; if (m) { e.preventDefault(); e.stopPropagation(); spinTo(k, Math.round(w[D[k].s] / D[k].st) + 1 + m) } else if (e.key === 'Enter') DO.dialgo() };
      /* with a mouse: drag the dial */ w.onpointerdown = e => { if (e.pointerType !== 'mouse') return; const x = D[k], from = x.y ? e.clientY : e.clientX, at = w[x.s]; let moved = 0; const mv = q => { const g = (x.y ? q.clientY : q.clientX) - from; if (Math.abs(g) > 4 && !moved) { moved = 1; w.style.scrollSnapType = 'none' } if (moved) w[x.s] = at - g }, up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); w.style.scrollSnapType = ''; if (moved) { addEventListener('click', c => { c.stopPropagation() }, { capture: true, once: true }); setTimeout(() => spinTo(k, Math.round(w[x.s] / x.st) + 1), 0) } }; addEventListener('pointermove', mv); addEventListener('pointerup', up) } };
    fill('b', BOOKS.map(b => `<b class="g${SHELF.group(b.n)}">${b[l]}</b>`), pick.b); fill('c', nums(BOOKS[pick.b - 1].ch), pick.c); fill('v', nums(pick.v), pick.v); ['b', 'c', 'v'].forEach(wireOne); tell(); verses().then(tell).catch(() => { if (live()) lost() });
    /* turned on its side, or a window of another size: the dials keep their place */
    const ro = new ResizeObserver(() => { if (!live()) return ro.disconnect(); for (const k of ['b', 'c', 'v']) { const x = D[k], len = x.y ? x.w.clientHeight : x.w.clientWidth; if (!len) continue; /* hidden while somebody types */ const pad = Math.max(0, (len - x.st) / 2), t = $('.tr', x.w); if (Math.abs(parseFloat(x.y ? t.style.paddingTop : t.style.paddingLeft) - pad) < .6) continue; t.style[x.y ? 'paddingBlock' : 'paddingInline'] = pad + 'px'; x.w[x.s] = (pick[k] - 1) * x.st; bend(k) } }); ['b', 'c', 'v'].forEach(k => ro.observe(D[k].w));
    requestAnimationFrame(() => setTimeout(() => { if (live()) o.after(box, { spinTo, pick, calm, show: coming, open: () => DO.dialgo() }); if (live() && shelfUp) { shelfUp(); shelfUp = null } }, 30));
  }

  /* ---------- taps ---------- */
  const DO = {
    start: () => openStart(), prev: () => step(-1), nextc: () => step(1), wipe() {},
    send: async () => { const d = await BIBLE.load(root.lang, S.b); MENU.send(`“${text(d, S.c, S.v, S.to)}” ${BIBLE.ref(S, root.lang)}`) },
    dialgo: () => go({ b: pick.b, c: pick.c, v: pick.v, to: pick.v }, -1, null, !(ROOM3D.s && ROOM3D.s.z > .3)), skip: () => trip && trip.stop(),
    /* the same place in the other language */
    lang: () => { const t = es() ? 'en' : 'es'; if (view === 'read') { const v = S.v ? 0 : top(), a = BIBLE.span(v > 1 ? { ...S, v, to: v } : S, t); openRead(v > 1 ? { b: a.b, c: a.c, v: 0, to: 0, near: a.v } : a, S.from, null, t) } else { MENU.speak(t); openStart() } }
  };
  full.addEventListener('click', e => { if (trip) { if (!e.target.closest('[data-go]')) trip.stop(); return } const el = e.target.closest('[data-do],[data-read],[data-hit],[data-v]'); if (!el || !view) return; const d = el.dataset;
    if (d.hit) return go(JSON.parse(d.hit)); if (d.read) return go(mine(READ[d.read]), +d.read); if (d.do) return DO[d.do] && DO[d.do]();
    /* a tap on a verse takes it, a second tap lets it go */ if (String(getSelection())) return; const v = +d.v, same = S.v === v && S.to === v; S.v = S.to = same ? 0 : v; if (!same) { pick.v = v; remember() } $$('.vr', full).forEach(x => { const q = +x.dataset.v; x.classList.toggle('sel', !!S.v && q >= S.v && q <= S.to) }); tools() });
  return { open, off, now, at: () => view, state: S, pick };
})();
