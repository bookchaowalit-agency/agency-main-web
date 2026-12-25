import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import PricingPage, { metadata as pricingMeta } from '@/app/pricing/page';
import TermsPage from '@/app/terms/page';
import ThankYouPage, { metadata as thankYouMeta } from '@/app/thank-you/page';
import HomePage from '@/app/page';
import { jobSizes } from '@/components/job-size';
import sitemap from '@/app/sitemap';
import { BOOK_CALL_URL } from '@/lib/channels';
import { buildOffers, formatThb, mailtoFor, seoPlans } from '@/lib/offers';

const STRIPE = /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+$/;

describe('offer data', () => {
  it('every checkout link is a live Stripe Payment Link (never a test_ link) and unique', () => {
    const urls = [...buildOffers.flatMap((o) => [o.depositUrl, o.maintenanceUrl]), ...seoPlans.flatMap((p) => [p.thbUrl, p.usdUrl])];
    for (const url of urls) {
      expect(url).toMatch(STRIPE);
      expect(url).not.toContain('/test_');
    }
    expect(new Set(urls).size).toBe(urls.length);
  });

  it('a deposit is half the starting price and the range starts at it', () => {
    for (const offer of buildOffers) {
      expect(offer.depositThb * 2, offer.id).toBe(offer.fromThb);
      expect(offer.toThb, offer.id).toBeGreaterThan(offer.fromThb);
      // The page states the care price once for every offer.
      expect(offer.maintenanceThb, offer.id).toBe(buildOffers[0].maintenanceThb);
    }
  });

  it('formats baht with digit grouping and encodes mail subjects', () => {
    expect(formatThb(12500)).toBe('฿12,500');
    expect(mailtoFor('ขอใบเสนอราคา')).toBe(`mailto:bookchaowalit.work@gmail.com?subject=${encodeURIComponent('ขอใบเสนอราคา')}`);
  });
});

describe('pricing, terms and thank-you pages', () => {
  it('pricing shows every offer with its deposit and care links, and no form', () => {
    // React separates adjacent text parts with <!-- -->; drop them so a button reads as one label.
    const html = renderToString(<PricingPage />).replaceAll('<!-- -->', '');
    // Each card holds its own links on the right buttons: a swapped deposit/care or THB/USD link fails here.
    const cards = html.split('<article').slice(1);
    expect(cards).toHaveLength(buildOffers.length + seoPlans.length);
    buildOffers.forEach((offer, i) => {
      expect(cards[i]).toContain(`id="${offer.id}-name"`);
      expect(cards[i]).toContain(`href="${offer.depositUrl}" rel="noopener">ชำระมัดจำ ${formatThb(offer.depositThb)}<`);
      expect(cards[i]).toContain(`href="${offer.maintenanceUrl}" rel="noopener">สมัครดูแลรายเดือน`);
    });
    seoPlans.forEach((plan, i) => {
      const card = cards[buildOffers.length + i];
      expect(card).toContain(`id="${plan.id}-name"`);
      expect(card).toContain(`href="${plan.thbUrl}" rel="noopener">ชำระเป็นเงินบาท<`);
      expect(card).toContain(`href="${plan.usdUrl}" rel="noopener" lang="en">Pay in USD ($${plan.usd})`);
    });
    // The free call comes first and is the only button; paying is a plain link after it.
    for (const card of cards) {
      const buttons = card.match(/<a class="btn[^>]*>/g) ?? [];
      expect(buttons).toHaveLength(1);
      expect(buttons[0]).toContain(`href="${BOOK_CALL_URL}"`);
      expect(card.indexOf(buttons[0]!)).toBeLessThan(card.indexOf('https://buy.stripe.com/'));
    }
    expect(html).toContain('href="/terms"');
    expect(html).not.toMatch(/<form/);
    expect(pricingMeta.title).toBeTruthy();
  });

  it('pricing says where a small job ends, without a second price or a link to another brand', () => {
    const html = renderToString(<PricingPage />).replaceAll('<!-- -->', '');
    const section = html.slice(html.indexOf('id="job-size-title"'), html.indexOf('id="seo-title"'));
    for (const job of jobSizes) {
      expect(section, job.id).toContain(job.small);
      expect(section, job.id).toContain(job.large);
    }
    // The only figure is the care price that every offer on the page shares.
    expect(section.match(/฿[\d,]+/g)).toEqual([formatThb(buildOffers[0].maintenanceThb)]);
    expect(section).not.toContain('<a ');
  });

  it('terms cover payment, deposit, refunds and contact', () => {
    const html = renderToString(<TermsPage />);
    for (const heading of ['การชำระเงิน', 'มัดจำและใบเสนอราคา', 'การยกเลิกและการคืนเงิน', 'ติดต่อ']) expect(html).toContain(heading);
    expect(html).toContain('mailto:bookchaowalit.work@gmail.com');
  });

  it('thank-you page is never indexed and is not in the sitemap', () => {
    expect(renderToString(<ThankYouPage />)).toContain('ขอบคุณที่ชำระเงิน');
    expect(thankYouMeta.robots).toEqual({ index: false, follow: false });
    expect(sitemap().map((entry) => entry.url).some((url) => url.endsWith('/thank-you'))).toBe(false);
  });

  it('home and header link the pricing page; every footer links the terms', () => {
    const html = renderToString(<HomePage />);
    expect(html.match(/href="\/pricing\/"/g)?.length).toBeGreaterThanOrEqual(2);
    expect(renderToString(<PricingPage />)).toContain('href="/terms"');
  });
});

describe('public/offers.json (read by the LINE and Telegram sales bots)', () => {
  it('is the committed copy of lib/offers.ts (run npm run offers:json after a price change)', async () => {
    const { readFileSync } = await import('node:fs');
    const { offersFeed } = await import('@/lib/offers-feed');
    const committed = JSON.parse(readFileSync('public/offers.json', 'utf8'));
    expect(committed).toEqual(JSON.parse(JSON.stringify(offersFeed())));
    expect(committed.build_offers).toEqual(JSON.parse(JSON.stringify(buildOffers)));
    expect(committed.seo_plans).toEqual(JSON.parse(JSON.stringify(seoPlans)));
  });
});

// The LINE and Telegram bots (platform-webhooks-worker src/line.ts isOffersDoc) reject the whole feed
// and fall back to a /pricing link when it breaks these limits; keep them in step with that check.
describe('offers feed stays within the sales bots limits', () => {
  // Same rules as isOffersDoc in the worker (shortText / amount / STRIPE_LINK there).
  const shortText = (v: unknown, max: number) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
  const amount = (v: unknown) => typeof v === 'number' && Number.isInteger(v) && v > 0 && v < 10_000_000;
  const link = /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]{1,200}$/;

  it('fits the LINE carousel, Telegram buttons and the bot validator', () => {
    expect(buildOffers.length).toBeGreaterThan(0);
    expect(seoPlans.length).toBeLessThanOrEqual(3);
    expect(buildOffers.length + (seoPlans.length ? 1 : 0)).toBeLessThanOrEqual(12);
    for (const o of buildOffers) {
      expect(shortText(o.id, 40) && /^[a-z0-9-]+$/.test(o.id), o.id).toBe(true);
      expect(new TextEncoder().encode(`quote:${o.id}`).byteLength).toBeLessThanOrEqual(64);
      expect(shortText(o.name, 60) && shortText(o.thaiName, 80) && shortText(o.summary, 300), o.id).toBe(true);
      expect([o.fromThb, o.toThb, o.depositThb, o.maintenanceThb].every(amount), o.id).toBe(true);
      expect(o.depositUrl).toMatch(link);
    }
    for (const p of seoPlans) {
      expect(shortText(p.name, 30) && amount(p.thb) && typeof p.monthly === 'boolean', p.id).toBe(true);
      expect(p.thbUrl).toMatch(link);
    }
  });
});
