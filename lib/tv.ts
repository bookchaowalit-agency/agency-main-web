// The smart TV channel (/tv): a 10-foot page driven by the remote's arrow, OK and Back keys. Nobody pays on
// a TV, so each offer shows QR codes the viewer scans with a phone; the phone opens the same live Stripe
// Payment Link (tagged client_reference_id=tv_qr) or the LINE OA for a quote. Browser-safe; the QR codes
// are made at build time by lib/tv-qr.ts.
import type { VrPanel } from './vr.ts';

export const TV_COLUMNS = 4;
export const TV_REF = 'qr';
/** /watch links: client_reference_id=watch_w. */
export const WATCH_REF = 'w';
/** /car links: client_reference_id=car_c. */
export const CAR_REF = 'c';
/** /speaker (smart display screens such as Echo Show) links: client_reference_id=speaker_s. */
export const SPEAKER_REF = 's';
/** /glasses links: client_reference_id=glasses_g. */
export const GLASSES_REF = 'g';
/** /console (game console and handheld PC browsers) links: client_reference_id=console_x. */
export const CONSOLE_REF = 'x';

export type TvAction = { label: string; url: string; qrSvg: string };
export type TvOffer = VrPanel & { qr: readonly TvAction[] };

export type RemoteKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown';

/** Moves focus on the card grid; stays put at the edges (TV remotes repeat keys, so no wrap-around). */
export function moveFocus(index: number, key: RemoteKey, count: number, columns = TV_COLUMNS): number {
  const next =
    key === 'ArrowLeft' ? (index % columns === 0 ? index : index - 1)
    : key === 'ArrowRight' ? (index % columns === columns - 1 ? index : index + 1)
    : key === 'ArrowUp' ? index - columns
    : index + columns;
  if (next < 0) return index;
  if (next >= count) return key === 'ArrowDown' && Math.floor(index / columns) < Math.floor((count - 1) / columns) ? count - 1 : index;
  return next;
}

// Back on the remote: Escape / Backspace in most TV browsers, keyCode 10009 on Samsung Tizen, 461 on LG webOS.
const BACK_KEY_CODES = new Set([27, 8, 10009, 461]);

export function isBackKey(event: { key?: string; keyCode?: number }): boolean {
  return event.key === 'Escape' || event.key === 'Backspace' || event.key === 'GoBack' || BACK_KEY_CODES.has(event.keyCode ?? -1);
}

export function isRemoteArrow(key: string): key is RemoteKey {
  return key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown';
}

/** The QR as an <img> source (no innerHTML): an SVG data URL. */
export function svgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
