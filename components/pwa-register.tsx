'use client';

import { useEffect } from 'react';
import { registerServiceWorker } from '@/lib/pwa';

// Registers public/sw.js so the site installs as an app (PWA).
export function PwaRegister() {
  useEffect(() => {
    registerServiceWorker(navigator, process.env.NODE_ENV);
  }, []);
  return null;
}
