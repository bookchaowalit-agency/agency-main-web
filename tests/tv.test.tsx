import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import TvPage, { metadata } from '@/app/tv/page';
import { remoteKey, TvDialog, TvShowroom } from '@/components/tv-showroom';
import { LINE_OA_URL } from '@/lib/channels';
import { buildOffers, seoPlans } from '@/lib/offers';
import { isBackKey, isRemoteArrow, moveFocus, svgDataUrl, TV_COLUMNS } from '@/lib/tv';
import { tvOffers } from '@/lib/tv-qr';
import { vrPanels } from '@/lib/vr';

describe('remote navigation', () => {
  // 8 cards in 4 columns: 0 1 2 3 / 4 5 6 7
  it('moves along the grid and stops at the edges (no wrap, remotes repeat keys)', () => {
    expect(moveFocus(0, 'ArrowRight', 8)).toBe(1);
    expect(moveFocus(3, 'ArrowRight', 8)).toBe(3);
    expect(moveFocus(4, 'ArrowLeft', 8)).toBe(4);
    expect(moveFocus(5, 'ArrowLeft', 8)).toBe(4);
    expect(moveFocus(1, 'ArrowDown', 8)).toBe(5);
    expect(moveFocus(5, 'ArrowDown', 8)).toBe(5);
    expect(moveFocus(6, 'ArrowUp', 8)).toBe(2);
    expect(moveFocus(2, 'ArrowUp', 8)).toBe(2);
    expect(TV_COLUMNS).toBe(4);
  });

  it('down into a shorter last row lands on its last card', () => {
    // 6 cards: 0 1 2 3 / 4 5
    expect(moveFocus(3, 'ArrowDown', 6)).toBe(5);
    expect(moveFocus(1, 'ArrowDown', 6)).toBe(5);
    expect(moveFocus(5, 'ArrowDown', 6)).toBe(5);
  });

  it('knows the Back key of Tizen, webOS and ordinary browsers; arrows only', () => {
    expect(isBackKey({ key: 'Escape' })).toBe(true);
    expect(isBackKey({ key: 'Backspace' })).toBe(true);
    expect(isBackKey({ key: 'GoBack' })).toBe(true);
    expect(isBackKey({ key: 'Unidentified', keyCode: 10009 })).toBe(true);
    expect(isBackKey({ key: 'Unidentified', keyCode: 461 })).toBe(true);
    expect(isBackKey({ key: 'Enter', keyCode: 13 })).toBe(false);
    expect(isBackKey({})).toBe(false);
    expect(isRemoteArrow('ArrowUp')).toBe(true);
    expect(isRemoteArrow('Enter')).toBe(false);
  });
});

describe('remote key handling', () => {
  it('arrows move focus on the grid; Back closes an open card; other keys pass through', () => {
    expect(remoteKey({ focus: 0, open: null }, { key: 'ArrowRight' }, 8)).toEqual({ focus: 1, open: null, handled: true });
    expect(remoteKey({ focus: 1, open: null }, { key: 'Enter' }, 8)).toEqual({ focus: 1, open: null, handled: false });
    expect(remoteKey({ focus: 2, open: 2 }, { key: 'ArrowLeft' }, 8)).toEqual({ focus: 2, open: 2, handled: false });
    expect(remoteKey({ focus: 2, open: 2 }, { key: 'Unidentified', keyCode: 10009 }, 8)).toEqual({ focus: 2, open: null, handled: true });
  });

  it('the open card shows title, price, a QR image per action with its label, and a Back button', async () => {
    const [offer] = await tvOffers();
    const html = renderToString(<TvDialog offer={offer} />).replace(/<!-- -->/g, '');
    expect(html).toContain('role="dialog"');
    expect(html).toContain(offer.price);
    expect(html.match(/<img[^>]+src="data:image\/svg\+xml/g)).toHaveLength(offer.qr.length);
    for (const q of offer.qr) {
      expect(html).toContain(`QR: ${q.label}`);
      expect(html).toContain(`href="${q.url.replace(/&/g, '&amp;')}"`);
    }
    expect(html).toContain('กลับ (ปุ่ม Back)');
  });
});

describe('QR codes', () => {
  it('one QR per action, Stripe links tagged tv_qr, LINE untouched, same order as the showroom', async () => {
    const offers = await tvOffers();
    expect(offers.map((o) => o.id)).toEqual(vrPanels().map((p) => p.id));
    buildOffers.forEach((offer, i) => {
      expect(offers[i].qr.map((q) => q.url)).toEqual([LINE_OA_URL, `${offer.depositUrl}?client_reference_id=tv_qr`]);
    });
    seoPlans.forEach((plan, i) => {
      expect(offers[buildOffers.length + i].qr[0].url).toBe(`${plan.thbUrl}?client_reference_id=tv_qr`);
    });
    for (const offer of offers) for (const q of offer.qr) expect(q.qrSvg).toMatch(/^<svg[\s\S]*<\/svg>\s*$/);
  });

  it('QR images are data URLs, not injected markup', () => {
    const url = svgDataUrl('<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0"/></svg>');
    expect(url.startsWith('data:image/svg+xml;charset=utf-8,%3Csvg')).toBe(true);
    expect(url).not.toContain('<');
  });

  it('the browser part never imports the qrcode package', () => {
    expect(readFileSync('lib/tv.ts', 'utf8')).not.toContain("from 'qrcode'");
    expect(readFileSync('components/tv-showroom.tsx', 'utf8')).not.toContain('@/lib/tv-qr');
  });
});

describe('/tv page', () => {
  it('renders every card as a button with a remote hint; no dialog until OK; in sitemap + footer', async () => {
    const html = renderToString(await TvPage());
    expect(String(metadata.title)).toContain('ทีวี');
    expect(html).toContain('กด OK เพื่อดู QR');
    expect(html.match(/class="tv-card"/g)).toHaveLength(vrPanels().length);
    expect(html).not.toContain('role="dialog"');
    expect(readFileSync('app/sitemap.ts', 'utf8')).toContain("'/tv',");
    expect(readFileSync('components/site-links.tsx', 'utf8')).toContain('href="/tv"');
  });

  it('showroom renders card titles and prices', async () => {
    const offers = await tvOffers();
    const html = renderToString(<TvShowroom offers={offers} />).replace(/<!-- -->/g, '');
    for (const o of offers) {
      expect(html).toContain(o.title.replace(/&/g, '&amp;'));
      expect(html).toContain(o.price);
    }
  });
});
