'use client';

import { useEffect } from 'react';

/** Pointer position on the page mapped to -1..1 on each axis (0 at the centre). */
export function parallaxTarget(x: number, y: number, width: number, height: number): { mx: number; my: number } {
  if (width <= 0 || height <= 0) return { mx: 0, my: 0 };
  const clamp = (value: number) => Math.max(-1, Math.min(1, value));
  return { mx: clamp((x / width) * 2 - 1), my: clamp((y / height) * 2 - 1) };
}

/**
 * Hero layers follow the mouse: sets --mx and --my (-1..1, eased) on the brand root, and the brand CSS turns
 * them into a per-layer `translate` (separate from `transform`, so existing animations keep running).
 * Fine pointers only; off for prefers-reduced-motion and while the page's motion control is paused, when
 * the layers return to the centre. Renders nothing.
 */
export function PointerParallax({ root }: { root: string }) {
  useEffect(() => {
    const element = document.querySelector<HTMLElement>(root);
    if (!element || typeof window.matchMedia !== 'function') return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fine = window.matchMedia('(pointer: fine)');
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
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      target = parallaxTarget(event.clientX, event.clientY, window.innerWidth, window.innerHeight);
      wake();
    };
    const onLeave = () => {
      target = { mx: 0, my: 0 };
      wake();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    reduce.addEventListener?.('change', wake);
    const observer = new MutationObserver(wake); // the motion toggle sets or clears data-motion
    observer.observe(element, { attributes: true, attributeFilter: ['data-motion'] });
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      reduce.removeEventListener?.('change', wake);
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
      element.style.removeProperty('--mx');
      element.style.removeProperty('--my');
    };
  }, [root]);
  return null;
}
