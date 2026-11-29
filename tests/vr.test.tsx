import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import VrPage, { metadata } from '@/app/vr/page';
import { immersiveVrSupported, VrShowroom, vrStatus } from '@/components/vr-showroom';
import { LINE_OA_URL } from '@/lib/channels';
import { buildOffers, formatThb, seoPlans } from '@/lib/offers';
import {
  actionAt,
  arcLayout,
  LIST_REF,
  buttonRects,
  drawPanel,
  PANEL_M,
  PANEL_PX,
  showroomLayout,
  vrPanels,
  vrReference,
  withVrReference,
  wrapText,
  type PanelContext,
} from '@/lib/vr';

const strip = (html: string) => html.replace(/<!-- -->/g, '');

function fakeContext() {
  const calls: { text: string; x: number; y: number; font: string; fill: string }[] = [];
  const fills: string[] = [];
  const ctx: PanelContext = {
    fillStyle: '',
    font: '',
    textBaseline: 'top',
    textAlign: 'left',
    fillRect: () => fills.push(String(ctx.fillStyle)),
    fillText: (text, x, y) => calls.push({ text, x, y, font: ctx.font, fill: String(ctx.fillStyle) }),
    measureText: (text) => ({ width: text.length * 20 }),
    beginPath: () => {},
    roundRect: () => {},
    fill: () => fills.push(String(ctx.fillStyle)),
  };
  return { ctx, calls, fills };
}

describe('VR showroom panels', () => {
  const panels = vrPanels();

  it('shows every build offer and SEO plan, prices from lib/offers.ts', () => {
    expect(panels.map((p) => p.id)).toEqual([...buildOffers.map((o) => o.id), ...seoPlans.map((p) => p.id)]);
    expect(panels[0].price).toBe(`เริ่มต้น ${formatThb(buildOffers[0].fromThb)}`);
    expect(panels.at(-1)!.price).toContain('/เดือน');
  });

  it('build offers are quote-first: LINE quote first, deposit second; SEO pays directly', () => {
    buildOffers.forEach((offer, i) => {
      expect(panels[i].actions[0]).toEqual({ label: 'ขอใบเสนอราคาทาง LINE', url: LINE_OA_URL, primary: true });
      expect(panels[i].actions[1].url).toBe(offer.depositUrl);
      expect(panels[i].note).toContain('มัดจำหลังตกลงใบเสนอราคา');
    });
    seoPlans.forEach((plan, i) => {
      const panel = panels[buildOffers.length + i];
      expect(panel.actions.map((a) => a.url)).toEqual([plan.thbUrl, plan.usdUrl]);
      expect(panel.note).toBe(plan.monthly ? 'ตัดผ่านบัตรทุกเดือน ยกเลิกได้' : 'บัตร · PromptPay เฉพาะเงินบาท');
    });
  });

  it('hit-tests buttons from uv (v grows upward) and misses outside them', () => {
    const [first, second] = buttonRects(2);
    const uvOf = (x: number, y: number) => ({ x: x / PANEL_PX.width, y: 1 - y / PANEL_PX.height });
    expect(actionAt(panels[0], uvOf(first.x + 5, first.y + 5))).toBe(0);
    expect(actionAt(panels[0], uvOf(second.x + second.width - 5, second.y + second.height - 5))).toBe(1);
    expect(actionAt(panels[0], uvOf(first.x + first.width + 10, first.y + 10))).toBe(-1); // the gap
    expect(actionAt(panels[0], uvOf(100, 100))).toBe(-1);
    expect(second.x + second.width).toBeLessThanOrEqual(PANEL_PX.width - 48);
  });

  it('draws title, price and buttons; the hovered button changes colour', () => {
    const plain = fakeContext();
    drawPanel(plain.ctx, panels[0], 'Noto', -1);
    const texts = plain.calls.map((c) => c.text);
    expect(texts).toContain(panels[0].price);
    expect(texts).toContain('ขอใบเสนอราคาทาง LINE');
    expect(plain.calls.every((c) => c.font.endsWith('Noto'))).toBe(true);
    for (const call of plain.calls) expect(call.x * 1).toBeLessThan(PANEL_PX.width);
    const hovered = fakeContext();
    drawPanel(hovered.ctx, panels[0], 'Noto', 0);
    expect(hovered.fills).not.toEqual(plain.fills);
    const second = fakeContext();
    drawPanel(second.ctx, panels[0], 'Noto', 1);
    expect(second.fills).not.toEqual(plain.fills);
  });
});

describe('wrapText', () => {
  const measure = (s: string) => s.length * 10;

  it('breaks Thai on word boundaries without spaces', () => {
    const lines = wrapText('ระบบจองคิวนัดหมายผ่านไลน์', 60, measure, 10);
    expect(lines.join('')).toBe('ระบบจองคิวนัดหมายผ่านไลน์');
    expect(lines.length).toBeGreaterThan(1);
    for (const line of lines) expect(measure(line)).toBeLessThanOrEqual(60);
  });

  it('falls back to spaces when Intl.Segmenter is missing', () => {
    const original = Object.getOwnPropertyDescriptor(Intl, 'Segmenter')!;
    Reflect.deleteProperty(Intl, 'Segmenter'); // simulate an older browser
    try {
      expect(wrapText('one two three', 70, measure, 3)).toEqual(['one two', 'three']);
    } finally {
      Object.defineProperty(Intl, 'Segmenter', original);
    }
  });

  it('keeps short text on one line and ends cut text with an ellipsis', () => {
    expect(wrapText('สั้น', 100, measure, 2)).toEqual(['สั้น']);
    const cut = wrapText('one two three four five six seven', 90, measure, 2);
    expect(cut).toHaveLength(2);
    expect(cut[1].endsWith('…')).toBe(true);
    expect(measure(cut[1])).toBeLessThanOrEqual(90);
  });
});

describe('layout and references', () => {
  it('arcs panels symmetrically in front of the viewer, facing them', () => {
    const row = arcLayout(3, 2, 60, 1.5);
    expect(row[1]).toMatchObject({ x: 0, y: 1.5, z: -2 });
    expect(row[0].x).toBeCloseTo(-row[2].x);
    expect(row[0].rotationY).toBeCloseTo(-row[2].rotationY);
    expect(arcLayout(1, 2, 60, 1)[0]).toMatchObject({ x: 0, z: -2, rotationY: -0 });
    const all = showroomLayout(vrPanels());
    expect(all).toHaveLength(vrPanels().length);
    expect(new Set(all.map((p) => p.y))).toEqual(new Set([1.95, 1.25]));
    // neighbours on a row never overlap: chord between centres >= panel width
    const top = all.filter((p) => p.y === 1.95);
    for (let i = 1; i < top.length; i++) expect(Math.hypot(top[i].x - top[i - 1].x, top[i].z - top[i - 1].z)).toBeGreaterThanOrEqual(PANEL_M.width);
  });

  it('makes a 32-hex reference and tags only Stripe links with vr_<ref>', () => {
    expect(vrReference()).toMatch(/^[0-9a-f]{32}$/);
    expect(vrReference((b) => b.fill(255))).toBe('f'.repeat(32));
    const url = withVrReference(buildOffers[0].depositUrl, 'ab'.repeat(16));
    expect(new URL(url).searchParams.get('client_reference_id')).toBe(`vr_${'ab'.repeat(16)}`);
    expect(withVrReference(LINE_OA_URL, 'x')).toBe(LINE_OA_URL);
  });

  it('reports immersive VR support safely', async () => {
    expect(await immersiveVrSupported(undefined)).toBe(false);
    expect(await immersiveVrSupported({ isSessionSupported: async () => true } as unknown as XRSystem)).toBe(true);
    expect(await immersiveVrSupported({ isSessionSupported: async () => { throw new Error('blocked'); } } as unknown as XRSystem)).toBe(false);
  });
});

describe('/vr page', () => {
  it('renders the showroom, Quest steps and a plain list with every payment link; in the sitemap', () => {
    const html = strip(renderToString(<VrPage />));
    expect(html).toContain('โชว์รูม VR');
    expect(html).toContain('Meta Quest Browser');
    expect(html).toContain('class="vr-canvas"');
    expect(html).toContain('มัดจำหลังตกลงใบเสนอราคา');
    for (const offer of buildOffers) expect(html).toContain(withVrReference(offer.depositUrl, LIST_REF).replace(/&/g, '&amp;'));
    expect(html).toContain(`client_reference_id=vr_${LIST_REF}`);
    for (const plan of seoPlans) expect(html).toContain(withVrReference(plan.thbUrl, LIST_REF));
    expect(String(metadata.title)).toContain('โชว์รูม VR');
    expect(readFileSync('app/sitemap.ts', 'utf8')).toContain("'/vr',");
  });

  it('status line: failure and a refused VR request say what to do; retry keeps the button', () => {
    const base = { support: 'supported' as const, failed: false, enterError: false };
    expect(vrStatus(base)).toContain('เข้าสู่ VR');
    expect(vrStatus({ ...base, enterError: true })).toContain('อีกครั้ง');
    expect(vrStatus({ ...base, failed: true })).toContain('รายการด้านล่าง');
    expect(vrStatus({ ...base, support: 'unsupported' })).toContain('Meta Quest Browser');
    expect(vrStatus({ ...base, support: 'checking' })).toContain('กำลังตรวจ');
  });

  it('server render waits for the support check before offering the VR button', () => {
    const html = strip(renderToString(<VrShowroom panels={vrPanels()} />));
    expect(html).toContain('กำลังตรวจว่าเบราว์เซอร์รองรับ VR');
    expect(html).not.toContain('เข้าสู่ VR</button>');
  });

  it('three.js stays out of every page but /vr (dynamic import only)', () => {
    expect(readFileSync('components/vr-showroom.tsx', 'utf8')).toContain("import('@/lib/vr-scene')");
    expect(readFileSync('components/vr-showroom.tsx', 'utf8')).toMatch(/import type \{ Showroom \} from '@\/lib\/vr-scene'/);
    expect(readFileSync('lib/vr.ts', 'utf8')).not.toContain("from 'three'");
  });
});
