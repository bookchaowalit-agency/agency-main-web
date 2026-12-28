import bundled from '../../../public/offers.json';

export type BuildOffer = {
  id: string;
  name: string;
  thaiName: string;
  summary: string;
  fromThb: number;
  toThb: number;
  depositThb: number;
  depositUrl: string;
  maintenanceThb: number;
};

export type SeoPlan = { id: string; name: string; detail: string; thb: number; monthly: boolean; thbUrl: string };

export type Offers = { build: BuildOffer[]; seo: SeoPlan[] };

const PAYMENT_PREFIX = 'https://buy.stripe.com/';

type Row = Record<string, unknown>;
const isRecord = (value: unknown): value is Row => typeof value === 'object' && value !== null;
const hasText = (row: Row, keys: string[]) => keys.every((key) => typeof row[key] === 'string' && row[key] !== '');
const isMoney = (value: unknown) => typeof value === 'number' && Number.isFinite(value) && value > 0;
const hasMoney = (row: Row, keys: string[]) => keys.every((key) => isMoney(row[key]));
const isPayment = (value: unknown) => typeof value === 'string' && value.startsWith(PAYMENT_PREFIX);

const isBuildOffer = (row: unknown): row is BuildOffer =>
  isRecord(row) &&
  hasText(row, ['id', 'name', 'thaiName', 'summary']) &&
  hasMoney(row, ['fromThb', 'toThb', 'depositThb', 'maintenanceThb']) &&
  isPayment(row.depositUrl);

const isSeoPlan = (row: unknown): row is SeoPlan =>
  isRecord(row) &&
  hasText(row, ['id', 'name', 'detail']) &&
  isMoney(row.thb) &&
  typeof row.monthly === 'boolean' &&
  isPayment(row.thbUrl);

/** Reads the site's offers.json. Returns null when any row is wrong, so a half-broken price list is never shown. */
export function parseOffers(raw: unknown): Offers | null {
  if (!isRecord(raw) || raw.version !== 1) return null;
  const { build_offers: build, seo_plans: seo } = raw;
  if (!Array.isArray(build) || !Array.isArray(seo) || build.length === 0) return null;
  if (!build.every(isBuildOffer) || !seo.every(isSeoPlan)) return null;
  return { build, seo };
}

const parsedBundle = parseOffers(bundled);
if (!parsedBundle) throw new Error('public/offers.json does not match the format the app reads');
export const bundledOffers: Offers = parsedBundle;

export const formatThb = (amount: number) => `฿${String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
