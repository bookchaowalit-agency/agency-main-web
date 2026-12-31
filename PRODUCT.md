# Kinetik (agency-main-web) — Product truth

> First inferred from the code and docs on 2026-10-23. Corrected on 2026-12-31, when it still said that the site was not
> deployed. The portfolio card claims review (`portfolio-site-web/docs/audits/CARD-CLAIMS-REVIEW-2026-10.md`) has no row for
> this repository.

## What it is

Three things in one repository:

1. The public site of Kinetik, a one-person automation studio: home, prices with Stripe payment links, demos with made-up
   data, terms, privacy, and pages for TV, console, watch, car, glasses, VR and AR. The fourteen agency lines, their service
   pages and a pSEO pilot are on the same site. It is a static Next.js export (`output: "export"`).
2. The mobile app that shows the same prices (`mobile/`).
3. The generator for the per-vertical showcase repositories (`scripts/generate-showcase-sites.mjs`,
   `scripts/migrate-showcase-pseo.mjs`, `templates/site/`).

## Who it is for

Owners of small Thai businesses who want a chat bot, a booking system, a website, a sales dashboard or an automation built;
and the owner, as the scaffold for new agency sites.

## What works today

What the site must do, with the test that checks it: `specs/site.md`.

1. All pages render from typed data in `lib/agency-portfolio.ts`, `lib/agency-pseo.ts` and `lib/pseo.ts`; readiness
   labels come from each agency's status (`incubating`, `target`, `locked`).
2. A build is noindex by default (`noindex, nofollow`, `Disallow: /`, empty sitemap). Indexing needs an approved
   `NEXT_PUBLIC_SITE_URL` (http(s), no query, fragment or credentials) and `NEXT_PUBLIC_SITE_INDEXABLE=true`.
3. The generator creates a new `agency-<slug>-web` sibling with CI, ESLint, Vitest tests, browser-only Sentry and
   Next.js 16.4.5, and refuses to overwrite an existing directory.
4. Browser-only Sentry is wired (errors only, personal data removed). It sends nothing unless `NEXT_PUBLIC_SENTRY_DSN` is set.

## What does not work (and must not be claimed)

- The Technology, Talent and Real Estate pages, and the last section of the home page, link out to their intake forms (`lib/intake.ts`, owner approval 2026-12-25); this site itself has none of the following.
- No lead form, account, API, database, CMS, analytics identifier or client data. Visitors write through LINE or e-mail, and
  pay on Stripe's own page.
- No clients, case studies or results; existing freelance/client work is not presented as agency traction.
- Generating a site does not mean that agency is open for work; readiness gates live in the business docs.

## Live URL and deploy state

- https://agency.bookchaowalit.com (Vercel; every merge to `main` deploys). It is indexed. The way back is Vercel's Instant
  Rollback, or a revert on `main`.
- The fourteen `agency-<slug>-web` repositories are sites of their own, one `solo-agency-*` Vercel project each.

## Known limits

- `scripts/migrate-showcase-pseo.mjs` (already run on all 14 sites, so left as is): it does not update an older showcase home page that already links its service page (no hub links or "not open" label added there, and the home CTA is not moved off `contactHref`; Codex report -f1fc16c32f), it does not clear stale `.next/types` after removing `app/og.png/route.tsx` (run `next build` or delete `.next` before `tsc`), and it does not handle CRLF line endings (projectName regex and the opengraph-test hash expect LF).
- The same migration writes `public/og.png` and `lib/og-manifest.json` but does not install `tests/opengraph.test.tsx` on a site that never had one, so such a site would not catch a stale card; all 14 sites already carry the test.
- The migration removes `app/opengraph-image.tsx` / `app/og.png/route.tsx` even when a site's own test still imports it (it only reports "Review by hand" afterwards), so such a site fails tsc/Vitest until that test is updated; it does not check imports before deleting (Codex report -f1fc16c32f). The migration already ran on all 14 sites.
- `ogFingerprint()` (templates/site/lib/og-card.ts) hashes the card inputs but not the label-colour fallback rule added in a101ee0, so a renderer-only colour change does not change the fingerprint (Codex report -f1fc16c32f). Bumping `OG_CARD_VERSION` now would re-push all 14 sites for byte-identical PNGs on 11 of them; bump `OG_CARD_VERSION` with the next real card change instead.

## Boundaries

- Static export only; keep `npm run check` (tests, typecheck, build) passing.
- Each generated repository owns its copy of the template files; there is no shared package between them.
