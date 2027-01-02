/* Opens the memory games (memorize.html) over the page, and closes them again. The games live in a page of their own, so nothing of theirs can touch this one.
   MEMORY.open() goes on where the person left off. MEMORY.open({ verse: 'today' }) opens the verse of the day, and
   MEMORY.open({ verse: { r: ['Juan 3:16', 'John 3:16'], es: 'the whole verse', en: 'the whole verse' } }) any other one.
   The verse may also be a promise of one. Until it is there the games show that they are waiting. If it fails, they close and say why. */
const MEMORY = (() => {
  const BACK = window.BACK || { step() {}, done() {}, at() {} };      // back.js
  const root = document.documentElement, body = document.body, box = document.createElement('div'); let frame, held = [], back, verse, first, late, on = false, n = 0, turns = 0;
  const x = document.createElement('button'); x.type = 'button'; x.className = 'shut'; x.onclick = () => close(chosen());   // the way out while the games are on their way
  box.id = 'memory'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); body.append(box);

  /* the edges of the phone (its clock, its home line) count inside the games too, but not in the panel on a computer */
  const edges = () => { try { const all = box.offsetWidth < innerWidth, css = getComputedStyle(box), to = frame.contentDocument.documentElement.style; for (const k of ['--st', '--sb']) to.setProperty(k, all ? '0px' : css.getPropertyValue(k)) } catch (e) {} };
  /* the language they chose in there: the games say it on their page, and while one is on its way to the next only the phone knows it */
  const chosen = () => { try { return box.classList.contains('ready') ? frame.contentDocument.documentElement.lang : !first && localStorage.getItem('lang') } catch (e) {} };
  /* a page that doesn't arrive would leave an empty screen with no way out */
  const lost = () => { close(); MENU.toast('needsignal') }, watch = () => { clearTimeout(late); box.classList.remove('ready', 'live'); late = setTimeout(lost, 15000) };
  /* the games slide in under the finger: for a moment they don't feel it, or the second tap of a double tap would press what is there */
  const show = () => { const k = n; clearTimeout(late); box.classList.add('ready'); setTimeout(() => { if (on && k === n && box.classList.contains('ready')) box.classList.add('live') }, 400) };
  const load = page => { const f = document.createElement('iframe'); f.title = WORDS.memory[root.lang === 'es' ? 0 : 1]; f.allow = 'autoplay'; f.src = page; if (frame) frame.remove(); frame = f; box.prepend(f) }, say = m => frame.contentWindow.postMessage(m, '*');
  /* the steps inside the games that the phone's Back can undo (back.js). The page in the frame does it itself and then says how many are left ('deep'). still: Safari has slid the page already */
  const inside = deep => { BACK.done('inside'); for (let i = 1; i <= deep; i++) BACK.step('inside', i, undo) };
  const undo = still => { if (!on) return; if (box.classList.contains('ready')) return say({ memory: 'back', still }); turns++; /* the children's game is still on its way: the list again */ if (/memorize\.html$/.test(frame.src)) { show(); say({ memory: 'stay' }) } else { load('memorize.html'); watch() } };
  /* from the list to the children's game, which has a page of its own, and back. Each gets a new frame: Chrome remembers what stood in the old one, and Forward would bring it back */
  function turn(page, deep) {
    const k = n, t = ++turns, here = () => on && k === n && t === turns; inside(deep); watch();
    fetch(page).then(r => { if (!r.ok) throw Error(r.status); if (here()) load(page) }).catch(() => { if (!here()) return; if (!deep) return lost(); show(); say({ memory: 'stay', lost: true }) });
  }
  function open(o = {}) {
    if (on) return; on = true; first = true; BACK.step('memory', 'memory', () => close(chosen())); const k = ++n; verse = Promise.resolve(o.verse || null); back = o.from || document.activeElement;
    verse.catch(why => { if (on && k === n) { close(); MENU.toast(why === 'onelang' ? why : 'nobible') } });
    x.innerHTML = `${ICON.close}<span class="sr">${WORDS.close[root.lang === 'es' ? 0 : 1]}</span>`; box.replaceChildren(x); load('memorize.html'); box.setAttribute('aria-label', frame.title);
    held = [...body.children].filter(x => x !== box && !x.inert && x.tagName !== 'SCRIPT'); held.forEach(x => { x.inert = true }); body.classList.add('memory-on'); PAGE.pause(true);
    void box.offsetWidth; box.classList.add('on'); watch(); x.focus({ preventScroll: true });
  }
  function close(lang) {
    if (!on) return; on = false; BACK.done('inside'); BACK.done('memory'); clearTimeout(late); MENU.hold(); box.classList.remove('on', 'ready', 'live'); body.classList.remove('memory-on'); held.forEach(x => { x.inert = false }); MENU.veil(); if (back && back.isConnected) back.focus({ preventScroll: true });
    const k = n, f = frame; setTimeout(() => { if (k === n) f.remove(); if (lang && lang !== root.lang) (document.querySelector('#full.on [data-do=lang]') || document.querySelector('.top .switch button')).click() }, PAGE.calm ? 0 : 340);   // the language they chose in there stays
  }
  addEventListener('message', e => {
    if (!on || e.source !== frame.contentWindow || e.origin !== location.origin) return; const what = e.data && e.data.memory;
    /* whoever comes back from the children's game finds the first screen, in the language chosen there */
    if (what === 'ready') { const k = n, f = frame.contentWindow; verse.then(v => { if (!on || k !== n || f !== frame.contentWindow) return; edges(); f.postMessage({ memory: 'open', verse: v, lang: first && root.lang }, '*'); first = false; verse = Promise.resolve(null); show(); frame.focus({ preventScroll: true }) }, () => {}) }
    if (what === 'deep') inside(e.data.n); if (what === 'kids') turn('kids.html', 1); if (what === 'games') turn('memorize.html', 0);
    if (what === 'wait') watch(); if (what === 'stay') show();      // games from before 0.18, still in the phone's memory: they change the page in the frame themselves
    if (what === 'lost') lost(); if (what === 'close') close(e.data.lang);
  });
  addEventListener('resize', () => on && edges());
  /* while the games are open, the page below hears no keys */
  addEventListener('keydown', e => { if (!on) return; e.stopImmediatePropagation(); if (e.key === 'Escape') close(chosen()) }, true);
  /* the voice of the children's game comes onto the phone by itself, after everything else, as the Bible does */
  const c = navigator.connection; if ('serviceWorker' in navigator && !(c && c.saveData)) navigator.serviceWorker.ready.then(r => setTimeout(() => r.active && r.active.postMessage('voices'), 4000)).catch(() => {});
  return { open, close };
})();
