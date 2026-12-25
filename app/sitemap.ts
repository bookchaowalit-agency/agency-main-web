import type { MetadataRoute } from 'next';
import { agencies } from '@/lib/agency-portfolio';
import { agencyPseoServicePaths } from '@/lib/agency-pseo';
import { pseoPilotPaths } from '@/lib/pseo';
import { isPathIndexable } from '@/lib/pseo-indexing';
import { absoluteUrl, siteConfig } from '@/lib/site-config';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteConfig.isIndexable) return [];

  const paths = [
    '/',
    '/agencies',
    ...agencies.map((agency) => `/agencies/${agency.slug}`),
    '/services',
    '/industries',
    '/solutions',
    '/pricing',
    '/about',
    '/demos/chat',
    '/demos/booking',
    '/terms',
    '/privacy',
    '/app',
    '/vr',
    '/ar',
    '/tv',
    '/watch',
    '/car',
    '/speaker',
    '/glasses',
    '/console',
    ...agencyPseoServicePaths,
    ...pseoPilotPaths,
  ];

  return [...new Set(paths)].filter((path) => isPathIndexable(path)).map((path) => ({ url: absoluteUrl(path) }));
}
