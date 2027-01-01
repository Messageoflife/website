/* Opens the memory games (memorize.html) over the page, and closes them again. The games live in a page of their own, so nothing of theirs can touch this one.
   MEMORY.open() goes on where the person left off. MEMORY.open({ verse: 'today' }) opens the verse of the day, and
   MEMORY.open({ verse: { r: ['Juan 3:16', 'John 3:16'], es: 'the whole verse', en: 'the whole verse' } }) any other one. */
const MEMORY = (() => {
  const root = document.documentElement, body = document.body, box = document.createElement('div'); let frame, held = [], back, verse, first, late, on = false, n = 0;
  box.id = 'memory'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); body.append(box);

  /* the edges of the phone (its clock, its home line) count inside the games too, but not in the panel on a computer */
  const edges = () => { try { const all = box.offsetWidth < innerWidth, css = getComputedStyle(box), to = frame.contentDocument.documentElement.style; for (const k of ['--st', '--sb']) to.setProperty(k, all ? '0px' : css.getPropertyValue(k)) } catch (e) {} };
  /* a page that doesn't arrive would leave an empty screen with no way out */
  const lost = () => { close(); MENU.toast('needsignal') }, watch = () => { clearTimeout(late); box.classList.remove('ready'); late = setTimeout(lost, 15000) };
  function open(o = {}) {
    if (on) return; on = true; first = true; n++; verse = o.verse || null; back = o.from || document.activeElement;
    frame = document.createElement('iframe'); frame.title = WORDS.memory[root.lang === 'es' ? 0 : 1]; frame.allow = 'autoplay'; frame.src = 'memorize.html'; box.replaceChildren(frame); box.setAttribute('aria-label', frame.title);
    held = [...body.children].filter(x => x !== box && !x.inert && x.tagName !== 'SCRIPT'); held.forEach(x => { x.inert = true }); body.classList.add('memory-on'); PAGE.pause(true);
    void box.offsetWidth; box.classList.add('on'); watch();
  }
  function close(lang) {
    if (!on) return; on = false; clearTimeout(late); MENU.hold(); box.classList.remove('on', 'ready'); body.classList.remove('memory-on'); held.forEach(x => { x.inert = false }); MENU.veil(); if (back && back.isConnected) back.focus({ preventScroll: true });
    const k = n, f = frame; setTimeout(() => { if (k === n) f.remove(); if (lang && lang !== root.lang) (document.querySelector('#full.on [data-do=lang]') || document.querySelector('.top .switch button')).click() }, PAGE.calm ? 0 : 340);   // the language they chose in there stays
  }
  addEventListener('message', e => {
    if (!on || e.source !== frame.contentWindow || e.origin !== location.origin) return; const what = e.data && e.data.memory;
    /* the children's game (kids.html) opens in the same frame. Whoever comes back from it finds the first screen, in the language chosen there */
    if (what === 'ready') { clearTimeout(late); edges(); frame.contentWindow.postMessage({ memory: 'open', verse, lang: first && root.lang }, '*'); first = false; verse = null; box.classList.add('ready'); frame.focus({ preventScroll: true }) }
    if (what === 'wait') watch(); if (what === 'lost') lost(); if (what === 'close') close(e.data.lang);
  });
  addEventListener('resize', () => on && edges());
  /* while the games are open, the page below hears no keys */
  addEventListener('keydown', e => { if (!on) return; e.stopImmediatePropagation(); if (e.key === 'Escape') close(box.classList.contains('ready') && frame.contentDocument?.documentElement.lang) }, true);
  return { open, close };
})();
