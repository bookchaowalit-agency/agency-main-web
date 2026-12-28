// Same public contact points as the site (lib/offers.ts and lib/channels.ts); a test keeps them equal.
export const CONTACT_EMAIL = 'bookchaowalit.work@gmail.com';
export const LINE_OA_URL = 'https://line.me/R/ti/p/@683skcww';
export const TERMS_URL = 'https://agency.bookchaowalit.com/terms/';
export const PRIVACY_URL = 'https://agency.bookchaowalit.com/privacy/';

export type QuoteRequest = { service: string; business: string; need: string };

export function quoteMailto({ service, business, need }: QuoteRequest, testBuild: boolean) {
  const subject = `${testBuild ? '[ทดสอบ] ' : ''}ขอใบเสนอราคา: ${service}`;
  const body = [`บริการ: ${service}`, `ธุรกิจ: ${business.trim()}`, '', 'งานที่อยากให้ช่วย:', need.trim()].join('\n');
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
