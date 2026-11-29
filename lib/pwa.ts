// Browser-only helpers for the installable app, kept free of React so they can be tested in Node.

export type ServiceWorkerHost = { serviceWorker?: { register(url: string): Promise<unknown> } };

/** Registers /sw.js in production builds only; a dev server must never sit behind a service worker. */
export function registerServiceWorker(nav: ServiceWorkerHost | undefined, mode: string | undefined): boolean {
  if (mode !== 'production' || !nav?.serviceWorker) return false;
  nav.serviceWorker.register('/sw.js').catch(() => undefined);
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

export const STALE_AFTER_MS = 10 * 60 * 1000;

type StaleHost = {
  addEventListener(type: 'pageshow', f: (event: { persisted?: boolean }) => void): void;
  removeEventListener(type: 'pageshow', f: (event: { persisted?: boolean }) => void): void;
  document: {
    visibilityState: string;
    addEventListener(type: 'visibilitychange', f: () => void): void;
    removeEventListener(type: 'visibilitychange', f: () => void): void;
  };
};

/**
 * Prices and Stripe links live in the page HTML, so a page that was not loaded again can show old ones:
 * reload it when it comes back from the back/forward cache, and, in the installed app (which a phone keeps
 * suspended for hours), when it is shown again after STALE_AFTER_MS hidden. The reload goes through the
 * service worker, which fetches the page fresh while online. Returns the cleanup.
 */
export function reloadWhenStale(win: StaleHost, opts: { now: () => number; reload: () => void; standalone: () => boolean; online: () => boolean; staleMs?: number }) {
  const staleMs = opts.staleMs ?? STALE_AFTER_MS;
  let hiddenAt: number | null = null;
  const onPageShow = (event: { persisted?: boolean }) => {
    // Offline, a reload would swap the restored page for the offline fallback: keep what is on screen.
    if (event.persisted && opts.online()) opts.reload();
  };
  const onVisibility = () => {
    if (win.document.visibilityState === 'hidden') {
      hiddenAt = opts.now();
    } else if (hiddenAt !== null) {
      const away = opts.now() - hiddenAt;
      hiddenAt = null;
      if (away >= staleMs && opts.standalone() && opts.online()) opts.reload();
    }
  };
  win.addEventListener('pageshow', onPageShow);
  win.document.addEventListener('visibilitychange', onVisibility);
  return () => {
    win.removeEventListener('pageshow', onPageShow);
    win.document.removeEventListener('visibilitychange', onVisibility);
  };
}
