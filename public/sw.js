// Service worker for the installable app (PWA). Pages and offers.json are network-first, so prices are
// never served stale while online; the cached copy is only a fallback when the phone is offline.
// Cross-origin requests (Stripe checkout, LINE, Telegram) are never touched.
const CACHE = 'agency-app-v1';
const PRECACHE = ['/pricing/', '/terms/', '/app/', '/offers.json', '/icons/icon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok && (request.mode === 'navigate' || url.pathname === '/offers.json' || url.pathname.startsWith('/_next/static/'))) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => {
        const cached = (await caches.match(request)) ?? (request.mode === 'navigate' ? await caches.match('/pricing/') : undefined);
        return cached ?? Response.error();
      }),
  );
});
