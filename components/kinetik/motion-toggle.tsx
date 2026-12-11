'use client';

import { useEffect, useRef, useState } from 'react';

// WCAG 2.2.2: looping motion on the home page (headline words, marquee, hero scene) can be paused from the page.
// Toggles data-motion="paused" on the nearest .k root; app/kinetik.css pauses every animation under it.
// Shown as a small labelled icon button at the corner of the hero visual (not in the CTA row).
export function MotionToggle() {
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  // Looping motion starts only once this control works (CSS keeps it paused until data-motion-ready is set).
  useEffect(() => {
    const root = ref.current?.closest('.k');
    if (root instanceof HTMLElement) root.dataset.motionReady = '1';
  }, []);
  const label = paused ? 'เล่นภาพเคลื่อนไหว' : 'หยุดภาพเคลื่อนไหว';
  return (
    <button
      ref={ref}
      type="button"
      className="motion-toggle"
      aria-label={label}
      title={label}
      onClick={(event) => {
        const next = !paused;
        setPaused(next);
        const root = event.currentTarget.closest('.k');
        if (root instanceof HTMLElement) {
          if (next) root.dataset.motion = 'paused';
          else delete root.dataset.motion;
        }
      }}
    >
      <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span>
      <span aria-hidden="true">{paused ? 'เล่น' : 'หยุด'}</span>
    </button>
  );
}
