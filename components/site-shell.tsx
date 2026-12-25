import type { ReactNode } from 'react';
import { KinetikFooter, KinetikHeader } from '@/components/kinetik/chrome';

// Every page except the home page: the shared header, the page's own <main>, the shared footer.
export function SiteShell({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="site-shell">
      <KinetikHeader />
      {children}
      <KinetikFooter />
    </div>
  );
}
