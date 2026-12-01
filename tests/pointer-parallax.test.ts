import { describe, expect, it } from 'vitest';

import { attachPointerParallax, parallaxTarget, type ParallaxWindow } from '../components/pointer-parallax';

describe('parallaxTarget', () => {
  it('maps the page centre to 0 and the corners to -1 / 1', () => {
    expect(parallaxTarget(500, 400, 1000, 800)).toEqual({ mx: 0, my: 0 });
    expect(parallaxTarget(0, 0, 1000, 800)).toEqual({ mx: -1, my: -1 });
    expect(parallaxTarget(1000, 800, 1000, 800)).toEqual({ mx: 1, my: 1 });
  });

  it('clamps outside the viewport and ignores an empty viewport', () => {
    expect(parallaxTarget(-50, 2000, 1000, 800)).toEqual({ mx: -1, my: 1 });
    expect(parallaxTarget(10, 10, 0, 0)).toEqual({ mx: 0, my: 0 });
  });
});

type Listener = (event?: unknown) => void;

function fakeWorld({ reduce = false, fine = true } = {}) {
  const props = new Map<string, string>();
  const element = {
    dataset: {} as Record<string, string>,
    style: {
      setProperty: (name: string, value: string) => props.set(name, value),
      removeProperty: (name: string) => props.delete(name),
    },
  } as unknown as HTMLElement;
  const listeners = new Map<string, Listener>();
  const frames: Listener[] = [];
  let observerCallback: Listener = () => {};
  let disconnected = false;
  const query = (matches: boolean) => ({ matches, addEventListener: () => {}, removeEventListener: () => {} });
  class FakeObserver {
    constructor(callback: Listener) {
      observerCallback = callback;
    }
    observe() {}
    disconnect() {
      disconnected = true;
    }
  }
  const win = {
    innerWidth: 1000,
    innerHeight: 800,
    matchMedia: (q: string) => query(q.includes('reduced') ? reduce : fine),
    addEventListener: (type: string, fn: Listener) => listeners.set(type, fn),
    removeEventListener: (type: string) => listeners.delete(type),
    requestAnimationFrame: (fn: Listener) => frames.push(fn),
    cancelAnimationFrame: () => {},
    MutationObserver: FakeObserver,
  } as unknown as ParallaxWindow;
  const run = (limit = 400) => {
    for (let i = 0; i < limit && frames.length; i++) frames.shift()!();
  };
  const move = (x: number, y: number, pointerType = 'mouse') =>
    listeners.get('pointermove')!({ clientX: x, clientY: y, pointerType });
  return { element, win, props, listeners, run, move, mutate: () => observerCallback(), isDisconnected: () => disconnected };
}

describe('attachPointerParallax', () => {
  it('eases the layers toward the mouse and back to the centre when the window loses focus', () => {
    const w = fakeWorld();
    attachPointerParallax(w.element, w.win);
    w.move(1000, 0);
    w.run();
    expect(Number(w.props.get('--mx'))).toBeCloseTo(1, 1);
    expect(Number(w.props.get('--my'))).toBeCloseTo(-1, 1);
    w.listeners.get('blur')!();
    w.run();
    expect(Math.abs(Number(w.props.get('--mx')))).toBeLessThan(0.01);
  });

  it('ignores touch, stays centred for reduced motion, and returns to the centre when paused', () => {
    const touch = fakeWorld();
    attachPointerParallax(touch.element, touch.win);
    touch.move(1000, 800, 'touch');
    touch.run();
    expect(touch.props.size).toBe(0);

    const reduced = fakeWorld({ reduce: true });
    attachPointerParallax(reduced.element, reduced.win);
    reduced.move(1000, 800);
    reduced.run();
    expect(Number(reduced.props.get('--mx') ?? 0)).toBe(0);

    const paused = fakeWorld();
    attachPointerParallax(paused.element, paused.win);
    paused.move(1000, 800);
    paused.run(5);
    paused.element.dataset.motion = 'paused';
    paused.mutate();
    paused.run();
    expect(Math.abs(Number(paused.props.get('--mx')))).toBeLessThan(0.01);
  });

  it('removes its listeners and variables on cleanup', () => {
    const w = fakeWorld();
    const cleanup = attachPointerParallax(w.element, w.win);
    w.move(800, 400);
    cleanup();
    expect(w.listeners.size).toBe(0);
    expect(w.props.size).toBe(0);
    expect(w.isDisconnected()).toBe(true);
  });
});
