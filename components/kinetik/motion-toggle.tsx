'use client';

import { useState } from 'react';

// WCAG 2.2.2: looping motion on the home page (headline words, marquee, hero scene) can be paused from the page.
// Toggles data-motion="paused" on the nearest .k root; app/kinetik.css pauses every animation under it.
export function MotionToggle() {
  const [paused, setPaused] = useState(false);
  return (
    <button
      type="button"
      className="motion-toggle"
      aria-pressed={paused}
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
      <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span> {paused ? 'เล่นภาพเคลื่อนไหว' : 'หยุดภาพเคลื่อนไหว'}
    </button>
  );
}
