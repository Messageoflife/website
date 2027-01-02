/* The phone's Back: the swipe from the edge in Safari, the Back button on Android and on a computer. It closes what is open over the page, one step at a time, and leaves the site only when nothing is open.
   Whatever opens says BACK.step(kind, name, undo). Whatever closes says BACK.done(kind), or BACK.done(kind, name) for one step of it. undo() is what Back then does: it goes back to what was there before.
   Each step is one entry in the browser's history, and history.state.step counts them. The address stays the same. Opening the same step again goes back to it, so the way back never gets long.
   On the day of a new version the page on the phone can still be an older one without this file, while the files it fetches later are new already. So they all do without BACK too (see the first lines of menu.js, map.js, memory.js and store/store.js).
   Two rules, or Back skips or leaves: a step is said right after the tap that asks for it (Safari and Chrome pass over entries that came without a tap), and never in answer to Back itself. */
window.BACK = (() => {
  const root = document.documentElement, depth = () => (history.state && history.state.step) || 0; let steps = [], asked = false, going = 0, late = false, away = false, seen = depth();
  /* the history follows what is open. It waits while the page is out of sight, because then the phone may be on its way to another page */
  function follow() {
    asked = false; if (going || document.hidden) return; late = false; const want = steps.length, have = depth();
    try {
      if (want > have) { history.scrollRestoration = 'manual'; for (let i = have; i < want;) history.pushState({ step: ++i }, ''); seen = want }
      else if (want < have && away) late = true      // a link is being opened. Going back now would take the entry it is about to replace, and Back from there would skip this page
      else if (want < have) { going = setTimeout(() => { going = 0 }, 3000); history.go(want - have) }
    } catch (e) { console.info('Back:', e.message) }
  }
  const soon = () => { if (!asked) { asked = true; Promise.resolve().then(follow) } };

  addEventListener('popstate', e => {
    const forth = depth() > seen; seen = depth();
    if (going) { clearTimeout(going); going = 0; return soon() }      // our own step, after something was closed with its X
    let n = steps.length - depth(); if (forth && n < 0) { late = true; return }      // Forward: what was closed stays closed. The entry is kept, because behind it may be the page somebody wants to go to again
    if (n <= 0 && late) { late = false; return history.go(n - 1) }      // those were only entries that were left behind, by a link (done, below) or by Forward: this Back is meant for the next one
    if (n <= 0) return soon();
    /* Safari has already slid the page away under the finger, so what closes now must not slide once more */
    const slid = e.hasUAVisualTransition !== false; if (slid) root.classList.add('snap');
    for (; n > 0 && steps.length; n--) try { steps.pop().undo(slid) } catch (e) { console.error(e) }
    if (window.MENU) MENU.hold();      // like after an X: a tap in the next moment does nothing
    if (slid) requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('snap'))); soon();
  });
  /* back from another page or another app. Also the start: after a reload nothing is open any more, and the entries of before are taken back. Both may come, in either order, but only the first one may ask:
     that's why what was still under way is forgotten when the page goes away, not when it comes back */
  const here = () => { if (!document.hidden) away = false; seen = depth(); soon() }; addEventListener('pageshow', here); document.addEventListener('visibilitychange', here); addEventListener('pagehide', () => { clearTimeout(going); going = 0 });
  /* does this tap on the link a lead away from this page? Not without signal, and not with Ctrl, Cmd or Shift, which open another tab */
  const leads = (e, a) => navigator.onLine !== false && !(e.ctrlKey || e.metaKey || e.shiftKey) && !a.hasAttribute('download') && /^http/.test(a.href) && a.href.split('#')[0] !== location.href.split('#')[0];
  addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (a && !e.defaultPrevented && leads(e, a)) away = true });

  return {
    step(kind, name, undo) { const i = steps.findIndex(s => s.kind === kind && s.name === name); steps = i < 0 ? [...steps, { kind, name, undo }] : steps.filter((s, k) => k <= i || s.kind !== kind); soon() },
    /* link: it closes because a link was tapped. The history then keeps still until the next step, or it would call off the page that is being opened */
    done(kind, name, link) { const n = steps.length; steps = steps.filter(s => s.kind !== kind || name && s.name !== name); if (steps.length === n) return; if (link) late = true; else soon() },
    leads, /* the other page was called off */ stay() { away = false; soon() },
    /* the step of this kind that is open now */
    at: kind => { const s = steps.filter(s => s.kind === kind).pop(); return s ? s.name : '' }, get steps() { return steps.map(s => s.kind + ' ' + s.name) }
  };
})();
