import type { Metadata } from 'next';
import { InstallAppButton } from '@/components/install-app-button';
import { PublicHeader } from '@/components/public-header';
import { SiteFooter } from '@/components/site-footer';
import { LINE_OA_URL, TELEGRAM_BOT_URL } from '@/lib/channels';
import { pageMetadata } from '@/lib/site-config';

// The mobile app is this site installed as a PWA (public/manifest.webmanifest + public/sw.js): it opens
// on /pricing, pays through the same live Stripe links, and needs no App Store or Play Store listing.
export const metadata: Metadata = pageMetadata(
  'แอปบนมือถือ',
  'ติดตั้งแอป Solo Empire Group บนมือถือ ดูแพ็กเกจ ราคา และชำระเงินได้จากหน้าจอโฮม หรือคุยกับเราทาง LINE และ Telegram',
  '/app',
);

export default function AppPage() {
  return (
    <div className="site-shell">
      <PublicHeader />
      <main id="main-content" className="public-page state-page app-page">
        <p className="eyebrow">MOBILE APP</p>
        <h1>ติดตั้งแอปบนมือถือ</h1>
        <p>เปิดดูแพ็กเกจ ราคา ขอใบเสนอราคา และชำระเงินได้จากไอคอนบนหน้าจอโฮม ไม่ต้องโหลดจาก App Store หรือ Play Store แอปอัปเดตราคาเองทุกครั้งที่เปิดขณะออนไลน์</p>
        <InstallAppButton />

        <section className="app-steps" aria-labelledby="iphone-title">
          <h2 id="iphone-title">iPhone / iPad (Safari)</h2>
          <ol>
            <li>เปิดหน้านี้ใน Safari</li>
            <li>แตะปุ่มแชร์ (สี่เหลี่ยมมีลูกศรชี้ขึ้น)</li>
            <li>เลือก “เพิ่มไปยังหน้าจอโฮม” แล้วแตะ “เพิ่ม”</li>
          </ol>
        </section>

        <section className="app-steps" aria-labelledby="android-title">
          <h2 id="android-title">Android (Chrome)</h2>
          <ol>
            <li>แตะปุ่ม “ติดตั้งแอป” ด้านบน ถ้าไม่เห็นปุ่ม ให้แตะเมนู ⋮ มุมขวาบน</li>
            <li>เลือก “ติดตั้งแอป” หรือ “เพิ่มลงในหน้าจอหลัก”</li>
          </ol>
        </section>

        <section className="app-steps" aria-labelledby="chat-title">
          <h2 id="chat-title">คุยกับเราในแอปแชต</h2>
          <ul>
            <li><a href={LINE_OA_URL}>LINE OA: Book Chaowalit</a></li>
            <li><a href={TELEGRAM_BOT_URL}>Telegram: @bookchaowalit_agency_bot</a></li>
          </ul>
        </section>

        {/* A plain link, not next/link: a full load goes through the service worker, so prices are never a stale prefetch. */}
        <a className="text-link" href="/pricing/">ดูแพ็กเกจและราคา <span aria-hidden="true">→</span></a>
        <SiteFooter label="mobile app" />
      </main>
    </div>
  );
}
