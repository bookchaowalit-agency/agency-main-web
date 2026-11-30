// Browser-only helpers for the installable app, kept free of React so they can be tested in Node.

export type ServiceWorkerHost = { serviceWorker?: { register(url: string, options?: { updateViaCache?: 'none' | 'imports' | 'all' }): Promise<unknown> } };

/** Registers /sw.js in production builds only; a dev server must never sit behind a service worker. */
export function registerServiceWorker(nav: ServiceWorkerHost | undefined, mode: string | undefined): boolean {
  if (mode !== 'production' || !nav?.serviceWorker) return false;
  // updateViaCache 'none': the update check also skips the HTTP cache for sw-version.js, the per-build stamp.
  nav.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => undefined);
  return true;
}

export const STANDALONE = '(display-mode: standalone)';

type MediaQueryLike = { matches: boolean; addEventListener(t: 'change', f: () => void): void; removeEventListener(t: 'change', f: () => void): void };
export type WindowLike = {
  matchMedia(query: string): MediaQueryLike;
  addEventListener(type: string, f: (event: Event) => void): void;
  removeEventListener(type: string, f: (event: Event) => void): void;
};

/** useSyncExternalStore subscription: fires when the page starts or stops running as the installed app. */
export function subscribeStandalone(win: WindowLike, onChange: () => void): () => void {
  const query = win.matchMedia(STANDALONE);
  query.addEventListener('change', onChange);
  win.addEventListener('appinstalled', onChange);
  return () => {
    query.removeEventListener('change', onChange);
    win.removeEventListener('appinstalled', onChange);
  };
}

export const isStandalone = (win: WindowLike) => win.matchMedia(STANDALONE).matches;

export type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Keeps Chrome's install prompt for our own button instead of the mini-infobar. */
export function listenForInstallPrompt(win: WindowLike, onPrompt: (event: InstallPrompt) => void): () => void {
  const handler = (event: Event) => {
    event.preventDefault();
    onPrompt(event as InstallPrompt);
  };
  win.addEventListener('beforeinstallprompt', handler);
  return () => win.removeEventListener('beforeinstallprompt', handler);
}

export async function runInstallPrompt(event: InstallPrompt): Promise<string> {
  await event.prompt();
  return (await event.userChoice).outcome;
}

type StaleHost = {
  addEventListener(type: 'pageshow' | 'online', f: (event: { persisted?: boolean }) => void): void;
  removeEventListener(type: 'pageshow' | 'online', f: (event: { persisted?: boolean }) => void): void;
  document: {
    visibilityState: string;
    addEventListener(type: 'visibilitychange', f: () => void): void;
    removeEventListener(type: 'visibilitychange', f: () => void): void;
  };
};

/**
 * Prices and Stripe links live in the page HTML, so a page that was not loaded again can show old ones. Each
 * time it comes back (back/forward cache, the app or tab shown again, the connection back), ask `changed()`
 * whether the offers differ from the ones the page was built with, and reload only then: an unchanged page
 * keeps what the visitor had open (a <details>, a QR screen). Offline nothing happens. Returns the cleanup.
 */
export function reloadWhenStale(
  win: StaleHost,
  opts: { reload: () => void; online: () => boolean; changed: () => Promise<boolean> },
) {
  let wasHidden = false;
  const reloadIfChanged = () => {
    void opts.changed().then((yes) => yes && opts.reload(), () => undefined);
  };
  const onPageShow = (event: { persisted?: boolean }) => {
    // Offline, a reload would swap the restored page for the offline fallback: keep what is on screen.
    if (event.persisted && opts.online()) reloadIfChanged();
  };
  const onVisibility = () => {
    // The check is one small no-cache fetch and reloads only on a real change, so it runs on every return.
    if (win.document.visibilityState === 'hidden') {
      wasHidden = true;
    } else if (wasHidden) {
      wasHidden = false;
      if (opts.online()) reloadIfChanged();
    }
  };
  // A page opened offline (from the cache) checks as soon as the connection comes back, so its buttons are
  // never the old Stripe links once current ones can be had.
  const onOnline = () => reloadIfChanged();
  // Also once at start: a page served from the cache (a slow or dead network) while the device is online.
  if (opts.online()) reloadIfChanged();
  win.addEventListener('pageshow', onPageShow);
  win.addEventListener('online', onOnline);
  win.document.addEventListener('visibilitychange', onVisibility);
  return () => {
    win.removeEventListener('pageshow', onPageShow);
    win.removeEventListener('online', onOnline);
    win.document.removeEventListener('visibilitychange', onVisibility);
  };
}

/**
 * changed() for reloadWhenStale: compares the live /offers.json with the page's build stamp. No stamp, or a
 * failed fetch, counts as "unchanged" (the page stays as it is rather than reloading blind).
 */
export async function offersChanged(doc: { querySelector(s: string): { getAttribute(n: string): string | null } | null }, fetcher: typeof fetch, version: (text: string) => string): Promise<boolean> {
  const built = doc.querySelector('meta[name="offers-version"]')?.getAttribute('content');
  if (!built) return false;
  try {
    // ?fresh tells the service worker to answer from the network only (public/sw.js).
    const res = await fetcher('/offers.json?fresh=1', { cache: 'no-store' });
    if (!res.ok) return false;
    const text = await res.text();
    // Only a real offers feed counts (a captive portal or error page answering 200 is not a price change).
    if (!isOffersFeed(text)) return false;
    return version(text) !== built;
  } catch {
    return false;
  }
}

/** A parsed /offers.json with the shape the site writes (lib/offers-feed.ts). */
export function isOffersFeed(text: string): boolean {
  try {
    const feed = JSON.parse(text) as { version?: unknown; build_offers?: unknown; seo_plans?: unknown };
    return feed.version === 1 && Array.isArray(feed.build_offers) && feed.build_offers.length > 0 && Array.isArray(feed.seo_plans);
  } catch {
    return false;
  }
}

export const RELOAD_GUARD_KEY = 'offers-reload-at';
export const RELOAD_GUARD_MS = 60_000;

/**
 * Reload at most once a minute per tab. If the reloaded page still comes from the cache (a slow network
 * hitting the service worker's timeout), its check would say "changed" again; the guard stops a reload loop.
 */
export function guardedReload(storage: Pick<Storage, 'getItem' | 'setItem'> | null, now: number, reload: () => void): boolean {
  // Without working storage a reloaded page cannot know it just reloaded, so never reload automatically.
  if (!storage) return false;
  try {
    const last = storage.getItem(RELOAD_GUARD_KEY);
    if (last && now - Number(last) < RELOAD_GUARD_MS) return false;
    storage.setItem(RELOAD_GUARD_KEY, String(now));
  } catch {
    return false;
  }
  reload();
  return true;
}
