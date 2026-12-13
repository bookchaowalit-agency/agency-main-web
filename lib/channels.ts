// Customer chat channels that sell the same offers (platform-webhooks-worker /line and /telegram).
export const LINE_OA_URL = 'https://line.me/R/ti/p/@683skcww';
export const TELEGRAM_BOT_URL = 'https://t.me/bookchaowalit_agency_bot';

// Free 20-minute call: opens a chat with the LINE OA with the request already typed (LINE URL scheme oaMessage).
export const CALL_REQUEST_TEXT = 'ขอนัดคุยฟรี 20 นาที';
export const BOOK_CALL_URL = `https://line.me/R/oaMessage/%40683skcww/?${encodeURIComponent(CALL_REQUEST_TEXT)}`;
