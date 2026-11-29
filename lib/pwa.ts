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
