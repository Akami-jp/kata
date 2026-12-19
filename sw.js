// 公開ファイルを更新するときはキャッシュのバージョンも上げる。
const prefix = 'kata:' + self.registration.scope + ':';
const cacheName = prefix + 'v2.3';
const files = ['index.html','style.css','app.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const urls = files.map(path => new URL(path, self.registration.scope).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(urls.map(url => new Request(url, {cache:'reload'})))
  ));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  const target = url.href === self.registration.scope ? urls[0] : url.href;
  if (!urls.includes(target)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(target) || fetch(event.request);
  })());
});



