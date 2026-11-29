'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { quickLookHref, QUICK_LOOK_TAPPED } from '@/lib/ar-cards';
import { vrReference, withVrReference, type VrPanel } from '@/lib/vr';

/** iPhone / iPad Safari open rel="ar" links in AR Quick Look; elsewhere the link would just download a file. */
export function supportsQuickLook(doc: Pick<Document, 'createElement'>): boolean {
  const relList = doc.createElement('a').relList;
  return Boolean(relList?.supports?.('ar'));
}

/** Opens the tapped card's action (tagged ar_<ref>) when Quick Look reports its banner button. */
export function quickLookMessageHandler(ref: string, open: (url: string) => void) {
  return (event: Event) => {
    const message = event as MessageEvent;
    const url = (message.target as HTMLElement | null)?.dataset?.action;
    if (message.data === QUICK_LOOK_TAPPED && url) open(withVrReference(url, ref, 'ar'));
  };
}

/** The card pictures as Quick Look links (only rendered where Quick Look exists). */
export function QuickLookList({ panels, listRef }: { panels: readonly VrPanel[]; listRef?: React.Ref<HTMLUListElement> }) {
  return (
    <ul className="ar-cards" ref={listRef}>
      {panels.map((panel) => (
        <li key={panel.id}>
          <a rel="ar" href={quickLookHref(panel)} data-action={panel.actions[0].url}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static export has no image optimizer; Quick Look needs a plain <img> child */}
            <img src={`/ar/${panel.id}.png`} alt={`${panel.title} ${panel.price}`} width={512} height={320} loading="lazy" />
          </a>
        </li>
      ))}
    </ul>
  );
}

const subscribe = () => () => {};
const getSnapshot = () => supportsQuickLook(document);
const getServerSnapshot = () => false;

/**
 * Where AR Quick Look exists (iPhone / iPad), each card picture opens the card's 3D model in the room; the
 * banner button under it ("ขอใบเสนอราคาทาง LINE" / "ชำระ ฿…") leaves AR and opens that link here.
 * Elsewhere (and in the server render) the pictures would look like buttons that do nothing, so only a
 * note is shown.
 */
export function QuickLookCards({ panels }: { panels: readonly VrPanel[] }) {
  const quickLook = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!quickLook || !list) return;
    // Quick Look posts the banner tap to the <a rel="ar"> that opened it.
    const onMessage = quickLookMessageHandler(vrReference(), (url) => window.location.assign(url));
    const anchors = [...list.querySelectorAll<HTMLAnchorElement>('a[rel="ar"]')];
    anchors.forEach((a) => a.addEventListener('message', onMessage));
    return () => anchors.forEach((a) => a.removeEventListener('message', onMessage));
  }, [quickLook]);

  if (!quickLook) return <p className="vr-status">อุปกรณ์นี้เปิด AR Quick Look ไม่ได้ เปิดหน้านี้ใน Safari บน iPhone หรือ iPad เพื่อดูการ์ดใน AR</p>;
  return <QuickLookList panels={panels} listRef={listRef} />;
}
