// Service worker for the installable app (PWA).
// - Pages and offers.json are network-first and revalidated (cache: 'no-cache'), so prices are never stale
//   while online; the cached copy is only a fallback when the phone is offline.
// - Install also caches the CSS/JS the pricing page links, so the app opens styled when offline.
// - Cross-origin requests (Stripe checkout, LINE, Telegram) are never touched.
const CACHE = 'agency-app-v2';
const PAGES = ['/pricing/', '/terms/', '/app/'];
const PRECACHE = [...PAGES, '/offers.json', '/icons/icon-192.png'];

async function precache() {
  const cache = await caches.open(CACHE);
  await cache.addAll(PRECACHE);
  const html = await (await cache.match('/pricing/'))?.text();
  const assets = [...new Set(html?.match(/\/_next\/static\/[^"'\s)]+/g) ?? [])];
  await Promise.all(assets.map((asset) => cache.add(asset).catch(() => undefined)));
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

const isFresh = (request, url) => request.mode === 'navigate' || url.pathname === '/offers.json';

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const fresh = isFresh(request, url);
  event.respondWith(
    // A navigate-mode Request cannot be cloned with new options, so fresh GETs are re-issued by URL.
    (fresh ? fetch(request.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(request))
      .then((response) => {
        if (response.ok && (fresh || url.pathname.startsWith('/_next/static/'))) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => {
        // Shortcuts add ?source=…, so match pages without the query string.
        const cached = await caches.match(request, { ignoreSearch: request.mode === 'navigate' });
        const fallback = cached ?? (request.mode === 'navigate' ? await caches.match('/pricing/') : undefined);
        return fallback ?? Response.error();
      }),
  );
});
