/* The copy of the site on the phone, so it opens without signal. Its name is the version number in church.js:
   raise that number and every phone fetches the new files the next time it opens the page. Nothing in this file needs to change.
   The text of the Bible (the folder b) has a copy of its own, which a new version leaves alone. bible.js gives its name and fills it.
   So have the 3D products and pictures of the store: they are kept when somebody opens it. After a change to goods.bin, prints or pics in the folder store, raise the number in STORE. */
importScripts('church.js', 'bible.js');
const STORE = 'store-1', NAME = 'church-' + CHURCH.version, FILES = ["./", "base.js", "bible.css", "bible.js", "church.js", "clouds.js", "daily.json", "day.js", "dove.js", "dust.js", "fonts.css", "globe.js", "gold-dust.js", "helpers.js", "icons.js", "img/app-icon.png", "img/land-sdf.webp", "img/land.png", "img/logo-header.svg", "img/planet.webp", "img/puffs.webp", "img/share.jpg", "intro16.js", "menu.js", "moves.js", "page.js", "reader.js", "room.js", "shelf.js", "site.css", "stage.js", "store/shapes.js", "store/store.css", "store/store.js", "store/things.js", "three.min.js", "way.js", "words.js", "world.js"];

self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))).then(() => CHURCH.zelleCode && c.add(new Request(CHURCH.zelleCode, { cache: 'reload' })).catch(() => {}))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(all => Promise.all(all.filter(n => n.startsWith('church-') && n !== NAME || n.startsWith('bible-') && n !== BIBLE.copy || n.startsWith('store-') && n !== STORE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope) || q.headers.has('range')) return;
  const own = /\/b\/[a-z]+\d+\.json$/.test(u.pathname) ? BIBLE.copy : /\/store\/(goods\.bin$|prints\/|pics\/)/.test(u.pathname) ? STORE : '';
  if (own) return e.respondWith(caches.open(own).then(async c => await c.match(q, { ignoreSearch: true }) || fetch(q).then(r => { if (r.ok) c.put(q, r.clone()).catch(() => {}); return r })));
  const page = q.mode === 'navigate' && !/\.[a-z0-9]+$/i.test(u.pathname.replace(/index\.html$/, ''));
  e.respondWith(caches.open(NAME).then(async c => {
    const have = await c.match(page ? './' : q, { ignoreSearch: true }); if (have) return have;
    const got = await fetch(q); if (got.ok && /\.(webp|png|jpg|svg|ico|webmanifest)$/.test(u.pathname)) c.put(q, got.clone()); return got;
  }));
});
