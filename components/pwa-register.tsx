'use client';

import { useEffect } from 'react';

// Registers public/sw.js so the site installs as an app (PWA). Production builds only: a dev server
// must never be cached by a service worker.
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  }, []);
  return null;
}
