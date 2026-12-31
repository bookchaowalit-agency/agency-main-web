import { existsSync, readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import AppPage, { metadata as appMeta } from '@/app/app/page';
import sitemap from '@/app/sitemap';
import { LINE_OA_URL, TELEGRAM_BOT_URL } from '@/lib/channels';
import { isStandalone, listenForInstallPrompt, registerServiceWorker, runInstallPrompt, subscribeStandalone, type InstallPrompt, type WindowLike } from '@/lib/pwa';
import { InstallAppButton } from '@/components/install-app-button';
import { PwaRegister } from '@/components/pwa-register';
import { runInNewContext } from 'node:vm';

const manifest = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));
const strip = (html: string) => html.replace(/<!-- -->/g, '');

describe('installable app (PWA)', () => {
  it('manifest is installable: standalone, opens on /pricing, 192 + 512 + maskable icons that exist', () => {
    expect(manifest.display).toBe('standalone');
    expect(manifest.start_url).toMatch(/^\/pricing\//);
    expect(manifest.scope).toBe('/');
    const sizes = manifest.icons.map((i: { sizes: string }) => i.sizes);
    expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']));
    expect(manifest.icons.some((i: { purpose: string }) => i.purpose === 'maskable')).toBe(true);
    for (const icon of manifest.icons) expect(existsSync(`public${icon.src}`), icon.src).toBe(true);
    expect(existsSync('public/icons/apple-touch-icon.png')).toBe(true);
  });

  // app/layout.tsx cannot be imported under Vitest (next/font), so its source is checked instead.
  it('layout links the manifest, Apple web-app meta, the theme colour and registers the worker', () => {
    const layout = readFileSync('app/layout.tsx', 'utf8');
    expect(layout).toContain("manifest: '/manifest.webmanifest'");
    expect(layout).toContain('appleWebApp: { capable: true');
    expect(layout).toContain(`themeColor: '${manifest.theme_color}'`);
    expect(layout).toContain('<PwaRegister />');
  });


  it('/app page shows iPhone and Android steps and the LINE / Telegram channels; listed in the sitemap', () => {
    const html = strip(renderToString(<AppPage />));
    expect(html).toContain('เพิ่มไปยังหน้าจอโฮม');
    expect(html).toContain('Android (Chrome)');
    expect(html).toContain(`href="${LINE_OA_URL}"`);
    expect(html).toContain(`href="${TELEGRAM_BOT_URL}"`);
    expect(appMeta.title).toBe('แอปบนมือถือ');
    const urls = sitemap().map((e) => e.url);
    if (urls.length) expect(urls.some((u) => u.endsWith('/app'))).toBe(true);
  });
});

// --- lib/pwa.ts ---------------------------------------------------------------------------------

function fakeWindow(standalone = false) {
  const listeners = new Map<string, Set<(e: Event) => void>>();
  const mq = new Set<() => void>();
  const win: WindowLike = {
    matchMedia: () => ({ matches: standalone, addEventListener: (_t, f) => mq.add(f), removeEventListener: (_t, f) => mq.delete(f) }),
    addEventListener: (t, f) => { if (!listeners.has(t)) listeners.set(t, new Set()); listeners.get(t)!.add(f); },
    removeEventListener: (t, f) => listeners.get(t)?.delete(f),
  };
  const fire = (t: string, e: Event) => listeners.get(t)?.forEach((f) => f(e));
  return { win, fire, listeners, mq };
}

describe('lib/pwa', () => {
  it('registers the worker only in production and only where supported', () => {
    const calls: string[] = [];
    const opts: unknown[] = [];
    const nav = { serviceWorker: { register: async (u: string, o?: unknown) => { calls.push(u); opts.push(o); } } };
    expect(registerServiceWorker(nav, 'development')).toBe(false);
    expect(registerServiceWorker(undefined, 'production')).toBe(false);
    expect(registerServiceWorker({}, 'production')).toBe(false);
    expect(registerServiceWorker(nav, 'production')).toBe(true);
    expect(calls).toEqual(['/sw.js']);
    expect(opts).toEqual([{ updateViaCache: 'none' }]); // the per-build sw-version.js is checked past the HTTP cache
    expect(registerServiceWorker({ serviceWorker: { register: () => Promise.reject(new Error('blocked')) } }, 'production')).toBe(true);
  });

  it('standalone subscription listens to display-mode and appinstalled, and cleans up', () => {
    const { win, fire, listeners, mq } = fakeWindow(true);
    let changes = 0;
    const off = subscribeStandalone(win, () => { changes++; });
    expect(isStandalone(win)).toBe(true);
    fire('appinstalled', new Event('appinstalled'));
    expect(changes).toBe(1);
    expect(mq.size).toBe(1);
    off();
    expect(mq.size).toBe(0);
    expect(listeners.get('appinstalled')!.size).toBe(0);
  });

  it('keeps the install prompt for our button and runs it', async () => {
    const { win, fire, listeners } = fakeWindow();
    let got: InstallPrompt | null = null;
    const off = listenForInstallPrompt(win, (e) => { got = e; });
    let prevented = false;
    const event = Object.assign(new Event('beforeinstallprompt'), {
      prompt: async () => undefined, userChoice: Promise.resolve({ outcome: 'accepted' }),
    }) as InstallPrompt;
    event.preventDefault = () => { prevented = true; };
    fire('beforeinstallprompt', event);
    expect(prevented).toBe(true);
    expect(got).toBe(event);
    expect(await runInstallPrompt(event)).toBe('accepted');
    off();
    expect(listeners.get('beforeinstallprompt')!.size).toBe(0);
  });

  it('components render nothing on the server (no install prompt yet, not standalone)', () => {
    expect(renderToString(<PwaRegister />)).toBe('');
    expect(renderToString(<InstallAppButton />)).toBe('');
  });
});

// --- public/sw.js, run in a sandbox with fake caches and fetch ------------------------------------

const timeoutCap = { ms: 60_000 };

function loadWorker(network: (url: string, init?: RequestInit) => Promise<Response>) {
  const store = new Map<string, Response>();
  const handlers: Record<string, (e: unknown) => void> = {};
  const key = (r: string | Request) => new URL(typeof r === 'string' ? r : r.url, 'https://agency.test').pathname;
  const cache = {
    addAll: async (urls: string[]) => { for (const u of urls) store.set(key(u), await network(`https://agency.test${u}`)); },
    add: async (u: string) => { store.set(key(u), await network(`https://agency.test${u}`)); },
    match: async (r: string | Request) => store.get(key(r))?.clone(),
    put: async (r: Request, res: Response) => { store.set(key(r), res); },
  };
  const fetched: { url: string; cache?: string; asRequest?: boolean }[] = [];
  const imported: string[] = [];
  const sandbox = {
    self: { location: { origin: 'https://agency.test' }, addEventListener: (t: string, f: (e: unknown) => void) => { handlers[t] = f; }, skipWaiting: async () => undefined, clients: { claim: async () => undefined } },
    caches: { open: async () => cache, keys: async () => ['agency-app-v1', 'agency-app-v2'], delete: async () => true, match: async (r: string | Request) => store.get(key(r))?.clone() },
    fetch: (input: string | Request, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.url;
      fetched.push({ url, cache: init?.cache, asRequest: typeof input !== 'string' });
      return network(url, init);
    },
    URL, Request, Response, Set, Promise, Error,
    setTimeout: (f: () => void, ms: number) => setTimeout(f, Math.min(ms, timeoutCap.ms)),
    importScripts: (url: string) => { imported.push(url); (sandbox.self as Record<string, unknown>).SW_BUILD = 'b123'; },
  };
  runInNewContext(readFileSync('public/sw.js', 'utf8'), sandbox);
  return { handlers, store, fetched, imported };
}

async function dispatchFetch(handlers: Record<string, (e: unknown) => void>, request: { url: string; method?: string; mode?: string }) {
  let response: Promise<Response> | undefined;
  handlers.fetch({ request: { method: 'GET', mode: 'cors', ...request }, respondWith: (p: Promise<Response>) => { response = p; }, waitUntil: () => undefined });
  return response;
}

describe('public/sw.js', () => {
  // The second chunk is written the way the static export's inline RSC data writes it: \"...\"
  const html = '<link href="/_next/static/css/a.css"><script>self.__next_f.push([1,"[\\"/_next/static/chunks/b.js\\"]"])</script>';
  const online = async (url: string) => new Response(url.endsWith('/pricing/') ? html : 'ok', { status: 200 });

  it('install caches the pages, offers.json and the CSS/JS the pricing page links', async () => {
    const { handlers, store } = loadWorker(online);
    let done: Promise<unknown> | undefined;
    handlers.install({ waitUntil: (p: Promise<unknown>) => { done = p; } });
    await done;
    for (const k of ['/pricing/', '/terms/', '/app/', '/offers.json', '/_next/static/css/a.css', '/_next/static/chunks/b.js']) expect(store.has(k), k).toBe(true);
    expect([...store.keys()].some((k) => k.includes('\\')), 'no backslash URLs').toBe(false);
    let activated: Promise<unknown> | undefined;
    handlers.activate({ waitUntil: (p: Promise<unknown>) => { activated = p; } });
    await activated;
  });

  it('install fails (old worker stays) if a CSS/JS chunk of /pricing/ cannot be cached', async () => {
    const { handlers } = loadWorker(async (url) => (url.endsWith('/_next/static/chunks/b.js') ? Promise.reject(new TypeError('404')) : online(url)));
    let done: Promise<unknown> | undefined;
    handlers.install({ waitUntil: (p: Promise<unknown>) => { done = p; } });
    await expect(done).rejects.toBeTruthy();
  });

  it('a page whose body stalls after the headers also falls back to the cache', async () => {
    let stall = false;
    const stalled = () => new Response(new ReadableStream({ start() { /* never enqueues or closes */ } }), { status: 200 });
    const { handlers } = loadWorker(async (url) => (stall && url.endsWith('/pricing/') ? stalled() : online(url)));
    let done: Promise<unknown> | undefined;
    handlers.install({ waitUntil: (p: Promise<unknown>) => { done = p; } });
    await done;
    stall = true;
    timeoutCap.ms = 20;
    try {
      const res = await (await dispatchFetch(handlers, { url: 'https://agency.test/pricing/', mode: 'navigate' }))!;
      expect(await res.text()).toBe(html);
    } finally {
      timeoutCap.ms = 60_000;
    }
  });

  it('reloads are rate-limited per tab so a cache-served page cannot loop', async () => {
    const { guardedReload, RELOAD_GUARD_MS } = await import('@/lib/pwa');
    const store = new Map<string, string>();
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); } };
    let reloads = 0;
    expect(guardedReload(storage, 1_000_000, () => { reloads += 1; })).toBe(true);
    expect(guardedReload(storage, 1_000_000 + 5_000, () => { reloads += 1; })).toBe(false);
    expect(guardedReload(storage, 1_000_000 + RELOAD_GUARD_MS, () => { reloads += 1; })).toBe(true);
    expect(reloads).toBe(2);
    const blocked = { getItem: () => { throw new Error('blocked'); }, setItem: () => undefined };
    // No usable storage: a reload could not remember itself, so none happens (no loop).
    expect(guardedReload(blocked, 0, () => { reloads += 1; })).toBe(false);
    expect(guardedReload(null, 0, () => { reloads += 1; })).toBe(false);
    expect(reloads).toBe(2);
  });

  it('build files are served from the cache first; a page that arrives after the timeout still refreshes the cache', async () => {
    let slow = false;
    let release: (() => void) | undefined;
    const { handlers, store, fetched } = loadWorker(async (url) => {
      if (slow && url.endsWith('/pricing/')) {
        await new Promise<void>((r) => { release = r; });
        return new Response('fresh page', { status: 200 });
      }
      return online(url);
    });
    let done: Promise<unknown> | undefined;
    handlers.install({ waitUntil: (p: Promise<unknown>) => { done = p; } });
    await done;
    const before = fetched.length;
    const css = await (await dispatchFetch(handlers, { url: 'https://agency.test/_next/static/css/a.css' }))!;
    expect(await css.text()).toBe('ok');
    slow = true;
    timeoutCap.ms = 20;
    try {
      const res = await (await dispatchFetch(handlers, { url: 'https://agency.test/pricing/', mode: 'navigate' }))!;
      expect(await res.text()).toBe(html); // the cached page, served after the timeout
      release!();
      await new Promise((r) => setTimeout(r, 30));
      expect(await store.get('/pricing/')!.clone().text()).toBe('fresh page'); // the late answer refreshed the cache
    } finally {
      timeoutCap.ms = 60_000;
    }
    expect(fetched.slice(before, before + 1).some((f) => f.url.endsWith('/a.css'))).toBe(true); // still revalidated in the background
  });

  it('a hanging network falls back to the cached page after the timeout', async () => {
    let hang = false;
    const { handlers } = loadWorker(async (url) => (hang ? new Promise<Response>(() => {}) : online(url)));
    let done: Promise<unknown> | undefined;
    handlers.install({ waitUntil: (p: Promise<unknown>) => { done = p; } });
    await done;
    hang = true;
    timeoutCap.ms = 20; // the real wait is NAV_TIMEOUT_MS
    try {
      const res = await (await dispatchFetch(handlers, { url: 'https://agency.test/pricing/', mode: 'navigate' }))!;
      expect(await res.text()).toBe(html);
    } finally {
      timeoutCap.ms = 60_000;
    }
    expect(readFileSync('public/sw.js', 'utf8')).toContain('const NAV_TIMEOUT_MS = 6000;');
  });

  it('the freshness check (?fresh) never gets a cached answer: offline it fails instead of returning the cache', async () => {
    let offline = false;
    const { handlers, store } = loadWorker(async (url) => { if (offline) throw new TypeError('offline'); return online(url); });
    let done: Promise<unknown> | undefined;
    handlers.install({ waitUntil: (p: Promise<unknown>) => { done = p; } });
    await done;
    const ok = await (await dispatchFetch(handlers, { url: 'https://agency.test/offers.json?fresh=1' }))!;
    expect(ok.ok).toBe(true);
    offline = true;
    const res = await (await dispatchFetch(handlers, { url: 'https://agency.test/offers.json?fresh=1' }))!;
    expect(res.type).toBe('error');
    const plain = await (await dispatchFetch(handlers, { url: 'https://agency.test/offers.json' }))!;
    expect(plain.ok).toBe(true); // the ordinary request still falls back to the cache offline
    expect(store.has('/offers.json')).toBe(true);
    expect(readFileSync('lib/pwa.ts', 'utf8')).toContain("fetcher('/offers.json?fresh=1'");
  });

  it('the cache name carries the build stamp, so each deploy re-caches the offline pages and drops the old cache', async () => {
    const opened: string[] = [];
    const deleted: string[] = [];
    const { handlers, imported } = loadWorker(online);
    expect(imported).toEqual(['/sw-version.js']);
    expect(readFileSync('public/sw.js', 'utf8')).toContain("const CACHE = `agency-app-v11-${self.SW_BUILD || 'dev'}`;");
    // Re-run activate with spies on the cache list: anything not named for this build is deleted.
    const src = readFileSync('public/sw.js', 'utf8');
    const listeners: Record<string, (e: unknown) => void> = {};
    const box = {
      self: { location: { origin: 'https://agency.test' }, addEventListener: (t: string, f: (e: unknown) => void) => { listeners[t] = f; }, skipWaiting: async () => undefined, clients: { claim: async () => undefined } },
      caches: { open: async (n: string) => { opened.push(n); return { addAll: async () => undefined, match: async () => undefined, add: async () => undefined }; }, keys: async () => ['agency-app-v6-old', 'agency-app-v11-b456'], delete: async (k: string) => { deleted.push(k); return true; } },
      importScripts: () => { (box.self as Record<string, unknown>).SW_BUILD = 'b456'; },
      URL, Request, Response, Set, Promise,
    };
    runInNewContext(src, box);
    let done: Promise<unknown> | undefined;
    listeners.activate({ waitUntil: (p: Promise<unknown>) => { done = p; } });
    await done;
    expect(deleted).toEqual(['agency-app-v6-old']);
    expect(handlers.fetch).toBeTypeOf('function');
    // The stamp is written by next.config.ts on every build, from the commit the host builds.
    const { buildStamp, swVersionSource } = await import('@/lib/sw-stamp');
    expect(buildStamp({ VERCEL_DEPLOYMENT_ID: 'dpl_AbC123xyz', VERCEL_GIT_COMMIT_SHA: 'a346cfd0fe13f0ab' })).toBe('AbC123xyz'); // per deploy
    expect(buildStamp({ VERCEL_GIT_COMMIT_SHA: 'a346cfd0fe13f0ab' })).toBe('a346cfd0fe13f0ab');
    expect(buildStamp({ GITHUB_SHA: 'abc123' })).toBe('abc123');
    expect(buildStamp({}, () => '18f1f1e19b1d39b5aa\n')).toBe('18f1f1e19b1d39b5');
    // Without git or a commit env, the build time still makes every build a new stamp.
    expect(buildStamp({}, () => { throw new Error('no git'); }, () => 1_000_000)).toBe(`t${(1_000_000).toString(36)}`);
    expect(buildStamp({}, () => { throw new Error('no git'); }, () => 2_000_000)).not.toBe(buildStamp({}, () => { throw new Error('no git'); }, () => 1_000_000));
    expect(buildStamp({ VERCEL_GIT_COMMIT_SHA: "x'; alert(1)//" }, undefined, () => 5)).toBe('t5');
    expect(swVersionSource('abc')).toContain("self.SW_BUILD = 'abc';");
    expect(readFileSync('next.config.ts', 'utf8')).toContain("writeSwVersion(fileURLToPath(new URL('./public/sw-version.js', import.meta.url)))");
    // offers.json is regenerated by every next build too, not only by npm's prebuild.
    expect(readFileSync('next.config.ts', 'utf8')).toContain("writeFileSync(fileURLToPath(new URL('./public/offers.json', import.meta.url)), offersJsonText(offersFeed()));");
  });

  it('leaves Stripe and POST alone; prices are fetched fresh (no-cache) while online', async () => {
    const { handlers, fetched } = loadWorker(online);
    expect(await dispatchFetch(handlers, { url: 'https://buy.stripe.com/x' })).toBeUndefined();
    expect(await dispatchFetch(handlers, { url: 'https://agency.test/pricing/', method: 'POST' })).toBeUndefined();
    const res = await dispatchFetch(handlers, { url: 'https://agency.test/offers.json' });
    expect((await res)!.status).toBe(200);
    expect(fetched.at(-1)).toEqual({ url: 'https://agency.test/offers.json', cache: 'no-cache', asRequest: false });
  });

  it('navigations are forwarded as the browser request (redirects intact) and redirected responses are not cached', async () => {
    const redirected = Object.assign(new Response('moved', { status: 200 }), {});
    Object.defineProperty(redirected, 'redirected', { value: true });
    const { handlers, fetched, store } = loadWorker(async (url) => (url.endsWith('/app') ? redirected : new Response('ok')));
    const res = await (await dispatchFetch(handlers, { url: 'https://agency.test/app', mode: 'navigate' }))!;
    expect(res.redirected).toBe(true);
    expect(fetched.at(-1)).toMatchObject({ url: 'https://agency.test/app', asRequest: true });
    expect(store.has('/app')).toBe(false);
  });

  it('offline: a shortcut URL with ?source= opens its own cached page; uncached pages get an offline notice, not /pricing/', async () => {
    let offline = false;
    const { handlers } = loadWorker(async (url) => { if (offline) throw new TypeError('offline'); return online(url); });
    let done: Promise<unknown> | undefined;
    handlers.install({ waitUntil: (p: Promise<unknown>) => { done = p; } });
    await done;
    offline = true;
    const terms = await (await dispatchFetch(handlers, { url: 'https://agency.test/terms/?source=pwa-shortcut', mode: 'navigate' }))!;
    expect(await terms.text()).toBe('ok');
    const thanks = await (await dispatchFetch(handlers, { url: 'https://agency.test/thank-you/', mode: 'navigate' }))!;
    expect(thanks.status).toBe(503);
    const notice = await thanks.text();
    expect(notice).toContain('ไม่ต้องจ่ายซ้ำ');
    expect(notice).not.toContain('buy.stripe.com');
    expect(notice).toContain('href="https://agency.test/thank-you/"'); // retry the same page (absolute, same origin)
    expect(notice).toContain('addEventListener("online"'); // and retry by itself once back online
    const odd = await (await dispatchFetch(handlers, { url: 'https://agency.test/x/?q=%22%3E%3Cscript%3E', mode: 'navigate' }))!;
    expect(await odd.text()).not.toContain('"><script>'); // the URL is escaped
    const slashes = await (await dispatchFetch(handlers, { url: 'https://agency.test//evil.example/x', mode: 'navigate' }))!;
    expect(await slashes.text()).toContain('href="https://agency.test//evil.example/x"'); // never a protocol-relative //evil link
    expect(notice).not.toBe(html);
    const missing = await (await dispatchFetch(handlers, { url: 'https://agency.test/_next/static/none.js' }))!;
    expect(missing.type).toBe('error');
  });
});

describe('public/sw.js offline keys', () => {
  it('/terms without the trailing slash opens the cached /terms/ page offline', async () => {
    let offline = false;
    const { handlers } = loadWorker(async (url) => { if (offline) throw new TypeError('offline'); return new Response(url.endsWith('/terms/') ? 'terms' : 'ok'); });
    let done: Promise<unknown> | undefined;
    handlers.install({ waitUntil: (p: Promise<unknown>) => { done = p; } });
    await done;
    offline = true;
    const res = await (await dispatchFetch(handlers, { url: 'https://agency.test/terms', mode: 'navigate' }))!;
    expect(await res.text()).toBe('terms');
  });
});

describe('stale prices after a pause', () => {
  function host() {
    const listeners: Record<string, ((e?: { persisted?: boolean }) => void)[]> = {};
    const on = (t: string, f: (e?: { persisted?: boolean }) => void) => { (listeners[t] ??= []).push(f); };
    const off = (t: string, f: (e?: { persisted?: boolean }) => void) => { listeners[t] = (listeners[t] ?? []).filter((x) => x !== f); };
    const win = { addEventListener: on, removeEventListener: off, document: { visibilityState: 'visible', addEventListener: on, removeEventListener: off } };
    const fire = (t: string, e?: { persisted?: boolean }) => (listeners[t] ?? []).forEach((f) => f(e));
    return { win: win as unknown as Parameters<typeof import("@/lib/pwa").reloadWhenStale>[0] & { document: { visibilityState: string } }, fire, listeners };
  }

  const settle = () => new Promise((r) => setTimeout(r, 0));

  it('a page restored from the back/forward cache reloads only when the offers changed', async () => {
    const { reloadWhenStale } = await import('@/lib/pwa');
    const { win, fire } = host();
    let reloads = 0;
    let online = true;
    let changed = false;
    reloadWhenStale(win, { reload: () => { reloads += 1; }, online: () => online, changed: async () => changed });
    await settle(); // the start check found no change
    expect(reloads).toBe(0);
    fire('pageshow', { persisted: false });
    fire('pageshow', { persisted: true }); // same offers: keep the open <details> / QR screen
    await settle();
    expect(reloads).toBe(0);
    changed = true;
    fire('pageshow', { persisted: true });
    await settle();
    expect(reloads).toBe(1);
    online = false; // offline: keep the restored page rather than reload into the offline notice
    fire('pageshow', { persisted: true });
    await settle();
    expect(reloads).toBe(1);
     // Back online after opening a cached page: check at once, reload only if the offers changed.
    online = true;
    fire('online');
    await settle();
    expect(reloads).toBe(2);
    changed = false;
    fire('online');
    await settle();
    expect(reloads).toBe(2);
  });

  it('offersChanged compares the live offers.json with the page stamp; missing stamp or errors = unchanged', async () => {
    const { offersChanged } = await import('@/lib/pwa');
    const { offersVersion, offersJsonText } = await import('@/lib/offers-version');
    const { offersFeed } = await import('@/lib/offers-feed');
    const live = readFileSync('public/offers.json', 'utf8');
    // The stamp the layout computes equals the hash of the committed file.
    expect(offersVersion(offersJsonText(offersFeed()))).toBe(offersVersion(live));
    const docWith = (v: string | null) => ({ querySelector: () => (v === null ? null : { getAttribute: () => v }) });
    const serve = (text: string, ok = true) => (async () => new Response(text, { status: ok ? 200 : 500 })) as unknown as typeof fetch;
    expect(await offersChanged(docWith(offersVersion(live)), serve(live), offersVersion)).toBe(false);
    expect(await offersChanged(docWith(offersVersion(live)), serve(live.replace('20000', '21000')), offersVersion)).toBe(true);
    // A captive portal or error page answering 200 is not a price change.
    expect(await offersChanged(docWith(offersVersion(live)), serve('<html>Login to Wi-Fi</html>'), offersVersion)).toBe(false);
    expect(await offersChanged(docWith(offersVersion(live)), serve('{"version":1,"build_offers":[],"seo_plans":[]}'), offersVersion)).toBe(false);
    expect(await offersChanged(docWith(null), serve('x'), offersVersion)).toBe(false);
    expect(await offersChanged(docWith('abc'), serve('x', false), offersVersion)).toBe(false);
    expect(await offersChanged(docWith('abc'), (async () => { throw new Error('offline'); }) as unknown as typeof fetch, offersVersion)).toBe(false);
    expect(readFileSync('app/layout.tsx', 'utf8')).toContain("other: { 'offers-version': offersVersion(offersJsonText(offersFeed())) }");
  });

  it('every return to the app or tab checks the offers; reloads only on a change and only online', async () => {
    const { reloadWhenStale } = await import('@/lib/pwa');
    let reloads = 0;
    let checks = 0;
    let changed = false;
    const { win, fire, listeners } = host();
    let online = true;
    const stop = reloadWhenStale(win, { reload: () => { reloads += 1; }, online: () => online, changed: async () => { checks += 1; return changed; } });
    await settle();
    expect(checks).toBe(1); // checked once at start (the page may have come from the cache)
    checks = 0;
    const hide = () => { win.document.visibilityState = 'hidden'; fire('visibilitychange'); };
    const show = () => { win.document.visibilityState = 'visible'; fire('visibilitychange'); };
    hide(); show(); // a quick switch back still checks
    await settle();
    expect([checks, reloads]).toEqual([1, 0]);
    changed = true;
    hide(); show();
    await settle();
    expect([checks, reloads]).toEqual([2, 1]);
    online = false;
    hide(); show();
    await settle();
    expect([checks, reloads]).toEqual([2, 1]);
    online = true;
    show(); // visible without a hide first: nothing
    await settle();
    expect(checks).toBe(2);
    stop();
    expect(listeners.pageshow).toHaveLength(0);
    expect(listeners.online).toHaveLength(0);
    expect(listeners.visibilitychange).toHaveLength(0);
  });
});

describe('links to /pricing load the page fresh', () => {
  it('no next/link to /pricing anywhere (a stale client prefetch could show old prices)', () => {
    for (const file of ['components/kinetik/chrome.tsx', 'components/pseo-landing-page.tsx', 'app/page.tsx', 'app/about/page.tsx', 'app/not-found.tsx', 'app/services/page.tsx', 'app/agencies/page.tsx', 'app/terms/page.tsx', 'app/app/page.tsx', 'app/vr/page.tsx']) {
      const source = readFileSync(file, 'utf8');
      expect(source, file).not.toMatch(/<Link[^>]*href="\/pricing/);
    }
  });
});
