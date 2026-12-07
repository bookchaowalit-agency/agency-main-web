import type { Metadata } from 'next';
import SiteLinks from '@/components/site-links';
import { TvShowroom } from '@/components/tv-showroom';
import { pageMetadata } from '@/lib/site-config';
import { CAR_REF } from '@/lib/tv';
import { qrOffers } from '@/lib/tv-qr';

// The smart car channel: the browser on a car's centre screen (Tesla, Android Automotive cars such as
// Polestar / Volvo / Honda with a browser app), used while parked. Car browsers lock or limit themselves
// while driving, and the page says so too. It is the /tv grid driven by touch: tap a card to see its QR
// codes for a phone (the driver's or a passenger's) and links that open Stripe or LINE on the car screen.
// Works without JavaScript (cards link to #qr-<id> screens shown by :target). Links: client_reference_id=car_c.
export const metadata: Metadata = pageMetadata(
  'แพ็กเกจบนจอรถยนต์',
  'ดูแพ็กเกจและราคาของ Kinetik บนจอกลางรถยนต์ขณะจอดรถ แตะแพ็กเกจแล้วสแกน QR ด้วยมือถือเพื่อขอใบเสนอราคาหรือชำระเงินผ่าน Stripe',
  '/car',
);

export default async function CarPage() {
  const offers = await qrOffers('car', CAR_REF);
  return (
    <main id="main-content" className="tv-page car-page">
      <header className="tv-header">
        <p className="car-parked" role="note">ใช้งานเมื่อจอดรถเท่านั้น</p>
        <h1>เลือกแพ็กเกจ แล้วสแกน QR ด้วยมือถือ</h1>
        <p className="tv-hint">แตะแพ็กเกจเพื่อดู QR · ผู้โดยสารสแกนได้เลย · งานระบบขอใบเสนอราคาก่อน แล้วจ่ายมัดจำเมื่อตกลงกัน</p>
      </header>
      <TvShowroom offers={offers} focusOnLoad={false} backLabel="กลับ" />
      <p className="tv-footer">ชำระเงินบนหน้าของ Stripe · จอรถไม่เก็บข้อมูลบัตร · <a href="/terms/">เงื่อนไขและการคืนเงิน</a></p>
      <SiteLinks showPricing />
    </main>
  );
}
