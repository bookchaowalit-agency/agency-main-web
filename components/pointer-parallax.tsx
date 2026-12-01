'use client';

import { useEffect } from 'react';

/** Pointer position on the page mapped to -1..1 on each axis (0 at the centre). */
export function parallaxTarget(x: number, y: number, width: number, height: number): { mx: number; my: number } {
  if (width <= 0 || height <= 0) return { mx: 0, my: 0 };
  const clamp = (value: number) => Math.max(-1, Math.min(1, value));
  return { mx: clamp((x / width) * 2 - 1), my: clamp((y / height) * 2 - 1) };
}

/** The parts of `window` the parallax uses (a narrow type so tests can pass a fake). */
export type ParallaxWindow = Pick<
  Window,
  'matchMedia' | 'addEventListener' | 'removeEventListener' | 'requestAnimationFrame' | 'cancelAnimationFrame' | 'innerWidth' | 'innerHeight'
> & { MutationObserver: typeof MutationObserver };

/**
 * Sets --mx and --my (-1..1, eased) on `element` from the mouse, and returns a cleanup. The brand CSS turns them
 * into a per-layer `translate` (separate from `transform`, so existing animations keep running). Fine pointers
 * only; off for prefers-reduced-motion and while data-motion="paused", when the layers ease back to the centre.
 */
export function attachPointerParallax(element: HTMLElement, win: ParallaxWindow): () => void {
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = win.matchMedia('(pointer: fine)');
  let target = { mx: 0, my: 0 };
  const current = { mx: 0, my: 0 };
  let frame = 0;
  const active = () => fine.matches && !reduce.matches && element.dataset.motion !== 'paused';
  const tick = () => {
    const goal = active() ? target : { mx: 0, my: 0 };
    current.mx += (goal.mx - current.mx) * 0.08;
    current.my += (goal.my - current.my) * 0.08;
    element.style.setProperty('--mx', current.mx.toFixed(4));
    element.style.setProperty('--my', current.my.toFixed(4));
    const settled = Math.abs(goal.mx - current.mx) < 0.001 && Math.abs(goal.my - current.my) < 0.001;
    frame = settled ? 0 : win.requestAnimationFrame(tick);
  };
  const wake = () => {
    if (!frame) frame = win.requestAnimationFrame(tick);
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    target = parallaxTarget(event.clientX, event.clientY, win.innerWidth, win.innerHeight);
    wake();
  };
  const onLeave = () => {
    target = { mx: 0, my: 0 };
    wake();
  };
  win.addEventListener('pointermove', onMove, { passive: true });
  win.addEventListener('blur', onLeave);
  reduce.addEventListener?.('change', wake);
  const observer = new win.MutationObserver(wake); // the motion toggle sets or clears data-motion
  observer.observe(element, { attributes: true, attributeFilter: ['data-motion'] });
  return () => {
    win.removeEventListener('pointermove', onMove);
    win.removeEventListener('blur', onLeave);
    reduce.removeEventListener?.('change', wake);
    observer.disconnect();
    if (frame) win.cancelAnimationFrame(frame);
    element.style.removeProperty('--mx');
    element.style.removeProperty('--my');
  };
}

/** Hero layers follow the mouse on the brand root matched by `root`. Renders nothing. */
export function PointerParallax({ root }: { root: string }) {
  useEffect(() => {
    const element = document.querySelector<HTMLElement>(root);
    if (!element || typeof window.matchMedia !== 'function') return;
    return attachPointerParallax(element, window);
  }, [root]);
  return null;
}
