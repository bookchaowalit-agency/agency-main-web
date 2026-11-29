// Service worker for the installable app (PWA).
// - Network-first: pages and offers.json always come from the network while online (offers.json past the
//   HTTP cache too); the cached copy is only a fallback when the phone is offline.
// - Install also caches the CSS/JS the pricing page links, so the app opens styled when offline.
// - Cross-origin requests (Stripe checkout, LINE, Telegram) are never touched.
// sw-version.js carries the build id (scripts/write-sw-version.mjs), so each deploy is a new cache.
importScripts('/sw-version.js');
const CACHE = `agency-app-v6-${self.SW_BUILD || 'dev'}`;
const PAGES = ['/pricing/', '/terms/', '/app/'];
const PRECACHE = [...PAGES, '/offers.json', '/icons/icon-192.png'];

async function precache() {
  const cache = await caches.open(CACHE);
  await cache.addAll(PRECACHE);
  // Every cached page links its own chunks, so collect them from all of them.
  const pages = await Promise.all(PAGES.map(async (page) => (await cache.match(page))?.text() ?? ''));
  // Inline RSC data escapes quotes (\"), so a match can end in a backslash: drop it before de-duplicating.
  const found = pages.join('\n').match(/\/_next\/static\/[^"'\s)\\]+/g) ?? [];
  const assets = [...new Set(found)];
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

// Pages are cached under their path without the query string, so /pricing/?source=pwa and /pricing/
// share one entry and the newest copy is the one used offline.
// /app and /app/ are the same page (static export uses trailing slashes), so the key always ends in /.
const pageKey = (url) => url.origin + (url.pathname.endsWith('/') || url.pathname.includes('.') ? url.pathname : `${url.pathname}/`);

const offlinePage = () =>
  new Response(
    '<!doctype html><html lang="th"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<title>ออฟไลน์อยู่ · Solo Empire Group</title>'
      + '<body style="font-family:system-ui,sans-serif;max-width:32rem;margin:15vh auto;padding:0 20px;line-height:1.7;color:#1d1d1f">'
      + '<h1 style="font-size:1.6rem">ตอนนี้ออฟไลน์อยู่</h1>'
      + '<p>หน้านี้ยังเปิดไม่ได้จนกว่าจะต่ออินเทอร์เน็ต ถ้าเพิ่งชำระเงินบน Stripe และเห็นหน้ายืนยันแล้ว การชำระเงินสำเร็จแล้ว ไม่ต้องจ่ายซ้ำ ใบเสร็จจะส่งไปทางอีเมล</p>'
      + '<p><a href="/pricing/" style="color:#0066cc">ดูแพ็กเกจ (ฉบับที่บันทึกไว้)</a></p></body></html>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const navigate = request.mode === 'navigate';
  const isOffers = url.pathname === '/offers.json';
  event.respondWith(
    // Navigations go out as the browser's own request, so redirects (/app → /app/) reach the browser
    // intact; offers.json (never redirected) is revalidated past the HTTP cache so prices are current.
    (isOffers ? fetch(request.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(request))
      .then((response) => {
        if (response.ok && !response.redirected && (navigate || isOffers || url.pathname.startsWith('/_next/static/'))) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then((cache) => cache.put(navigate ? pageKey(url) : request, copy)));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(navigate ? pageKey(url) : request);
        if (cached) return cached;
        // A page we never cached (e.g. /thank-you/ after paying on Stripe): say we are offline instead of
        // showing /pricing/ under its URL, which could look like the payment did not go through.
        return navigate ? offlinePage() : Response.error();
      }),
  );
});
