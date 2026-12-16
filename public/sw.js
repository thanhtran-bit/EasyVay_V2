// Trang luôn lấy bản mới nhất khi có mạng; mất mạng thì dùng bản đã lưu.
const CACHE = 'easyvay-v2';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  const store = (res) => {
    if (res.ok) {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy)));
    }
    return res;
  };
  // File trong /assets/ có mã băm trong tên nên không bao giờ đổi nội dung.
  if (new URL(request.url).pathname.startsWith('/assets/')) {
    e.respondWith(caches.match(request).then((hit) => hit || fetch(request).then(store)));
  } else {
    e.respondWith(fetch(request).then(store).catch(() => caches.match(request).then((hit) => hit || caches.match('/'))));
  }
});
