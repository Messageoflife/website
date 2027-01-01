/* The verse of the day, all year about "do not worry": the message on the first screen, the stop in the clouds, and the page to read and share it.
   daily.json holds one verse for each day of the year, in both languages. Everybody gets the same one, by the calendar of their own phone. */
const DAY = (() => {
  const $$ = s => [...document.querySelectorAll(s)], root = document.documentElement, es = () => root.lang === 'es', big = s => s[0].toUpperCase() + s.slice(1);
  /* if the list doesn't arrive (no signal on the very first visit), this one stands in */
  const SPARE = { r: ['Filipenses 4:6', 'Philippians 4:6'], es: 'Por nada estéis afanosos; sino sean notorias vuestras peticiones delante de Dios en toda oración y ruego, con hacimiento de gracias.', en: 'Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.' };
  let list = null, date = new Date(), row = SPARE;
  const nth = d => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 1)) / 864e5), size = s => s.length > 190 ? 'xl' : s.length > 120 ? 'l' : 'm';
  function put() {
    date = new Date(); row = list ? list[nth(date) % list.length] : SPARE; document.body.classList.add('has-day');
    $$('[data-day=text]').forEach(n => { n.innerHTML = pair([row.es, row.en]); n.classList.remove('m', 'l', 'xl'); n.classList.add(size(row.es.length > row.en.length ? row.es : row.en)) }); $$('[data-day=ref]').forEach(n => { n.innerHTML = pair(row.r) }); PAGE.box();
  }
  const ready = fetch('daily.json').then(r => { if (!r.ok) throw Error(r.status); return r.json() }).then(a => { if (Array.isArray(a) && a.length > 364) list = a }).catch(e => console.info('The list of daily verses did not load:', e.message)).then(put);
  /* an app on the Home Screen can stay open over night */
  document.addEventListener('visibilitychange', () => { if (!document.hidden && nth(new Date()) !== nth(date)) { put(); const open = document.querySelector('#full .v1'); if (open) open.closest('#full').innerHTML = view() } });
  /* the message comes in when the first screen has come to rest, and then stays */
  PAGE.on(e => { if (e === 'rest') ready.then(() => document.body.classList.add('told')) });

  /* on a wide window the name stands above the message, so the page knows how tall the message is */
  if (window.ResizeObserver) new ResizeObserver(() => { const n = document.querySelector('.note'); n.parentNode.style.setProperty('--msg', n.offsetHeight + 'px') }).observe(document.querySelector('.note'));

  /* ---------- keeping the app: asked once after the day's verse, never to someone who has it, and quiet for a month after 'Not now' ---------- */
  const home = matchMedia('(display-mode: standalone)').matches || navigator.standalone, asked = () => { try { return Date.now() - localStorage.getItem('notnow') < 2592e6 } catch (e) { return false } };
  const later = () => { try { localStorage.setItem('notnow', Date.now()) } catch (e) {} };
  const WHY = [['sun', 'why1'], ['nosig', 'why2'], ['church', 'why3']], invite = () => home || asked() ? '' : `<aside class="inv"><img src="img/app-icon.png" alt="" width="56" height="56"><h3>${pair('invite')}</h3><p>${pair('invite2')}</p><ul>${WHY.map(w => `<li><i>${ICON[w[0]]}</i><span>${pair(w[1])}</span></li>`).join('')}</ul><button type="button" class="gold" data-go="keep"><b>${pair('keep')}</b></button><button type="button" class="soft" data-go="notnow">${pair('notnow')}</button></aside>`;
  const long = () => pair([big(date.toLocaleDateString('es-US', { weekday: 'long', day: 'numeric', month: 'long' })), date.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })]);
  const view = () => (nth(new Date()) !== nth(date) && put(), `<div class="bar0"><span>${long()}</span><button type="button" class="ring" data-go="close">${ICON.close}<span class="sr">${pair('close')}</span></button></div><div class="sc"><div class="v1"><small>${pair('peace')}</small><p class="${size(es() ? row.es : row.en)}">${pair([row.es, row.en])}</p><cite>${pair(row.r)}, ${pair('bibles')}</cite><div class="two2"><button type="button" class="thin" data-go="chapter">${ICON.bible}${pair('chapter')}</button><button type="button" class="thin" data-go="sendday">${ICON.share}${pair('pass')}</button></div><div class="tools"><button type="button" class="thin" data-go="memory" data-verse="today">${ICON.memory}${pair('learnit')}</button></div></div>${invite()}</div>`);
  const words = () => `“${es() ? row.es : row.en}” ${row.r[es() ? 0 : 1]}`;
  return { ready, view, words, later, now: () => row };
})();
