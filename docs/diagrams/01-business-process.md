# 01 — Business process (As-Is / To-Be)

Kinetik เป็นหน้าแนะนำบริการ หน้าราคา และจุดเริ่มติดต่อของสตูดิโอ ส่วน checkout เดียวกันมี typed content และ generator สำหรับ 14 showcase แยกกัน ผู้ใช้หลักคือผู้สนใจบริการ เจ้าของข้อเสนอ ผู้ดูแลเนื้อหา และผู้ตรวจการเผยแพร่

Last reviewed: 2026-12-02 · commit `43e15f2`

## As-Is (จากโค้ดวันนี้)

```mermaid
flowchart LR
  OWNER["owner edits typed content: lib/agency-portfolio.ts, agency-pseo.ts, pseo.ts, templates/site"] --> PUSH["push or PR to main"]
  PUSH --> CI{"ci.yml: shared Node CI (lint, typecheck, Vitest + generator test, coverage 86%, npm run check incl. static-export build) + security scan"}
  CI -->|fail| RED["red check, nothing deploys from this workflow"]
  CI -->|pass| GREEN["green check only: ci.yml does not merge, and a push to main landed before CI started"]
  OWNER -->|"manual: node scripts/generate-showcase-sites.mjs"| EXISTS{"../agency-slug-web already exists?"}
  EXISTS -->|yes| REFUSE["throws: Refusing to overwrite existing directory"]
  EXISTS -->|no| SIBLING["writes sibling repo: templates/site verbatim + vertical design + pSEO migration"]
  OWNER -->|"manual: node scripts/migrate-showcase-pseo.mjs"| UPDATE["updates service page, metadata, sitemap, robots in existing siblings"]
  PUSH -.->|"production deploy is not in ci.yml; method [ต้องยืนยัน]"| BUILD["next build of main: static export out/ (14 agency pages, 14 services, 6 industries, 6 solutions, 3 hubs)"]
  BUILD --> GATE{"NEXT_PUBLIC_SITE_URL valid AND NEXT_PUBLIC_SITE_INDEXABLE=true?"}
  GATE -->|"no (default)"| NOIDX["noindex,nofollow everywhere; robots Disallow /; sitemap empty"]
  GATE -->|yes| PAGE{"pSEO page path in approvedPseoPaths?"}
  PAGE -->|"yes (6 Wave 1 paths)"| IDX["index,follow, listed in sitemap"]
  PAGE -->|"no (other pSEO pages)"| FOLLOW["noindex,follow, not in sitemap"]
  BUILD -.->|"hosting: registry lists agency-main-web and HTTP probe 2026-12-02 returned 200"| HOST["Vercel host from registry (live SHA [ต้องยืนยัน])"]
  VIS["visitor"] --> HOST
  HOST --> OFFER["Kinetik home and static pricing"]
  OFFER --> QUOTE["visitor requests scope and reviews the agreed quote"]
  QUOTE --> EXT["chosen payment link opens external checkout"]
  OFFER -.->|"working tree preview"| DEMO["browser checks synthetic CSV and downloads a summary"]
  HOST -->|"browser exception"| DSN{"NEXT_PUBLIC_SENTRY_DSN set?"}
  DSN -->|"yes"| SENTRY["scrubEvent drops request, user, breadcrumbs, extra, frame vars, non-platform contexts; strips ?query and #k=v words from message (a bare #word stays); strips ?query/#hash from tags, file names; SDK client reports/sessions are not passed through scrubEvent"]
  DSN -->|"no DSN configured for build"| NONE["nothing sent"]
```

Sources: `app/page.tsx`, `app/pricing/page.tsx`, `lib/offers.ts`, `docs/delivery/role-actions.md`, `.github/workflows/ci.yml`, `scripts/generate-showcase-sites.mjs`, `scripts/migrate-showcase-pseo.mjs`, `lib/site-config.ts`, `lib/pseo-indexing.ts`, `app/sitemap.ts`, `app/robots.ts`, `lib/sentry.ts`, `README.md`, `PRODUCT.md`, `docs/pseo-pilot.md`, `docs/pseo-indexing-and-links-plan.md`

ข้อเท็จจริงจากโค้ดและเอกสาร:

- `approvedPseoPaths` ใน `lib/pseo-indexing.ts` มี 6 path (Wave 1, owner อนุมัติ 2026-11-07) เป็น fail-closed: pSEO page ใหม่เป็น noindex และไม่อยู่ใน sitemap จนกว่าจะเพิ่ม path ในรายการนั้น แม้เปิด global flag แล้ว
- `ci.yml` ทำ local-equivalent build เพื่อตรวจโค้ด ส่วนหน้า Kinetik และหน้าราคาบนโดเมนในทะเบียนตอบ HTTP 200 วันที่ 2 ธันวาคม 2026 การตรวจ HTTP ไม่ระบุ deployment SHA หรือค่าตัวแปรของ production
- generator ไม่เขียนทับ directory เดิม (throw) และ sibling 14 repo ถูกปรับด้วยมือใน batch b-website ไม่ได้สร้างจาก generator (README)
- `scrubEvent` (`lib/sentry.ts`) ตัด request, user, breadcrumbs, extra, vars ใน stack frame และ context ที่ไม่ใช่ platform; ตัด ?query และคำ `#key=value` ออกจาก message ตามรูปแบบที่ตรวจจับได้ (คำ `#fragment` เดี่ยวที่ไม่มี `=` ยังอยู่) และตัด ?query/#hash จาก tag, ชื่อไฟล์ (ไม่ได้ตัดข้อความ error ส่วนอื่น); ครอบเฉพาะ error event: `sentryOptions()` ไม่ได้ปิด client report/session ของ Browser SDK ซึ่งไม่ผ่าน `beforeSend` [ต้องยืนยัน] จาก SDK ที่ติดตั้ง
- Sentry เริ่มทำงานเมื่อ build มี DSN การตั้งค่า DSN บน production **[ต้องยืนยัน]** จากเจ้าของ release

## To-Be (docs/pseo-indexing-and-links-plan.md)

แผนเปิด index pSEO ทีละ wave พร้อม inquiry และ analytics หลังการตัดสินใจของ owner (O1–O5); เฉพาะสิ่งที่แผนเขียนไว้

```mermaid
flowchart LR
  OWNER["owner edits typed content: lib/agency-portfolio.ts, agency-pseo.ts, pseo.ts, templates/site"] --> PUSH["push or PR to main"]
  PUSH --> CI{"ci.yml: shared Node CI (lint, typecheck, Vitest + generator test, coverage 86%, npm run check incl. static-export build) + security scan"}
  CI -->|fail| RED["red check, nothing deploys from this workflow"]
  CI -->|pass| GREEN["green check only: ci.yml does not merge, and a push to main landed before CI started"]
  PUSH -->|"content on main"| QG{"per-page pSEO gate: unique content >=60%, 3+ internal links in, evidence note, no banned claims"}
  QG -->|pass| APPROVE["owner approves wave, path added to approvedPseoPaths"]
  APPROVE --> BUILD["next build: static export out/ with NEXT_PUBLIC_SITE_URL + NEXT_PUBLIC_SITE_INDEXABLE=true"]
  BUILD --> HOST["Vercel agency.bookchaowalit.com (O1), 14 agencies as /agencies/slug paths (O2)"]
  VIS["visitor"] --> HOST
  HOST --> SC["Search Console property verified by owner (O5): indexing, impressions"]
  HOST -.->|"separate gate: explicit owner approval + vertical conversion-ready; form stays closed until then"| INQ["inquiry form to CRM through privacy/consent gate (O3)"]
  HOST --> ANA["PostHog EU analytics, IP discard, no PII (O4)"]
  SC --> EXIT{"Wave 1 exit: 5 of 6 pages indexed, no coverage error, CWV pass, impressions"}
  EXIT -->|"pass: day 30 review decides next wave"| QG
  INQ --> D90["day 90: qualified inquiries and proposals per vertical, invest in 3 verticals, freeze the rest (not a wave approval)"]
  ANA --> D90
```

Sources: `docs/pseo-indexing-and-links-plan.md`, `docs/pseo-pilot.md` §Measurement contract

## Gap

| ID | As-Is → To-Be | Status | Owner | Evidence |
|---|---|---|---|---|
| G1 | `approvedPseoPaths` fail-closed ต่อ path แทน flag ต่อ record → gate รายหน้าตามแผน | done | claude | `lib/pseo-indexing.ts`, `tests/pseo-indexing.test.ts`, `app/sitemap.ts` |
| G2 | Wave 1 อนุมัติ 6 path แต่ `NEXT_PUBLIC_SITE_INDEXABLE` ไม่ได้ตั้ง (ทั้งเว็บยัง noindex) → เปิด global flag ให้ Wave 1 ขึ้น index | decide | owner | `docs/pseo-indexing-and-links-plan.md` §Decisions log O1; สถานะ production [ต้องยืนยัน] |
| G3 | ไม่มี quality-gate checker ของ pSEO record → checker ตรวจ uniqueness, internal links, evidence ก่อนเพิ่ม path | todo | claude | `docs/pseo-indexing-and-links-plan.md` §Next actions |
| G4 | 14 vertical แยกเป็น 14 repo/Vercel project → รวมเป็น path `/agencies/<slug>/` ใต้ hub เดียว (ตัวเลือกที่แนะนำ O2) | decide | owner | `docs/pseo-indexing-and-links-plan.md` §Phase 0 O2 |
| G5 | ไม่มี form หรือ inquiry destination → ฟอร์มเข้า CRM ผ่าน privacy/consent gate | decide | owner | `docs/pseo-indexing-and-links-plan.md` O3; `PRODUCT.md` §What does not work |
| G6 | ไม่มี analytics identifier → PostHog EU (IP discard, ไม่เก็บ PII) ตาม measurement contract | decide | owner | `docs/pseo-indexing-and-links-plan.md` O4; `docs/pseo-pilot.md` §Measurement contract |
| G7 | ไม่มีหลักฐาน Search Console property → owner verify ด้วย DNS TXT ใน Cloudflare | todo | owner | `docs/pseo-indexing-and-links-plan.md` O5 |
| G8 | pSEO Wave 2 (10 หน้า) และ Wave 3 ยังไม่เริ่ม → ขยายเมื่อ Wave 1 indexed และมี impressions | blocked | claude | `docs/pseo-indexing-and-links-plan.md` §Phase 2 (รอ G2) |
| G9 | ไม่มีแผนงานเขียน backlink/case study ในโค้ด → ทำ Phase 3 (case study, README backlinks ใน public repos) | todo | claude | `docs/pseo-indexing-and-links-plan.md` §Phase 3, §Next actions |

ดู [ขั้นตอนตามบทบาท](../delivery/role-actions.md) สำหรับผู้เข้าชม เจ้าของข้อเสนอ ผู้ดูแลเนื้อหา QA และเจ้าของ release

## Open questions

- เจ้าของ release ใช้ขั้นตอนเผยแพร่ใดและ SHA ใดกำลังให้บริการ บันทึกหลังตรวจจากแพลตฟอร์มที่ได้รับอนุญาต
- `NEXT_PUBLIC_SITE_URL` / `NEXT_PUBLIC_SITE_INDEXABLE` บน production ตั้งไว้ค่าอะไร
- `docs/pseo-indexing-and-links-plan.md` ยังเขียนสถานะ per-record `indexable` flag เป็นแผน ขณะที่โค้ดใช้ `approvedPseoPaths` แทน (G1)
