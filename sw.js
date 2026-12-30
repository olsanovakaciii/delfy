// Offline režim: stránka se uloží do mezipaměti, nové verze se načtou při dalším spuštění.
const C = 'planovac-v67';
const FILES = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icons/delfy-32.png', 'icons/delfy-192.png', 'icons/logo-ruzove.svg', 'icons/logo.svg', 'cloud.js', 'prefs.js', 'vzory.js', 'partak.js', 'knihy.js', 'fonts/great-vibes-latin-400-normal.woff2', 'fonts/archivo-latin-700-normal.woff2', 'fonts/inter-latin-400-normal.woff2', 'fonts/inter-latin-600-normal.woff2', 'fonts/archivo-latin-ext-700-normal.woff2', 'fonts/inter-latin-ext-400-normal.woff2', 'fonts/inter-latin-ext-600-normal.woff2', 'fonts/great-vibes-latin-ext-400-normal.woff2', 'fonts/playfair-display-latin-600-normal.woff2', 'fonts/playfair-display-latin-ext-600-normal.woff2', 'fonts/playfair-display-latin-500-italic.woff2', 'fonts/playfair-display-latin-ext-500-italic.woff2', 'fonts/lexend-latin-400-normal.woff2', 'fonts/lexend-latin-ext-400-normal.woff2', 'fonts/lexend-latin-700-normal.woff2', 'fonts/lexend-latin-ext-700-normal.woff2',
  'studium/', 'studium/index.html', 'studium/app.js', 'studium/style.css', 'studium/data/data-rp.js', 'studium/data/data-mudn.js', 'studium/data/data-extra.js', 'studium/data/data-pribehy.js', 'studium/data/data-cisla.js', 'studium/hry.js',
  'studium/data/data-tp.js', 'studium/data/data-uvp.js', 'studium/data/data-osp.js', 'studium/data/data-doplnky.js', 'studium/data/data-uvp-zk.js', 'studium/data/skripta-uvp.json', 'studium/data/data-tp-skripta.js', 'studium/data/skripta-tp.json', 'studium/skripta.js', 'studium/pomoc.js', 'studium/videa.js', 'studium/data/soubory.js', 'studium/data/data-pomucky.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.endsWith('supabase.co')) return;
  // vlastní soubory vždy ověřit na serveru, ať se změny ukážou hned
  e.respondWith((u.origin === location.origin ? fetch(e.request, { cache: 'no-cache' }) : fetch(e.request)).then(r => { if (r.ok) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request)));
});
