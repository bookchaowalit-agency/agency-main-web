# Agency hub — sales shell

เว็บ static สาธารณะของ agency ทั้ง 14 กลุ่มงาน (ดู `README.md`) ไม่เก็บ lead และไม่เรียก backend

## Visual authority

ธีมสว่างธีมเดียวแบบ sales shell (2026-11-13, หัว `app/globals.css`): หัวข้อใช้ sans, การ์ดขาวมุมมน, ปุ่มทรง pill และการ์ดสีเข้มแบบเดียวสำหรับจุดเน้น ชื่อ class เดิมไม่เปลี่ยน คำในหน้าและหน้า pSEO จึงเหมือนที่อนุมัติไว้ หน้าแรกใช้ `app/kinetik.css` เพิ่ม

## Quality floor

ใช้ design floor 1.0.0 ตาม [ADR-0007](https://github.com/bookchaowalit/architecture-docs/blob/main/docs/architecture/decisions/ADR-0007-central-design-floor-and-tokens.md) (WCAG 2.2 AA): Noto Sans Thai แบบ local font, ข้อความไทยไม่ใช้ letter-spacing ติดลบ, line-height ของ body ไทย ≥ 1.6 และ heading ≥ 1.3, visible focus, skip link, target ≥ 24px, ไม่มี horizontal scroll ที่ 320/375/390/768/1440 และ reduced-motion ตรวจด้วย `design-floor.json` + `check.mjs` ส่วนแถวที่ต้องตรวจด้วยคนต้อง sign off ใน ux-review

`design-floor.json` ตรวจหน้าตัวแทนหนึ่งหน้าต่อแบบหน้า ไม่ใช่ทุกหน้า pSEO ส่วน `/demos/sales-summary.html` เป็นไฟล์ demo แยกที่ไม่ใช้ layout ของเว็บ จึงไม่อยู่ใน floor

สิ่งที่เปลี่ยนเพื่อให้ผ่าน floor: หัวข้อไทยของหน้าแรก (Kinetik) ใช้ line-height `--leading-thai-heading` และไม่มี letter-spacing ติดลบ, ตัวอักษรเทาของ flow diagram เข้มขึ้นเป็น `#66655d` (5.23:1 บนพื้น `#f3f2ee`), ลิงก์สั้นใน `.site-links` (VR, AR, TV, Car) กว้างอย่างน้อย 24px และหน้า `/tv` กับ `/console` ไม่ย้ายโฟกัสไปที่การ์ดแรกตอนโหลดแล้ว: Tab แรกไปที่ skip link ส่วนลูกศรหรือปุ่ม OK ครั้งแรกของรีโมต (ปุ่ม A ของจอยเกม) ไปที่การ์ดแรก

ข้อยกเว้นที่ยังอยู่ใน floor: หน้า `/tv`, `/console`, `/car` และ `/speaker` ใช้ระยะบรรทัดไทย 1.6 ซึ่งเป็นค่าต่ำสุดของ floor (`--leading-thai` คือ 1.7) และป้ายบนการ์ดที่เป็นภาษาอังกฤษล้วนใช้ 1.45 การ์ดสองแถวจึงยังอยู่ในขอบปลอดภัย 5% ของจอ 1280×720 และ 1920×1080 ส่วนคำที่สลับในหัวข้อหน้าแรก (`.slot`) ใช้ line-height 1.08 เพราะแต่ละคำอยู่บรรทัดเดียวในกรอบสูง 1.12em ถ้าใช้ระยะของหัวข้อ สระล่างจะถูกตัด

## Tokens

Vendored `app/design-floor/tokens.css` (header `css-vars` 1.0.0, แก้ไม่ได้) ค่าของ visual world นี้อยู่ใน `app/app-theme.css`:

| Token | ค่า | หมายเหตุ |
|---|---|---|
| `--color-bg` | `#f5f5f7` | พื้นหลัง (`--bg`) |
| `--color-surface` | `#ffffff` | การ์ด (`--surface`) |
| `--color-fg` | `#1d1d1f` | ตัวอักษรหลัก (`--ink`) 15.46:1 บนพื้นหลัง |
| `--color-fg-muted` | `#636366` | ตัวอักษรรอง (`--muted`) 5.5:1 บนพื้นหลัง, 5.99:1 บนการ์ด |
| `--color-accent` | `#0066cc` | ลิงก์และปุ่ม (`--accent`) 5.11:1 บนพื้นหลัง, 5.57:1 บนการ์ด |
| `--color-accent-fg` | `#ffffff` | ตัวอักษรบนพื้นสีเน้น 5.57:1 |
| `--color-border` | `#d2d2d7` | เส้น (`--line`) |
| `--color-focus` | `#0071e3` | focus ring (`--focus`) 4.31:1 บนพื้นหลัง (เกณฑ์ ≥ 3:1) |
| `--font-sans` / `--font-serif` | Noto Sans Thai ผ่าน `next/font/local` แล้วต่อด้วยฟอนต์ระบบ | หัวข้อใช้ sans: `--font-serif` ชี้ไปที่ `--font-sans` |
| `--font-mono` | ui-monospace / SFMono / Menlo / Consolas / monospace ของระบบ แล้วต่อด้วย Noto Sans Thai | ตัวไทยในป้าย mono ใช้ Noto เมื่อ monospace ของระบบไม่มีตัวไทย ซึ่งเป็นกรณีปกติ |
| `--radius-sm` | `12px` | มุมของการ์ดเล็ก (`--radius` 20px อยู่ใน `app/globals.css`) |

Space Grotesk (`--font-grotesk`) ใช้เฉพาะตัวเลขและป้ายใน `app/kinetik.css` (ป้ายต่อด้วย Noto Sans Thai สำหรับตัวไทย)

Dark mode: ไม่มี (ธีมเดียว) Waivers: ไม่มี
