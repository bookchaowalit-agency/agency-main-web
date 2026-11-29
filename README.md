# Book Agency Web

Public-safe static website for Solo Empire's fourteen agency verticals. The
site is intentionally separate from the private operating-system dashboard and
does not collect leads or call a backend.

## Local commands

```bash
npm ci
npm run lint
npm test          # Vitest (portfolio data, site config/robots/sitemap, page renders, Sentry) + generator test
npm run typecheck
npm run build
python3 -m http.server 4180 -d out
```

CI (`.github/workflows/ci.yml`) runs the shared Node workflow (lint, typecheck, Vitest with a line-coverage gate,
then `npm run check`) and the shared security scan on every push and PR to `main`. This repository has no Vercel
project and is never deployed: `instrumentation-client.ts` + `lib/sentry.ts` wire browser-only Sentry (errors only,
PII stripped), but it stays inert because no `NEXT_PUBLIC_SENTRY_DSN` is set anywhere.

Equivalent package tasks are available through `task`:

```bash
task typecheck
task build
task check
```

`npm run build` creates the deployable static artifact in `out/`. This repository
is the shared content baseline/generator; the owner-approved public showcase is
deployed from fourteen sibling `agency-<slug>-web/` repositories, one Vercel
project per vertical. No GitHub remote or custom domain is claimed by this
baseline repository. See the root deployment registry for the live aliases.

## Content boundary

- Fourteen routes live under `/agencies/<slug>` and share one template.
- Content is static and public-safe; there is no API, database, CMS, auth, form,
  payment, analytics identifier, or private dashboard dependency.
- The pSEO pilot adds fourteen agency service pages, six industry pages, six problem pages, and
  three directory hubs from the typed contract in `lib/pseo.ts`. Read
  `docs/pseo-pilot.md` before adding or publishing a page.
- `incubating`, `target`, and `locked` describe commercial readiness. A local
  website build does not mean that an agency is open for work.
- Existing client engagements remain freelance/client delivery and are not
  presented as agency customers, case studies, or traction.
- `scripts/generate-showcase-sites.mjs` creates the independent static site
  boundaries and applies the vertical-specific visual directions. Every new site
  gets the files in `templates/site/` verbatim: the shared CI caller
  (platform-ci-workflows v1.1.1, coverage gate), ESLint, Vitest config and tests,
  browser-only Sentry, the home page and `lib/readiness.ts`. Its `package.json`
  uses this repository's dependency set (Next.js 16.4.5, `eslint-config-next` as a
  devDependency) so the copied lockfile matches. The copies are owned per repo
  afterwards, not a shared package; `tests/generate-showcase-sites.test.mjs` checks
  that one generated site passes its own tsc, ESLint and Vitest.
- The fourteen existing `agency-<slug>-web` repositories were brought to the same setup by
  hand in batch b-website (2026-10-22/23), not regenerated: they already carry
  per-repo edits (agency-real-estate-web diverged further), so rerunning the
  generator over them is refused by design.
- `scripts/migrate-showcase-pseo.mjs` applies the same public-safe service page,
  metadata, JSON-LD, sitemap, robots, and home-page links to every sibling
  `agency-<slug>-web/` repository. The generator calls this migration after a
  fresh scaffold; run it again after an existing sibling is updated.

## Indexing configuration

Local and preview builds are noindex by default. An approved public build may set
both variables at build time:

```bash
NEXT_PUBLIC_SITE_URL=https://approved-domain.example
NEXT_PUBLIC_SITE_INDEXABLE=true
```

The build then emits canonical metadata, `robots.txt`, and `sitemap.xml`. A URL or
domain must not be invented in this repository; publication and inquiry gates are
tracked in the Solo Empire readiness register.

The source business briefs live in the Solo Empire control-plane repository at
`systems/business/agencies/`. When this repository becomes the public content
owner, update the brief register and migrate content deliberately; do not keep
two independently edited copies.

## Mobile app (PWA)

`/app` explains how to install the site as an app (`public/manifest.webmanifest`, `public/sw.js`,
`lib/pwa.ts`). The service worker is network-first for pages and `offers.json` and only falls back to its
cache offline; it never touches other origins (Stripe checkout, LINE, Telegram).

Known gap (Codex review 2026-11-29): a pricing page opened from the offline cache keeps its old buttons when
the phone comes back online until the page is reloaded. Paying is still safe: the Stripe Payment Link shows
its own current price before the customer confirms.
