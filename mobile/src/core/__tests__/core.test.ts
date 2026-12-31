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

test('the quote mail names the service, and is marked in a test build', () => {
  const subject = (testBuild: boolean) => decodeURIComponent(quoteMailto('A & B', testBuild).split('?subject=')[1]);
  expect(subject(true)).toBe('[ทดสอบ] ขอใบเสนอราคา: A & B');
  expect(subject(false)).toBe('ขอใบเสนอราคา: A & B');
});

test('contact points match the site', () => {
  const lib = (name: string) => readFileSync(join(__dirname, '../../../../lib', name), 'utf8');
  expect(lib('offers.ts')).toContain(`'${CONTACT_EMAIL}'`);
  // The site builds the link from the account name.
  const id = lib('channels.ts').match(/LINE_OA_ID = '([^']+)'/)?.[1];
  expect(lib('channels.ts')).toContain('LINE_OA_URL = `https://line.me/R/ti/p/${LINE_OA_ID}`');
  expect(LINE_OA_URL).toBe(`https://line.me/R/ti/p/${id}`);
});

test('a slow first request does not overwrite the prices a newer one saved', async () => {
  const saved: string[] = [];
  const storage = { getItem: async () => null, setItem: async (_: string, value: string) => saved.push(value) };
  let answerFirst: (value: Response) => void = () => undefined;
  const slow = (() => new Promise<Response>((resolve) => (answerFirst = resolve))) as unknown as typeof fetch;
  const first = loadOffers(storage, slow);
  await loadOffers(storage, reply(raw));
  answerFirst({ ok: true, json: async () => raw } as Response);
  await first;
  expect(saved).toHaveLength(1);
});
