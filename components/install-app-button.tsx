'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { isStandalone, listenForInstallPrompt, runInstallPrompt, subscribeStandalone, type InstallPrompt } from '@/lib/pwa';

const subscribe = (onChange: () => void) => subscribeStandalone(window, onChange);
const getSnapshot = () => isStandalone(window);
const getServerSnapshot = () => false;

// Android / desktop Chrome offer a one-tap install; iPhone has no such event, so the page shows steps instead.
export function InstallAppButton() {
  const [promptEvent, setPromptEvent] = useState<InstallPrompt | null>(null);
  // Server render and first paint assume "not installed"; the store then reads the real display mode.
  const installed = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  useEffect(() => listenForInstallPrompt(window, setPromptEvent), []);

  if (installed) return <p className="install-status">กำลังใช้งานแอปที่ติดตั้งแล้ว</p>;
  if (!promptEvent) return null;
  return (
    <button type="button" className="button button-dark" onClick={() => runInstallPrompt(promptEvent).then(() => setPromptEvent(null))}>
      ติดตั้งแอป
    </button>
  );
}
