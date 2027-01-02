/* The bar with the planet, the page that swings open, the gold button with its list, and the screens. They come only when a flight is over (PAGE says 'rest').
   The page that swings open holds everything there is to see. The gold button asks 'Can we pray for you?' and holds what you do right now: ask for prayer, write, call, get there, share. */
{
  const stops = [...document.querySelectorAll('.stop')].map(s => s.dataset.stop), AT = k => stops.indexOf(k);
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], root = document.documentElement, body = document.body, calm = PAGE.calm, B = pair, L = k => WORDS[k][root.lang === 'es' ? 0 : 1];
  /* made-up samples and things that are still missing show only on the draft. The real site leaves them out until they exist. */
  const real = a => (a || []).filter(s => DRAFT || !s.sample), S = real(CHURCH.sermons), EVENTS = real(CHURCH.events), GOODS = real(CHURCH.goods), mine = s => s.pdf && (s.pdf[root.lang] || s.pdf.es || s.pdf.en);
  const BACK = window.BACK || { step() {}, done() {}, at() {} };      // back.js
  /* your first visit, and who we are: the questions that have an answer, the pastor, and what we believe */
  const said = o => !!o && !!(o.es || o.en), FIRST = (CHURCH.first || []).filter(q => said(q.tell)), LEADER = CHURCH.leader && CHURCH.leader.name ? CHURCH.leader : null, CREED = (CHURCH.believe || []).filter(said); ICON.first = ICON.visit; ICON.who = ICON.church;
  const home = matchMedia('(display-mode: standalone)').matches || navigator.standalone, ZELLE = CHURCH.zelleCode || CHURCH.zelle, SOON = { give: !!CHURCH.giveSoon && !LINKS.give && !ZELLE, shop: !!CHURCH.shopSoon && !LINKS.shop && !GOODS.some(g => g.link) }, has = { first: FIRST.length, visit: !FIRST.length, who: LEADER || CREED.length, sermons: DRAFT || S.length || LINKS.youtube, pdfs: S.some(mine), give: DRAFT || LINKS.give || ZELLE || SOON.give, shop: GOODS.length && (LINKS.shop || SOON.shop || GOODS.some(g => g.link)), app: !home, call: LINKS.call, whatsapp: DRAFT || LINKS.whatsapp, pray: LINKS.pray }, exists = k => !(k in has) || !!has[k];
  const PLACES = ['first', 'visit', 'who', 'sermons', 'pdfs', 'bible', 'memory', 'events', 'give', 'shop', 'contact', 'app'].filter(exists), NOW = ['pray', 'whatsapp', 'call', 'directions', 'share'].filter(exists);
  /* a button, or a real link when it leads out of the page */
  const go = (k, c, inner, more = '') => LINKS[k] && k !== 'give' && k !== 'shop' ? `<a class="${c}" data-go="${k}" href="${LINKS[k]}" rel="noopener"${more}>${inner}</a>` : `<button type="button" class="${c}" data-go="${k}"${more}>${inner}</button>`;
  const mark = k => SOON[k] ? `<em class="mark">${B('comingsoon')}</em>` : '', it = (k, word = k) => go(k, 'it', `${mark(k)}<i>${ICON[k]}</i><b>${B(word)}</b>`), px = n => Math.round(n * Math.min(3, devicePixelRatio || 1));
  $('#nav').innerHTML = `<div class="bar">${it('visit')}${it(exists('sermons') ? 'sermons' : 'share')}<button type="button" class="ball" data-go="home"><canvas class="spr" width="${px(94)}" height="${px(113)}" aria-hidden="true"></canvas><span class="sr">${B('home')}</span></button>${it('bible')}${exists('give') ? it('give') : it('contact', 'reach')}</div>
    <div class="side"><button type="button" class="up" data-go="dial" aria-expanded="false" aria-controls="dial"><b>${B(exists('pray') ? 'ask' : 'reach')}</b><i>${ICON[exists('pray') ? 'pray' : 'contact']}</i></button>
    <div class="dial" id="dial">${NOW.map(k => go(k, 'quick', `<i>${ICON[k]}</i><b>${B(k)}${k === 'pray' && said(CHURCH.prayerTeam) ? `<small>${B(CHURCH.prayerTeam)}</small>` : ''}</b>`)).join('')}<button type="button" class="x" data-go="dial">${ICON.close}<span class="sr">${B('close')}</span></button></div></div>`;

  /* the way in to 'Your first visit' stands under the times and the address */
  if (FIRST.length) $('[data-stop=visit] .in').insertAdjacentHTML('beforeend', `<button type="button" class="more dark" data-go="first">${B('first')}<svg viewBox="0 0 24 24" aria-hidden="true" class="ln"><path d="m9 5 7 7-7 7"/></svg></button>`);

  /* ---------- the planet on the button, drawn live (globe.js). Until it is drawn, and where it can't be, the still picture behind it shows ---------- */
  const ball = { c: $('.ball .spr'), a: 0, run: 0,
    draw() { const ok = GLOBE.draw(this.c, this.a); this.c.classList.toggle('on', ok); if (!ok) this.c.width = this.c.width },
    /* where the planet itself is, without the cross: there the big one comes out of it */
    at() { const r = this.c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * .628, r: r.width * .385 } },
    turn(n, ms, slow) { if (calm) return; cancelAnimationFrame(this.run); const a0 = this.a % 1, a1 = Math.round(a0) + n, t0 = performance.now(), step = t => { const p = Math.min(1, Math.max(0, (t - t0) / ms)), e = slow ? 1 - Math.pow(1 - p, 3) : p < .5 ? 4 * p * p * p : 1 - Math.pow(2 - 2 * p, 3) / 2; this.a = a0 + (a1 - a0) * e; this.draw(); if (p < 1) this.run = requestAnimationFrame(step); else this.a = 0 }; this.run = requestAnimationFrame(step) } };
  ball.draw(); addEventListener('globe', () => ball.draw());
  setInterval(() => { if (PAGE.rest() && !menuOn && !roomOn && !fullOn && !body.classList.contains('memory-on') && !document.hidden) ball.turn(1, 3000) }, 7500);

  /* ---------- a flight is over, or the next one starts ---------- */
  let opened = -1e4, dial = false, menuOn = false, roomOn = false, fullOn = '', back = null, tapped = false;
  const here = at => $$('.bar [data-go]').forEach(b => { const on = b.dataset.go === stops[at]; on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current') });
  PAGE.on((e, at) => { if (e !== 'rest') return setDial(false); here(at); ball.turn(1, 1300, true); if (tapped && document.activeElement === body) { const h = $('.stop.on h1,.stop.on h2,.stop.on p,.stop.on strong'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) } } tapped = false });
  addEventListener('keydown', () => root.classList.add('keys'), true); addEventListener('pointerdown', () => root.classList.remove('keys'), true); $('#next').addEventListener('click', () => { tapped = true });

  /* ---------- what a tap does ---------- */
  const mid = el => { const r = el && el.getBoundingClientRect(); return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height * .55, r: r.width * .34 } : {} };
  let bell; const toast = k => { const t = $('#toast'); t.innerHTML = B(k); t.classList.add('on'); clearTimeout(bell); bell = setTimeout(() => t.classList.remove('on'), 3600) };
  function act(k, el) {
    if (k === 'dial') return setDial(!dial); if (k === 'menu') return openMenu(el); if (k === 'close') { opens(); return roomOn ? closeRoom() : fullOn ? closeFull() : shut() } if (k === 'send') return send(); if (k === 'copy') return copy(); if (k === 'memory') return learn(el); if (k === 'sendday') return send(DAY.words());
    if (k === 'verse') { setDial(false); return openFull('today', el, DAY.view(), L('peace')) } if (k === 'bible') return openBible(el); if (k === 'shop') return openStore(el); if (k === 'chapter') return openBible(el, DAY.now().r[0]); if (k === 'notnow') { DAY.later(); const q = $('.inv'); if (q) q.classList.add('gone'); return } if (k === 'keep') { const f = fback; closeFull(true); return openRoom('app', f) }
    if (k === 'home') { ball.turn(2, 1500, true); tapped = true; const was = menuOn; shut(true); return void setTimeout(() => PAGE.go(0, { ...ball.at(), force: 1 }), was ? 60 : 0) }
    if (k === 'visit' || k === 'contact') { const m = mid(el); tapped = true; shut(true); return void setTimeout(() => PAGE.go(AT(k), { ...m, fx: 1 }), 40) }
    const from = el && el.closest('.dial') ? $('.up') : el; setDial(false); if (k === 'whatsapp') return toast('nowa'); if (k.startsWith('no')) return toast(k); if (ROOM[k]) openRoom(k, from);
  }
  /* the memory games, with the verse of the day, with the one that is open in the Bible, or with the one they were learning */
  function learn(el) {
    if (typeof MEMORY === 'undefined') return toast('needsignal'); const w = el && el.dataset.verse; if (w !== 'open') return MEMORY.open({ verse: w && { ...DAY.now(), day: 1 }, from: el });
    /* the other language of the verse can still be on its way: then the games open at once and wait for it */
    const verse = READER.now().then(v => v.es && v.en ? v : Promise.reject('onelang')); Promise.race([verse, new Promise(r => setTimeout(r, 250))]).then(() => fullOn && MEMORY.open({ verse, from: el }), why => toast(why === 'onelang' ? why : 'nobible'));
  }
  /* a double tap opens a thing once: the second tap must not press what just slid in under the finger */
  let tap = 0; addEventListener('click', e => { if (e.detail && Math.abs(e.timeStamp - opened) < 400) { e.preventDefault(); e.stopPropagation() } tap = e.timeStamp }, true); const opens = () => { opened = tap }, hold = () => { opened = performance.now() };   /* hold: the same after the memory games close, whose taps are not heard here */
  /* no signal: say so, and don't send anyone to a page that can't open */
  addEventListener('click', e => { const a = e.target.closest('a[href^="http"],a[download]'); if (a && navigator.onLine === false) { e.preventDefault(); toast('needsignal') } }); const offline = () => body.classList.contains('wait') ? setTimeout(offline, 300) : toast('nosignal'); addEventListener('offline', offline); if (navigator.onLine === false) offline();
  document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b && b.tagName === 'A') setDial(false, navigator.onLine !== false || !/^http/.test(b.href)); /* without signal such a link leads nowhere (below) */ else if (b) act(b.dataset.go, b) });
  function setDial(on, link) { if (dial === on) return; const had = $('.side').contains(document.activeElement); dial = on; if (on) { opens(); BACK.step('dial', 'dial', () => setDial(false)) } else BACK.done('dial', '', link); body.classList.toggle('dial-on', on); $('.top').inert = $('#road').inert = on; $('.up').setAttribute('aria-expanded', String(on)); if (had) $(on ? '.dial [data-go]' : '.up').focus({ preventScroll: true }) }
  const veil = () => { $('#veil').classList.toggle('on', menuOn || roomOn); PAGE.pause(!!(roomOn || menuOn || fullOn)) };
  $('#veil').onclick = () => roomOn ? closeRoom() : shut(); $('#dim').onclick = () => setDial(false);

  /* ---------- the page swings open and the menu stands behind it ---------- */
  const menu = $('#menu'), X = `<button type="button" class="shut" data-go="close">${ICON.close}<span class="sr">${B('close')}</span></button>`;
  const below = () => { const r = $('.rows', menu); if (r) r.classList.toggle('down', r.scrollTop + r.clientHeight < r.scrollHeight - 6) }; addEventListener('resize', below);   // more rows wait below
  function openMenu(el) {
    if (menuOn || !PAGE.rest()) return; setDial(false); opens(); menuOn = true; back = el; BACK.step('menu', 'menu', () => shut()); menu.innerHTML = `${X}<div class="rows">${PLACES.map((k, i) => `<button type="button" class="row" data-go="${k}" style="--i:${i}"><i>${ICON[k]}</i><b>${B(k)}${mark(k)}</b></button>`).join('')}</div><div class="ft"><div class="switch big" role="group" aria-label="Idioma / Language"><button type="button" lang="es" data-l="es">Español</button><button type="button" lang="en" data-l="en">English</button></div></div>`;
    paint(); menu.hidden = false; $('.rows', menu).onscroll = below; below(); void menu.offsetWidth; body.classList.add('swing'); menu.classList.add('on'); veil(); $('.shut', menu).focus({ preventScroll: true }); inert(true);
  }
  const inert = on => { $('#world').inert = on };
  function shut(now) { setDial(false); if (fullOn) closeFull(now); if (roomOn) closeRoom(now); if (!menuOn) return; menuOn = false; BACK.done('menu'); inert(false); menu.classList.remove('on'); body.classList.remove('swing'); body.classList.add('swung'); setTimeout(() => body.classList.remove('swung'), 640); veil(); setTimeout(() => { if (!menuOn) menu.hidden = true }, now ? 0 : 380); if (back && !now) back.focus({ preventScroll: true }) }
  addEventListener('keydown', e => { if (e.key === 'Escape') roomOn ? closeRoom() : fullOn ? closeFull() : shut() });

  /* ---------- the screens ---------- */
  const room = $('#room'), tag = s => s.sample ? `<em>${B('sample')}</em>` : '', gold = (k, icon, word) => go(k, 'gold', `${ICON[icon]}<b>${B(word)}</b>`), pic = s => s.picture || 'img/share.jpg';
  const pdf = (s, l) => s.pdf && s.pdf[l] ? `<a class="pill" href="${s.pdf[l]}" download rel="noopener">${ICON.download}<b>${B(l === 'es' ? 'pdfes' : 'pdfen')}</b></a>` : '', pdfs = s => pdf(s, 'es') + pdf(s, 'en');
  const watch = s => s.video ? `<a class="pill" href="${s.video}" rel="noopener">${ICON.play}<b>${B('watch')}</b></a>` : s.sample ? `<button type="button" class="pill" data-go="nosample">${ICON.play}<b>${B('watch')}</b></button>` : '';
  const week = () => WEEK.map(s => `<div><dt>${B(s.day)}</dt><dd>${s.time}${s.doors ? `<small>${B('doors')} ${s.doors.replace(' ', '\u00a0')}</small>` : ''}</dd></div>`).join('');
  const ROOM = {
    first: () => `<dl class="facts">${week()}<div><dt>${B('where')}</dt><dd>${CHURCH.street ? CHURCH.street + '<br>' : ''}${TOWN.replace(/ (?=\S+$)/, '\u00a0')}</dd></div></dl><dl class="know">${FIRST.map(q => `<div><dt>${B(q.ask)}</dt><dd>${B(q.tell)}</dd></div>`).join('')}</dl>${gold('directions', 'directions', 'directions')}${exists('who') ? go('who', 'plain', `${ICON.who}<b>${B('who')}</b>`) : ''}${LINKS.call || CHURCH.info ? `<h3>${B('questions')}</h3>${LINKS.call ? go('call', 'line', `${ICON.call}<b>${CHURCH.phone}</b>`) : ''}${CHURCH.info ? `<a class="line" href="mailto:${CHURCH.info}">${ICON.contact}<b>${CHURCH.info}</b></a>` : ''}` : ''}`,
    who: () => `${LEADER ? `<div class="tile pas">${LEADER.photo ? `<img src="${LEADER.photo}" alt="" width="180" height="180">` : ''}<div><small>${B(LEADER.title)}</small><b>${LEADER.name}</b></div></div>${said(LEADER.about) ? `<p class="big">${B(LEADER.about)}</p>` : ''}${CHURCH.pastor ? `<a class="line" href="mailto:${CHURCH.pastor}">${ICON.contact}<b>${B('topastor')}</b></a>` : ''}` : ''}${CREED.length ? `<h3>${B('believe')}</h3><ul class="creed">${CREED.map(c => `<li>${B(c)}</li>`).join('')}</ul>` : ''}${exists('first') ? go('first', 'gold', `${ICON.first}<b>${B('first')}</b>`) : ''}`,
    sermons: () => `${S.length ? '' : `<p class="big">${B('channel')}</p>`}<div class="talks">${S.map((s, i) => `<article class="talk${i ? '' : ' first'}"><span class="pic"><img src="${pic(s)}" alt="">${tag(s)}</span><div><h3>${B(s.title)}</h3><p>${B(s.about)}</p><div class="pills">${watch(s)}${mine(s) ? `<a class="pill" data-pdf href="${mine(s)}" download rel="noopener">${ICON.download}<b>PDF</b></a>` : ''}</div></div></article>`).join('')}</div>${LINKS.youtube ? gold('youtube', 'youtube', 'allvid') : ''}`,
    pdfs: () => `<p class="big">${B('pdftext')}</p>${S.filter(mine).map(s => `<article class="sheet"><i>${ICON.pdfs}</i><div><h3>${B(s.title)}</h3><p>${B(s.about)}</p>${tag(s)}<div class="pills">${pdfs(s)}</div></div></article>`).join('')}`,
    events: () => `<h3>${B('week')}</h3><dl class="facts">${EACH.map(s => `<div><dt>${B(s.day)}</dt><dd>${s.time.replace(/ /g, '\u00a0')}<small class="what">${B(s.what || 'service')}</small></dd></div>`).join('')}</dl>${go('directions', 'line', `${ICON.visit}<b>${join(CHURCH.street, CHURCH.city)}</b>`)}${EVENTS.length ? `<h3>${B('soon')}</h3><div class="talks">${EVENTS.map(s => `<article class="talk"><span class="pic"><img src="${pic(s)}" alt=""></span><div><h3>${B(s.title)}</h3><p>${B(s.about)}</p>${tag(s)}</div></article>`).join('')}</div>` : ''}`,
    give: () => SOON.give ? `<div class="soon">${ICON.give}<strong>${B('comingsoon')}</strong><p>${B('givesoon')}</p></div><h3>${B('givenow')}</h3><p class="big">${B('giveask')}</p>${CHURCH.info ? `<a class="gold" href="mailto:${CHURCH.info}?subject=${encodeURIComponent(L('givesub'))}">${ICON.contact}<b>${B('write')}</b></a>` : ''}${LINKS.call ? go('call', CHURCH.info ? 'plain' : 'gold', `${ICON.call}<b>${B('call')}</b>`) : ''}<h3>${B('orcome')}</h3><dl class="facts">${WEEK.map(s => `<div><dt>${B(s.day)}</dt><dd>${s.time}</dd></div>`).join('')}</dl>${go('directions', 'line', `${ICON.visit}<b>${join(CHURCH.street, CHURCH.city)}</b>`)}` : `${ZELLE ? `<div class="zelle">${CHURCH.zelleCode ? `<img class="code" src="${CHURCH.zelleCode}" alt="${L('zellecode')}" width="488" height="488">` : ''}${CHURCH.zelle ? `<a class="gold" href="${CHURCH.zelle}" rel="noopener">${ICON.out}<b>${B('zelle')}</b></a>` : ''}</div>` : `<div class="gift">${ICON.give}</div>`}${LINKS.give ? `<p class="big">${B('givetext')}</p><a class="gold" href="${LINKS.give}" rel="noopener">${ICON.out}<b>${B('givebtn')}</b></a>` : ZELLE ? '' : gold('nogive', 'out', 'givebtn')}`,
    share: () => `<p class="big">${B('sharetext')}</p><figure class="card"><img src="img/share.jpg" alt="" width="1200" height="630"><figcaption><b>Iglesia Mensaje de Vida | Message of Life Church</b><small>${SITE}</small></figcaption></figure>${navigator.share ? gold('send', 'share', 'send') : ''}${go('copy', navigator.share ? 'plain' : 'gold', `${ICON.copy}<b>${B('copy')}</b>`)}`,
    app: () => `<div class="tile"><img src="img/app-icon.png" alt="" width="180" height="180"><b>${B('appname')}</b></div><p class="big">${B('apptext')}</p><h3>iPhone</h3><ol lang="es" class="t"><li>Abre ${SITE} en Safari.</li><li>Toca Compartir ${ICON.ios}<small>¿No lo ves? Toca primero los tres puntos o las tres líneas junto a la dirección.</small></li><li>Toca Agregar a inicio.<small>¿No aparece? Toca primero Ver más.</small></li><li>Toca Agregar.</li></ol><ol lang="en" class="t"><li>Open ${SITE} in Safari.</li><li>Tap Share ${ICON.ios}<small>Don’t see it? First tap the three dots or the three lines next to the address.</small></li><li>Tap Add to Home Screen.<small>Not there? First tap View More.</small></li><li>Tap Add.</li></ol><h3>Android</h3><ol lang="es" class="t"><li>Abre ${SITE} en Chrome.</li><li>Toca el menú ${ICON.dots}</li><li>Toca Instalar o Agregar a la pantalla principal.<small>El nombre cambia según tu versión de Chrome.</small></li></ol><ol lang="en" class="t"><li>Open ${SITE} in Chrome.</li><li>Tap the menu ${ICON.dots}</li><li>Tap Install or Add to Home screen.<small>The name depends on your version of Chrome.</small></li></ol>`
  }, TITLE = { share: 'sharetitle' };
  let rback, now = ''; const fill = k => { now = k; room.innerHTML = `<div class="pull"><u></u></div><div class="hd"><h2>${B(TITLE[k] || k)}</h2>${X}</div><div class="sc">${ROOM[k]()}</div>`; room.setAttribute('aria-label', L(TITLE[k] || k)) };
  const was = {}, roomBack = () => { const k = BACK.at('room'); if (!k) return closeRoom(); openRoom(k); $('.sc', room).scrollTop = was[k] || 0 };
  function openRoom(k, el) { if (roomOn) was[now] = $('.sc', room).scrollTop; fill(k); opens(); BACK.step('room', k, roomBack); if (!roomOn) rback = el; roomOn = true; room.hidden = false; room.style.transform = ''; void room.offsetWidth; room.classList.add('on'); veil(); $('.shut', room).focus({ preventScroll: true }); if (menuOn) menu.inert = true; else inert(true); body.classList.add('room-on') }
  function closeRoom(now) { if (!roomOn) return; roomOn = false; BACK.done('room'); room.classList.remove('on'); room.style.transform = ''; menu.inert = false; if (!menuOn) inert(false); body.classList.remove('room-on'); veil(); setTimeout(() => { if (!roomOn) room.hidden = true }, now ? 0 : 380); if (rback && !now && rback.isConnected) rback.focus({ preventScroll: true }) }

  /* ---------- the pages that fill the screen: the verse of the day, and the Bible ---------- */
  const full = $('#full'); let fback = null, redo = false;
  /* at: which step this is for Back, 'today' (the verse), 'start' (the shelf), 'read' (a chapter) or 'store'. The shelf takes the place of a chapter, so from a chapter Back goes to the shelf or to the verse that led there, and never in a circle */
  const fullBack = () => { const at = BACK.at('full'); if (at === 'start') return READER.open(); if (at !== 'today') return closeFull(); if (window.READER) READER.off(); openFull('today', null, DAY.view(), L('peace')); const b = $('[data-go=chapter]', full); if (b) b.focus({ preventScroll: true }) };
  function openFull(k, el, html, name, at = k.split(' ')[0]) {
    if (at === 'start') BACK.done('full', 'read'); BACK.step('full', at, fullBack); const was = fullOn; full.className = 'ui ' + k; full.innerHTML = html; full.setAttribute('aria-label', name); opens(); fullOn = k; if (!was) { fback = el; full.hidden = false; void full.offsetWidth } full.classList.add('on'); body.classList.add('full-on'); veil(); if (menuOn) menu.inert = true; else inert(true); const x = $('[data-go=close]', full); if (x) x.focus({ preventScroll: true });
  }
  function closeFull(now) {
    if (!fullOn) return; fullOn = ''; BACK.done('full'); full.classList.remove('on'); menu.inert = false; if (!menuOn) inert(false); body.classList.remove('full-on'); if (redo) { redo = false; PAGE.relay() } veil(); if (window.READER) READER.off(); if (window.STORE) STORE.off(); setTimeout(() => { if (!fullOn) { full.hidden = true; full.innerHTML = '' } }, now ? 0 : 340); if (fback && !now && fback.isConnected) fback.focus({ preventScroll: true });
  }
  /* the Bible is its own six files. They are fetched a little after the page has come to rest, or as soon as somebody opens it.
     The scripts run one after the other. If one doesn't arrive, the next tap goes on from there */
  const JS = ['bible.js', 'shelf.js', 'room.js', 'reader.js', 'way.js'], got = new Set(); let bring, ready = false; const add = (tag, o) => new Promise((ok, no) => { const n = Object.assign(document.createElement(tag), o, { onload: ok, onerror: () => { n.remove(); no(Error('did not load')) } }); document.head.append(n) });
  const need = async (u, tag, o) => { if (!got.has(u)) { await add(tag, o); got.add(u) } }, style = () => need('bible.css', 'link', { rel: 'stylesheet', href: 'bible.css' }), scripts = async () => { JS.forEach(u => got.has(u) || add('link', { rel: 'preload', as: 'script', href: u }).catch(() => {})); for (const u of JS) await need(u, 'script', { src: u }) };
  const fetchBible = () => bring || (bring = Promise.allSettled([style(), scripts()]).then(a => { const bad = a.find(x => x.reason); if (bad) { bring = null; throw bad.reason } ready = true }));
  /* the app on the Home Screen fetches the whole Bible on its own, a little after it opens. So it is there without signal, as the invitation says, even if nobody opened it before */
  { let once = 0; const ok = () => { const c = navigator.connection; return !(c && c.saveData) }; PAGE.on(e => { if (e !== 'rest' || once++) return; setTimeout(() => ok() && fetchBible().catch(() => {}), 4000); const whole = () => ok() && fetchBible().then(() => BIBLE.keep(root.lang)).catch(() => {}); if (home) setTimeout(() => navigator.onLine !== false ? whole() : addEventListener('online', whole, { once: true }), 8000) }) }
  let asking = 0; function openBible(el, at) {
    setDial(false); const me = ++asking; const way = !at && el && el.closest('.bar'), enter = () => way ? WAY.play(el) : READER.open(el, at); if (ready) return enter();
    const wait = () => openFull('bib wait', el, `<div class="bar0"><h2>${B('bible')}</h2><button type="button" class="ring" data-go="close">${ICON.close}<span class="sr">${B('close')}</span></button></div><u></u>`, L('bible'), at ? 'read' : 'start'); let busy = true, shown = !way; const late = way ? setTimeout(() => { if (busy && !fullOn && !menuOn && !roomOn) { shown = true; wait() } }, 600) : wait();
    return fetchBible().then(() => { busy = false; clearTimeout(late); if (me !== asking) return; /* closed, and asked for another place since */ if (fullOn === 'bib wait') READER.open(el, at); else if (!shown && !fullOn && !menuOn && !roomOn) enter() /* whoever closed the page that waits has changed their mind */ }).catch(e => { busy = false; clearTimeout(late); if (me !== asking) return; console.info('Bible:', e.message); if (fullOn === 'bib wait') closeFull(); toast('nobible') });
  }
  /* the store ('Coming soon') is its own four files and its 3D products. Nothing of it is fetched before somebody opens it */
  let stock, more = ''; const fetchStore = () => stock || (stock = (async () => {
    const own = n => `store/${n}${more}`, css = need('store.css', 'link', { rel: 'stylesheet', href: own('store.css') }), js = ['shapes.js', 'things.js', 'store.js']; css.catch(() => {});      // store.js comes last: STORE is there only when the rest is, the style too
    js.forEach(n => got.has(n) || add('link', { rel: 'preload', as: 'script', href: own(n) }).catch(() => {})); for (const n of js) { if (n === 'store.js') await css; await need(n, 'script', { src: own(n) }) }
  })().catch(e => { stock = null; throw e }));
  /* a download can die without a word. After 20 seconds it counts as failed, and the next tap asks under another address: under the same one it would wait for the dead one */
  const slow = () => new Promise((_, no) => setTimeout(() => { if (!window.STORE) { stock = null; more = '?' + Date.now() } no(Error('nothing came for 20 seconds')) }, 20000));
  function openStore(el) {
    setDial(false); if (window.STORE) return STORE.open(el); openFull('store wait', el, `<div class="bar0"><h2>${B('shop')}</h2><button type="button" class="ring" data-go="close">${ICON.close}<span class="sr">${B('close')}</span></button></div><u></u>`, L('shop'));
    return Promise.race([fetchStore(), slow()]).then(() => { if (fullOn === 'store wait') STORE.open(el) }).catch(e => { console.info('Store:', e.message); if (fullOn !== 'store wait') return; closeFull(); toast('nostore') });
  }

  /* ---------- passing the link on ---------- */
  const invite = () => { const es = root.lang === 'es'; return `${es ? 'Iglesia Mensaje de Vida' : 'Message of Life Church'}, ${CHURCH.city}. ${when(es ? 'es' : 'en')}.` };
  const copy = async s => { try { await navigator.clipboard.writeText(s || CHURCH.site); toast(s ? 'copied2' : 'copied') } catch (e) { toast('nocopy') } };
  /* the church's link, or with s some words (a verse) and the link under them */
  const send = s => navigator.share ? navigator.share({ title: L('appname'), text: s || invite(), url: CHURCH.site }).catch(e => { if (e.name !== 'AbortError') copy(s && s + '\n' + CHURCH.site) }) : copy(s && s + '\n' + CHURCH.site);

  /* ---------- pull a screen down to close it ---------- */
  {
    let y = null, dy = 0, t0 = 0; const end = ok => { room.style.transition = ''; if (y === null) return; y = null; if (ok && dy >= 10 && (dy > 110 || dy / (performance.now() - t0) > .6)) closeRoom(); else room.style.transform = '' };
    room.addEventListener('touchstart', e => { if (e.touches.length > 1) return end(false); const sc = e.target.closest('.sc'); if (sc && sc.scrollTop > 2) return; y = e.touches[0].clientY; dy = 0; t0 = performance.now() }, { passive: true });
    room.addEventListener('touchmove', e => { if (y === null) return; dy = e.touches[0].clientY - y; if (dy < 10) { room.style.transform = ''; if (dy < -6) y = null; return } if (e.cancelable) e.preventDefault(); room.style.transition = 'none'; room.style.transform = `translateY(${dy - 10}px)` }, { passive: false });
    room.addEventListener('touchend', () => end(true)); room.addEventListener('touchcancel', () => end(false));
  }

  /* ---------- language: what they picked last, or the language of the phone ---------- */
  const paint = () => { $$('.switch button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === root.lang))); $('#nav').setAttribute('aria-label', L('menu')); $('.ball').title = L('home'); menu.setAttribute('aria-label', L('menu')); $('[name="apple-mobile-web-app-title"]').content = L('appname'); const m = $('link[rel=manifest]'), f = root.lang === 'es' ? 'site.webmanifest' : 'site-en.webmanifest'; if (m.getAttribute('href') !== f) m.setAttribute('href', f) };
  const speak = to => { root.lang = to; try { localStorage.setItem('lang', to) } catch (e) {} paint(); if (fullOn) redo = true; else PAGE.relay(); here(PAGE.at()) };
  document.addEventListener('click', e => { const b = e.target.closest('.switch button'); if (!b) return; const to = b.closest('.top') ? (root.lang === 'es' ? 'en' : 'es') : b.dataset.l; if (to === root.lang) return; speak(to); if (!b.offsetWidth) { const o = $$('button', b.parentNode).find(x => x.offsetWidth); if (o) o.focus({ preventScroll: true }) } }); paint(); here(0);
  window.MENU = { act, toast, step: at => BACK.step('full', at, fullBack), veil, hold, shut, closeRoom, openRoom, openFull, closeFull, full, speak, send, fetchBible, room, ball, mid, fill }; window.__act = (k, s) => act(k, s ? $(s) : null);
}
