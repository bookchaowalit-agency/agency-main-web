import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import HomePage from '@/app/page';
import PricingPage from '@/app/pricing/page';
import AboutPage from '@/app/about/page';
import { BOOK_CALL_URL } from '@/lib/channels';

const esc = (text: string) => text.replace(/&/g, '&amp;');

describe('free call and who-builds-it page', () => {
  it('the call link is the LINE OA add-friend link, which also works on desktop (not mobile-only oaMessage)', () => {
    const url = new URL(BOOK_CALL_URL);
    expect(url.origin).toBe('https://line.me');
    expect(url.pathname).toBe('/R/ti/p/@683skcww');
  });

  it('home, pricing and about offer the free 20-minute call', () => {
    for (const html of [renderToString(<HomePage />), renderToString(<PricingPage />), renderToString(<AboutPage />)]) {
      expect(html).toContain(`href="${esc(BOOK_CALL_URL)}"`);
      expect(html).toContain('20 นาที');
    }
  });

  it('home links the about page', () => {
    expect(renderToString(<HomePage />)).toContain('href="/about/"');
  });

  it('about names the person, says it is an individual business, and links no personal site', () => {
    const html = renderToString(<AboutPage />);
    expect(html).toContain('Book Chaowalit');
    expect(html).toContain('บุคคลธรรมดา');
    expect(html).not.toMatch(/<form/);
    expect(html).not.toMatch(/bookchaowalit\.com|Solo Empire|facebook\.com|tiktok\.com/);
  });
});
