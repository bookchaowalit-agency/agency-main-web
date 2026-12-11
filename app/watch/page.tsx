import type { Metadata } from 'next';
import SiteLinks from '@/components/site-links';
import { pageMetadata } from '@/lib/site-config';
import { svgDataUrl, WATCH_REF } from '@/lib/tv';
import { qrOffers } from '@/lib/tv-qr';

// The smart watch channel: a tiny page for watch browsers (Wear OS / Galaxy Watch browsers, and the web view
// Apple Watch opens from a link in Messages, Mail or LINE). No JavaScript: each offer is a <details>; tapping
// it shows the price and the actions. A watch is too small to type a card number, so each offer also shows
// a QR code another phone can scan, and the buttons open the same live Stripe Payment Link or LINE OA on a
// watch that can pay itself. Links are tagged client_reference_id=watch_w.
export const metadata: Metadata = {
  ...pageMetadata(
    'แพ็กเกจบนสมาร์ทวอทช์',
    'ดูแพ็กเกจและราคาของ Kinetik บนนาฬิกา แตะเพื่อดูราคา ขอใบเสนอราคาทาง LINE หรือเปิด QR ให้มือถือสแกนเพื่อชำระเงินผ่าน Stripe',
    '/watch',
  ),
  // Apple Watch shrinks ordinary web pages to a desktop-like layout unless the page opts out.
  other: { 'disabled-adaptations': 'watch' },
};

// The price is already in the summary; on a 2 cm screen the button just says what it does ("ชำระ ฿6,900" -> "ชำระ").
function watchLabel(label: string, price: string): string {
  const amount = price.replace(/^เริ่มต้น /, '').replace(/\/เดือน$/, '');
  return label.replace(` ${amount}`, '');
}

export default async function WatchPage() {
  const offers = await qrOffers('watch', WATCH_REF);
  return (
    <main id="main-content" className="watch-page">
      <h1>แพ็กเกจและราคา</h1>
      <p className="watch-hint">แตะแพ็กเกจเพื่อดูราคาและปุ่มชำระเงิน</p>
      <ul className="watch-list">
        {offers.map((offer) => (
          <li key={offer.id}>
            <details className="watch-offer">
              <summary>
                <span className="watch-title">{offer.title}</span>
                <span className="watch-price">{offer.price}</span>
              </summary>
              <p className="watch-note">{offer.note}</p>
              {offer.qr.map((action) => (
                <a key={action.url} className="watch-action" href={action.url} rel="noopener">{watchLabel(action.label, offer.price)}</a>
              ))}
              <details className="watch-qr">
                <summary>QR ให้มือถือสแกน</summary>
                {offer.qr.map((action) => (
                  <figure key={action.url} className="watch-qr-item">
                    {/* eslint-disable-next-line @next/next/no-img-element -- build-time SVG data URL, nothing to optimize */}
                    <img src={svgDataUrl(action.qrSvg)} alt={`QR: ${action.label}`} width={160} height={160} />
                    {/* The amount is already on the button above; the caption only says which QR this is. */}
                    <figcaption>{action.label.replace(/\s*[฿$][\d,]+\)?$/, '').replace(/\s*\($/, '')}</figcaption>
                  </figure>
                ))}
              </details>
            </details>
          </li>
        ))}
      </ul>
      <p className="watch-hint">ชำระบนหน้าของ Stripe · <a href="/terms/">เงื่อนไขและการคืนเงิน</a></p>
      <SiteLinks showPricing />
    </main>
  );
}
