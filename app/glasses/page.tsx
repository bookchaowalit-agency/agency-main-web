import type { Metadata } from 'next';
import SiteLinks from '@/components/site-links';
import { pageMetadata } from '@/lib/site-config';
import { GLASSES_REF } from '@/lib/tv';
import { vrPanels, withVrReference } from '@/lib/vr';

// The smart glasses channel: the browser in see-through glasses (Snap Spectacles, Android XR glasses, XREAL /
// VITURE showing a phone's browser, Apple Vision Pro Safari). See-through displays are additive: black shows as
// clear and large white areas glare, so the page is light text and outlines on black, one offer per block,
// big targets for pinch / tap / gaze-and-pinch, and no JavaScript. Links open the same LINE OA or live
// Stripe Payment Link (Vision Pro Safari can pay with Apple Pay), tagged client_reference_id=glasses_g.
// Glasses with WebXR AR can also open the floating card showroom at /ar.
export const metadata: Metadata = pageMetadata(
  'แพ็กเกจบนแว่นอัจฉริยะ',
  'ดูแพ็กเกจและราคาของ Kinetik บนแว่นอัจฉริยะ อ่านง่ายบนจอโปร่งแสง ขอใบเสนอราคาทาง LINE หรือชำระเงินผ่าน Stripe ได้จากแว่น',
  '/glasses',
);

export default function GlassesPage() {
  const panels = vrPanels();
  return (
    <main id="main-content" className="glasses-page">
      <h1>แพ็กเกจและราคา</h1>
      <p className="glasses-hint">จีบนิ้วหรือแตะที่ปุ่มเพื่อเปิด · งานระบบขอใบเสนอราคาก่อน แล้วจ่ายมัดจำเมื่อตกลงกัน</p>
      <a className="glasses-ar" href="/ar/">แว่นที่เปิด AR ได้: ดูการ์ดลอยรอบตัว</a>
      <ul className="glasses-list">
        {panels.map((panel) => (
          <li key={panel.id} className="glasses-offer">
            <h2>{panel.title}</h2>
            <p className="glasses-summary">{panel.summary}</p>
            <p className="glasses-price">{panel.price}</p>
            <p className="glasses-note">{panel.note}</p>
            <div className="glasses-actions">
              {panel.actions.map((action) => (
                <a key={action.url} className={action.primary ? 'glasses-action glasses-primary' : 'glasses-action'} href={withVrReference(action.url, GLASSES_REF, 'glasses')} rel="noopener">
                  {action.label}
                </a>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <p className="glasses-hint">ชำระเงินบนหน้าของ Stripe · <a href="/terms/">เงื่อนไขและการคืนเงิน</a></p>
      <SiteLinks showPricing />
    </main>
  );
}
