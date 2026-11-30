import type { Metadata } from 'next';
import { GamepadBridge } from '@/components/gamepad-bridge';
import SiteLinks from '@/components/site-links';
import { TvShowroom } from '@/components/tv-showroom';
import { pageMetadata } from '@/lib/site-config';
import { CONSOLE_REF } from '@/lib/tv';
import { qrOffers } from '@/lib/tv-qr';

// The game console channel: the browser on Xbox (Edge), Steam Deck / ROG Ally / Legion Go (Chrome, Firefox,
// Steam's browser), and PlayStation's built-in web view. It is the /tv grid driven by a controller: D-pad or
// left stick moves, A / Cross opens a card's QR codes, B / Circle goes back (components/gamepad-bridge.tsx
// turns the Gamepad API into the keys the grid understands; a keyboard or the console's own cursor works
// too). Paying happens on the phone that scans the QR, or by the links. Links: client_reference_id=console_x.
export const metadata: Metadata = pageMetadata(
  'แพ็กเกจบนเครื่องเกม',
  'ดูแพ็กเกจและราคาของ Solo Empire Group บนเบราว์เซอร์ของเครื่องเกม เช่น Xbox และ Steam Deck ใช้จอยเลือกแพ็กเกจ แล้วสแกน QR ด้วยมือถือเพื่อขอใบเสนอราคาหรือชำระเงินผ่าน Stripe',
  '/console',
);

export default async function ConsolePage() {
  const offers = await qrOffers('console', CONSOLE_REF);
  return (
    <main id="main-content" className="tv-page console-page">
      <header className="tv-header">
        <p className="tv-brand">Solo Empire Group</p>
        <h1>เลือกแพ็กเกจ แล้วสแกน QR ด้วยมือถือ</h1>
        <p className="tv-hint">ใช้จอย: D-pad หรือสติ๊กซ้ายเลือก · A (✕) เปิด QR · B (○) กลับ · งานระบบขอใบเสนอราคาก่อน แล้วจ่ายมัดจำเมื่อตกลงกัน</p>
      </header>
      <TvShowroom offers={offers} backLabel="กลับ (ปุ่ม B)" />
      <GamepadBridge />
      <p className="tv-footer">ชำระเงินบนหน้าของ Stripe ในมือถือ · เครื่องเกมไม่เก็บข้อมูลบัตร · <a href="/terms/">เงื่อนไขและการคืนเงิน</a></p>
      <SiteLinks />
    </main>
  );
}
