'use client';

import { useEffect } from 'react';
import { offersVersion } from '@/lib/offers-version';
import { guardedReload, offersChanged, registerServiceWorker, reloadWhenStale } from '@/lib/pwa';

// Registers public/sw.js so the site installs as an app (PWA), and reloads pages whose prices may be stale.
export function PwaRegister() {
  useEffect(() => {
    registerServiceWorker(navigator, process.env.NODE_ENV);
    return reloadWhenStale(window, {
      reload: () => {
        let storage: Storage | null = null;
        try {
          storage = window.sessionStorage;
        } catch {
          storage = null;
        }
        guardedReload(storage, Date.now(), () => window.location.reload());
      },
      online: () => navigator.onLine,
      changed: () => offersChanged(document, fetch, offersVersion),
    });
  }, []);
  return null;
}
