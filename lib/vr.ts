// Pure parts of the /vr showroom (app/vr/page.tsx): the panel model built from lib/offers.ts, the
// panel drawing and hit-testing in texture pixels, the arc layout and the per-visit Stripe reference.
// The three.js scene that uses them lives in lib/vr-scene.ts (needs WebGL / WebXR, so it is checked in a
// browser, not in Vitest).
import { LINE_OA_URL } from './channels.ts';
import { buildOffers, formatThb, seoPlans } from './offers.ts';

export type VrAction = { label: string; url: string; primary: boolean };
export type VrPanel = {
  id: string;
  eyebrow: string;
  title: string;
  summary: string;
  price: string;
  note: string;
  actions: readonly VrAction[];
};

/** Texture size of one panel, in pixels; the world size keeps the same 8:5 ratio. */
export const PANEL_PX = { width: 1024, height: 640 } as const;
// 1 m wide at 2.2 m: summary text is about 0.7° tall, readable on Quest 2/3.
export const PANEL_M = { width: 1, height: 0.625 } as const;
const PAD = 48;
const BUTTON_TOP = 516;
const BUTTON_HEIGHT = 84;
const BUTTON_GAP = 24;

// Build offers are quote-first (/terms): the first button asks for a quote on LINE, the deposit is
// second and says it follows the quote. SEO plans are fixed price and pay directly.
export function vrPanels(): VrPanel[] {
  const build = buildOffers.map((offer) => ({
    id: offer.id,
    eyebrow: offer.name,
    title: offer.thaiName,
    summary: offer.summary,
    price: `เริ่มต้น ${formatThb(offer.fromThb)}`,
    note: `ราคาสุดท้ายตามขอบเขต · มัดจำหลังตกลงใบเสนอราคา`,
    actions: [
      { label: 'ขอใบเสนอราคาทาง LINE', url: LINE_OA_URL, primary: true },
      { label: `จ่ายมัดจำ ${formatThb(offer.depositThb)}`, url: offer.depositUrl, primary: false },
    ],
  }));
  const seo = seoPlans.map((plan) => ({
    id: plan.id,
    eyebrow: plan.monthly ? 'SEO รายเดือน (ตัดบัตร)' : 'SEO จ่ายครั้งเดียว',
    title: plan.name,
    summary: plan.detail,
    price: `${formatThb(plan.thb)}${plan.monthly ? '/เดือน' : ''}`,
    note: plan.monthly ? 'ตัดผ่านบัตรทุกเดือน ยกเลิกได้' : 'บัตร · PromptPay เฉพาะเงินบาท',
    actions: [
      { label: `ชำระ ${formatThb(plan.thb)}`, url: plan.thbUrl, primary: true },
      { label: `Pay in USD ($${plan.usd})`, url: plan.usdUrl, primary: false },
    ],
  }));
  return [...build, ...seo];
}

export type Rect = { x: number; y: number; width: number; height: number };

export function buttonRects(count: number): Rect[] {
  const width = (PANEL_PX.width - PAD * 2 - BUTTON_GAP * (count - 1)) / count;
  return Array.from({ length: count }, (_, index) => ({
    x: PAD + index * (width + BUTTON_GAP),
    y: BUTTON_TOP,
    width,
    height: BUTTON_HEIGHT,
  }));
}

/** Which action a ray hit, from the plane's uv (three.js: v grows upward). */
export function actionAt(panel: VrPanel, uv: { x: number; y: number }): number {
  const x = uv.x * PANEL_PX.width;
  const y = (1 - uv.y) * PANEL_PX.height;
  return buttonRects(panel.actions.length).findIndex(
    (rect) => x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height,
  );
}

// Intl.Segmenter is missing in some older browsers (Firefox before 125): fall back to spaces there.
type Segments = Iterable<{ segment: string }>;
function words(text: string): Segments {
  if (typeof Intl.Segmenter === 'function') return new Intl.Segmenter('th', { granularity: 'word' }).segment(text);
  // No regex lookbehind: older Safari cannot parse it, which would break the whole chunk.
  const words = text.split(' ');
  return words.map((w, i) => ({ segment: i < words.length - 1 ? `${w} ` : w }));
}

/** Wraps on Thai word boundaries (Thai has no spaces), at most maxLines lines, the last one with "…". */
export function wrapText(text: string, maxWidth: number, measure: (s: string) => number, maxLines: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const { segment } of words(text)) {
    const next = line + segment;
    if (line && measure(next.trimEnd()) > maxWidth) {
      lines.push(line.trim());
      line = segment.trimStart();
    } else {
      line = next;
    }
  }
  if (line.trim()) lines.push(line.trim());
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last && measure(`${last}…`) > maxWidth) last = last.slice(0, -1);
  kept[maxLines - 1] = `${last}…`;
  return kept;
}

/** The subset of CanvasRenderingContext2D the panel drawing needs (kept small so tests can fake it). */
export type PanelContext = {
  fillStyle: string | CanvasGradient | CanvasPattern;
  font: string;
  textBaseline: CanvasTextBaseline;
  textAlign: CanvasTextAlign;
  fillRect(x: number, y: number, w: number, h: number): void;
  fillText(text: string, x: number, y: number): void;
  measureText(text: string): { width: number };
  beginPath(): void;
  roundRect(x: number, y: number, w: number, h: number, r: number): void;
  fill(): void;
};

const INK = '#1d1d1f';
const MUTED = '#636366';
const SURFACE = '#ffffff';
const ACCENT = '#0066cc';
const HOVER = '#004c99';

/** Draws one panel; hovered is the action index under a ray (-1 for none). */
export function drawPanel(ctx: PanelContext, panel: VrPanel, fontFamily: string, hovered: number) {
  const width = PANEL_PX.width - PAD * 2;
  ctx.fillStyle = SURFACE;
  ctx.fillRect(0, 0, PANEL_PX.width, PANEL_PX.height);
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  ctx.fillStyle = MUTED;
  ctx.font = `500 26px ${fontFamily}`;
  ctx.fillText(panel.eyebrow.toUpperCase(), PAD, 40);

  ctx.fillStyle = INK;
  ctx.font = `700 44px ${fontFamily}`;
  wrapText(panel.title, width, (s) => ctx.measureText(s).width, 2).forEach((line, i) => ctx.fillText(line, PAD, 84 + i * 58));

  ctx.fillStyle = MUTED;
  ctx.font = `400 28px ${fontFamily}`;
  wrapText(panel.summary, width, (s) => ctx.measureText(s).width, 2).forEach((line, i) => ctx.fillText(line, PAD, 216 + i * 42));

  ctx.fillStyle = INK;
  ctx.font = `700 52px ${fontFamily}`;
  ctx.fillText(panel.price, PAD, 324);
  ctx.fillStyle = MUTED;
  ctx.font = `400 26px ${fontFamily}`;
  ctx.fillText(panel.note, PAD, 400);

  ctx.font = `600 30px ${fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  buttonRects(panel.actions.length).forEach((rect, i) => {
    const action = panel.actions[i];
    const active = i === hovered;
    ctx.fillStyle = action.primary ? (active ? HOVER : ACCENT) : active ? '#d2d2d7' : '#e5e5ea';
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.width, rect.height, 42);
    ctx.fill();
    ctx.fillStyle = action.primary ? SURFACE : INK;
    ctx.fillText(action.label, rect.x + rect.width / 2, rect.y + rect.height / 2 + 2);
  });
}

export type Placement = { x: number; y: number; z: number; rotationY: number };

/** count panels on an arc around the viewer (who faces -z), spanDeg wide, radius metres away. */
export function arcLayout(count: number, radius: number, spanDeg: number, y: number): Placement[] {
  const step = count > 1 ? (spanDeg * Math.PI) / 180 / (count - 1) : 0;
  const start = -step * (count - 1) / 2;
  return Array.from({ length: count }, (_, i) => {
    const angle = start + i * step;
    return { x: radius * Math.sin(angle), y, z: -radius * Math.cos(angle), rotationY: -angle };
  });
}

export const SHOWROOM_RADIUS = 2.2;

/** Five build offers on the upper row, the SEO plans below, all at a comfortable reading distance. */
export function showroomLayout(panels: readonly VrPanel[]): Placement[] {
  const build = panels.filter((p) => buildOffers.some((o) => o.id === p.id)).length;
  return [...arcLayout(build, SHOWROOM_RADIUS, 120, 1.95), ...arcLayout(panels.length - build, SHOWROOM_RADIUS, 60, 1.25)];
}

/** A random 32-hex reference for this visit; Stripe receives it as client_reference_id=vr_<ref>.
 * The page's plain link list (server-rendered, no per-visit state) uses the fixed ref LIST_REF. */
export const LIST_REF = 'list';
export function vrReference(random: (bytes: Uint8Array) => Uint8Array = (b) => crypto.getRandomValues(b)): string {
  return Array.from(random(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** The sales channel a Stripe link came from: VR, AR, the smart TV QR codes, the watch page or the car screen. */
export type XrChannel = ShowroomChannel | 'tv' | 'watch' | 'car' | 'speaker' | 'alexa' | 'glasses' | 'console';
/** Channels with a 3D showroom (components/vr-showroom.tsx). */
export type ShowroomChannel = 'vr' | 'ar';

/** Tags Stripe Payment Links with the channel (vr_, ar_, tv_, watch_, car_, speaker_, alexa_, glasses_ or console_); every other link is returned unchanged. */
export function withVrReference(url: string, ref: string, channel: XrChannel = 'vr'): string {
  const parsed = new URL(url);
  if (parsed.hostname !== 'buy.stripe.com') return url;
  parsed.searchParams.set('client_reference_id', `${channel}_${ref}`);
  return parsed.toString();
}
