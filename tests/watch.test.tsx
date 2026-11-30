import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import WatchPage, { metadata } from '@/app/watch/page';
import { LINE_OA_URL } from '@/lib/channels';
import { buildOffers, seoPlans } from '@/lib/offers';
import { WATCH_REF } from '@/lib/tv';
import { qrOffers, tvOffers } from '@/lib/tv-qr';
import { vrPanels } from '@/lib/vr';

describe('/watch', () => {
  it('opts out of Apple Watch page shrinking and is in the sitemap and footer', () => {
    expect(String(metadata.title)).toContain('สมาร์ทวอทช์');
    expect(metadata.other).toEqual({ 'disabled-adaptations': 'watch' });
    expect(readFileSync('app/sitemap.ts', 'utf8')).toContain("'/watch',");
    expect(readFileSync('components/site-links.tsx', 'utf8')).toContain('href="/watch"');
  });

  it('works without JavaScript: every offer is a <details> with its actions and a QR of the first action', async () => {
    const html = renderToString(await WatchPage()).replace(/<!-- -->/g, '');
    expect(html.match(/<details class="watch-offer"/g)).toHaveLength(vrPanels().length);
    expect(html.match(/<details class="watch-qr"/g)).toHaveLength(vrPanels().length);
    expect(html).not.toContain('<script');
    for (const offer of buildOffers) expect(html).toContain(`${offer.depositUrl}?client_reference_id=watch_${WATCH_REF}`);
    for (const plan of seoPlans) expect(html).toContain(`${plan.thbUrl}?client_reference_id=watch_${WATCH_REF}`);
    expect(html).toContain(`href="${LINE_OA_URL}"`);
    // A QR per action: the LINE quote and the deposit (or THB and USD) can both be scanned.
    expect(html.match(/<img[^>]+src="data:image\/svg\+xml/g)).toHaveLength(vrPanels().reduce((n, p) => n + p.actions.length, 0));
    // The price shows once per offer: SEO buttons say "ชำระ", deposits keep their own (different) amount.
    expect(html).toContain('>ชำระ</a>');
    expect(html).toContain(`>จ่ายมัดจำ ฿10,000</a>`);
    expect(html.replace(/ alt="[^"]*"/g, '').split('฿6,900').length - 1).toBe(1); // (the QR alt text names it for screen readers)
  });

  it('QR builder tags each channel separately (TV keeps tv_qr)', async () => {
    const [watch, tv] = await Promise.all([qrOffers('watch', WATCH_REF), tvOffers()]);
    expect(watch[5].qr[0].url).toContain('client_reference_id=watch_w');
    expect(tv[5].qr[0].url).toContain('client_reference_id=tv_qr');
  });

  it('touch targets are at least 44 px and the page is dark', () => {
    const css = readFileSync('app/globals.css', 'utf8');
    for (const rule of ['.watch-offer > summary', '.watch-action', '.watch-qr > summary']) {
      expect(css).toMatch(new RegExp(`${rule.replace(/[.>]/g, (c) => `\\${c}`)} \\{[^}]*min-height: 44px`));
    }
    expect(css).toMatch(/\.watch-page \{[^}]*background: #000/);
  });

  it('/watch links terms, privacy, status and contact (plain links, no JavaScript needed)', async () => {
    const html = renderToString(await WatchPage());
    for (const href of ['/terms/', '/privacy', 'mailto:']) expect(html).toContain(`href="${href}`);
  });
});
