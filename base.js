/* Starts the page. Words, links and the menu work right away. The 3D comes in after that, and when it can't, the page goes on with still pictures.
   PAGE is what the menu talks to. page.js (the 3D) fills it in when it is ready. */
const PAGE = { heard: [], on(f) { PAGE.heard.push(f) }, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, flat: false, always: false, step: false, at: () => 0, busy: () => false, rest: () => false, go: () => false, dive: () => false, surface() {}, extra() {}, off() {}, fly() {}, pause() {}, effect() {}, relay() {}, box() {}, again() {}, skip() {} };
{
  const $ = s => document.querySelector(s), root = document.documentElement, body = document.body, stops = [...document.querySelectorAll('.stop')], waits = () => body.classList.contains('wait'); let at = 0;
  const say = () => PAGE.heard.forEach(f => f('rest', at));

  /* ---------- without 3D: a normal page that scrolls, with a still picture behind each part ---------- */
  PAGE.still = why => {
    if (PAGE.flat) return; PAGE.flat = true; console.info('Still pictures instead of 3D:', why); PAGE.off(); const was = PAGE.at();
    root.classList.remove('step'); root.classList.add('still'); body.classList.remove('wait', 'playing', 'fly'); body.classList.add('rest'); stops.forEach(s => { s.removeAttribute('style'); for (const q of s.children) q.removeAttribute('style'); s.classList.add('on') });
    const go = (k, how) => { scrollTo({ top: k ? stops[k].offsetTop : 0, behavior: how || (PAGE.calm ? 'auto' : 'smooth') }); return true };
    Object.assign(PAGE, { step: false, at: () => at, busy: () => false, rest: () => true, go: k => go(k), dive: () => false, surface() {}, extra() {}, fly() {}, pause() {}, effect() {}, relay() {}, box() {}, again() {}, skip() {} });
    addEventListener('scroll', () => { const k = Math.max(0, stops.findIndex(s => s.getBoundingClientRect().bottom > innerHeight * .5)); if (k !== at) { at = k; say() } }, { passive: true }); at = was; go(was, 'auto'); say();
  };

  /* ---------- the 3D, one file after the other ---------- */
  PAGE.start = () => {
    for (const n of ['three.min', 'world', 'dove', 'helpers', 'dust', 'stage', 'intro16', 'gold-dust', 'moves', 'clouds', 'page']) { const s = document.createElement('script'); s.src = n + '.js'; s.async = false; s.onerror = () => PAGE.still(n + '.js did not load'); document.head.append(s) }
    $('#sos button').onclick = () => PAGE.still('asked for'); setTimeout(() => { $('#sos').hidden = !waits() }, 6000); setTimeout(() => { if (waits()) PAGE.still('too slow') }, 30000);
  };

  /* ---------- opened from the Home Screen icon of an iPhone: does the page end above the edge of the screen? Then .gap, and after 3 seconds .stuck (both in site.css) ---------- */
  if (root.classList.contains('app')) {
    const look = late => {
      const wide = innerWidth > innerHeight, a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height), strip = (wide ? a : b) - $('#veil').getBoundingClientRect().bottom;      // not #nav: the open menu tilts it
      const gap = Math.abs((wide ? b : a) - root.clientWidth) < 2 && strip > 15 && strip < 120 && (wide || parseFloat(getComputedStyle($('.top')).top) > 15);
      root.classList.toggle('gap', gap); if (!gap) root.classList.remove('stuck'); else if (late) root.classList.add('stuck');
    };
    let t1, t2; const watch = () => { look(); clearTimeout(t1); clearTimeout(t2); t1 = setTimeout(look, 500); t2 = setTimeout(look, 3000, true) }; watch(); ['resize', 'orientationchange', 'pageshow', 'visibilitychange'].forEach(n => addEventListener(n, watch));
  }

  /* ---------- the copy on the phone, for when there is no signal. Its name is the version number in church.js ---------- */
  if ('serviceWorker' in navigator && !DRAFT && location.protocol !== 'file:') {
    let reg, asked = 0; const had = !!navigator.serviceWorker.controller, ask = () => { asked = Date.now(); if (reg && navigator.onLine !== false) reg.update().catch(() => {}) };
    addEventListener('load', () => navigator.serviceWorker.register('sw.js', { scope: './', updateViaCache: 'none' }).then(r => { reg = r; ask() }).catch(e => console.info('No offline copy:', e.message)));
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - asked > 18e5) ask() });      // an app on the Home Screen can stay open for days
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) return; if (document.hidden && !document.body.classList.contains('memory-on')) location.reload(); else $('#fresh').hidden = false }); $('#fresh').onclick = () => location.reload();
  }
}
