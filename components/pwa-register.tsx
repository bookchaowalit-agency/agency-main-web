'use client';

import { useEffect } from 'react';
import { offersVersion } from '@/lib/offers-version';
import { isStandalone, offersChanged, registerServiceWorker, reloadWhenStale } from '@/lib/pwa';

// Registers public/sw.js so the site installs as an app (PWA), and reloads pages whose prices may be stale.
export function PwaRegister() {
  useEffect(() => {
    registerServiceWorker(navigator, process.env.NODE_ENV);
    return reloadWhenStale(window, {
      now: () => Date.now(),
      reload: () => window.location.reload(),
      standalone: () => isStandalone(window),
      online: () => navigator.onLine,
      changed: () => offersChanged(document, fetch, offersVersion),
    });
  }, []);
  return null;
}
