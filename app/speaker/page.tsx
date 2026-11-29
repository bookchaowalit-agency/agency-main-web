import type { Metadata } from 'next';
import SiteLinks from '@/components/site-links';
import { TvShowroom } from '@/components/tv-showroom';
import { pageMetadata } from '@/lib/site-config';
import { SPEAKER_REF } from '@/lib/tv';
import { qrOffers } from '@/lib/tv-qr';

// The smart speaker channel, screen half: the browser on a smart display (Amazon Echo Show's Silk browser,
// other speakers with a touch screen). Same touch grid as /car: tap a card for its QR codes to scan with a
// phone, or links that open Stripe / LINE. Works without JavaScript (#qr-<id> + :target). Links are tagged
// client_reference_id=speaker_s. The voice half is the Alexa skill in platform-webhooks-worker (/alexa).
export const metadata: Metadata = pageMetadata(
  'แพ็กเกจบนลำโพงอัจฉริยะแบบมีจอ',
  'ดูแพ็กเกจและราคาของ Solo Empire Group บนจอของลำโพงอัจฉริยะ เช่น Echo Show แตะแพ็กเกจแล้วสแกน QR ด้วยมือถือเพื่อขอใบเสนอราคาหรือชำระเงินผ่าน Stripe',
  '/speaker',
);

export default async function SpeakerPage() {
  const offers = await qrOffers('speaker', SPEAKER_REF);
  return (
    <main id="main-content" className="tv-page car-page speaker-page">
      <header className="tv-header">
        <p className="tv-brand">Solo Empire Group</p>
        <h1>เลือกแพ็กเกจ แล้วสแกน QR ด้วยมือถือ</h1>
        <p className="tv-hint">แตะแพ็กเกจเพื่อดู QR · งานระบบขอใบเสนอราคาก่อน แล้วจ่ายมัดจำเมื่อตกลงกัน</p>
      </header>
      <TvShowroom offers={offers} focusOnLoad={false} backLabel="กลับ" />
      <p className="tv-footer">ชำระเงินบนหน้าของ Stripe · ลำโพงไม่เก็บข้อมูลบัตร · <a href="/terms/">เงื่อนไขและการคืนเงิน</a></p>
      <SiteLinks />
    </main>
  );
}
