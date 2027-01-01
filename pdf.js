/* The sermon PDFs in the app on an iPhone's Home Screen. There a link to a PDF fills the whole app and leaves no way back to it.
   So the app hands the file to the phone's own share list instead: save it, print it, send it, open it in Books. Everywhere else the link stays an ordinary download.
   The list opens only right after a tap. A file that took too long to arrive is kept, and the page asks for a second tap. */
if (navigator.standalone && navigator.maxTouchPoints && navigator.canShare && navigator.canShare({ files: [new File(['%PDF'], 'a.pdf', { type: 'application/pdf' })] })) {
  const PDF = 'a[download][href$=".pdf"]', ready = {}, coming = {};
  const bring = url => coming[url] || (coming[url] = fetch(url).then(r => { if (!r.ok) throw Error(r.status); return r.blob() }).then(b => ready[url] = new File([b], url.split('/').pop(), { type: 'application/pdf' })).finally(() => delete coming[url]));
  const hand = file => navigator.share({ files: [file] }).catch(e => { if (e.name !== 'AbortError') MENU.toast(e.name === 'NotAllowedError' ? 'pdfready' : 'nopdf') });
  /* the newest sermon, in the language of the page, is fetched as soon as its screen opens, so the first tap is quick and it is there without signal afterwards */
  new MutationObserver(() => { const s = CHURCH.sermons.find(s => s.pdf), a = s && MENU.room.querySelector(`a[download][href="${s.pdf[document.documentElement.lang]}"]`); if (a && !ready[a.href]) bring(a.href).catch(() => {}) }).observe(MENU.room, { childList: true });
  document.addEventListener('click', e => {
    const a = e.target.closest(PDF); if (!a) return; e.preventDefault(); e.stopPropagation(); if (ready[a.href]) return hand(ready[a.href]);
    const wait = setTimeout(() => MENU.toast('pdfwait'), 250); bring(a.href).finally(() => clearTimeout(wait)).then(hand, e => MENU.toast(e.name === 'TypeError' ? 'needsignal' : 'nopdf'));
  });
}
