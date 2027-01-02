/* Opens the memory games (memorize.html) over the page, and closes them again. The games live in a page of their own, so nothing of theirs can touch this one.
   MEMORY.open() goes on where the person left off. MEMORY.open({ verse: 'today' }) opens the verse of the day, and
   MEMORY.open({ verse: { r: ['Juan 3:16', 'John 3:16'], es: 'the whole verse', en: 'the whole verse' } }) any other one.
   The verse may also be a promise of one. Until it is there the games show that they are waiting. If it fails, they close and say why. */
const MEMORY = (() => {
  const root = document.documentElement, body = document.body, box = document.createElement('div'); let frame, held = [], back, verse, first, late, on = false, n = 0;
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
  function open(o = {}) {
    if (on) return; on = true; first = true; BACK.step('memory', 'memory', () => close(chosen())); const k = ++n; verse = Promise.resolve(o.verse || null); back = o.from || document.activeElement;
    verse.catch(why => { if (on && k === n) { close(); MENU.toast(why === 'onelang' ? why : 'nobible') } });
    frame = document.createElement('iframe'); frame.title = WORDS.memory[root.lang === 'es' ? 0 : 1]; frame.allow = 'autoplay'; frame.src = 'memorize.html'; x.innerHTML = `${ICON.close}<span class="sr">${WORDS.close[root.lang === 'es' ? 0 : 1]}</span>`; box.replaceChildren(frame, x); box.setAttribute('aria-label', frame.title);
    held = [...body.children].filter(x => x !== box && !x.inert && x.tagName !== 'SCRIPT'); held.forEach(x => { x.inert = true }); body.classList.add('memory-on'); PAGE.pause(true);
    void box.offsetWidth; box.classList.add('on'); watch(); x.focus({ preventScroll: true });
  }
  function close(lang) {
    if (!on) return; on = false; BACK.done('inside'); BACK.done('memory'); clearTimeout(late); MENU.hold(); box.classList.remove('on', 'ready', 'live'); body.classList.remove('memory-on'); held.forEach(x => { x.inert = false }); MENU.veil(); if (back && back.isConnected) back.focus({ preventScroll: true });
    const k = n, f = frame; setTimeout(() => { if (k === n) f.remove(); if (lang && lang !== root.lang) (document.querySelector('#full.on [data-do=lang]') || document.querySelector('.top .switch button')).click() }, PAGE.calm ? 0 : 340);   // the language they chose in there stays
  }
  addEventListener('message', e => {
    if (!on || e.source !== frame.contentWindow || e.origin !== location.origin) return; const what = e.data && e.data.memory;
    /* the children's game (kids.html) opens in the same frame. Whoever comes back from it finds the first screen, in the language chosen there */
    if (what === 'ready') { const k = n, f = frame.contentWindow; verse.then(v => { if (!on || k !== n || f !== frame.contentWindow) return; edges(); f.postMessage({ memory: 'open', verse: v, lang: first && root.lang }, '*'); first = false; verse = Promise.resolve(null); show(); frame.focus({ preventScroll: true }) }, () => {}) }
    /* deep: how many steps inside the games Back can still undo. They do it themselves ('back'), then say how many are left */
    if (what === 'wait' || what === 'deep') { BACK.done('inside'); for (let i = 1; i <= (what === 'deep' && e.data.n || 0); i++) BACK.step('inside', i, () => on && frame.contentWindow.postMessage({ memory: 'back' }, '*')) }
    if (what === 'wait') watch(); if (what === 'stay') show(); if (what === 'lost') lost(); if (what === 'close') close(e.data.lang);
  });
  addEventListener('resize', () => on && edges());
  /* while the games are open, the page below hears no keys */
  addEventListener('keydown', e => { if (!on) return; e.stopImmediatePropagation(); if (e.key === 'Escape') close(chosen()) }, true);
  /* the voice of the children's game comes onto the phone by itself, after everything else, as the Bible does */
  const c = navigator.connection; if ('serviceWorker' in navigator && !(c && c.saveData)) navigator.serviceWorker.ready.then(r => setTimeout(() => r.active && r.active.postMessage('voices'), 4000)).catch(() => {});
  return { open, close };
})();
