'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const STANDALONE = '(display-mode: standalone)';

function subscribeStandalone(onChange: () => void) {
  const query = window.matchMedia(STANDALONE);
  query.addEventListener('change', onChange);
  window.addEventListener('appinstalled', onChange);
  return () => {
    query.removeEventListener('change', onChange);
    window.removeEventListener('appinstalled', onChange);
  };
}

// Android / desktop Chrome offer a one-tap install; iPhone has no such event, so the page shows steps instead.
export function InstallAppButton() {
  const [promptEvent, setPromptEvent] = useState<InstallPrompt | null>(null);
  // Server render and first paint assume "not installed"; the store then reads the real display mode.
  const installed = useSyncExternalStore(subscribeStandalone, () => window.matchMedia(STANDALONE).matches, () => false);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPrompt);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  if (installed) return <p className="install-status">กำลังใช้งานแอปที่ติดตั้งแล้ว</p>;
  if (!promptEvent) return null;
  return (
    <button
      type="button"
      className="button button-dark"
      onClick={async () => {
        await promptEvent.prompt();
        await promptEvent.userChoice;
        setPromptEvent(null);
      }}
    >
      ติดตั้งแอป
    </button>
  );
}
