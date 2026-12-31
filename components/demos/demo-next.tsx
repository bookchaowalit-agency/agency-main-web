import { BookCallLink, BookCallNote } from '@/components/book-call';
import { buildOffers, formatThb } from '@/lib/offers';

const demos = [
  { path: '/demos/chat/', name: 'ลองคุยกับแชตบอท' },
  { path: '/demos/booking/', name: 'ลองจองคิว' },
  { path: '/demos/sales-summary/', name: 'ลองสรุปยอดขาย' },
] as const;

/** Under every demo: what changes in a real job, then the one card that asks for the free call, with the price. */
export function DemoNext({ offerId, path, differences }: Readonly<{ offerId: string; path: (typeof demos)[number]['path']; differences: readonly (readonly [string, string, string])[] }>) {
  const offer = buildOffers.find((item) => item.id === offerId)!;
  return (
    <section className="demo-next" aria-labelledby="demo-next-title">
      <div>
        <h2 id="demo-next-title">ของจริงต่างจาก<span className="keep">ตัวอย่างตรงไหน</span></h2>
        <table className="demo-table">
          <thead><tr><td /><th scope="col">ในตัวอย่างนี้</th><th scope="col">ในร้านของคุณ</th></tr></thead>
          <tbody>{differences.map(([name, demo, real]) => <tr key={name}><th scope="row">{name}</th><td>{demo}</td><td>{real}</td></tr>)}</tbody>
        </table>
        <p className="demo-others">ตัวอย่างอื่น {demos.filter((item) => item.path !== path).map((item) => <a key={item.path} href={item.path}>{item.name}</a>)}</p>
      </div>
      <aside className="hero-aside hero-aside-call">
        <h2>อยากได้แบบนี้<span className="keep">ในร้านคุณ</span></h2>
        <p className="price-main"><span>เริ่มต้น</span> {formatThb(offer.fromThb)}</p>
        <p>สูงสุดราว {formatThb(offer.toThb)} ตามขอบเขต ได้ใบเสนอราคาก่อนเริ่มงานเสมอ</p>
        <div className="price-actions">
          <BookCallLink />
          <a className="text-link" href={`/pricing/#${offer.id}-name`}>ดูราคาและมัดจำ</a>
        </div>
        <BookCallNote />
      </aside>
    </section>
  );
}
