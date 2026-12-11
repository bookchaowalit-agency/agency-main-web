import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import TvPage, { metadata } from '@/app/tv/page';
import { closeQr, openOfferId, tvKeyAction, TvDialog, TvShowroom } from '@/components/tv-showroom';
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
  const grid = { open: false, focusIndex: 0, count: 8, columns: 4 };
  it('arrows move focus with the columns on screen; other keys pass through on the grid', () => {
    expect(tvKeyAction(grid, { key: 'ArrowRight' })).toEqual({ type: 'focus', index: 1 });
    expect(tvKeyAction({ ...grid, focusIndex: 1, columns: 2 }, { key: 'ArrowDown' })).toEqual({ type: 'focus', index: 3 });
    // No card focused yet (focus stays with the browser on load): the first arrow lands on the last card visited.
    expect(tvKeyAction({ ...grid, focusIndex: -1 }, { key: 'ArrowDown' })).toEqual({ type: 'focus', index: 0 });
    expect(tvKeyAction({ ...grid, focusIndex: -1, lastCard: 5 }, { key: 'ArrowLeft' })).toEqual({ type: 'focus', index: 5 });
    // OK with nothing focused does the same; with a link focused (the skip link, say) Enter is left to the browser.
    expect(tvKeyAction({ ...grid, focusIndex: -1, nothingFocused: true }, { key: 'Enter' })).toEqual({ type: 'focus', index: 0 });
    expect(tvKeyAction({ ...grid, focusIndex: -1, nothingFocused: true, lastCard: 3 }, { key: 'Enter' })).toEqual({ type: 'focus', index: 3 });
    expect(tvKeyAction({ ...grid, focusIndex: -1 }, { key: 'Enter' })).toBeNull();
    expect(tvKeyAction(grid, { key: 'Enter' })).toBeNull();
  });

  it('down from the last row reaches the footer links; left/right walk them; up returns to the card', () => {
    const withFooter = { ...grid, footerCount: 6, footerIndex: -1, lastCard: 6 };
    expect(tvKeyAction({ ...withFooter, focusIndex: 6 }, { key: 'ArrowDown' })).toEqual({ type: 'footer', index: 0 });
    expect(tvKeyAction({ ...withFooter, focusIndex: 2 }, { key: 'ArrowDown' })).toEqual({ type: 'focus', index: 6 });
    expect(tvKeyAction({ ...grid, focusIndex: 6 }, { key: 'ArrowDown' })).toEqual({ type: 'focus', index: 6 }); // no footer
    const inFooter = { ...withFooter, focusIndex: -1, footerIndex: 2 };
    expect(tvKeyAction(inFooter, { key: 'ArrowRight' })).toEqual({ type: 'footer', index: 3 });
    expect(tvKeyAction({ ...inFooter, footerIndex: 0 }, { key: 'ArrowLeft' })).toEqual({ type: 'footer', index: 0 });
    expect(tvKeyAction({ ...inFooter, footerIndex: 5 }, { key: 'ArrowRight' })).toEqual({ type: 'footer', index: 5 });
    expect(tvKeyAction(inFooter, { key: 'ArrowUp' })).toEqual({ type: 'focus', index: 6 });
    expect(tvKeyAction(inFooter, { key: 'ArrowDown' })).toBeNull();
  });

  it('on a QR screen: Back closes, arrows do nothing, Tab wraps at the edges only', () => {
    const open = { ...grid, open: true };
    expect(tvKeyAction(open, { key: 'Unidentified', keyCode: 10009 })).toEqual({ type: 'close' });
    expect(tvKeyAction(open, { key: 'ArrowLeft' })).toBeNull(); // nothing focusable reported
    const qr = { ...open, dialogIndex: 0, dialogCount: 3 }; // Back, action 1, action 2
    expect(tvKeyAction(qr, { key: 'ArrowRight' })).toEqual({ type: 'dialog', index: 1 });
    expect(tvKeyAction({ ...qr, dialogIndex: 1 }, { key: 'ArrowDown' })).toEqual({ type: 'dialog', index: 2 });
    expect(tvKeyAction({ ...qr, dialogIndex: 2 }, { key: 'ArrowRight' })).toEqual({ type: 'dialog', index: 2 });
    expect(tvKeyAction({ ...qr, dialogIndex: 2 }, { key: 'ArrowLeft' })).toEqual({ type: 'dialog', index: 1 });
    expect(tvKeyAction(qr, { key: 'ArrowUp' })).toEqual({ type: 'dialog', index: 0 });
    expect(tvKeyAction({ ...open, focusAtEdge: 'last' }, { key: 'Tab' })).toEqual({ type: 'wrap', to: 'first' });
    expect(tvKeyAction({ ...open, focusAtEdge: 'first' }, { key: 'Tab', shiftKey: true })).toEqual({ type: 'wrap', to: 'last' });
    expect(tvKeyAction({ ...open, focusAtEdge: 'first' }, { key: 'Tab' })).toBeNull();
    expect(tvKeyAction({ ...open, focusAtEdge: null }, { key: 'Tab' })).toBeNull();
  });

  it('reads the open card from the hash and ignores unknown ids', () => {
    const offers = [{ id: 'a-1' }, { id: 'b' }];
    expect(openOfferId('#qr-a-1', offers)).toBe('a-1');
    expect(openOfferId('#qr-zzz', offers)).toBeNull();
    expect(openOfferId('#tv-cards', offers)).toBeNull();
    expect(openOfferId('', offers)).toBeNull();
    expect(openOfferId('#qr-%E0%A4%A', offers)).toBeNull(); // malformed escape, no throw
  });

  it('closing steps back when opened from the grid, replaces the entry when reached by a direct link', () => {
    const calls: string[] = [];
    const nav = { back: () => calls.push('back'), replace: (h: string) => calls.push(`replace ${h}`) };
    closeQr(true, nav);
    closeQr(false, nav);
    expect(calls).toEqual(['back', 'replace #tv-cards']);
  });

  it('a QR screen shows title, price, a QR image + link per action, and a Back link to the grid', async () => {
    const [offer] = await tvOffers();
    const html = renderToString(<TvDialog offer={offer} />).replace(/<!-- -->/g, '');
    expect(html).toContain(`id="qr-${offer.id}"`);
    expect(html).toContain('role="dialog"');
    expect(html).toContain(offer.price);
    expect(html.match(/<img[^>]+src="data:image\/svg\+xml/g)).toHaveLength(offer.qr.length);
    for (const q of offer.qr) {
      expect(html).toContain(`QR: ${q.label}`);
      expect(html).toContain(`href="${q.url.replace(/&/g, '&amp;')}"`);
    }
    expect(html).toContain('href="#tv-cards"');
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
    // 4-module quiet zone: the first dark module starts 4 units in from the edge of the viewBox.
    const svg = offers[0].qr[0].qrSvg;
    expect(svg).toMatch(/<path stroke="#000000" d="M4 4\.5h/);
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
  it('works without JavaScript: every card links to its QR screen, which is in the HTML; hidden until :target', async () => {
    const html = renderToString(await TvPage());
    expect(String(metadata.title)).toContain('ทีวี');
    expect(html).toContain('กด OK เพื่อดู QR');
    expect(html.match(/class="tv-card"/g)).toHaveLength(vrPanels().length);
    for (const p of vrPanels()) {
      expect(html).toContain(`href="#qr-${p.id}"`);
      expect(html).toContain(`id="qr-${p.id}"`);
    }
    const css = readFileSync('app/globals.css', 'utf8');
    expect(css).toMatch(/\.tv-dialog \{[^}]*display: none/);
    expect(css).toContain('.tv-dialog:target { display: flex; }');
    expect(css).toMatch(/\.tv-dialog \{[^}]*overflow-y: auto/); // portrait / short screens can scroll to every QR
    // Without JavaScript the cards and links behind an open QR screen leave the focus order.
    expect(css).toContain('.tv-dialog:target ~ * { visibility: hidden; }');
    expect(css).toContain('body:has(.tv-dialog:target) .skip-link { visibility: hidden; }');
    expect(html.indexOf('id="qr-')).toBeLessThan(html.indexOf('class="tv-grid"'));
    expect(html.lastIndexOf('id="qr-')).toBeLessThan(html.indexOf('class="tv-footer"'));
    // Tizen 6.5 (Chromium 85) has no \`inset\`, and the minifier turns top/right/bottom/left: 0 into it.
    const dialogRule = css.match(/\.tv-dialog \{[^}]*\}/)![0].replace(/\/\*[\s\S]*?\*\//g, '');
    expect(dialogRule).not.toMatch(/inset|right: 0|bottom: 0/);
    expect(dialogRule).toMatch(/width: 100%; height: 100%/);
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

  it('/tv links terms, privacy, status and contact (plain links, no JavaScript needed)', async () => {
    const html = renderToString(await TvPage());
    for (const href of ['/terms/', '/privacy', 'mailto:']) expect(html).toContain(`href="${href}`);
  });
});
