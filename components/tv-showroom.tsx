'use client';

import { useEffect, useRef } from 'react';
import { isBackKey, isRemoteArrow, moveFocus, svgDataUrl, TV_COLUMNS, type TvOffer } from '@/lib/tv';

// Works without JavaScript: each card is a link to #qr-<id>, and the matching QR screen is in the exported
// HTML, shown by CSS :target. Older TV engines (e.g. Tizen 6.5 / Chromium 85) that cannot run the React
// bundle still open and close the QR codes with OK and Back (Back walks the history back to the grid).
// When the bundle runs, it adds arrow-key focus moves, the Back key, and keeps focus inside an open screen.

export const CARDS_ID = 'tv-cards';
export const qrId = (offerId: string) => `qr-${offerId}`;

/** The open QR screen's offer id from location.hash, or null on the grid. */
export function openOfferId(hash: string, offers: readonly { id: string }[]): string | null {
  if (!hash.startsWith('#qr-')) return null;
  let id: string;
  try {
    id = decodeURIComponent(hash.slice(4));
  } catch {
    return null; // a malformed fragment is just "no card open"
  }
  return offers.some((o) => o.id === id) ? id : null;
}

/**
 * How to leave a QR screen without leaving a forward entry that Back would reopen: step back when the screen
 * was opened from this grid, otherwise (a direct link to #qr-...) replace the entry with the grid.
 */
export function closeQr(openedFromGrid: boolean, nav: { back(): void; replace(hash: string): void }) {
  if (openedFromGrid) nav.back();
  else nav.replace(`#${CARDS_ID}`);
}

export type TvKeyAction = { type: 'focus'; index: number } | { type: 'footer'; index: number } | { type: 'dialog'; index: number } | { type: 'close' } | { type: 'wrap'; to: 'first' | 'last' } | null;

/**
 * What a key does. On the grid, arrows move between cards (columns as laid out on screen). On a QR screen,
 * Back closes it and Tab wraps inside it, so focus never reaches the cards hidden behind.
 */
export function tvKeyAction(
  state: {
    open: boolean;
    focusIndex: number;
    count: number;
    columns: number;
    focusAtEdge?: 'first' | 'last' | null;
    /** The footer links (terms, privacy, status, contact) under the grid: which one has focus (-1: none). */
    footerIndex?: number;
    footerCount?: number;
    lastCard?: number;
    /** Nothing on the page has focus yet (document.body), as on a fresh load. */
    nothingFocused?: boolean;
    /** On a QR screen: which of its controls (Back, then each action link) has focus, and how many there are. */
    dialogIndex?: number;
    dialogCount?: number;
  },
  event: { key: string; keyCode?: number; shiftKey?: boolean },
): TvKeyAction {
  if (state.open) {
    if (isBackKey(event)) return { type: 'close' };
    if (event.key === 'Tab' && state.focusAtEdge === (event.shiftKey ? 'first' : 'last')) return { type: 'wrap', to: event.shiftKey ? 'last' : 'first' };
    // A remote has no Tab: arrows step through Back and the action links (Right/Down forward, Left/Up back).
    const count = state.dialogCount ?? 0;
    if (isRemoteArrow(event.key) && count > 0) {
      const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
      return { type: 'dialog', index: Math.min(count - 1, Math.max(0, (state.dialogIndex ?? 0) + step)) };
    }
    return null;
  }
  // OK (Enter) while nothing has focus does what the first arrow does, so the first press of either shows a card.
  if (event.key === 'Enter' && state.nothingFocused) return { type: 'focus', index: state.lastCard ?? 0 };
  if (!isRemoteArrow(event.key)) return null;
  const footerCount = state.footerCount ?? 0;
  const footerIndex = state.footerIndex ?? -1;
  if (footerIndex >= 0) {
    // In the footer row: left/right walk the links, up goes back to the card it came from.
    if (event.key === 'ArrowUp') return { type: 'focus', index: state.lastCard ?? 0 };
    if (event.key === 'ArrowDown') return null;
    const next = Math.min(footerCount - 1, Math.max(0, footerIndex + (event.key === 'ArrowRight' ? 1 : -1)));
    return { type: 'footer', index: next };
  }
  // No card has focus yet (the page leaves focus to the browser on load, so Tab starts at the skip link): the
  // first arrow lands on the card the visitor was last on, the first card at the start.
  if (state.focusIndex < 0) return { type: 'focus', index: state.lastCard ?? 0 };
  const current = state.focusIndex;
  const next = moveFocus(current, event.key, state.count, state.columns);
  // Down from the last row continues to the footer links, so the remote can reach them too.
  const lastRow = Math.floor((state.count - 1) / state.columns);
  if (event.key === 'ArrowDown' && next === current && Math.floor(current / state.columns) === lastRow && footerCount > 0) {
    return { type: 'footer', index: 0 };
  }
  return { type: 'focus', index: next };
}

/** `lang="en"` only for an all-Latin label: some eyebrows are Thai ("SEO รายเดือน (ตัดบัตร)"). */
const latinLang = (text: string) => (/[\u0E00-\u0E7F]/.test(text) ? undefined : 'en');

/** One offer's QR screen (hidden until its #qr-<id> is the URL hash). */
export function TvDialog({ offer, backLabel = 'กลับ (ปุ่ม Back)' }: { offer: TvOffer; backLabel?: string }) {
  const id = qrId(offer.id);
  return (
    <section id={id} className="tv-dialog" role="dialog" aria-modal="true" aria-labelledby={`${id}-title`}>
      <div className="tv-dialog-text">
        <p className="tv-eyebrow" lang={latinLang(offer.eyebrow)}>{offer.eyebrow}</p>
        <h2 id={`${id}-title`}>{offer.title}</h2>
        <p className="tv-summary">{offer.summary}</p>
        <p className="tv-price">{offer.price}</p>
        <p className="tv-note">{offer.note}</p>
        <a className="tv-close" href={`#${CARDS_ID}`}>{backLabel}</a>
      </div>
      <div className="tv-qrs">
        {offer.qr.map((qr) => (
          <figure key={qr.url} className="tv-qr">
            {/* eslint-disable-next-line @next/next/no-img-element -- build-time SVG data URL, nothing to optimize */}
            <img src={svgDataUrl(qr.qrSvg)} alt={`QR: ${qr.label}`} width={320} height={320} />
            {/* The caption is also a link, for a phone that opened /tv or a TV browser that can pay itself. */}
            <figcaption><a href={qr.url} rel="noopener">{qr.label}</a></figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

const FOCUSABLE = 'a[href], button:not([disabled])';

/** Focus stays with the browser on load, so Tab starts at the skip link (ADR-0007 floor) and a touch screen shows no
 * ring until it is used; the remote's first arrow or OK lands on the first card (tvKeyAction). */
export function TvShowroom({ offers, backLabel }: { offers: readonly TvOffer[]; backLabel?: string }) {
  const gridRef = useRef<HTMLUListElement>(null);
  const lastCard = useRef(0);
  const openedFromGrid = useRef(false);
  const wasOpen = useRef(false);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = () => [...grid.querySelectorAll<HTMLAnchorElement>('.tv-card')];
    const openDialog = () => {
      const id = openOfferId(window.location.hash, offers);
      return id ? document.getElementById(qrId(id)) : null;
    };

    const nav = { back: () => window.history.back(), replace: (hash: string) => window.location.replace(hash) };
    const sync = () => {
      const dialog = openDialog();
      // Only a QR screen closing returns focus to its card: other hash changes (the skip link's #main-content,
      // say) leave focus where the browser put it.
      const closed = !dialog && wasOpen.current;
      // Opened after the first sync = the visitor pressed a card here; opened on load = a direct link.
      if (dialog && !wasOpen.current) openedFromGrid.current = grid.dataset.ready === '1';
      wasOpen.current = Boolean(dialog);
      // Take the grid out of focus and the accessibility tree while a QR screen covers it.
      grid.inert = Boolean(dialog);
      if (dialog) {
        lastCard.current = Math.max(0, offers.findIndex((o) => qrId(o.id) === dialog.id));
        dialog.querySelector<HTMLElement>('.tv-close')?.focus();
      } else if (closed) {
        cards()[lastCard.current]?.focus(); // back from a QR screen: return to its card
      }
    };

    const onKey = (event: KeyboardEvent) => {
      const dialog = openDialog();
      const list = cards();
      const footer = [...document.querySelectorAll<HTMLAnchorElement>('.tv-footer a, .tv-page .site-links a')];
      const focusables = dialog ? [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)] : [];
      const active = document.activeElement;
      const action = tvKeyAction(
        {
          open: Boolean(dialog),
          focusIndex: list.indexOf(active as HTMLAnchorElement),
          count: list.length,
          // Arrows follow the grid as drawn: 4 columns on a TV, fewer on a narrow screen.
          columns: list.filter((c) => c.offsetTop === list[0]?.offsetTop).length || TV_COLUMNS,
          focusAtEdge: active === focusables[0] ? 'first' : active === focusables.at(-1) ? 'last' : null,
          footerIndex: footer.indexOf(active as HTMLAnchorElement),
          footerCount: footer.length,
          lastCard: lastCard.current,
          nothingFocused: !active || active === document.body,
          dialogIndex: focusables.indexOf(active as HTMLElement),
          dialogCount: focusables.length,
        },
        event,
      );
      if (!action) return;
      event.preventDefault();
      if (action.type === 'focus') {
        lastCard.current = action.index;
        list[action.index]?.focus();
      } else if (action.type === 'dialog') {
        focusables[action.index]?.focus();
      } else if (action.type === 'footer') {
        footer[action.index]?.focus();
      } else if (action.type === 'close') {
        closeQr(openedFromGrid.current, nav);
      } else {
        (action.to === 'first' ? focusables[0] : focusables.at(-1))?.focus();
      }
    };

    // The on-screen Back link does the same as the remote's Back (without JS it is a plain link to the grid).
    const onClick = (event: MouseEvent) => {
      if (!(event.target as Element | null)?.closest?.('.tv-close')) return;
      event.preventDefault();
      closeQr(openedFromGrid.current, nav);
    };

    sync();
    grid.dataset.ready = '1'; // from now on, a QR screen opening came from this grid
    window.addEventListener('hashchange', sync);
    document.addEventListener('click', onClick);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
    };
  }, [offers]);

  return (
    <>
      {/* QR screens come first: with no JavaScript, CSS hides everything after the open one (.tv-dialog:target ~ *),
          so keyboard focus cannot reach the cards and links behind it. */}
      {offers.map((item) => <TvDialog key={item.id} offer={item} backLabel={backLabel} />)}
      <ul className="tv-grid" id={CARDS_ID} ref={gridRef}>
        {offers.map((item) => (
          <li key={item.id}>
            <a className="tv-card" href={`#${qrId(item.id)}`}>
              <span className="tv-eyebrow" lang={latinLang(item.eyebrow)}>{item.eyebrow}</span>
              <span className="tv-title">{item.title}</span>
              <span className="tv-price">{item.price}</span>
              <span className="tv-note">{item.note}</span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
