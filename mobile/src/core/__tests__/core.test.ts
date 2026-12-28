import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import raw from '../../../../public/offers.json';
import { CONTACT_EMAIL, LINE_OA_URL, quoteMailto } from '../contact';
import { loadOffers } from '../feed';
import { bundledOffers, formatThb, parseOffers } from '../offers';

const memory = (saved: string | null = null) => ({
  getItem: jest.fn(async () => saved),
  setItem: jest.fn(async () => undefined),
});
const reply = (body: unknown, ok = true) => jest.fn(async () => ({ ok, json: async () => body })) as unknown as typeof fetch;
const offline = jest.fn(async () => {
  throw new TypeError('Network request failed');
}) as unknown as typeof fetch;

test('reads the price list the site publishes', () => {
  expect(bundledOffers.build).toHaveLength(raw.build_offers.length);
  expect(bundledOffers.seo).toHaveLength(raw.seo_plans.length);
});

test.each([
  ['another version', { ...raw, version: 2 }],
  ['a missing price', { ...raw, build_offers: [{ ...raw.build_offers[0], fromThb: undefined }] }],
  [
    'a payment link to another host',
    { ...raw, build_offers: [{ ...raw.build_offers[0], depositUrl: 'https://example.com/pay' }] },
  ],
  ['no offers', { ...raw, build_offers: [] }],
  ['not an object', null],
])('refuses %s', (_name, value) => {
  expect(parseOffers(value)).toBeNull();
});

test('live prices are used and saved', async () => {
  const storage = memory();
  expect((await loadOffers(storage, reply(raw))).source).toBe('live');
  expect(storage.setItem).toHaveBeenCalledTimes(1);
});

test('offline falls back to the saved prices, then to the built-in ones', async () => {
  expect((await loadOffers(memory(JSON.stringify(raw)), offline)).source).toBe('saved');
  expect((await loadOffers(memory(), offline)).source).toBe('bundled');
  expect((await loadOffers(memory('{broken'), offline)).source).toBe('bundled');
});

test('a broken or failed answer never replaces good prices', async () => {
  const storage = memory();
  expect((await loadOffers(storage, reply({ version: 1 }))).source).toBe('bundled');
  expect((await loadOffers(storage, reply(raw, false))).source).toBe('bundled');
  expect(storage.setItem).not.toHaveBeenCalled();
});

test('formats baht', () => {
  expect([formatThb(900), formatThb(25000), formatThb(1200000)]).toEqual(['฿900', '฿25,000', '฿1,200,000']);
});

test('the quote mail carries what was typed, and is marked in a test build', () => {
  const url = quoteMailto({ service: 'A & B', business: ' ร้านกาแฟ ', need: 'จองคิว?' }, true);
  const query = new Map(
    url
      .split('?')[1]
      .split('&')
      .map((pair) => pair.split('=').map(decodeURIComponent) as [string, string]),
  );
  expect(query.get('subject')).toBe('[ทดสอบ] ขอใบเสนอราคา: A & B');
  expect(query.get('body')).toContain('ธุรกิจ: ร้านกาแฟ\n\nงานที่อยากให้ช่วย:\nจองคิว?');
});

test('contact points match the site', () => {
  const lib = (name: string) => readFileSync(join(__dirname, '../../../../lib', name), 'utf8');
  expect(lib('offers.ts')).toContain(`'${CONTACT_EMAIL}'`);
  expect(lib('channels.ts')).toContain(`'${LINE_OA_URL}'`);
});
