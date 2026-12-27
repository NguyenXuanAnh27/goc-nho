/* Service worker: ưu tiên mạng, mất mạng thì dùng bản đã lưu. Đổi VERSION khi thêm/bớt file. */
const VERSION = 'goc-nho-v3';
const ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'css/tailwind.css', 'vendor/supabase.js',
  'js/config.js', 'js/records.js', 'js/photos.js', 'js/sync.js', 'js/app.js', 'js/features.js', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('goc-nho-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));

const save = (req, res) => { if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return res; };

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.origin === location.origin) {
    e.respondWith(fetch(req).then(res => save(req, res)).catch(() => caches.open(VERSION).then(c => c.match(req, { ignoreSearch: true }).then(r => r || c.match('index.html')))));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => save(req, res))));
  }
  // Request tới Supabase đi thẳng ra mạng, không cache.
});
