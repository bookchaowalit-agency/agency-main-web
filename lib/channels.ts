// Customer chat channels that sell the same offers (platform-webhooks-worker /line and /telegram).
const LINE_OA_ID = '@683skcww';
export const LINE_OA_URL = `https://line.me/R/ti/p/${LINE_OA_ID}`;
export const TELEGRAM_BOT_URL = 'https://t.me/bookchaowalit_agency_bot';

// Free 20-minute call: one name and one LINE account for the main button on every page.
export const BOOK_CALL_LABEL = 'นัดคุยฟรี 20 นาที';

// The add-friend link works on every device; on desktop line.me shows a QR code to scan.
export const BOOK_CALL_URL = LINE_OA_URL;

// The visitor finishes this sentence and sends it. Keep it clear of the LINE bot's own commands
// (platform-webhooks-worker src/line.ts), so the message reaches a person.
export const BOOK_CALL_MESSAGE = 'อยากนัดคุยฟรี 20 นาที งานที่อยากให้ช่วยคือ ';

// https://line.me/R/oaMessage/{percent-encoded LINE ID}/?{percent-encoded text} opens the chat with the text already
// typed (developers.line.biz, "Use LINE URL scheme"). LINE for iOS and Android only: line.me sends a desktop browser
// to its own home page (checked 2026-12-25), so only phones get this link.
export const BOOK_CALL_CHAT_URL = `https://line.me/R/oaMessage/${encodeURIComponent(LINE_OA_ID)}/?${encodeURIComponent(BOOK_CALL_MESSAGE)}`;

export function bookCallUrlFor(userAgent: string) {
  return /iPhone|iPod|Android.*Mobile/.test(userAgent) ? BOOK_CALL_CHAT_URL : BOOK_CALL_URL;
}
