# Kinetik Studio and Agency Showcase Generator

Public-safe static website for Solo Empire's fourteen agency verticals. The
site is intentionally separate from the private operating-system dashboard and
does not collect leads or call a backend.

## Local commands

```bash
npm ci
npm run lint
npm test          # Vitest (portfolio data, site config/robots/sitemap, page renders, Sentry) + generator test
npm run test:e2e   # Playwright journeys in e2e/ on the built site, phone and desktop (also part of npm test)
npm run typecheck
npm run build
python3 -m http.server 4180 -d out
```

CI (`.github/workflows/ci.yml`) runs the shared Node workflow (lint, typecheck, Vitest with a line-coverage gate,
then `npm run check`) and the shared security scan on every push and PR to `main`. Browser error reporting is
configured through `instrumentation-client.ts` and `lib/sentry.ts` when `NEXT_PUBLIC_SENTRY_DSN` is supplied.

Equivalent package tasks are available through `task`:

```bash
task typecheck
task build
task check
```

`npm run build` creates the deployable static artifact in `out/`. This repository
owns [the Kinetik studio site](https://agency.bookchaowalit.com/) and the shared
content baseline and generator. The fourteen vertical showcases deploy from
separate `agency-<slug>-web` repositories. Each has its own Vercel project and
commercial readiness status.

[ขั้นตอนตามบทบาทของ Kinetik](docs/delivery/role-actions.md)

## Live demos

The homepage links to three demos. Each runs in the browser with made-up data, carries the
label "ตัวอย่าง ข้อมูลสมมติ", and sends and keeps nothing.

- `/demos/chat/`: a shop's LINE chat. The rules are in `lib/demo-chat.ts` (no AI); what they do
  not cover goes to a person, never to a guess. Beside it is the shop's order list.
- `/demos/booking/`: a salon's booking screen and the shop's day view. Rules in
  `lib/demo-booking.ts`.
- `/demos/sales-summary/`: a standalone file; its price is typed in by hand and
  `tests/demos-dom.test.tsx` fails when it differs from `lib/offers.ts`.

The pictures on the homepage (`public/demos/*-preview.jpg`, 780x975) are screenshots of the
demos: take them again after a visible change.

### Sales summary

The demo reconciles two
bundled CSV formats, lets the visitor compare daily net sales, and generates a
sample LINE summary. Everything runs in the browser with synthetic data.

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

Known gaps (Codex review 2026-11-30, recorded under the best-effort policy):
- The offline copy of a page and its CSS/JS chunks are cached separately, so after a deploy an offline
  page may pair new HTML with old chunks (or the reverse) until the next online visit.
- If a reload still gets the old page from the cache (network still timing out), the next offers check waits
  for the next return, focus or online event rather than retrying at once.

Known gap (Codex review 2026-11-29): a pricing page opened from the offline cache keeps its old buttons when
the phone comes back online until the page is reloaded. Paying is still safe: the Stripe Payment Link shows
its own current price before the customer confirms.
Each deploy changes the worker: `next.config.ts` writes the build's commit (`VERCEL_GIT_COMMIT_SHA`, else `git rev-parse HEAD`) into the generated `public/sw-version.js`, which `sw.js` imports. This runs on every `next build`, unlike an npm postbuild step, which Vercel did not run. Browsers re-check imported scripts, so a new deploy installs a new worker. It re-caches `/pricing`, `/terms` and `/app` under a new cache name and deletes the old cache. Offline, a page that was never cached (for example `/thank-you/` right after paying) shows a short offline
notice with no payment buttons, not `/pricing/`. Build files under `/_next/static/` come from the cache first (they are content-hashed). A navigation that hangs for 6 s (headers or body) also falls back to the cached page, and its late answer still refreshes the cache, and reloads for new offers happen at most once a minute per tab (`guardedReload`, and never without sessionStorage), so a cache-served page cannot loop. The service worker stamp prefers `VERCEL_DEPLOYMENT_ID`, so a redeploy of the same commit also renews the cache. Install fails (the previous worker stays) unless every CSS/JS chunk of `/pricing/` is cached. The notice has a retry link to the same page and retries by itself on the `online` event, since an installed app has no reload button. Every page carries a build stamp of `/offers.json` (`<meta name="offers-version">`, FNV-1a in `lib/offers-version.ts`). Every time a page comes back (restored from the back/forward cache, or the app or tab shown again), it fetches `/offers.json?fresh=1` (also once at start) and reloads only if it is a real offers feed that differs. The service worker answers that request from the network only, so a dead Wi-Fi never looks like a price change (`reloadWhenStale` + `offersChanged` in `lib/pwa.ts`). An unchanged page keeps what the visitor had open, and offline nothing happens. A page opened offline also checks as soon as the `online` event fires. Online, pages are always fresh: Vercel serves the HTML with `cache-control: public, max-age=0,
must-revalidate` (checked 2026-11-29), so the worker's network fetch revalidates every time.

## VR showroom

`/vr` is the VR sales channel: a WebXR showroom (three.js, `lib/vr-scene.ts`, loaded by dynamic import only
on that page) of the same offers as `/pricing`, built from `lib/offers.ts` by `lib/vr.ts`. In Meta Quest
Browser (or any WebXR browser) "เข้าสู่ VR" opens an immersive session; pointing a controller or pinching at a
card button ends the session and opens the page in the same tab. Build offers stay quote-first (LINE OA
first, deposit second); SEO plans pay directly. Stripe links get `client_reference_id=vr_<32 hex>` so
payments from VR are told apart from the web (none) and the bots (`line_`, `tg_`); the plain link list,
which is static HTML, uses the fixed `vr_list`. Other browsers get a
drag-to-look preview, and the page also lists every offer as plain links. A headset without `local-floor`
gets eye-level `local` tracking with the room lowered 1.6 m; a refused VR request keeps the button for a retry.

`lib/vr-scene.ts` needs WebGL/WebXR, so it is excluded from Vitest coverage. It was checked in headless
Chromium with the IWER Quest 3 emulator (2026-11-29): enter VR, aim the right controller at a deposit
button, trigger: the session ended and the tab opened the Stripe link with the `vr_` reference; preview
clicks opened the Stripe and LINE links.

Known gaps: no run on a real headset yet; there is no in-VR text entry, so quotes go through LINE; the
phone preview's cards are small (the plain list below it carries the same links).

## AR

`/ar` is the AR sales channel, built on the VR showroom (`lib/vr.ts`, `lib/vr-scene.ts`):

- **iPhone / iPad (Safari):** each card is an AR Quick Look model, `public/ar/<id>.usdz`, shown as its
  picture `public/ar/<id>.png` (`components/quick-look-cards.tsx`). It stands on a table or floor. The
  Quick Look banner (`callToAction`, `checkoutTitle`, `checkoutSubtitle`) carries the card's first action (the LINE quote for build offers, the THB payment
  for SEO plans). Tapping it posts `_apple_ar_quicklook_button_tapped` to the link, and the page then opens that
  action. The links are in the exported HTML from the start, hidden. A small inline script (`quickLookInit`, not the React bundle, so older iPhone Safari works too) shows them where `relList.supports('ar')` and wires the banner tap. Everywhere else the note stays, so no link downloads a `.usdz`.
- **Android Chrome and Quest 3:** "เปิด AR" opens a WebXR `immersive-ar` session with the same arc of
  cards over the camera view (no room, floor or grid). Tap the screen or point a controller at a card button.
- Stripe links are tagged `client_reference_id=ar_<32 hex>`; the plain link list uses `ar_list`.

The models are generated and committed; `public/ar/cards.json` records the card text each model was made
from, and `tests/ar.test.tsx` fails when `lib/offers.ts` changes the drawn text without new models.
Regenerate them in two steps:

```bash
PLAYWRIGHT=<path to node_modules/playwright/index.js> node --experimental-strip-types scripts/ar-cards/render-cards.mjs
blender -b --python scripts/ar-cards/make-usdz.py
```

Checked 2026-11-29 in headless Chromium:
- IWER Quest 3 `immersive-ar`: a controller select ended the session and opened Stripe with `ar_`.
- With `relList.supports('ar')` stubbed, a Quick Look banner message opened the card's link.
- The USDZ files are Y-up, in metres, with the texture packed.

Known gaps: no run on a real iPhone, Android phone or Quest 3 yet. Quick Look shows the card's drawn buttons
as a picture, so only the banner button works there.

## Smart TV

`/tv` is the smart TV sales channel. It is a 10-foot page for the TV's own browser (Samsung Tizen, LG webOS,
Android TV / Google TV) and needs no app store listing:

- Works without JavaScript (old TV engines such as Tizen 6.5 / Chromium 85 may not run the bundle). Each card
  links to `#qr-<id>`, its QR screen is in the exported HTML, and CSS `:target` shows it; the browser's Back
  returns to the grid. The QR screens come before the grid in the DOM, and `.tv-dialog:target ~ *` hides
  everything after the open one, so even without JavaScript Tab cannot reach the cards behind it. With JavaScript, focus stays with the browser on load (Tab starts at the skip link, ADR-0007 floor), the remote's
  first arrow or OK lands on the first card, and the arrows move between the cards (`moveFocus`, using the
  columns as drawn, no wrap), Back (Escape, Backspace, Tizen 10009, webOS 461) closes a QR screen, and focus
  stays inside it (the grid is `inert`, Tab wraps; arrows step through Back and the action links).
- Nobody pays on the TV. The viewer scans a QR code with a phone and pays or asks for a quote there. Each QR
  caption is also a link, for phones and TV browsers that can pay themselves.
- QR codes have the standard 4-module white quiet zone. They are made at build time by `lib/tv-qr.ts` (the `qrcode` package, server only) from the same
  `vrPanels()` cards as VR and AR. Stripe links are tagged `client_reference_id=tv_qr`.
- Sizes use viewport units with a 5% overscan safe area. Both rows fit one 1280×720 or 1920×1080 screen.

Checked 2026-11-29 in headless Chromium at 1920×1080 and 1280×720: arrows moved focus, Enter opened two QR
codes, Escape closed them. `tests/tv-dom.test.tsx` (happy-dom) drives the remote and the webOS Back key.
The QR screen avoids CSS `inset`, which Tizen 6.5 lacks, because the minifier would turn `top/right/bottom/left: 0` into it. It uses `top/left: 0` with `width/height: 100%` instead. The page footer has the shared site links (terms, privacy, status, contact); Down from the last row of cards reaches them, Left/Right walk them and Up returns to the card. Known gap: no run on a real TV yet.

## Smart watch

`/watch` is the smart watch channel. It is one column for 160–230 px screens: Wear OS / Galaxy Watch browsers,
and the web view Apple Watch opens from a link in Messages, Mail or LINE (the page sets
`disabled-adaptations: watch`, so Apple Watch does not shrink it).

- No JavaScript. Each offer is a `<details>`: tap it for the price, the action buttons and a QR code of the
  first action, which another phone can scan.
- Buttons open the same LINE OA or live Stripe Payment Links, tagged `client_reference_id=watch_w`
  (`qrOffers('watch', WATCH_REF)` in `lib/tv-qr.ts`, shared with `/tv`).
- Dark background, 44 px touch targets, 9vw side padding for round faces. The price shows once per offer.

Checked 2026-11-29 in headless Chromium at 184×224, 198×242 and 227×227 (the last with JavaScript off): no
horizontal overflow, offers and QR codes open with taps. Known gaps:
- No run on a real watch yet.
- Typing a card number on a watch is impractical, so the QR code is the realistic path.

## Smart car

`/car` is the smart car channel, for the browser on a car's centre screen while parked: Tesla, and Android
Automotive cars with a browser app. Car browsers lock or limit themselves while driving, and the page also
says "ใช้งานเมื่อจอดรถเท่านั้น".
- It reuses the `/tv` grid (`TvShowroom`), driven by touch. Like `/tv`, it shows no focus ring until the
  screen is used, and the close link says "กลับ" (a car has no remote).
- Tapping a card opens its QR screen (works without JavaScript via `#qr-<id>` and `:target`). The driver or a
  passenger scans it with a phone, or taps the links to open Stripe or LINE on the car screen.
- Links are tagged `client_reference_id=car_c` (`qrOffers('car', CAR_REF)`). Tap targets are 56–64 px.

Checked 2026-11-29 in headless Chromium with touch at 1280×720, 1440×900 and 1920×1080: no focus ring on load,
a tap opened the QR screen and "กลับ" closed it.

Known gap: no run in a real car yet. The site links sit just below the fold on 720–900 px tall screens, a
short scroll.

## Smart speaker

Two halves:
- **Voice:** the Alexa skill "Solo Empire Agency" (English) runs in platform-webhooks-worker at
  `https://hooks.bookchaowalit.com/alexa`. It reads `/offers.json` and puts LINE and Stripe links (tagged
  `alexa_card`) in the Alexa app. The owner creates the skill in the Alexa developer console; the steps are in
  that repository's README.
- **Screen:** `/speaker` is for the browser on smart displays such as Echo Show. It is the `/car` touch grid,
  with links tagged `client_reference_id=speaker_s`. It was checked at 960×480, 1024×600 and 1280×800 in
  headless Chromium with touch.

Google Assistant closed third-party conversational actions in 2023, and Siri has no third-party sales path,
so Alexa is the only voice route.

## Smart glasses

`/glasses` is the smart glasses channel. It is for the browser in see-through glasses: Snap Spectacles,
Android XR glasses, XREAL / VITURE showing a phone's browser, and Apple Vision Pro Safari (which can pay
with Apple Pay).
- See-through displays are additive: black shows as clear and white glares. So the page is full-width black,
  with light text and bright outlines and never filled white blocks.
- One offer per block, with 56 px targets for pinch, tap or gaze-and-pinch. No JavaScript.
- Links open the LINE OA (quote first) or live Stripe Payment Links, tagged `client_reference_id=glasses_g`.
  Glasses with WebXR AR also get a link to the floating cards at `/ar`.

Checked 2026-11-29 in headless Chromium at 640×480 (JavaScript off), 1280×720 and 1920×1080: no horizontal
overflow, no light-filled element, every action at least 56 px.

Known gaps:
- Ray-Ban Meta and other camera / audio glasses have no third-party browser or apps, so they cannot sell.
  The LINE and Telegram bots cover messaging.
- No run on real glasses yet.

## Game consoles

`/console` is the game console channel. It runs in the browser of the Xbox (Edge), Steam Deck, ROG Ally and
Legion Go (Chrome, Firefox or Steam's browser), and PlayStation's built-in web view.
- It is the `/tv` grid driven by a controller. `components/gamepad-bridge.tsx` polls the Gamepad API
  (only pads reporting the standard mapping; other devices' button numbers mean other things) and turns it into the grid's keys:
  - the D-pad or the left stick move, repeating while held;
  - A / Cross clicks the focused card or link; on a fresh page, where nothing has focus yet, it shows the
    first card, like the remote's OK;
  - B / Circle is Back.
- On Xbox Edge it sets `navigator.gamepadInputEmulation = 'gamepad'`, so the pad drives the page instead of
  a mouse cursor. A keyboard or the console's own cursor works too.
- QR screens work without JavaScript, as on `/tv`. Links are tagged `client_reference_id=console_x`.

Checked 2026-11-30 in headless Chromium with a simulated standard gamepad at 1280×800 and 1920×1080:
- D-pad right then down focused the 6th card, and A opened its QR screen.
- Right moved to the payment link, and B closed the screen and refocused the card.

Since 2026-12-11 the page no longer focuses the first card on load (the skip link comes first, ADR-0007), so
the first press only shows the first card: right then down now ends on the 5th card.

Known gaps:
- Nintendo Switch has no browser.
- PS5 has no browser the user can open directly, only the web view inside some apps.
- No run on real consoles yet.
