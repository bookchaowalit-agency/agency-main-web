import Link from 'next/link';
import { BookCallLink, BookCallNote } from '@/components/book-call';
import { SiteShell } from '@/components/site-shell';
import { agencyPseoServices } from '@/lib/agency-pseo';
import { getAgency, statusCopy } from '@/lib/agency-portfolio';
import { pageMetadata } from '@/lib/site-config';

export const metadata = pageMetadata('บริการสำหรับองค์กร', 'บริการสำหรับองค์กรที่กำลังเตรียมเปิด แต่ละหน้าบอกวิธีเริ่มงาน สิ่งที่จะได้ และสถานะตอนนี้', '/services');

export default function ServicesPage() {
  return (
    <SiteShell>
      <main id="main-content" className="public-page pseo-directory">
        <section className="hero" aria-labelledby="services-title">
          <div>
            <h1 id="services-title">บริการสำหรับองค์กร<br /><em>ที่กำลังเตรียมเปิด</em></h1>
            <p className="lede">บริการในหน้านี้ยังไม่เปิดรับงานทั่วไป แต่ละหน้าบอกว่าเหมาะกับใคร เริ่มงานอย่างไร และตอนนี้อยู่ขั้นไหน</p>
          </div>
          <aside className="hero-aside hero-aside-call">
            <strong>งานที่รับอยู่ตอนนี้</strong>
            <p>แชตบอท LINE ระบบจองคิว เว็บไซต์ แดชบอร์ดยอดขาย และงานอัตโนมัติสำหรับร้านและธุรกิจ</p>
            <div className="price-actions">
              <BookCallLink />
              <a className="text-link" href="/pricing/">ดูราคา</a>
            </div>
            <BookCallNote />
          </aside>
        </section>

        <section className="pseo-directory-section" aria-labelledby="service-list-title">
          <div className="section-heading"><h2 id="service-list-title">บริการทั้งหมด</h2><p>ป้ายบนการ์ดบอกสถานะของแต่ละบริการ</p></div>
          <div className="pseo-directory-grid">{agencyPseoServices.map((service) => {
            const agency = getAgency(service.agencySlug);
            const status = agency?.status ?? 'locked';
            return (
              <Link className="pseo-directory-card" key={service.slug} href={`/services/${service.slug}`}>
                <div>
                  <div className="card-top"><span className="eyebrow">{agency?.thaiName}</span><span className={`status status-${status}`}>{statusCopy[status].label}</span></div>
                  <h3>{service.title}</h3>
                  <p>{service.intent}</p>
                </div>
                <span aria-hidden="true">→</span>
              </Link>
            );
          })}</div>
        </section>

        <section className="pseo-directory-section" aria-labelledby="next-title">
          <div className="section-heading"><h2 id="next-title">ดูแบบอื่น</h2><p>เลือกจากธุรกิจของคุณ หรือจากปัญหาที่เจอ</p></div>
          <div className="pseo-directory-links"><Link href="/industries">ดูตามประเภทธุรกิจ <span aria-hidden="true">→</span></Link><Link href="/solutions">ดูตามปัญหา <span aria-hidden="true">→</span></Link></div>
        </section>
      </main>
    </SiteShell>
  );
}
