/* The copy of the site on the phone, so it opens without signal. Its name is the version number in church.js:
   raise that number and every phone fetches the new files the next time it opens the page. Nothing in this file needs to change.
   The text of the Bible (the folder b) has a copy of its own, which a new version leaves alone. bible.js gives its name and fills it. */
importScripts('church.js', 'bible.js');
const NAME = 'church-' + CHURCH.version, FILES = ["./", "base.js", "bible.css", "bible.js", "church.js", "clouds.js", "daily.json", "day.js", "dove.js", "dust.js", "fonts.css", "globe.js", "gold-dust.js", "helpers.js", "icons.js", "img/app-icon.png", "img/land-sdf.webp", "img/land.png", "img/logo-header.svg", "img/planet.webp", "img/puffs.webp", "img/share.jpg", "intro16.js", "map.js", "map.json", "menu.js", "moves.js", "page.js", "pdf.js", "reader.js", "room.js", "shelf.js", "site.css", "stage.js", "three.min.js", "way.js", "words.js", "world.js"];

self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))).then(() => Promise.all([CHURCH.zelleCode, CHURCH.leader && CHURCH.leader.photo].filter(Boolean).map(f => c.add(new Request(f, { cache: 'reload' })).catch(() => {}))))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(all => Promise.all(all.filter(n => n.startsWith('church-') && n !== NAME || n.startsWith('bible-') && n !== BIBLE.copy).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope) || q.headers.has('range')) return;
  if (/\/b\/[a-z]+\d+\.json$/.test(u.pathname)) return e.respondWith(caches.open(BIBLE.copy).then(async c => await c.match(q, { ignoreSearch: true }) || fetch(q, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(q, r.clone()).catch(() => {}); return r })));
  const page = q.mode === 'navigate' && !/\.[a-z0-9]+$/i.test(u.pathname.replace(/index\.html$/, ''));
  e.respondWith(caches.open(NAME).then(async c => {
    const have = await c.match(page ? './' : q, { ignoreSearch: true }); if (have) return have;
    const got = await fetch(q); if (got.ok && /\.(webp|png|jpg|svg|ico|webmanifest|pdf)$/.test(u.pathname)) c.put(q, got.clone()); return got;
  }));
});
