// Public intake forms, for these three verticals only (owner approval 2026-12-25). The forms, consent and data live in
// the CRM and the property site; this site only links to them. Every other vertical stays closed. House of brands: only the
// end of the home page links bookchaowalit.com (tests/pages.test.tsx), so Technology and Talent go through their own sites.
export type IntakeLink = Readonly<{ href: string; label: string }>;

const intake: Readonly<Record<string, readonly IntakeLink[]>> = {
  technology: [{ href: 'https://solo-agency-technology.vercel.app/#readiness', label: 'ส่งโจทย์ระบบและ AI' }],
  talent: [{ href: 'https://solo-agency-talent.vercel.app/#status', label: 'ส่งโจทย์หาคนของบริษัท' }],
  'real-estate': [
    { href: 'https://baanklang.vercel.app/wanted', label: 'ฝากหาห้อง' },
    { href: 'https://baanklang.vercel.app/post', label: 'ฝากห้องฟรี' },
  ],
};

export function intakeLinks(slug: string): readonly IntakeLink[] {
  return Object.hasOwn(intake, slug) ? intake[slug] : [];
}
