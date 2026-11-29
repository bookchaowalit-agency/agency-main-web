import type { Metadata } from 'next';
import SiteLinks from '@/components/site-links';
import { TvShowroom } from '@/components/tv-showroom';
import { pageMetadata } from '@/lib/site-config';
import { tvOffers } from '@/lib/tv-qr';

// The smart TV channel: open agency.bookchaowalit.com/tv in the TV's browser (Samsung, LG, Android TV /
// Google TV). Remote arrows pick a card, OK shows its QR codes, the viewer pays or asks for a quote on the
// phone. QR codes are made at build time from lib/offers.ts (lib/tv-qr.ts), tagged client_reference_id=tv_qr.
export const metadata: Metadata = pageMetadata(
  'แพ็กเกจบนสมาร์ททีวี',
  'ดูแพ็กเกจและราคาของ Solo Empire Group บนจอทีวี ใช้รีโมตเลือกแพ็กเกจ แล้วสแกน QR ด้วยมือถือเพื่อขอใบเสนอราคาหรือชำระเงินผ่าน Stripe',
  '/tv',
);

export default async function TvPage() {
  const offers = await tvOffers();
  return (
    <main id="main-content" className="tv-page">
      <header className="tv-header">
        <p className="tv-brand">Solo Empire Group</p>
        <h1>เลือกแพ็กเกจ แล้วสแกน QR ด้วยมือถือ</h1>
        <p className="tv-hint">ใช้ปุ่มลูกศรบนรีโมตเลือก · กด OK เพื่อดู QR · กด Back เพื่อกลับ · งานระบบขอใบเสนอราคาก่อน แล้วจ่ายมัดจำเมื่อตกลงกัน</p>
      </header>
      <TvShowroom offers={offers} />
      <p className="tv-footer">ชำระเงินบนหน้าของ Stripe ในมือถือ ทีวีไม่เก็บข้อมูลบัตร · <a href="/terms/">เงื่อนไขและการคืนเงิน</a></p>
      <SiteLinks />
    </main>
  );
}
