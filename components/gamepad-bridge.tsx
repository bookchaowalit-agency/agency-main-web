'use client';

import { useEffect } from 'react';
import { pressed, step, type PadAction, type PadState } from '@/lib/gamepad';

/**
 * What one pad action does on the page: arrows, Back and OK as keys (the /tv grid handles them). A clicks the
 * focused control; while nothing has focus yet (a fresh page) it is OK, which the grid turns into the first card.
 */
export function perform(action: PadAction, win: Window) {
  const active = win.document.activeElement as HTMLElement | null;
  if (action === 'select' && active && active !== win.document.body) {
    active.click?.();
    return;
  }
  const key = action === 'back' ? 'Escape' : action === 'select' ? 'Enter' : action;
  win.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
}

/** Polls the first connected controller each animation frame; idle (no listener work) until one connects. */
export function GamepadBridge() {
  useEffect(() => {
    if (typeof navigator.getGamepads !== 'function') return;
    // Xbox Edge drives the page with a mouse cursor unless the page takes the controller itself.
    const nav = navigator as Navigator & { gamepadInputEmulation?: string };
    if ('gamepadInputEmulation' in nav) nav.gamepadInputEmulation = 'gamepad';
    const state: PadState = { held: {} };
    let frame = 0;
    const loop = () => {
      // Only pads with the standard layout: button and axis numbers mean something else on other devices.
      const pad = [...navigator.getGamepads()].find((p) => p?.connected && p.mapping === 'standard');
      if (pad) for (const action of step(state, pressed(pad.buttons, pad.axes), performance.now())) perform(action, window);
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!frame) frame = requestAnimationFrame(loop);
    };
    window.addEventListener('gamepadconnected', start);
    if ([...navigator.getGamepads()].some((p) => p?.connected && p.mapping === 'standard')) start();
    return () => {
      window.removeEventListener('gamepadconnected', start);
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
