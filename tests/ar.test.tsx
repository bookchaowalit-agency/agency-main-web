import { existsSync, readFileSync, statSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import ArPage, { metadata } from '@/app/ar/page';
import { QuickLookCards, QuickLookList, quickLookMessageHandler, supportsQuickLook } from '@/components/quick-look-cards';
import { immersiveVrSupported, vrStatus } from '@/components/vr-showroom';
import { cardFingerprint } from '@/lib/ar-card-fingerprint';
import { quickLookHref, QUICK_LOOK_TAPPED } from '@/lib/ar-cards';
import { LINE_OA_URL } from '@/lib/channels';
import { buildOffers, seoPlans } from '@/lib/offers';
import { LIST_REF, vrPanels, withVrReference } from '@/lib/vr';

const strip = (html: string) => html.replace(/<!-- -->/g, '');
const panels = vrPanels();

describe('AR Quick Look cards (iPhone)', () => {
  it('every card has a committed picture and USDZ model made from the current card text', () => {
    const { cards } = JSON.parse(readFileSync('public/ar/cards.json', 'utf8')) as { cards: { id: string; fingerprint: string }[] };
    // Stale? Re-run scripts/ar-cards/render-cards.mjs and make-usdz.py (README "AR").
    expect(cards).toEqual(panels.map((p) => ({ id: p.id, fingerprint: cardFingerprint(p) })));
    for (const { id } of cards) {
      expect(existsSync(`public/ar/${id}.png`), id).toBe(true);
      const usdz = readFileSync(`public/ar/${id}.usdz`);
      expect(usdz.subarray(0, 4).toString('binary'), id).toBe('PK\u0003\u0004'); // a zip, as USDZ must be
      expect(usdz.includes(Buffer.from(`textures/${id}.png`)), id).toBe(true);
      // USDZ stores files uncompressed, so the model must contain the current picture byte for byte
      // (catches running render-cards.mjs without make-usdz.py).
      expect(usdz.includes(readFileSync(`public/ar/${id}.png`)), `${id}.usdz embeds an old picture`).toBe(true);
      expect(statSync(`public/ar/${id}.usdz`).size).toBeLessThan(300_000);
    }
  });

  it('the fingerprint changes when the drawn text changes, not when only a link changes', () => {
    const base = panels[0];
    expect(cardFingerprint({ ...base, price: 'เริ่มต้น ฿1' })).not.toBe(cardFingerprint(base));
    const relinked = { ...base, actions: base.actions.map((a) => ({ ...a, url: 'https://example.com/' })) };
    expect(cardFingerprint(relinked)).toBe(cardFingerprint(base));
  });

  it('Quick Look link: model + banner (first action label, title, price), spaces as %20', () => {
    const href = quickLookHref(panels[0]);
    const [path, fragment] = href.split('#');
    expect(path).toBe(`/ar/${panels[0].id}.usdz`);
    expect(fragment).not.toContain('+');
    const banner = new URLSearchParams(fragment);
    expect(banner.get('callToAction')).toBe('ขอใบเสนอราคาทาง LINE');
    expect(banner.has('callToActionText')).toBe(false);
    expect(banner.get('checkoutTitle')).toBe(panels[0].title);
    expect(banner.get('checkoutSubtitle')).toBe(panels[0].price);
    expect(QUICK_LOOK_TAPPED).toBe('_apple_ar_quicklook_button_tapped');
  });

  it('detects Quick Look through relList.supports("ar")', () => {
    const doc = (supports: boolean | undefined) =>
      ({ createElement: () => ({ relList: supports === undefined ? undefined : { supports: (t: string) => supports && t === 'ar' } }) }) as unknown as Document;
    expect(supportsQuickLook(doc(true))).toBe(true);
    expect(supportsQuickLook(doc(false))).toBe(false);
    expect(supportsQuickLook(doc(undefined))).toBe(false);
  });

  it('server render (and non-iPhone browsers) show a note, no rel="ar" link that would download a file', () => {
    const html = renderToString(<QuickLookCards panels={panels} />);
    expect(html).toContain('Safari บน iPhone');
    expect(html).not.toContain('rel="ar"');
  });
});

describe('Quick Look links and banner taps', () => {
  it('lists every card picture as a rel="ar" link carrying its first action', () => {
    const html = renderToString(<QuickLookList panels={panels} />);
    expect(html.match(/rel="ar"/g)).toHaveLength(panels.length);
    for (const p of panels) {
      expect(html).toContain(`src="/ar/${p.id}.png"`);
      expect(html).toContain(`data-action="${p.actions[0].url}"`);
    }
  });

  it('a banner tap opens the card action tagged ar_<ref>; other messages are ignored', () => {
    const opened: string[] = [];
    const handle = quickLookMessageHandler('cd'.repeat(16), (url) => opened.push(url));
    const event = (data: string, action?: string) => ({ data, target: { dataset: action ? { action } : {} } }) as unknown as Event;
    handle(event('something-else', seoPlans[0].thbUrl));
    handle(event(QUICK_LOOK_TAPPED));
    handle(event(QUICK_LOOK_TAPPED, LINE_OA_URL));
    handle(event(QUICK_LOOK_TAPPED, seoPlans[0].thbUrl));
    expect(opened).toEqual([LINE_OA_URL, withVrReference(seoPlans[0].thbUrl, 'cd'.repeat(16), 'ar')]);
  });
});

describe('WebXR AR (Android Chrome, Quest 3)', () => {
  it('asks for immersive-ar and has AR wording', async () => {
    const asked: string[] = [];
    const xr = { isSessionSupported: async (mode: string) => { asked.push(mode); return true; } } as unknown as XRSystem;
    expect(await immersiveVrSupported(xr, 'ar')).toBe(true);
    expect(asked).toEqual(['immersive-ar']);
    const base = { support: 'supported' as const, failed: false, enterError: false };
    expect(vrStatus(base, 'ar')).toContain('เปิด AR');
    expect(vrStatus({ ...base, support: 'unsupported' }, 'ar')).toContain('iPhone');
    expect(vrStatus({ ...base, enterError: true }, 'ar')).toContain('กล้อง');
    expect(vrStatus({ ...base, support: 'checking' }, 'ar')).toContain('AR');
  });

  it('tags Stripe links with ar_ and leaves LINE alone', () => {
    const url = withVrReference(buildOffers[0].depositUrl, 'ab'.repeat(16), 'ar');
    expect(new URL(url).searchParams.get('client_reference_id')).toBe(`ar_${'ab'.repeat(16)}`);
    expect(withVrReference(LINE_OA_URL, 'x', 'ar')).toBe(LINE_OA_URL);
  });
});

describe('/ar page', () => {
  it('renders iPhone steps, card pictures, the AR showroom and every link tagged ar_list; in the sitemap', () => {
    const html = strip(renderToString(<ArPage />));
    expect(String(metadata.title)).toContain('AR');
    expect(html).toContain('Safari');
    expect(html).toContain('class="vr-canvas"');
    expect(html).toContain('กำลังตรวจว่าเบราว์เซอร์เปิด AR ได้หรือไม่');
    for (const plan of seoPlans) expect(html).toContain(withVrReference(plan.thbUrl, LIST_REF, 'ar'));
    expect(html).toContain(`client_reference_id=ar_${LIST_REF}`);
    expect(readFileSync('app/sitemap.ts', 'utf8')).toContain("'/ar',");
    expect(readFileSync('components/site-links.tsx', 'utf8')).toContain('href="/ar"');
  });
});

describe('hosting', () => {
  it('serves the models with the USDZ media type AR Quick Look expects', () => {
    const config = JSON.parse(readFileSync('vercel.json', 'utf8')) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
    const rule = config.headers.find((h) => new RegExp(`^${h.source.replace('(.*)', '.*')}$`).test('/ar/seo-focused-start.usdz'));
    expect(rule?.headers).toContainEqual({ key: 'Content-Type', value: 'model/vnd.usdz+zip' });
  });
});
