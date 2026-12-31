import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteShell } from '@/components/site-shell';
import { agencies, getAgency, statusCopy } from '@/lib/agency-portfolio';
import { getAgencyPseoServiceForAgency } from '@/lib/agency-pseo';
import { pageMetadata } from '@/lib/site-config';
import { intakeLinks } from '@/lib/intake';

export function generateStaticParams() {
  return agencies.map(({ slug }) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const agency = getAgency(slug);
  return agency ? pageMetadata(agency.name, agency.promise, `/agencies/${agency.slug}`) : pageMetadata('สายงาน', 'ไม่พบสายงานนี้', '/agencies');
}

export default async function AgencyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const agency = getAgency(slug);
  if (!agency) notFound();

  const readiness = statusCopy[agency.status];
  const service = getAgencyPseoServiceForAgency(agency.slug);

  return (
    <SiteShell>
      <main id="main-content" className="public-page agency-page detail-page">
        <div className="breadcrumb"><Link href="/agencies">สายงานทั้งหมด</Link><span>/</span><strong>{agency.name}</strong></div>

        <section className="hero detail-hero" aria-labelledby="detail-title">
          <div>
            <p className="eyebrow">{readiness.label}</p>
            <h1 id="detail-title">{agency.name}<br /><em>{agency.thaiName}</em></h1>
            <p className="lede">{agency.promise}</p>
            <div className="actions"><a className="btn btn-line" href="#engagement">ดูรายละเอียด</a><Link className="text-link" href="/agencies">ดูทุกสายงาน</Link></div>
          </div>
          <aside className="hero-aside detail-aside"><p className="eyebrow">เริ่มจากงานนี้</p><strong>{agency.offer}</strong><dl><div><dt>เหมาะกับ</dt><dd>{agency.buyer}</dd></div><div><dt>สถานะ</dt><dd>{readiness.label}</dd></div></dl></aside>
        </section>

        <section id="engagement" className="fit-grid" aria-label={`${agency.name} ปัญหาและงานเริ่มต้น`}>
          <article className="fit-card fit-problem"><p className="eyebrow">ปัญหาที่เจอ</p><h2>{agency.problem}</h2><p>{agency.fit}</p></article>
          <article className="fit-card fit-offer"><p className="eyebrow">เริ่มจากงานนี้</p><h2>{agency.offer}</h2><p>{agency.offerDetail}</p><div className="fit-links"><a className="text-link" href="#scope">ดูขอบเขตงาน</a>{service ? <Link className="text-link" href={`/services/${service.slug}`}>ดูหน้าบริการ</Link> : null}</div></article>
        </section>

        <section id="scope" className="detail-grid" aria-label={`${agency.name} ขอบเขตและสถานะ`}>
          <article><h2>สิ่งที่อยู่ในขอบเขตนี้</h2><ul>{agency.scope.map((item) => <li key={item}>{item}</li>)}</ul></article>
          <article><h2>{readiness.label}</h2><p className="detail-copy">{readiness.note}</p>{agency.slug === 'real-estate' ? <p className="detail-copy">งานที่ปรึกษายังไม่เปิดรับ แต่ฝากหาห้องหรือฝากห้องกับเว็บบ้านกลางได้แล้ว</p> : null}{intakeLinks(agency.slug).map((link) => <p key={link.href} style={{ marginTop: 16 }}><a className="text-link" href={link.href}>{link.label}</a></p>)}</article>
        </section>
      </main>
    </SiteShell>
  );
}
