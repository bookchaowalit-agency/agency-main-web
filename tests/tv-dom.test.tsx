// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { GamepadBridge, perform } from '@/components/gamepad-bridge';
import { QuickLookCards, quickLookInit } from '@/components/quick-look-cards';
import { TvShowroom } from '@/components/tv-showroom';
import { QUICK_LOOK_TAPPED } from '@/lib/ar-cards';
import { tvOffers } from '@/lib/tv-qr';
import { vrPanels } from '@/lib/vr';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let cleanup: (() => void) | null = null;
afterEach(() => {
  cleanup?.();
  cleanup = null;
  document.body.innerHTML = '';
});

async function mount(node: React.ReactNode) {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  await act(async () => root.render(node));
  cleanup = () => act(() => root.unmount());
  return host;
}

const press = async (key: string, keyCode = 0) => {
  await act(async () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key, keyCode, bubbles: true }));
  });
};

const goTo = async (hash: string) => {
  await act(async () => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
};

describe('TV remote in a browser', () => {
  it('leaves focus to the browser on load, the first arrow focuses the first card, arrows move it, an open QR screen holds focus, Back returns to the card', async () => {
    window.location.hash = '';
    const offers = await tvOffers();
    const host = await mount(<TvShowroom offers={offers} />);
    const cards = [...host.querySelectorAll<HTMLAnchorElement>('.tv-card')];
    const grid = host.querySelector<HTMLElement>('#tv-cards')!;
    expect(document.activeElement).toBe(document.body); // Tab starts at the skip link (ADR-0007 floor)

    await press('ArrowDown'); // the remote's first arrow lands on the first card
    expect(document.activeElement).toBe(cards[0]);
    await press('ArrowRight');
    expect(document.activeElement).toBe(cards[1]);

    await goTo(`#qr-${offers[5].id}`); // what OK on the card link does
    const dialog = host.querySelector<HTMLElement>(`#qr-${offers[5].id}`)!;
    expect(grid.inert).toBe(true);
    expect(document.activeElement?.className).toBe('tv-close');

    const links = [...dialog.querySelectorAll<HTMLElement>('a[href]')];
    links.at(-1)!.focus();
    await press('Tab');
    expect(document.activeElement).toBe(links[0]);
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }));
    });
    expect(document.activeElement).toBe(links.at(-1));

    links[0].focus();
    await press('ArrowRight'); // the remote reaches the action links inside the QR screen
    expect(document.activeElement).toBe(links[1]);
    await press('ArrowLeft');
    expect(document.activeElement).toBe(links[0]);
    expect(window.location.hash).toBe(`#qr-${offers[5].id}`); // arrows never leave the QR screen

    await press('Unidentified', 461); // LG webOS Back: opened from the grid, so it steps back in history
    await act(async () => { await new Promise((r) => setTimeout(r, 20)); window.dispatchEvent(new HashChangeEvent('hashchange')); });
    expect(window.location.hash).toBe(''); // back to the grid entry, no extra #tv-cards entry to walk through
    expect(grid.inert).toBe(false);
    expect(document.activeElement).toBe(cards[5]);
  });

  it('a hash change that is not a QR screen closing (the skip link) leaves focus alone', async () => {
    window.location.hash = '';
    const offers = await tvOffers();
    await mount(<TvShowroom offers={offers} />);
    await goTo('#main-content');
    expect(document.activeElement).toBe(document.body);
  });
});

describe('car screen (touch)', () => {
  it('does not put a focus ring on the first card until the screen is used', async () => {
    window.location.hash = '';
    const offers = await tvOffers();
    const host = await mount(<TvShowroom offers={offers} />);
    expect(document.activeElement).toBe(document.body);
    await goTo(`#qr-${offers[2].id}`);
    expect(document.activeElement?.className).toBe('tv-close');
    expect(host.querySelector<HTMLElement>('#tv-cards')!.inert).toBe(true);
  });
});

describe('TV QR screen reached by a direct link', () => {
  it('Back replaces the entry with the grid instead of leaving the page', async () => {
    const offers = await tvOffers();
    window.location.hash = `#qr-${offers[0].id}`;
    const host = await mount(<TvShowroom offers={offers} />);
    expect(host.querySelector<HTMLElement>('#tv-cards')!.inert).toBe(true);
    await press('Escape');
    await act(async () => { window.dispatchEvent(new HashChangeEvent('hashchange')); });
    expect(window.location.hash).toBe('#tv-cards');
    // (history length is checked in real Chromium: happy-dom's location.replace pushes an entry)
    expect(host.querySelector<HTMLElement>('#tv-cards')!.inert).toBe(false);
  });

  it('the on-screen Back link closes the same way', async () => {
    const offers = await tvOffers();
    window.location.hash = `#qr-${offers[1].id}`;
    const host = await mount(<TvShowroom offers={offers} />);
    await act(async () => host.querySelector<HTMLAnchorElement>(`#qr-${offers[1].id} .tv-close`)!.click());
    await act(async () => { window.dispatchEvent(new HashChangeEvent('hashchange')); });
    expect(window.location.hash).toBe('#tv-cards');
  });
});

describe('AR Quick Look init (the inline script, no React bundle needed)', () => {
  it('Quick Look Safari: shows the links, hides the note, a banner tap opens the action tagged ar_<random>', async () => {
    const tokenList = Object.getPrototypeOf(document.createElement('a').relList) as { supports: (t: string) => boolean };
    const supports = tokenList.supports;
    tokenList.supports = (token: string) => token === 'ar';
    const opened: string[] = [];
    const original = window.location;
    Object.defineProperty(window, 'location', { configurable: true, value: { ...original, assign: (url: string) => opened.push(url) } });
    try {
      const host = document.createElement('div');
      host.innerHTML = renderToString(<QuickLookCards panels={vrPanels()} />).replace(/<script>[\s\S]*?<\/script>/, '');
      document.body.append(host);
      const root = host.querySelector<HTMLElement>('.ar-quicklook')!;
      expect(quickLookInit(root, window)).toBe(true);
      expect(root.querySelector<HTMLElement>('[data-ql-list]')!.hidden).toBe(false);
      expect(root.querySelector<HTMLElement>('[data-ql-note]')!.hidden).toBe(true);
      const links = root.querySelectorAll('a[rel="ar"]');
      links[links.length - 1].dispatchEvent(new MessageEvent('message', { data: QUICK_LOOK_TAPPED }));
      links[0].dispatchEvent(new MessageEvent('message', { data: 'other' }));
      expect(opened).toHaveLength(1);
      expect(opened[0]).toMatch(/client_reference_id=ar_[0-9a-f]{32}$/);
      links[0].dispatchEvent(new MessageEvent('message', { data: QUICK_LOOK_TAPPED }));
      expect(opened[1]).not.toContain('client_reference_id'); // LINE link stays untouched
    } finally {
      tokenList.supports = supports;
      Object.defineProperty(window, 'location', { configurable: true, value: original });
    }
  });

  it('elsewhere: the note stays and the links stay hidden', () => {
    const host = document.createElement('div');
    host.innerHTML = renderToString(<QuickLookCards panels={vrPanels()} />).replace(/<script>[\s\S]*?<\/script>/, '');
    document.body.append(host);
    const root = host.querySelector<HTMLElement>('.ar-quicklook')!;
    expect(quickLookInit(root, window)).toBe(false);
    expect(quickLookInit(null, window)).toBe(false);
    expect(root.querySelector<HTMLElement>('[data-ql-list]')!.hidden).toBe(true);
  });
});

describe('game controller on the TV grid', () => {
  it('pad actions become arrows / Escape / OK on the grid: A first shows the first card, then clicks the focused one', async () => {
    window.location.hash = '';
    const offers = await tvOffers();
    const host = await mount(<TvShowroom offers={offers} />);
    const cards = [...host.querySelectorAll<HTMLAnchorElement>('.tv-card')];
    expect(document.activeElement).toBe(document.body);
    await act(async () => perform('select', window)); // nothing focused yet: A is OK, which shows the first card
    expect(document.activeElement).toBe(cards[0]);
    expect(window.location.hash).toBe('');
    await act(async () => perform('ArrowRight', window));
    expect(document.activeElement).toBe(cards[1]);
    let clicked = 0;
    cards[1].addEventListener('click', (e) => { e.preventDefault(); clicked += 1; });
    await act(async () => perform('select', window));
    expect(clicked).toBe(1);
    await act(async () => perform('back', window)); // nothing open: harmless
    expect(window.location.hash).toBe('');
  });

  it('the bridge polls a connected pad each frame and stops on unmount', async () => {
    const nav = navigator as Navigator & { getGamepads: () => (Gamepad | null)[] };
    const original = nav.getGamepads;
    // A non-standard device listed first must not shadow the standard pad.
    const odd = { connected: true, mapping: '', buttons: Array.from({ length: 17 }, () => ({ pressed: true })), axes: [1, 1] };
    const pad = { connected: true, mapping: 'standard', buttons: Array.from({ length: 17 }, () => ({ pressed: false })), axes: [0, 0] };
    nav.getGamepads = () => [odd as unknown as Gamepad, pad as unknown as Gamepad];
    const keys: string[] = [];
    const onKey = (e: KeyboardEvent) => keys.push(e.key);
    window.addEventListener('keydown', onKey);
    try {
      await mount(<GamepadBridge />);
      pad.buttons[15].pressed = true;
      await act(async () => { await new Promise((r) => setTimeout(r, 60)); });
      expect(keys).toEqual(['ArrowRight']); // only the standard pad's press, nothing from the odd device
    } finally {
      window.removeEventListener('keydown', onKey);
      nav.getGamepads = original;
    }
  });
});
