// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import BookingDemoPage, { metadata as bookingMeta } from '@/app/demos/booking/page';
import ChatDemoPage, { metadata as chatMeta } from '@/app/demos/chat/page';
import HomePage from '@/app/page';
import PricingPage from '@/app/pricing/page';
import { BOOK_CALL_URL } from '@/lib/channels';
import { buildOffers, formatThb } from '@/lib/offers';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let cleanup: (() => void) | null = null;
beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 25, 9) });
});
afterEach(() => {
  cleanup?.();
  cleanup = null;
  document.body.innerHTML = '';
  vi.useRealTimers();
});

async function mount(node: React.ReactNode) {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  await act(async () => root.render(node));
  cleanup = () => act(() => root.unmount());
  return host;
}
const button = (host: Element, name: string) => {
  const found = [...host.querySelectorAll('button')].find((item) => (item.getAttribute('aria-label') ?? item.textContent) === name);
  if (!found) throw new Error(`no button "${name}"`);
  return found;
};
/** Presses buttons one by one and lets the bot's short pause pass. */
const press = async (host: Element, ...names: string[]) => {
  for (const name of names) {
    await act(async () => button(host, name).click());
    await act(async () => { vi.advanceTimersByTime(1000); });
  }
};

describe('demo pages', () => {
  const pages = [
    ['/demos/chat/', ChatDemoPage, chatMeta, 'line-chatbot-sme-v1'],
    ['/demos/booking/', BookingDemoPage, bookingMeta, 'appointment-booking-line-v1'],
  ] as const;

  it.each(pages)('%s says it is made up, ends with the free call and the price in lib/offers.ts, and is linked and listed', (path, Page, metadata, offerId) => {
    const html = renderToString(<Page />).replaceAll('<!-- -->', '');
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    const offer = buildOffers.find((item) => item.id === offerId)!;
    expect(main).toContain('ตัวอย่าง ข้อมูลสมมติ');
    expect(main).not.toMatch(/<form/);
    expect(main.split(`href="${BOOK_CALL_URL}"`)).toHaveLength(2);
    for (const price of [offer.fromThb, offer.toThb]) expect(main).toContain(formatThb(price));
    for (const text of [metadata.title, metadata.description]) expect(text).toBeTruthy();
    for (const page of [<HomePage key="home" />, <PricingPage key="pricing" />]) expect(renderToString(page)).toContain(`href="${path}"`);
    expect(readFileSync('app/sitemap.ts', 'utf8')).toContain(`'${path.replace(/\/$/, '')}'`);
    expect(JSON.parse(readFileSync('design-floor.json', 'utf8')).routes).toContain(path);
  });

  it('the sales demo has the icon, the same main button and the price in lib/offers.ts, and no text under 14px', () => {
    const html = readFileSync('public/demos/sales-summary/index.html', 'utf8');
    const offer = buildOffers.find((item) => item.id === 'sales-dashboard-line-v1')!;
    expect(html).toContain('<link rel="icon" href="/icons/icon-192.png"');
    expect(html).toContain(`href="${BOOK_CALL_URL}"`);
    for (const price of [offer.fromThb, offer.toThb]) expect(html).toContain(formatThb(price));
    const sizes = [...html.matchAll(/font-size:(?:clamp\()?(\d*\.?\d+)(px|rem)/g)].map((m) => Number(m[1]) * (m[2] === 'rem' ? 16 : 1));
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(14);
  });

  it('demo styles set no text under 14px', () => {
    const sizes = [...readFileSync('app/demos/demos.css', 'utf8').matchAll(/font-size:\s*(?:clamp\()?(\d+)px/g)].map((m) => Number(m[1]));
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(14);
  });
});

describe('chat demo', () => {
  it('takes an order by buttons; it lands at the shop, and the shop answers back', async () => {
    const host = await mount(<ChatDemoPage />);
    const shop = host.querySelector('#shop-side')!;
    await press(host, 'สั่งของ', 'เสื้อยืดคอกลม', 'สีดำ');
    expect([...shop.querySelectorAll('.shop-live dd')].map((item) => item.textContent)).toEqual(['เสื้อยืดคอกลม', 'ดำ', '…', '…']);
    await press(host, 'ไซซ์ M', '2 ตัว', 'แค่นี้ค่ะ', 'ใช้ที่อยู่ตัวอย่าง');
    expect(host.querySelector('.chat-receipt')?.textContent).toContain('620 บาท');
    expect(shop.querySelector('.is-new')).toBeNull();
    await press(host, 'ยืนยันออเดอร์');
    expect(shop.querySelector('.is-new')?.textContent).toContain('A-1043 · 620 บาท');
    await press(host, 'ได้รับเงินแล้ว');
    expect(shop.querySelector('.is-new')?.textContent).toContain('รอแพ็ก');
    expect(document.activeElement).toBe(shop.querySelector('.is-new'));
    expect(host.querySelector('.chat-log')?.lastElementChild?.textContent).toContain('ได้รับเงินแล้วค่ะ');
  });

  it('hands typed text it does not know to the shop, announces politely and keeps the focus in the box', async () => {
    const host = await mount(<ChatDemoPage />);
    const log = host.querySelector('.chat-log')!;
    expect([log.getAttribute('role'), log.getAttribute('aria-live')]).toEqual(['log', 'polite']);
    const input = host.querySelector<HTMLInputElement>('.chat-write input')!;
    input.focus();
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, 'ใส่ไปงานแต่งได้ไหม');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => { input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); });
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(input.value).toBe('');
    expect(document.activeElement).toBe(input);
    expect(host.querySelector('.shop-row.is-question')?.textContent).toContain('ใส่ไปงานแต่งได้ไหม');
    await press(host, 'เริ่มใหม่');
    expect(host.querySelector('.shop-row.is-question')).toBeNull();
  });
});

describe('booking demo', () => {
  const time = (host: Element, name: string) => host.querySelector<HTMLInputElement>(`input[name="demo-time"][aria-label="${name}"]`);
  const service = (host: Element, index: number) => act(async () => host.querySelectorAll<HTMLButtonElement>('.book-services button')[index].click());

  it('blocks taken times, shows the LINE message and puts the queue in the shop day; moving and cancelling free it', async () => {
    const host = await mount(<BookingDemoPage />);
    const shop = host.querySelector('#shop-side')!;
    await service(host, 1);
    expect(document.activeElement?.textContent).toBe('เลือกวันและเวลา');
    expect(host.querySelector('input[name="demo-day"]')?.getAttribute('aria-label')).toBe('วันเสาร์ที่ 26 ธ.ค.');
    expect(time(host, '10:00 น. จองแล้ว')?.disabled).toBe(true);
    await press(host, 'เลือกเวลาก่อนนะคะ');
    expect(shop.querySelector('.is-new')).toBeNull();

    await act(async () => time(host, '11:00 น.')!.click());
    expect(shop.querySelector('.is-picked')?.textContent).toContain('11:00');
    await press(host, 'จอง ส. 26 เวลา 11:00 น.');
    expect(host.querySelector('.chat-receipt')?.textContent).toMatch(/จองคิวเรียบร้อยค่ะ.*วันเสาร์ที่ 26 ธ.ค..*11:00–11:30 น./);
    expect(shop.querySelector('.is-new')?.textContent).toContain('11:00 คิวของคุณ · ตัดผมชาย');

    await press(host, 'จองอีกคิว');
    await service(host, 1);
    expect(time(host, '11:00 น. จองแล้ว')?.disabled).toBe(true);
    await act(async () => time(host, '12:00 น.')!.click());
    await press(host, 'จอง ส. 26 เวลา 12:00 น.', 'เลื่อนนัด');
    // Until the new time is confirmed the shop keeps the old one.
    const queue = () => [...shop.querySelectorAll('.is-new')].map((item) => item.textContent?.slice(0, 5));
    expect(queue()).toEqual(['11:00', '12:00']);
    await act(async () => time(host, '12:30 น.')!.click());
    expect(queue()).toEqual(['11:00', '12:00']);
    expect(shop.querySelector('.is-picked')?.textContent).toContain('12:30');
    await press(host, 'เลื่อนเป็น ส. 26 เวลา 12:30 น.');
    expect(queue()).toEqual(['11:00', '12:30']);
    await press(host, 'ยกเลิกนัด');
    expect(shop.querySelectorAll('.is-new')).toHaveLength(1);
    await press(host, 'เริ่มใหม่');
    expect(shop.querySelectorAll('.is-new')).toHaveLength(0);
  });
});
