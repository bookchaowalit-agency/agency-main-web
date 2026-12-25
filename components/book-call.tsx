'use client';

import { useSyncExternalStore } from 'react';
import { BOOK_CALL_LABEL, bookCallUrlFor } from '@/lib/channels';

const subscribe = () => () => {};
const getSnapshot = () => bookCallUrlFor(navigator.userAgent);
const getServerSnapshot = () => bookCallUrlFor('');

/**
 * The site's one main button: same words and same LINE account everywhere. The exported HTML holds the add-friend
 * link, which works on every device and without JavaScript; on a phone it becomes the chat link with a message
 * already typed (lib/channels.ts).
 */
export function BookCallLink() {
  const href = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return <a className="btn btn-ink" href={href} rel="noopener">{BOOK_CALL_LABEL}</a>;
}

/** What happens after the press. No reply time: the site states one only for after a payment. */
export function BookCallNote() {
  return (
    <p className="book-call-note">
      ปุ่มนี้เปิด LINE ของเรา ส่งข้อความว่าอยากให้ช่วยงานอะไร แล้วเรานัดวันเวลาคุยกันในแชต ถ้าเปิดจากคอมจะเห็น QR ให้สแกนด้วยมือถือ
    </p>
  );
}
