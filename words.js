/* Every word of the menus and the screens, [Spanish, English], and the first thing that runs: it puts the church's details on the page. */
const DRAFT = document.documentElement.hasAttribute('data-draft'), SITE = CHURCH.site.replace(/^https?:\/\/|\/$/g, '');
const WORDS = {
  home: ['Inicio', 'Home'], visit: ['Visítanos', 'Visit'], sermons: ['Prédicas', 'Sermons'], pdfs: ['Prédicas en PDF', 'Sermon PDFs'], memory: ['Memoriza', 'Memorize'], events: ['Eventos', 'Events'], give: ['Ofrendar', 'Give'], shop: ['Tienda', 'Shop'], contact: ['Oración y contacto', 'Prayer and contact'], app: ['App en tu teléfono', 'App on your phone'],
  menu: ['Menú', 'Menu'], close: ['Cerrar', 'Close'], ask: ['¿Oramos<br>por ti?', 'Can we pray<br>for you?'], reach: ['Contacto', 'Contact'], sample: ['Ejemplo', 'Sample'],
  directions: ['Cómo llegar', 'Directions'], call: ['Llámanos', 'Call us'], whatsapp: ['WhatsApp', 'WhatsApp'], pray: ['Pide oración', 'Ask for prayer'], share: ['Comparte', 'Share'],
  watch: ['Ver', 'Watch'], week: ['Cada semana', 'Every week'], soon: ['Próximos eventos', 'Coming up'], allvid: ['Todas las prédicas en YouTube', 'All sermons on YouTube'], channel: ['Las prédicas están en nuestro canal de YouTube.', 'Our sermons are on our YouTube channel.'],
  pdftext: ['Descarga la prédica para leerla, imprimirla o compartirla.', 'Download the sermon to read it, print it or pass it on.'], pdfes: ['Español', 'Spanish'], pdfen: ['Inglés', 'English'],
  givetext: ['Tu ofrenda se hace en la página segura de una compañía de pagos. En este sitio no se cobra nada.', 'Your gift is made on the secure page of a payment company. Nothing is charged on this site.'], givebtn: ['Ofrendar en línea', 'Give online'], zelle: ['Ofrendar con Zelle', 'Give with Zelle'], zellecode: ['Código QR de Zelle para ofrendar', 'Zelle QR code for giving'],
  shoptext: ['Camisetas y más con el logo de la iglesia. La compra se hace en una tienda en línea.', 'T-shirts and more with the church’s logo. You buy them in an online store.'], shopbtn: ['Abrir la tienda', 'Open the store'],
  sharetitle: ['Comparte la iglesia', 'Share the church'], sharetext: ['Esto es lo que ven tus amigos cuando les mandas el enlace.', 'This is what your friends see when you send them the link.'], send: ['Mandar el enlace', 'Send the link'], copy: ['Copiar el enlace', 'Copy the link'], copied: ['Enlace copiado. Pégalo en un mensaje.', 'Link copied. Paste it into a message.'], nocopy: [`No se pudo copiar. El enlace es ${SITE}`, `Could not copy it. The link is ${SITE}`],
  apptext: ['Pon la iglesia en la pantalla de inicio de tu teléfono. Se abre con un toque, como una app.', 'Put the church on your phone’s Home Screen. It opens with one tap, like an app.'], appname: ['Mensaje de Vida', 'Message of Life'],
  nosignal: ['Sin conexión. Los horarios, la dirección y el contacto siguen aquí.', 'You are offline. The times, the address and the contacts are still here.'], needsignal: ['Esto necesita conexión a internet.', 'This needs an internet connection.'],
  nowa: ['Aquí se abre WhatsApp. Falta el número de la iglesia.', 'This opens WhatsApp. The church’s number is still missing.'], nogive: ['Aquí se abre la página de la compañía de pagos. Falta el enlace.', 'This opens the payment company’s page. The link is still missing.'], noshop: ['Aquí se abre la tienda en línea. Falta el enlace.', 'This opens the online store. The link is still missing.'], nosample: ['Esto es solo un ejemplo.', 'This is only a sample.']
};
const pair = k => { const v = typeof k === 'string' && WORDS[k] || k, [es, en] = Array.isArray(v) ? v : typeof v === 'string' ? [v] : v ? [v.es || v.en || '', v.en] : ['']; return !en ? `<span lang="es">${es}</span>` : es === en ? es : `<span class="t" lang="es">${es}</span><span class="t" lang="en">${en}</span>` };
const join = (...a) => a.filter(Boolean).join(', '), TOWN = join(CHURCH.city, join(CHURCH.state) + (CHURCH.zip ? ' ' + CHURCH.zip : ''));
const LINKS = { directions: 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(join(CHURCH.street, TOWN)), call: CHURCH.phone && 'tel:' + CHURCH.phone.replace(/[^+\d]/g, ''), pray: CHURCH.prayer && 'mailto:' + CHURCH.prayer, youtube: CHURCH.youtube, whatsapp: CHURCH.whatsapp, give: CHURCH.give, shop: CHURCH.shop };
/* the services as one sentence: 'Domingo 10:30 AM y miércoles 7:00 PM' */
const WEEK = CHURCH.services.filter(s => s.day && s.time), when = (l, i = l === 'es' ? 0 : 1) => WEEK.map((s, n) => `${n && !i ? s.day.es.toLowerCase() : s.day[l] || s.day.es} ${s.time.replace(' ', '\u00a0')}`).join(', ').replace(/, ([^,]*)$/, [' y $1', ' and $1'][i]);
{
  const tie = v => v.replace(/ (?=\S+$)/, '\u00a0'), set = (n, kids) => n.replaceChildren(...kids), a = (href, text) => Object.assign(document.createElement('a'), { href, textContent: text, rel: 'noopener' }), row = n => n.closest('[data-row]') || n.closest('.facts div');
  document.querySelectorAll('[data-f]').forEach(n => { const k = n.dataset.f, v = CHURCH[k];
    if (k === 'when') return void (n.innerHTML = pair([when('es'), when('en')]));
    if (k === 'place') return void (n.textContent = tie(join(CHURCH.street, CHURCH.city, CHURCH.state)));
    if (k === 'address') { const l = a(LINKS.directions, CHURCH.street); if (CHURCH.street) l.append(document.createElement('br')); l.append(tie(TOWN)); return set(n, [l]) }
    if (!v) { const r = row(n); if (r) r.hidden = true; return } if (k === 'phone') set(n, [a(LINKS.call, v)]); else if (k === 'info' || k === 'pastor' || k === 'prayer') set(n, [a('mailto:' + v, v)]); else n.textContent = v });
  document.querySelectorAll('[data-week]').forEach(n => n.insertAdjacentHTML('afterbegin', WEEK.map(s => `<div><dt>${pair(s.day)}</dt><dd>${s.time.replace(' ', '\u00a0')}</dd></div>`).join('')));
  document.querySelectorAll('[data-h]').forEach(n => { const u = LINKS[n.dataset.h]; if (u) n.href = u; else row(n) ? row(n).hidden = true : n.hidden = true });
}
