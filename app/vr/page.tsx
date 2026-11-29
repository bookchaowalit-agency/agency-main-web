import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicHeader } from '@/components/public-header';
import { SiteFooter } from '@/components/site-footer';
import { VrShowroom } from '@/components/vr-showroom';
import { LIST_REF, vrPanels, withVrReference } from '@/lib/vr';
import { pageMetadata } from '@/lib/site-config';

// The VR channel: a WebXR showroom of the same offers as /pricing (lib/vr.ts), opened in Meta Quest
// Browser or any WebXR browser. A button press leaves VR and opens the live Stripe Payment Link (tagged
// client_reference_id=vr_<ref>) or the LINE OA for a quote. Other browsers get a drag-to-look preview.
export const metadata: Metadata = pageMetadata(
  'โชว์รูม VR',
  'ดูแพ็กเกจและราคาของ Solo Empire Group ในโชว์รูม VR บน Meta Quest หรือเบราว์เซอร์ที่รองรับ WebXR ขอใบเสนอราคาและชำระเงินผ่าน Stripe ได้จากในโชว์รูม',
  '/vr',
);

const panels = vrPanels();

export default function VrPage() {
  return (
    <div className="site-shell">
      <PublicHeader />
      <main id="main-content" className="public-page state-page vr-page">
        <p className="eyebrow">VR SHOWROOM</p>
        <h1>โชว์รูม VR</h1>
        <p>เดินดูแพ็กเกจรอบตัวในแว่น VR งานระบบให้ขอใบเสนอราคาก่อน แล้วจ่ายมัดจำเมื่อตกลงกันแล้ว รายงาน SEO ชำระได้ทันที กดปุ่มแล้วระบบจะออกจาก VR และเปิดหน้าชำระเงินของ Stripe</p>
        <VrShowroom panels={panels} />

        <section className="app-steps" aria-labelledby="quest-title">
          <h2 id="quest-title">เข้า VR บน Meta Quest</h2>
          <ol>
            <li>เปิด Meta Quest Browser แล้วไปที่ agency.bookchaowalit.com/vr</li>
            <li>กด “เข้าสู่ VR” แล้วอนุญาตให้เว็บใช้ VR</li>
            <li>ชี้คอนโทรลเลอร์หรือจีบนิ้วที่ปุ่มบนการ์ด แว่นจะออกจาก VR และเปิดหน้าชำระเงิน</li>
          </ol>
        </section>

        <section className="app-steps" aria-labelledby="list-title">
          <h2 id="list-title">แพ็กเกจในโชว์รูม</h2>
          <ul>
            {panels.map((panel) => (
              <li key={panel.id}>
                {panel.title}: {panel.price} ({panel.note}){' '}
                {panel.actions.map((action, i) => (
                  <span key={action.url}>{i ? ' · ' : ''}<a href={withVrReference(action.url, LIST_REF)} rel="noopener">{action.label}</a></span>
                ))}
              </li>
            ))}
          </ul>
        </section>

        <Link className="text-link" href="/pricing">ดูราคาแบบหน้าเว็บปกติ <span aria-hidden="true">→</span></Link>
        <SiteFooter label="vr showroom" />
      </main>
    </div>
  );
}
