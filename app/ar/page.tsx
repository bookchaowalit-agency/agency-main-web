import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicHeader } from '@/components/public-header';
import { QuickLookCards } from '@/components/quick-look-cards';
import { SiteFooter } from '@/components/site-footer';
import { VrShowroom } from '@/components/vr-showroom';
import { LIST_REF, vrPanels, withVrReference } from '@/lib/vr';
import { pageMetadata } from '@/lib/site-config';

// The AR channel: the same cards as /vr and /pricing, in the visitor's own room.
//  - iPhone / iPad: each card is an AR Quick Look model (public/ar/<id>.usdz); the banner button opens the
//    card's first action here (components/quick-look-cards.tsx).
//  - Android Chrome and Quest 3: a WebXR immersive-ar session with every card around the visitor.
// Stripe links are tagged client_reference_id=ar_<ref>.
export const metadata: Metadata = pageMetadata(
  'ดูแพ็กเกจแบบ AR',
  'วางการ์ดแพ็กเกจและราคาของ Solo Empire Group ไว้ในห้องของคุณผ่านกล้องมือถือ ใช้ได้บน iPhone, Android และ Meta Quest 3 แล้วขอใบเสนอราคาหรือชำระเงินผ่าน Stripe ได้ทันที',
  '/ar',
);

const panels = vrPanels();

export default function ArPage() {
  return (
    <div className="site-shell">
      <PublicHeader />
      <main id="main-content" className="public-page state-page vr-page">
        <p className="eyebrow">AR</p>
        <h1>ดูแพ็กเกจในห้องของคุณ</h1>
        <p>เปิดกล้องมือถือแล้ววางการ์ดแพ็กเกจไว้บนโต๊ะหรือพื้นห้อง งานระบบให้ขอใบเสนอราคาก่อน รายงาน SEO ชำระได้ทันที กดปุ่มแล้วจะออกจาก AR และเปิดหน้าชำระเงินของ Stripe หรือ LINE</p>

        <section className="app-steps" aria-labelledby="iphone-title">
          <h2 id="iphone-title">iPhone / iPad: แตะการ์ดเพื่อดูใน AR</h2>
          <ol>
            <li>เปิดหน้านี้ใน Safari แล้วแตะการ์ดที่สนใจ</li>
            <li>ส่องกล้องไปที่พื้นหรือโต๊ะ การ์ดจะตั้งอยู่ในห้อง เดินดูรอบ ๆ หรือย่อขยายได้</li>
            <li>แตะปุ่มด้านล่างของจอ <span className="nowrap">(ขอใบเสนอราคาหรือชำระเงิน)</span> ระบบจะกลับมาที่หน้านี้และเปิดลิงก์ให้</li>
          </ol>
          <QuickLookCards panels={panels} />
        </section>

        <section className="app-steps" aria-labelledby="android-title">
          <h2 id="android-title">Android (Chrome) และ Meta Quest 3</h2>
          <p>กด “เปิด AR” การ์ดทุกใบจะลอยอยู่รอบตัว แตะจอหรือชี้คอนโทรลเลอร์ที่ปุ่มบนการ์ด</p>
          <VrShowroom panels={panels} channel="ar" />
        </section>

        <section className="app-steps" aria-labelledby="list-title">
          <h2 id="list-title">ลิงก์ทั้งหมด</h2>
          <ul>
            {panels.map((panel) => (
              <li key={panel.id}>
                {panel.title}: {panel.price} ({panel.note}){' '}
                {panel.actions.map((action, i) => (
                  <span key={action.url}>{i ? ' · ' : ''}<a href={withVrReference(action.url, LIST_REF, 'ar')} rel="noopener">{action.label}</a></span>
                ))}
              </li>
            ))}
          </ul>
        </section>

        <Link className="text-link" href="/vr">ดูแบบ VR บน Meta Quest <span aria-hidden="true">→</span></Link>
        <SiteFooter label="ar" />
      </main>
    </div>
  );
}
