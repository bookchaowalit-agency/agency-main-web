// Rules behind the chat demo (/demos/chat/): a made-up clothes shop, answered from the lists below. Pure functions, no
// network and no storage. The one promise it keeps: text it does not know goes to a person, never to a guessed answer.

export type ProductId = 'tee' | 'linen' | 'tote';
export type Product = {
  id: ProductId;
  name: string;
  unit: string;
  price: number;
  fabric: string;
  colours: readonly string[];
  sizes: readonly string[];
  words: RegExp;
};

export const SHOP = { name: 'ร้านฝ้ายดี', hours: '10:00–19:00 น.', shipping: 40, freeFrom: 800 } as const;

export const products: readonly Product[] = [
  { id: 'tee', name: 'เสื้อยืดคอกลม', unit: 'ตัว', price: 290, fabric: 'ผ้าฝ้าย', colours: ['ดำ', 'ขาว', 'ส้มอิฐ'], sizes: ['S', 'M', 'L', 'XL'], words: /เสื้อยืด|ยืดคอกลม|คอกลม|t-?shirt/ },
  { id: 'linen', name: 'เสื้อเชิ้ตลินิน', unit: 'ตัว', price: 590, fabric: 'ผ้าลินินผสมฝ้าย', colours: ['ขาว', 'กรมท่า'], sizes: ['M', 'L', 'XL'], words: /เสื้อเชิ้ต|เสื้อเชิ๊ต|เชิ้ต|เชิ๊ต|ลินิน/ },
  { id: 'tote', name: 'กระเป๋าผ้า', unit: 'ใบ', price: 190, fabric: 'ผ้าแคนวาส', colours: ['ครีม', 'ดำ'], sizes: [], words: /กระเป๋าผ้า|กระเป๋า|ถุงผ้า/ },
];
export const productOf = (id: ProductId) => products.find((item) => item.id === id)!;

const soldOut = (id: ProductId, colour: string | undefined, size: string) => id === 'tee' && colour === 'ดำ' && size === 'XL';

const sizeChart = [
  'S อก 36 ยาว 26 นิ้ว',
  'M อก 38 ยาว 27 นิ้ว',
  'L อก 40 ยาว 28 นิ้ว',
  'XL อก 42 ยาว 29 นิ้ว',
];

export type Line = { product: ProductId; colour: string; size?: string; qty: number };
export type Draft = { product?: ProductId; colour?: string; size?: string; qty?: number };
export type Order = { no: string; lines: Line[]; subtotal: number; shipping: number; total: number };
export type Step = 'idle' | 'choosing' | 'more' | 'address' | 'confirm';
/** `last`: the product talked about most recently, for "เอาตัวนี้". */
export type ChatState = { step: Step; draft: Draft; cart: Line[]; orders: Order[]; waiting: string[]; asked: string[]; nextNo: number; last?: ProductId };
/** One bubble from the shop. `show` adds the product strip or the order summary under the words. */
export type Say = { text: string; show?: 'products' | { summary: Order } };
export type Reply = { state: ChatState; say: Say[]; chips: string[]; handedOver: boolean; ordered?: Order };

export const SAMPLE_ADDRESS = 'คุณมะลิ (ที่อยู่ตัวอย่าง)';
const USE_SAMPLE = 'ใช้ที่อยู่ตัวอย่าง';
const START = 'สั่งของ';
// Common questions offered as buttons, in this order. The second one shows on purpose what happens when the bot cannot answer.
const questions = ['มีสีอะไรบ้าง', 'ลดราคาได้ไหม', 'ค่าส่งเท่าไหร่', 'ไซซ์เป็นยังไง', 'ร้านเปิดกี่โมง', 'เปลี่ยนไซซ์ได้ไหม'];

export const newChat = (): ChatState => ({ step: 'idle', draft: {}, cart: [], orders: [], waiting: [], asked: [], nextNo: 1043 });

export function greeting(): { say: Say[]; chips: string[] } {
  return {
    say: [{ text: `สวัสดีค่ะ ที่นี่${SHOP.name}ค่ะ ถามเรื่องสี ไซซ์ ราคา ค่าส่ง หรือสั่งของในแชตนี้ได้เลยนะคะ`, show: 'products' }],
    chips: idleChips([]),
  };
}

function idleChips(asked: readonly string[]) {
  const left = questions.filter((item) => !asked.includes(item));
  return [START, ...(left.length >= 3 ? left : [...left, ...questions.filter((item) => !left.includes(item))]).slice(0, 3)];
}

/* ---------- Money ---------- */

export const baht = (amount: number) => `${amount.toLocaleString('en-US')} บาท`;
const lineTotal = (line: Line) => productOf(line.product).price * line.qty;
export const lineText = (line: Line) =>
  [productOf(line.product).name, `สี${line.colour}`, line.size && `ไซซ์ ${line.size}`, `${line.qty} ${productOf(line.product).unit}`].filter(Boolean).join(' ');

export function orderSummary(lines: readonly Line[], no: string): Order {
  const merged: Line[] = [];
  for (const line of lines) {
    const same = merged.find((item) => item.product === line.product && item.colour === line.colour && item.size === line.size);
    if (same) same.qty += line.qty;
    else merged.push({ ...line });
  }
  const subtotal = merged.reduce((sum, line) => sum + lineTotal(line), 0);
  const shipping = subtotal >= SHOP.freeFrom ? 0 : SHOP.shipping;
  return { no, lines: merged, subtotal, shipping, total: subtotal + shipping };
}

/* ---------- Reading what the customer wrote ---------- */

/** Lower case, Thai digits to 0-9, one form of sara am, single spaces. */
export function clean(text: string) {
  return text
    .normalize('NFC')
    .replace(/\u0e4d\u0e32/g, '\u0e33')
    .replace(/[\u200b-\u200d\ufeff]/g, '')
    .replace(/[๐-๙]/g, (digit) => String(digit.charCodeAt(0) - 0x0e50))
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const colourWords: readonly (readonly [string, RegExp])[] = [
  ['ดำ', /ดำ(?!เนิน|น้ำ)|black/],
  ['ขาว', /ขาว|white/],
  ['ส้มอิฐ', /ส้มอิฐ|สีส้ม|สีอิฐ|ส้ม/],
  ['กรมท่า', /กรมท่า|สีกรม|navy/],
  ['ครีม', /ครีม|cream/],
];
const colourNotSold = /แดง|ชมพู|ฟ้า|น้ำเงิน|เขียว|เหลือง|ม่วง|เทา|น้ำตาล|เบจ/;
const numberWords: Readonly<Record<string, number>> = { หนึ่ง: 1, สอง: 2, สาม: 3, สี่: 4, ห้า: 5, หก: 6, เจ็ด: 7, แปด: 8, เก้า: 9 };
const units = '(?:ตัว|ใบ|ชิ้น|อัน)';
// A run of digits is taken whole: splitting it would make a long one very slow to read.
const numberPart = `(?:\\d+(?!\\d)|นึง|ยี่|สิบ|เอ็ด|ร้อย|พัน|หมื่น|แสน|ล้าน|ครึ่ง|${Object.keys(numberWords).join('|')})`;
const orTo = '(?:-|–|~|/|\\+|x|\\.|,|ถึง|หรือ)';
/** Every number word in a row, so that "สองสาม" is seen whole and not as its last word. */
const amount = `${numberPart}(?:(?:\\s*${units}?\\s*${orTo})?\\s*${numberPart})*`;
/** A minus written against the number ("-2"). A dash used as a separator has no space before it, or has one after it. */
const minus = '(?:^| )[-−–]';
const counted = `(${minus})?(${amount})\\s*(${units}|โหล)(\\s*${orTo}\\s*${numberPart})?`;
const single = `${units}\\s*(?:เดียว|หนึ่ง|นึง)(?!\\s*${orTo}?\\s*${numberPart})`;

/** `qtyUnclear`: a number was given, but not one to be sure of ("สองสามตัว", "1-2 ตัว", "สิบตัว", "1 โหล"). */
export type Details = Draft & { qtyUnclear: boolean; colourNotSold?: string; sizeNotSold?: string; several: boolean };

/** Product, colour, size and number named in the text. `several` = more than one of a kind, so nothing is assumed. */
export function readDetails(t: string): Details {
  const named = products.filter((item) => item.words.test(t));
  const colours = colourWords.filter(([, words]) => words.test(t)).map(([name]) => name);
  // No lookbehind: older Safari versions stop the whole script on it.
  const sizes = [...new Set([...t.matchAll(/(?:^|[^a-z0-9'’])(xxxl|xxl|[2-5]xl|xs|xl|s|m|l)(?![a-z])/g)].map((m) => m[1].toUpperCase()))];
  // "ten", "a dozen", "two or three", "1-2" and "1.5" are not numbers to guess from.
  const counts = [...t.matchAll(new RegExp(counted, 'g'))].map(([, negative, number, unit, more]) => (negative || unit === 'โหล' || more ? 0 : numberWords[number] ?? (/^\d+$/.test(number) ? Number(number) : 0)));
  if (new RegExp(single).test(t)) counts.push(1);
  const qtyUnclear = counts.includes(0);
  const size = sizes[0];
  const known = size && ['S', 'M', 'L', 'XL'].includes(size);
  return {
    product: named[0]?.id,
    colour: colours[0],
    size: known ? size : undefined,
    qty: qtyUnclear ? undefined : counts[0],
    qtyUnclear,
    colourNotSold: colourNotSold.exec(t)?.[0],
    sizeNotSold: size && !known ? size : undefined,
    several: named.length > 1 || colours.length > 1 || sizes.length > 1 || counts.length > 1,
  };
}

/** What is left after the known words: anything here is something the bot did not understand. */
export function unknownPart(t: string) {
  let rest = t;
  for (const item of products) rest = rest.replace(new RegExp(item.words.source, 'g'), ' ');
  for (const [, words] of colourWords) rest = rest.replace(new RegExp(words.source, 'g'), ' ');
  return rest
    .replace(new RegExp(colourNotSold.source, 'g'), ' ')
    .replace(/(^|[^a-z0-9])(?:size|xxxl|xxl|[2-5]xl|xs|xl|s|m|l)(?![a-z])/g, '$1 ')
    .replace(new RegExp(`${counted}|${single}`, 'g'), ' ')
    .replace(/สวัสดี|ครับผม|ครับ|คับ|ค่ะ|คะ|ค่า|จ้า|จ้ะ|จ๊ะ|นะ|หน่อย|ไหม|มั้ย|มัย|ด้วย/g, ' ')
    .replace(/อยากได้|อยาก|สนใจ|สั่งซื้อ|สั่ง|ซื้อ|เลือก|เพิ่ม|เปลี่ยนเป็น|เอา|ของ|ขอ|รับ|อีก|ดีกว่า|ละกัน|แล้วกัน|ไซซ์|ไซส์|ไซ้|ไซ|ขนาด|สินค้า|หรือเปล่า|รึเปล่า|เปล่า/g, ' ')
    .replace(/เลย|เป็น|แบบ|และ|กับ|เสื้อ|สี|มี|ดู|ตัว|ใบ|แล้ว|ก็|ที่|นี้/g, ' ')
    .replace(/[^a-z\u0e00-\u0e7f]/g, '');
}

/* ---------- What only a person may answer ---------- */

const askPerson = /แอดมิน|คุยกับคน|คุยกับพนักงาน|คุยกับร้าน|ขอคุย|เจ้าของร้าน|ติดต่อร้าน|ขอสาย|คนจริง|เบอร์โทร|เบอร์ร้าน|โทรหา/;
const personOnly = new RegExp([
  'ลดได้|ลดราคา|ลดไหม|ลดมั้ย|ลดหน่อย|ลดให้|ลดอีก|ส่วนลด|โปรโม|โปรไหม|มีโปร|คูปอง|แถม|ต่อราคา',
  'ราคาส่ง|ขายส่ง|ตัวแทน|ขั้นต่ำ|ใบกำกับ|ใบเสร็จ|ภาษี|สกรีน|ปัก|พิมพ์ลาย|สั่งทำ|สั่งผลิต|สั่งตัด',
  'ต่างประเทศ|ลาว|พม่า|กัมพูชา|มาเลเซีย|สิงคโปร์|ญี่ปุ่น|เกาหลี|อเมริกา|ยุโรป|อังกฤษ|เยอรมัน|ฝรั่งเศส|จีน|ฮ่องกง|ไต้หวัน|เวียดนาม|ออสเตรเลีย|ด่วน|พรุ่งนี้|มะรืน|วันนี้ได้|ภายในวันนี้|ทันไหม|ทันมั้ย|ทันวัน|แกร็บ|grab|ไลน์แมน|นัดรับ',
  'ไปแล้ว|โอนแล้ว|จ่ายแล้ว|ชำระแล้ว|สลิป|ยังไม่ได้ของ|ยังไม่ได้รับ|ยังไม่ถึง|ยังไม่มา|ยังไม่ส่ง|ไม่ได้รับ|พัสดุ|ตามของ|ของถึงไหน|ถึงไหนแล้ว|สถานะ',
  'ขายดี|แนะนำ|ยอดนิยม|เหมาะ|สวยไหม|ไหนสวย|สีไหนดี|แบบไหนดี',
  'ชำรุด|ขาด|เสียหาย|ของเสีย|เปื้อน|ผิดสี|ผิดไซ|ผิดแบบ|ส่งผิด|ได้ผิด|คืนเงิน|แย่|โกง|ร้องเรียน|สีตก|สีซีด|หด|ซัก|รีดได้|แพ้',
  'ปีใหม่|สงกรานต์|ตรุษจีน|วันหยุด|เทศกาล|เหลือกี่|เหลือเท่าไ|สาขา|ที่ไหน|อยู่ไหน|แผนที่|ที่จอดรถ|สมัครงาน|รับสมัคร',
  'กางเกง|กระโปรง|รองเท้า|หมวก|เดรส|ถุงเท้า|กันหนาว|ฮู้ด|แขนยาว|แขนกุด|เสื้อกล้าม|โปโล|เด็ก|ผ้าพันคอ|กระเป๋าสตางค์|กระเป๋าหนัง|เข็มขัด|ชุดนอน',
].join('|'));

/* ---------- Questions the shop has given answers for ---------- */

const questionMark = /ไหม|มั้ย|มัย|เท่าไ|กี่|อะไร|ยังไง|อย่างไร|หรือ|รึ|บ้าง|เมื่อไ|\?/;
type Answer = (t: string, d: Details) => Say[];

const list = (items: readonly string[]) => (items.length < 3 ? items.join('และ') : `${items.slice(0, -1).join(' ')} และ${items[items.length - 1]}`);
const sizesText = (item: Product) => (item.sizes.length ? `ไซซ์ ${item.sizes.join(' ')} ` : 'ขนาดเดียว');
const coloursText = (item: Product) => `${item.name}มี ${item.colours.length} สี ${list(item.colours)}`;

function aboutProduct(item: Product): Say[] {
  return [{ text: `${item.name} ${item.fabric} ${item.unit}ละ ${baht(item.price)}ค่ะ มีสี${list(item.colours)} ${sizesText(item)}ค่ะ${item.id === 'tee' ? ' ตอนนี้สีดำไซซ์ XL หมดชั่วคราวนะคะ' : ''}` }];
}

const answers: readonly { id: string; match: (t: string) => boolean; say: Answer }[] = [
  {
    id: 'delivery',
    match: (t) => /ค่าส่ง|ค่าจัดส่ง|จัดส่ง|ส่งฟรี|รวมส่ง|ส่งกี่|ส่งวันไหน|ส่งเมื่อไ|ส่งไป|ส่งถึง|ต่างจังหวัด|ส่งไหม|ส่งมั้ย|ส่งทาง|ส่งยังไง|ขนส่ง|ตัดรอบ|รอบส่ง|กี่วันได้|กี่วันถึง/.test(t),
    say: () => [{ text: `ค่าส่งทั่วไทย ${baht(SHOP.shipping)}ค่ะ ซื้อครบ ${baht(SHOP.freeFrom)}ส่งฟรี โอนก่อนบ่ายสอง ส่งวันนั้นเลย ของถึงใน 1–3 วันทำการค่ะ` }],
  },
  {
    id: 'exchange',
    match: (t) => /เปลี่ยน(?:ไซ|สี|ขนาด|ได้|ของ|คืน)|คืนได้|คืนของ|รับคืน|ส่งคืน|ใส่ไม่ได้|ไม่พอดี/.test(t),
    say: () => [{ text: 'เปลี่ยนไซซ์หรือสีได้ภายใน 7 วันหลังได้ของค่ะ ขอแค่ป้ายยังอยู่และยังไม่ได้ซักนะคะ ค่าส่งกลับมาที่ร้านลูกค้าออกเองค่ะ' }],
  },
  {
    id: 'payment',
    match: (t) => /จ่าย|ชำระ|โอน|พร้อมเพย์|promptpay|บัตรเครดิต|รูดบัตร|รับบัตร|ปลายทาง|cod(?![a-z])|เลขบัญชี|ผ่อน/.test(t),
    say: () => [{ text: 'จ่ายได้ทั้งโอนธนาคารและพร้อมเพย์ค่ะ ร้านส่งเลขให้หลังยืนยันออเดอร์ ตอนนี้ยังไม่รับบัตร ผ่อน หรือเก็บเงินปลายทางนะคะ' }],
  },
  {
    id: 'hours',
    match: (t) => /(?:เปิด|ปิด)[^ ]*กี่โมง|กี่โมง[^ ]*(?:เปิด|ปิด)|เปิดวัน|เปิดทุกวัน|เวลาเปิด|เวลาปิด|เวลาทำการ|ร้านเปิด|เปิดไหม|เปิดมั้ย|เปิดอยู่|เปิดถึง|ปิดวัน|หยุดวันไหน|เปิดตอน/.test(t),
    say: () => [{ text: `หน้าร้านเปิดทุกวัน ${SHOP.hours} ค่ะ นอกเวลานี้ทักมาได้เหมือนกัน แชตนี้ตอบและรับออเดอร์ให้ตลอดค่ะ` }],
  },
  {
    id: 'size',
    match: (t) => /ไซ[ซสค]|ไซ้|size|ขนาด|รอบอก|อกกี่|อกเท่าไ|ยาวกี่|ยาวเท่าไ|(?:หนัก|สูง)\s*\d/.test(t),
    say: (_, d) => {
      if (d.sizeNotSold) return [{ text: `ไซซ์ ${d.sizeNotSold} ไม่มีค่ะ เสื้อยืดมี S M L XL เสื้อเชิ้ตมี M L XL ค่ะ` }];
      if (d.product === 'tote') return [{ text: 'กระเป๋าผ้ามีขนาดเดียวค่ะ กว้าง 35 สูง 40 ซม.' }];
      return [{ text: `วัดจากตัวเสื้อนะคะ\n${sizeChart.join('\n')}\nเสื้อเชิ้ตเริ่มที่ M ค่ะ เทียบกับเสื้อที่ใส่ประจำจะตรงที่สุดค่ะ` }];
    },
  },
  {
    id: 'colour',
    match: (t) => /(?:^|[^เ])สี(?:อะไร|ไหน|อื่น|บ้าง|ให้เลือก)|กี่สี|มีสี(?!่)/.test(t),
    say: (_, d) => {
      const all = products.map(coloursText).join('\n');
      if (d.colourNotSold) return [{ text: `สี${d.colourNotSold}ไม่มีค่ะ ตอนนี้\n${all}ค่ะ` }];
      if (d.product) return [{ text: `${coloursText(productOf(d.product))}ค่ะ` }];
      if (d.colour) return [{ text: haveColour(d.colour) }];
      return [{ text: `${all}ค่ะ`, show: 'products' }];
    },
  },
  {
    id: 'fabric',
    match: (t) => /ผ้าอะไร|เนื้อผ้า|ทำจากอะไร|วัสดุ/.test(t),
    say: () => [{ text: `${products.map((item) => `${item.name} ${item.fabric}`).join('\n')}ค่ะ` }],
  },
  {
    id: 'stock',
    match: (t) => /มีของ|พร้อมส่ง|ของหมด|หมดหรือยัง|หมดยัง/.test(t),
    say: () => [{ text: 'พร้อมส่งทุกแบบค่ะ ยกเว้นเสื้อยืดสีดำไซซ์ XL ที่หมดชั่วคราวค่ะ' }],
  },
  {
    id: 'price',
    match: (t) => /ราคา|กี่บาท|ตัวละ|ใบละ/.test(t),
    say: (_, d) => priceAnswer(d),
  },
  {
    id: 'catalogue',
    match: (t) => /^สนใจ(?:ค่ะ|ครับ|จ้า)?$|มีอะไรบ้าง|ขายอะไร|กี่แบบ|แบบไหนบ้าง|ส่งรูป|ดูสินค้า|ดูแบบ|ดูรูป|ขอรูป|มีรูป|มีสินค้า/.test(t),
    say: () => [{ text: 'ตอนนี้ร้านมี 3 แบบค่ะ', show: 'products' }],
  },
];

/** "XL สีดำมีไหม": size with a colour or product needs one exact answer, sold out included. */
function availability(d: Details): Say[] {
  const { size, colour, product } = d;
  const fits = products.filter((item) => item.sizes.length && (!product || item.id === product) && (!colour || item.colours.includes(colour)));
  const name = (item: Product) => `${item.name}${colour ? `สี${colour}` : ''}ไซซ์ ${size}`;
  const lines = fits.map((item) => (!item.sizes.includes(size!) ? `${item.name}ไม่มีไซซ์ ${size}` : soldOut(item.id, colour, size!) ? `${name(item)} หมดชั่วคราว` : `${name(item)} มีค่ะ พร้อมส่ง ${baht(item.price)}`));
  if (lines.length) return [{ text: lines.map((line) => (line.includes('มีค่ะ') ? line : `${line}${/[a-z]$/i.test(line) ? ' ' : ''}ค่ะ`)).join('\n') }];
  const item = product && productOf(product);
  if (item && !item.sizes.length) return [{ text: `${item.name}มีขนาดเดียวค่ะ` }];
  return [{ text: item ? `${item.name}ไม่มีสี${colour}ค่ะ ${coloursText(item)}ค่ะ` : `เสื้อสี${colour}ไม่มีค่ะ` }];
}

function priceAnswer(d: Details): Say[] {
  if (d.product && !d.several) {
    const item = productOf(d.product);
    if (d.qty && d.qty <= 20) {
      const sum = item.price * d.qty;
      const ship = sum >= SHOP.freeFrom ? 'ส่งฟรีด้วยค่ะ' : `ค่าส่ง ${baht(SHOP.shipping)} รวมเป็น ${baht(sum + SHOP.shipping)}ค่ะ`;
      return [{ text: `${item.name} ${d.qty} ${item.unit} ${baht(sum)}ค่ะ ${ship}` }];
    }
    return [{ text: `${item.name} ${item.unit}ละ ${baht(item.price)}ค่ะ ทุกสี${item.sizes.length ? 'ทุกไซซ์' : ''}ราคาเดียวกันค่ะ` }];
  }
  return [{ text: `${products.map((item) => `${item.name} ${item.unit}ละ ${baht(item.price)}`).join('\n')}ค่ะ` }];
}

function haveColour(colour: string) {
  return `สี${colour}มีใน${list(products.filter((item) => item.colours.includes(colour)).map((item) => item.name))}ค่ะ`;
}

/* ---------- Taking an order ---------- */

const wantsToBuy = (t: string) => /สั่ง|ซื้อ|เอา|อยากได้|cf(?![a-z])/.test(t) && !/ไม่(?:เอา|ซื้อ|สั่ง|อยากได้)/.test(t);

/** Next thing to ask for the item being chosen, or null when the item is complete. */
function nextQuestion(draft: Draft): { say: Say; chips: string[] } | null {
  if (!draft.product) {
    const fitting = products.filter((item) => !draft.colour || item.colours.includes(draft.colour));
    return { say: { text: draft.colour ? `${haveColour(draft.colour)} รับแบบไหนดีคะ` : 'รับแบบไหนดีคะ' }, chips: fitting.map((item) => item.name) };
  }
  const item = productOf(draft.product);
  if (!draft.colour) return { say: { text: `${item.name}รับสีไหนดีคะ` }, chips: item.colours.map((colour) => `สี${colour}`) };
  if (item.sizes.length && !draft.size) {
    const left = item.sizes.filter((size) => !soldOut(item.id, draft.colour, size));
    const note = left.length < item.sizes.length ? ` สี${draft.colour}ไซซ์ XL หมดชั่วคราวนะคะ` : '';
    return { say: { text: `สี${draft.colour}รับไซซ์ไหนดีคะ${note}` }, chips: left.map((size) => `ไซซ์ ${size}`) };
  }
  if (!draft.qty) return { say: { text: `รับกี่${item.unit}ดีคะ` }, chips: [1, 2, 3].map((n) => `${n} ${item.unit}`) };
  return null;
}

function promptFor(state: ChatState): { say: Say[]; chips: string[] } {
  if (state.step === 'choosing') {
    const next = nextQuestion(state.draft)!;
    return { say: [next.say], chips: next.chips };
  }
  if (state.step === 'more') return { say: [{ text: 'รับอย่างอื่นเพิ่มไหมคะ' }], chips: ['แค่นี้ค่ะ', 'เพิ่มอีกอย่าง'] };
  if (state.step === 'address') return { say: [{ text: 'ส่งที่ไหนดีคะ เดโมนี้ไม่ต้องใส่ที่อยู่จริงนะคะ กดใช้ที่อยู่ตัวอย่างได้เลย' }], chips: [USE_SAMPLE] };
  if (state.step === 'confirm') return { say: [{ text: 'ตรวจรายการแล้วกดยืนยันได้เลยค่ะ' }], chips: ['ยืนยันออเดอร์', 'แก้รายการ', 'ยกเลิก'] };
  return { say: [], chips: idleChips(state.asked) };
}

/** Puts what was named into the draft; says so when the shop does not have it. */
function fillDraft(draft: Draft, d: Details): { draft: Draft; notes: string[]; tooMany: boolean } {
  const next: Draft = { ...draft };
  const notes: string[] = [];
  if (d.product && d.product !== next.product) {
    next.product = d.product;
    if (draft.product) { next.colour = undefined; next.size = undefined; }
  }
  if (d.colour) next.colour = d.colour;
  if (d.size) next.size = d.size;
  if (d.qty) next.qty = d.qty;
  if (d.qtyUnclear) {
    next.qty = undefined;
    notes.push('ขอจำนวนที่แน่นอนเป็นตัวเลขนะคะ จะได้ไม่จดผิด');
  }
  if (d.colourNotSold) notes.push(`สี${d.colourNotSold}ไม่มีค่ะ`);
  if (d.sizeNotSold) notes.push(`ไซซ์ ${d.sizeNotSold} ไม่มีค่ะ`);
  const item = next.product && productOf(next.product);
  if (item) {
    if (next.colour && !item.colours.includes(next.colour)) {
      notes.push(`${item.name}ไม่มีสี${next.colour}ค่ะ`);
      next.colour = undefined;
    }
    if (next.size && !item.sizes.length) {
      notes.push(`${item.name}มีขนาดเดียวค่ะ`);
      next.size = undefined;
    } else if (next.size && !item.sizes.includes(next.size)) {
      notes.push(`${item.name}ไม่มีไซซ์ ${next.size} ค่ะ`);
      next.size = undefined;
    } else if (next.size && soldOut(item.id, next.colour, next.size)) {
      notes.push(`${item.name}สี${next.colour}ไซซ์ ${next.size} หมดชั่วคราวค่ะ`);
      next.size = undefined;
    }
  }
  const tooMany = (next.qty ?? 0) > 20;
  if (tooMany) next.qty = undefined;
  return { draft: next, notes, tooMany };
}

/* ---------- One turn of the chat ---------- */

export function reply(before: ChatState, message: string): Reply {
  let t = clean(message);
  if (before.step === 'choosing' && nextQuestion(before.draft)?.say.text.startsWith('รับกี่')) {
    // Asked "how many": a number needs no unit.
    const only = new RegExp(`^(?:เอา|ขอ|รับ)?\\s*((?:${minus})?${amount})\\s*(?:ค่ะ|ครับ|คับ|จ้า|นะคะ)?$`).exec(t);
    if (only) t = `${only[1]} ตัว`;
  }
  const d = readDetails(t);
  const hasQty = Boolean(d.qty || d.qtyUnclear);
  let state: ChatState = { ...before, asked: questions.includes(message) ? [...before.asked, message] : before.asked };
  const say: Say[] = [];
  let ordered: Order | undefined;
  let handedOver = false;

  const finish = (): Reply => {
    if (d.product && !d.several) state = { ...state, last: d.product };
    const next = promptFor(state);
    // The size question names what is sold out; once is enough.
    if (say.some((item) => item.text.includes('หมดชั่วคราว'))) next.say = next.say.map((item) => ({ ...item, text: item.text.replace(/ สี\S+ XL หมดชั่วคราวนะคะ$/, '') }));
    return { state, say: [...say, ...next.say], chips: next.chips, handedOver, ordered };
  };
  const toPerson = (text: string) => {
    handedOver = true;
    state = { ...state, waiting: [...state.waiting, message.trim()] };
    say.push({ text });
  };
  const cannot = () => toPerson(`เรื่องนี้ขอให้พี่ที่ร้านตอบเองดีกว่าค่ะ ส่งคำถามให้แล้ว ร้านตอบในเวลา ${SHOP.hours} นะคะ`);

  const addDetails = (from: Draft) => {
    if (d.several) {
      say.push({ text: 'ขอจดทีละอย่างนะคะ จะได้ไม่พลาด' });
      state = { ...state, step: 'choosing', draft: {} };
      return;
    }
    const filled = fillDraft(from, d);
    say.push(...filled.notes.map((text) => ({ text })));
    state = { ...state, step: 'choosing', draft: filled.draft };
    if (filled.tooMany) toPerson('จำนวนเยอะแบบนี้ ขอให้พี่ที่ร้านเช็กของและคุยราคาให้นะคะ ส่งเรื่องให้แล้วค่ะ');
    else if (unknownPart(t).length > 3) toPerson('ส่วนที่บอทไม่แน่ใจ ส่งให้พี่ที่ร้านดูแล้วนะคะ');
    if (nextQuestion(filled.draft)) return;
    const line = filled.draft as Line;
    const cart = [...state.cart, line];
    const { subtotal } = orderSummary(cart, '');
    const left = SHOP.freeFrom - subtotal;
    say.push({ text: `จดแล้วค่ะ ${lineText(line)} ${baht(lineTotal(line))}${left > 0 ? ` ซื้ออีก ${baht(left)}ส่งฟรีนะคะ` : ' ได้ส่งฟรีด้วยค่ะ'}` });
    state = { ...state, step: 'more', draft: {}, cart };
  };

  if (!t) return finish();

  const ordering = state.step !== 'idle';
  const named = Boolean(d.product || d.colour || d.size || hasQty || d.colourNotSold || d.sizeNotSold);

  // 1. Things only a person may answer come first, whatever else the message says.
  if (askPerson.test(t)) {
    toPerson(`ได้เลยค่ะ ส่งต่อให้พี่ที่ร้านแล้วนะคะ ร้านตอบในเวลา ${SHOP.hours} ค่ะ`);
    return finish();
  }
  if (personOnly.test(t)) {
    cannot();
    return finish();
  }

  // 2. Answers to the bot's own question.
  if (ordering && /ยกเลิก|ไม่เอาแล้ว|ไม่สั่งแล้ว/.test(t)) {
    state = { ...state, step: 'idle', draft: {}, cart: [] };
    say.push({ text: 'ยกเลิกรายการให้แล้วค่ะ ถามอย่างอื่นหรือสั่งใหม่ได้เลยนะคะ' });
    return finish();
  }
  if (ordering && (/แก้(?:รายการ|ออเดอร์|ไข)|เริ่มใหม่|จดใหม่/.test(t) || (state.step !== 'choosing' && (/เปลี่ยน.*เป็น|แทน/.test(t) || (/แก้|เปลี่ยน/.test(t) && !questionMark.test(t)))))) {
    state = { ...state, step: 'choosing', draft: {}, cart: [] };
    say.push({ text: 'ได้ค่ะ เริ่มจดใหม่นะคะ' });
    return finish();
  }
  if (state.step === 'confirm' && /ยืนยัน|ตกลง|ถูกต้อง|โอเค|^ok|^ใช่/.test(t) && !/ไม่|ยัง(?!ไง)|รอ/.test(t) && !questionMark.test(t)) {
    ordered = orderSummary(state.cart, `A-${state.nextNo}`);
    state = { ...state, step: 'idle', cart: [], draft: {}, orders: [...state.orders, ordered], nextNo: state.nextNo + 1 };
    say.push({ text: `รับออเดอร์ ${ordered.no} แล้วค่ะ ยอด ${baht(ordered.total)} ร้านจะส่งเลขพร้อมเพย์ให้ในแชตนี้นะคะ ขอบคุณค่ะ` });
    return finish();
  }
  if (state.step === 'confirm' && /^(?:ยัง|เดี๋ยว|รอ|ไม่ยืนยัน)/.test(t)) {
    say.push({ text: 'ได้ค่ะ ไม่รีบนะคะ' });
    return finish();
  }
  if (!ordering && !state.orders.length && /^(?:ยกเลิก|ไม่เอา|ไม่สั่ง|ไม่ซื้อ|ไว้ก่อน)/.test(t)) {
    say.push({ text: 'ได้ค่ะ สนใจเมื่อไหร่ทักมาได้เลยนะคะ' });
    return finish();
  }
  if (state.step === 'address' && t === clean(USE_SAMPLE)) {
    state = { ...state, step: 'confirm' };
    say.push({ text: 'สรุปรายการค่ะ', show: { summary: orderSummary(state.cart, `A-${state.nextNo}`) } });
    return finish();
  }
  // Also when the customer asked to add one more and then changed their mind.
  const nothingNew = state.step === 'choosing' && state.cart.length > 0 && !Object.values(state.draft).some(Boolean);
  if ((state.step === 'more' || nothingNew) && !named) {
    if (/แค่นี้|เท่านี้|พอแล้ว|ไม่เพิ่ม|ไม่รับ|ไม่เอา|ไม่มีแล้ว|^พอ|^ไม่(?:ค่ะ|ครับ|จ้า|มี)?$/.test(t)) {
      state = { ...state, step: 'address' };
      return finish();
    }
    if (/เพิ่ม|เอาอีก|รับอีก/.test(t)) {
      state = { ...state, step: 'choosing', draft: {} };
      return finish();
    }
  }

  // 3. Questions with an answer from the shop; two in one message get two answers.
  let matched = answers.filter((item) => item.match(t));
  if (matched.some((item) => item.id === 'exchange')) matched = matched.filter((item) => item.id !== 'size' && item.id !== 'colour');
  // "How much" on its own means the price, unless it belongs to the delivery fee or a measurement.
  if (!matched.length && /เท่าไ|how much/.test(t)) matched.push(answers.find((item) => item.id === 'price')!);
  const plainOrder = wantsToBuy(t) && (d.product || hasQty || d.colour);
  const isQuestion = matched.length > 0 && (questionMark.test(t) || !(named && (ordering || plainOrder)));
  const asksStock = !d.several && d.size && (d.colour || d.product) && !(ordering && state.step === 'choosing' && !questionMark.test(t)) && !wantsToBuy(t) && !hasQty;
  if (asksStock && (questionMark.test(t) || !ordering) && matched.every((item) => ['size', 'colour', 'stock'].includes(item.id)) && unknownPart(t).length <= 3) {
    say.push(...availability(d));
    return finish();
  }
  if (isQuestion) {
    for (const item of matched.slice(0, 2)) say.push(...item.say(t, d));
    if (plainOrder && hasQty) addDetails(ordering ? state.draft : {});
    return finish();
  }

  if (ordering && named && /ไม่(?:เอา|ชอบ|ใช่|อยากได้)/.test(t)) {
    say.push({ text: 'ได้ค่ะ เลือกใหม่ได้เลยนะคะ' });
    return finish();
  }

  // 4. Ordering: "เอาสีดำ 1 ตัว", or a colour, size or number while an item is being chosen.
  // "เอาตัวนี้", or a colour with no product, means the product just talked about.
  if (!ordering && !d.product && !d.several && state.last && (/(?:ตัว|ใบ|อัน|แบบ)นี้/.test(t) || (d.colour ? productOf(state.last).colours.includes(d.colour) : d.size || hasQty))) d.product = state.last;
  if (wantsToBuy(t) || (hasQty && unknownPart(t).length <= 3) || (hasQty && (d.product || d.colour || d.size)) || (ordering && named && state.step !== 'address') || (state.step === 'choosing' && hasQty)) {
    if (!named && unknownPart(t).length > 3 && !/ยังไง|อย่างไร/.test(t)) cannot();
    else addDetails(state.step === 'choosing' ? state.draft : {});
    return finish();
  }

  // 5. Only a product or colour named, with nothing else in the message.
  if (named && unknownPart(t).length === 0) {
    if (d.several) say.push(...priceAnswer(d));
    else if (d.colourNotSold) say.push({ text: `สี${d.colourNotSold}ไม่มีค่ะ ตอนนี้\n${products.map(coloursText).join('\n')}ค่ะ` });
    else if (d.product && d.colour && !productOf(d.product).colours.includes(d.colour)) say.push({ text: `${productOf(d.product).name}ไม่มีสี${d.colour}ค่ะ ${coloursText(productOf(d.product))}ค่ะ` });
    else if (d.product) say.push(...aboutProduct(productOf(d.product)));
    else if (d.colour) say.push({ text: haveColour(d.colour) });
    else say.push(...answers.find((item) => item.id === 'size')!.say(t, d));
    return finish();
  }

  // 6. Manners.
  if (/^(?:ค่ะ|คะ|ครับ|คับ|จ้า|โอเค.{0,4}|ok|ได้ค่ะ|ได้ครับ)?$/.test(t.replace(/[^a-z\u0e00-\u0e7f0-9?]/g, ''))) say.push({ text: 'ค่ะ มีอะไรถามได้เลยนะคะ' });
  else if (/บอท|เป็นคน|คนตอบ|(?:^|[^a-z])ai(?![a-z])/.test(t) && t.length < 30) say.push({ text: `เป็นแชตบอทของร้านค่ะ เรื่องที่ตอบไม่ได้จะส่งให้พี่ที่ร้านนะคะ` });
  else if (/^(?:ขอบคุณ|ขอบใจ|thank)/.test(t) && t.length < 24) say.push({ text: 'ยินดีค่ะ มีอะไรถามได้เลยนะคะ' });
  else if (/^(?:สวัสดี|หวัดดี|ดีค่ะ|ดีครับ|ดีจ้า|ทักค่ะ|ทักครับ|hello|hi(?![a-z]))/.test(t) && t.length < 16) say.push({ text: 'สวัสดีค่ะ สนใจแบบไหน ถามหรือสั่งได้เลยนะคะ', show: ordering ? undefined : 'products' });
  // 7. Everything else goes to a person.
  else if (state.step !== 'address') cannot();
  return finish();
}
