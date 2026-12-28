// Same public contact points as the site (lib/offers.ts and lib/channels.ts); a test keeps them equal.
export const CONTACT_EMAIL = 'bookchaowalit.work@gmail.com';
export const LINE_OA_URL = 'https://line.me/R/ti/p/@683skcww';
export const TERMS_URL = 'https://agency.bookchaowalit.com/terms/';
export const PRIVACY_URL = 'https://agency.bookchaowalit.com/privacy/';

/** Opens a mail with only the subject filled in, as the site's own mail links do. */
export const quoteMailto = (service: string, testBuild: boolean) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`${testBuild ? '[ทดสอบ] ' : ''}ขอใบเสนอราคา: ${service}`)}`;
