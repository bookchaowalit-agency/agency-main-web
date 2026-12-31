import { notFound } from 'next/navigation';
import { PseoLandingPage } from '@/components/pseo-landing-page';
import { agencyPseoServices, getAgencyPseoService, getRelatedAgencyPseoServices } from '@/lib/agency-pseo';
import { pageMetadata } from '@/lib/site-config';

export function generateStaticParams() {
  return agencyPseoServices.map((service) => ({ slug: service.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = getAgencyPseoService(slug);
  return service ? pageMetadata(service.title, service.description, `/services/${service.slug}`) : pageMetadata('บริการสำหรับองค์กร', 'ไม่พบบริการนี้', '/services');
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = getAgencyPseoService(slug);
  if (!service) notFound();

  const baseLinks = service.agencySlug === 'technology'
    ? [
        { href: '/industries', label: 'ดูตามประเภทธุรกิจ' },
        { href: '/solutions', label: 'ดูตามปัญหา' },
      ]
    : [
        { href: `/agencies/${service.agencySlug}`, label: `ดู ${service.name}` },
        { href: '/services', label: 'ดูบริการทั้งหมด' },
      ];

  const relatedLinks = [
    ...baseLinks,
    ...getRelatedAgencyPseoServices(service.agencySlug).map((related) => ({ href: `/services/${related.slug}`, label: related.name })),
  ];

  return <PseoLandingPage kind="services" name={service.name} title={service.title} intent={service.intent} buyer={service.buyer} context={service.context} workflow={service.workflow} deliverables={service.deliverables} evidence={service.evidence} agencySlug={service.agencySlug} canonicalPath={`/services/${service.slug}`} relatedLinks={relatedLinks} />;
}
