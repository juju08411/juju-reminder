// 讓 App 可以「加入主畫面」，並在網路慢的時候先顯示畫面。
// 一律先抓最新版，抓不到才用存起來的舊版，所以更新後重新打開就是新版。
const CACHE = 'juju-v7';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'live.js', 'card.js', 'config.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;   // 雲端資料不存
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })   // 每次都跟伺服器確認是不是最新版
      .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request))
  );
});
