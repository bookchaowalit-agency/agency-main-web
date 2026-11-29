// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { QuickLookCards } from '@/components/quick-look-cards';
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

describe('TV remote in a browser', () => {
  it('focuses the first card, moves with arrows, OK opens the QR codes, Back closes and refocuses', async () => {
    const offers = await tvOffers();
    const host = await mount(<TvShowroom offers={offers} />);
    const cards = [...host.querySelectorAll<HTMLButtonElement>('.tv-card')];
    expect(document.activeElement).toBe(cards[0]);

    await press('ArrowRight');
    await press('ArrowDown');
    expect(document.activeElement).toBe(cards[5]);

    await act(async () => cards[5].click());
    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog?.textContent).toContain(offers[5].title);
    expect(document.activeElement?.className).toBe('tv-close');

    await press('ArrowLeft'); // ignored while a card is open
    expect(host.querySelector('[role="dialog"]')).not.toBeNull();

    await press('Unidentified', 461); // LG webOS Back
    expect(host.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(cards[5]);

    await act(async () => cards[2].click());
    await act(async () => host.querySelector<HTMLButtonElement>('.tv-close')!.click());
    expect(host.querySelector('[role="dialog"]')).toBeNull();
  });
});

describe('AR Quick Look in a browser that supports it', () => {
  it('renders rel="ar" links and a banner tap opens the card action tagged ar_', async () => {
    const tokenList = Object.getPrototypeOf(document.createElement('a').relList) as { supports: (t: string) => boolean };
    const supports = tokenList.supports;
    tokenList.supports = (token: string) => token === 'ar';
    const opened: string[] = [];
    const original = window.location;
    Object.defineProperty(window, 'location', { configurable: true, value: { ...original, assign: (url: string) => opened.push(url) } });
    try {
      const host = await mount(<QuickLookCards panels={vrPanels()} />);
      const links = host.querySelectorAll('a[rel="ar"]');
      expect(links).toHaveLength(vrPanels().length);
      const last = links[links.length - 1];
      await act(async () => { last.dispatchEvent(new MessageEvent('message', { data: QUICK_LOOK_TAPPED })); });
      expect(opened).toHaveLength(1);
      expect(opened[0]).toMatch(/client_reference_id=ar_[0-9a-f]{32}$/);
    } finally {
      tokenList.supports = supports;
      Object.defineProperty(window, 'location', { configurable: true, value: original });
    }
  });
});
