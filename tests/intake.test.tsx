import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import AgencyPage from '@/app/agencies/[slug]/page';
import { agencies } from '@/lib/agency-portfolio';

const OPEN: Record<string, string[]> = {
  technology: ['https://solo-agency-technology.vercel.app/#readiness'],
  talent: ['https://solo-agency-talent.vercel.app/#status'],
  'real-estate': ['https://baanklang.vercel.app/wanted', 'https://baanklang.vercel.app/post'],
};

describe('intake links', () => {
  it('opens three verticals and keeps the rest closed', async () => {
    for (const { slug } of agencies) {
      const html = renderToString(await AgencyPage({ params: Promise.resolve({ slug }) }));
      const found = [...html.matchAll(/href="(https:\/\/(?:[a-z.]*bookchaowalit\.com|solo-agency-[a-z-]+\.vercel\.app|baanklang\.vercel\.app)[^"]*)"/g)].map((match) => match[1]);
      expect(found, slug).toEqual(OPEN[slug] ?? []);
      expect(html).not.toMatch(/<form/);
      expect(html.includes('งานที่ปรึกษายังไม่เปิดรับ แต่ฝากหาห้อง'), slug).toBe(slug === 'real-estate');
    }
  });
});
