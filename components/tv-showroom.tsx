'use client';

import { useEffect, useRef, useState } from 'react';
import { isBackKey, isRemoteArrow, moveFocus, svgDataUrl, type TvOffer } from '@/lib/tv';

export type RemoteState = { focus: number; open: number | null };

/** What a remote key press does; `handled` means the page should not also scroll or go back. */
export function remoteKey(state: RemoteState, event: { key: string; keyCode?: number }, count: number): RemoteState & { handled: boolean } {
  if (state.open !== null) {
    return isBackKey(event) ? { focus: state.focus, open: null, handled: true } : { ...state, handled: false };
  }
  if (isRemoteArrow(event.key)) return { focus: moveFocus(state.focus, event.key, count), open: null, handled: true };
  return { ...state, handled: false };
}

/** One offer's QR codes, full screen; the only focusable control is the Back button. */
export function TvDialog({ offer, closeRef, onClose }: { offer: TvOffer; closeRef?: React.Ref<HTMLButtonElement>; onClose?: () => void }) {
  return (
    <div className="tv-dialog" role="dialog" aria-modal="true" aria-labelledby="tv-dialog-title">
      <div className="tv-dialog-text">
        <p className="tv-eyebrow" lang="en">{offer.eyebrow}</p>
        <h2 id="tv-dialog-title">{offer.title}</h2>
        <p className="tv-summary">{offer.summary}</p>
        <p className="tv-price">{offer.price}</p>
        <p className="tv-note">{offer.note}</p>
        <button type="button" className="tv-close" ref={closeRef} onClick={onClose}>
          กลับ (ปุ่ม Back)
        </button>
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
    </div>
  );
}

/**
 * The 10-foot grid: arrows move between cards, OK opens a card's QR codes, Back closes them. Focus always
 * sits on a real <button>, so TV browsers without arrow-key handling still work with their own focus ring.
 */
export function TvShowroom({ offers }: { offers: readonly TvOffer[] }) {
  const [focus, setFocus] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open === null) cards.current[focus]?.focus();
    else closeRef.current?.focus();
  }, [focus, open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const next = remoteKey({ focus, open }, event, offers.length);
      if (!next.handled) return;
      event.preventDefault();
      setFocus(next.focus);
      setOpen(next.open);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focus, open, offers.length]);

  const offer = open === null ? null : offers[open];
  return (
    <>
      <ul className="tv-grid">
        {offers.map((item, i) => (
          <li key={item.id}>
            <button
              type="button"
              className="tv-card"
              ref={(el) => { cards.current[i] = el; }}
              onFocus={() => setFocus(i)}
              onClick={() => setOpen(i)}
            >
              <span className="tv-eyebrow" lang="en">{item.eyebrow}</span>
              <span className="tv-title">{item.title}</span>
              <span className="tv-price">{item.price}</span>
              <span className="tv-note">{item.note}</span>
            </button>
          </li>
        ))}
      </ul>

      {offer ? <TvDialog offer={offer} closeRef={closeRef} onClose={() => setOpen(null)} /> : null}
    </>
  );
}
