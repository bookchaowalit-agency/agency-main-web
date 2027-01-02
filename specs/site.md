# Requirements and acceptance criteria: agency-main-web

What this site must do, and how to see that it does. Taken on 2026-12-31 from the behaviour that the tests already hold;
it adds no new promise. A named test checks the main part of its criterion, not every word of it. What the site is, for whom
and what it must not claim: `PRODUCT.md`.

## Acceptance criteria

### AC-01 Home page

- **Given / when:** A visitor opens `/`.
- **Then:** The page says what Kinetik builds, links prices, services, terms and privacy, and offers a free 20-minute call. It has no form and links no other agency brand or personal site. One small link at the end of the page, reachable by keyboard, opens the agency directory.
- **Checked by:**
  - `tests/pages.test.tsx`: "home is the Kinetik brand page: no form, links pricing, its services, terms and privacy"
  - `tests/pages.test.tsx`: "home stays a standalone brand: one small link to the agency directory, no other brand or personal-site links"
  - `e2e/site.e2e.ts`: "the agency directory: reached by keyboard from home, list on the first screen, all fourteen pages open"
  - `tests/about.test.tsx`: "home, pricing and about offer the free 20-minute call"

### AC-02 Prices

- **Given / when:** A visitor opens `/pricing/`.
- **Then:** Every build offer shows its starting price, its deposit (half the starting price) and its payment links. The links are live Stripe Payment Links, each used once. The page takes no card details itself.
- **Checked by:**
  - `tests/offers.test.tsx`: "pricing shows every offer with its deposit and care links, and no form"
  - `tests/offers.test.tsx`: "a deposit is half the starting price and the range starts at it"
  - `tests/offers.test.tsx`: "every checkout link is a live Stripe Payment Link (never a test_ link) and unique"

### AC-03 One price list

- **Given / when:** A price changes in `lib/offers.ts`.
- **Then:** `public/offers.json`, which the chat bots and the mobile app read, must be the committed copy of it, and an open or installed page reloads only when the offers changed.
- **Checked by:**
  - `tests/offers.test.tsx`: "is the committed copy of lib/offers.ts (run npm run offers:json after a price change)"
  - `tests/pwa.test.tsx`: "every return to the app or tab checks the offers; reloads only on a change and only online"

### AC-04 Terms before paying

- **Given / when:** A visitor wants to know what happens to the money.
- **Then:** `/terms/` covers payment, deposit, refunds and contact, and every footer links it. The thank-you page is never indexed.
- **Checked by:**
  - `tests/offers.test.tsx`: "terms cover payment, deposit, refunds and contact"
  - `tests/offers.test.tsx`: "home and header link the pricing page; every footer links the terms"
  - `tests/offers.test.tsx`: "thank-you page is never indexed and is not in the sitemap"

### AC-05 Who does the work

- **Given / when:** A visitor opens `/about/`.
- **Then:** The page names the person and says that it is an individual business.
- **Checked by:**
  - `tests/about.test.tsx`: "about names the person, says it is an individual business, and links no personal site"

### AC-06 Chat demo

- **Given / when:** A visitor orders in `/demos/chat/`, by buttons or by typing.
- **Then:** The order lands in the shop's list only after a yes; "not yet" and a question about confirming are not a yes. What the bot does not know goes to a person. The page says that the shop is made up.
- **Checked by:**
  - `tests/demo-chat.test.ts`: "asks one thing at a time, shows a summary and lands the order only after the yes"
  - `tests/demo-chat.test.ts`: "does not take "not yet" for a yes, and starts over on a change"
  - `tests/demos-dom.test.tsx`: "hands typed text it does not know to the shop, announces politely and keeps the focus in the box"

### AC-07 Booking demo

- **Given / when:** A visitor books in `/demos/booking/`.
- **Then:** A taken time or a closed day cannot be booked. Confirming shows the message and fills the shop's day; moving a booking frees the old time.
- **Checked by:**
  - `tests/demo-booking.test.ts`: "refuses a taken time and the closed day"
  - `tests/demo-booking.test.ts`: "moves a booking: the old time is free again"
  - `tests/demos-dom.test.tsx`: "blocks taken times, shows the LINE message and puts the queue in the shop day; moving and cancelling free it"

### AC-08 Specialist lines

- **Given / when:** A visitor opens `/agencies/` or an agency's page.
- **Then:** All fourteen are listed, each with its readiness label. Only Technology, Talent and Real Estate link an intake form. On a phone the first agency starts on the first screen. The directory, and no other page, links the main portfolio once.
- **Checked by:**
  - `tests/pages.test.tsx`: "agency directory lists all fourteen verticals"
  - `tests/pages.test.tsx`: "pre-renders one page per agency with its name and readiness label, and 404s an unknown slug"
  - `tests/pages.test.tsx`: "only the directory links bookchaowalit.com, once; every footer keeps Privacy"
  - `e2e/site.e2e.ts`: "the agency directory: reached by keyboard from home, list on the first screen, all fourteen pages open"
  - `tests/intake.test.tsx`: "opens three verticals and keeps the rest closed"

### AC-09 Search engines

- **Given / when:** The site is built.
- **Then:** It is indexable only with an approved public address and `NEXT_PUBLIC_SITE_INDEXABLE=true`. A service, industry or problem page stays out of the index and the sitemap until its path is approved.
- **Checked by:**
  - `tests/site-config.test.ts`: "needs both a public URL and NEXT_PUBLIC_SITE_INDEXABLE=true to be indexable"
  - `tests/pseo-indexing.test.ts`: "marks unapproved pSEO pages noindex even when the site is indexable"
  - `tests/pseo-indexing.test.ts`: "leaves unapproved pSEO pages out of the sitemap but keeps the rest"

### AC-10 Offline and installed

- **Given / when:** A visitor who installed the page opens it without a network.
- **Then:** The cached page opens; a page that was never cached gets an offline notice, not the price page. Requests to Stripe are left alone.
- **Checked by:**
  - `tests/pwa.test.tsx`: "offline: a shortcut URL with ?source= opens its own cached page; uncached pages get an offline notice, not /pricing/"
  - `tests/pwa.test.tsx`: "leaves Stripe and POST alone; prices are fetched fresh (no-cache) while online"

### AC-11 TV, console, watch, car, glasses, VR and AR pages

- **Given / when:** A visitor opens the page for that device.
- **Then:** The offers can be reached with that device's own controls and lead to a QR code, a payment link or the LINE account.
- **Checked by:**
  - `tests/tv.test.tsx`: "a QR screen shows title, price, a QR image + link per action, and a Back link to the grid"
  - `tests/console.test.tsx`: "A/Cross selects, B/Circle goes back, D-pad and left stick move"
  - `tests/watch.test.tsx`: "works without JavaScript: every offer is a <details> with its actions and a QR of the first action"
  - `tests/car.test.tsx`: "says parked only, lists every card as a link to its QR screen, links tagged car_c, site links present"
  - `tests/glasses.test.tsx`: "lists every offer with its actions, quote-first, links tagged glasses_g, no JavaScript needed"
  - `tests/vr.test.tsx`: "renders the showroom, Quest steps and a plain list with every payment link; in the sitemap"
  - `tests/ar.test.tsx`: "renders iPhone steps, card pictures, the AR showroom and every link tagged ar_list; in the sitemap"

### AC-12 Error reports

- **Given / when:** A page fails in the browser.
- **Then:** Nothing is sent when no reporting address is set. When one is set, the report carries no request data, user, breadcrumbs or query strings.
- **Checked by:**
  - `tests/sentry.test.ts`: "Sentry stays disabled when no DSN is configured"
  - `tests/sentry.test.ts`: "scrubEvent drops request data, user, breadcrumbs and extra context"

## Not covered by a test

- A real payment, a real LINE chat and the device pages on real devices. Stripe takes the payment on its own page.
- The look: before a visual change goes live, look at the pages at 320, 375, 768 and 1440 px.

## Done when

`npm run check` passes, the pages have been looked at after a visual change, and https://agency.bookchaowalit.com answers after the
deploy.
