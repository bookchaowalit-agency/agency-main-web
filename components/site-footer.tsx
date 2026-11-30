import Link from 'next/link';
import type { ReactNode } from 'react';
import SiteLinks from '@/components/site-links';

// One footer for every page: the page label, page links (Home · Pricing by default) and the site links.
// The home page already shows the site links on its first screen, so it passes links={false}.
export function SiteFooter({ label, children, links = true }: Readonly<{ label: string; children?: ReactNode; links?: boolean }>) {
  return (
    <footer className="site-footer">
      <span>Kinetik · {label}</span>
      <span>{children ?? <><Link href="/">Home</Link><i>·</i><a href="/pricing/">Pricing</a></>}</span>
      {links ? <SiteLinks /> : null}
    </footer>
  );
}
