import { describe, expect, it } from 'vitest';
import { clean, newChat, orderSummary, readDetails, reply, unknownPart, type ChatState, type Reply } from '@/lib/demo-chat';

const ask = (text: string, state: ChatState = newChat()) => reply(state, text);
const words = (answer: Reply) => answer.say.map((item) => item.text).join('\n');
/** Sends the messages one after another and returns every reply. */
function talk(...messages: string[]) {
  let state = newChat();
  return messages.map((text) => {
    const answer = reply(state, text);
    state = answer.state;
    return answer;
  });
}

describe('reading a message', () => {
  it('reads Thai digits, letter case and both ways of typing sara am', () => {
    expect(clean('  สีด\u0e4d\u0e32  ๒ ตัว XL ')).toBe('สีดำ 2 ตัว xl');
  });

  it('finds product, colour, size and number, in any order', () => {
    for (const text of ['เอาเสื้อยืดดำ M 2 ตัว', 'เสื้อยืดสีดำไซซ์ M สองตัว', '2 ตัว เสื้อยืด ไซส์ m สีดำ']) {
      expect(readDetails(clean(text)), text).toMatchObject({ product: 'tee', colour: 'ดำ', size: 'M', qty: 2, several: false });
    }
  });

  it('does not guess from two of a kind, unclear numbers or things the shop does not sell', () => {
    expect(readDetails(clean('เอาดำกับขาวอย่างละตัว')).several).toBe(true);
    expect(readDetails(clean('เสื้อยืด 1-2 ตัว')).qty).toBeUndefined();
    expect(readDetails(clean('เสื้อยืดสิบตัว')).qty).toBeUndefined();
    expect(readDetails(clean('มีสีแดงไซซ์ XXL ไหม'))).toMatchObject({ colourNotSold: 'แดง', sizeNotSold: 'XXL', size: undefined });
  });

  it.each([
    'สองสามตัว', 'สี่ห้าตัว', 'สองหรือสามตัว', 'สองถึงสามตัว', '2 ตัวหรือ 3 ตัว', '2 ตัวหรือ 3', '1/2 ตัว', '2 3 ตัว', 'ยี่ห้าตัว', 'สองพันห้าตัว', 'ยี่สิบตัว', '1.5 ตัว', '1 โหล', '0 ตัว', '-2 ตัว',
  ])('asks back instead of picking a number from "%s"', (amount) => {
    expect(readDetails(clean(`เสื้อยืด ${amount}`))).toMatchObject({ qty: undefined, qtyUnclear: true, several: false });
    for (const got of [ask(`เอาเสื้อยืดดำ M ${amount}`), talk('สั่งของ', 'เสื้อยืดคอกลม', 'สีดำ', 'ไซซ์ M', amount).at(-1)!]) {
      expect(got.state).toMatchObject({ step: 'choosing', cart: [], draft: { product: 'tee', colour: 'ดำ', size: 'M', qty: undefined } });
      expect(got.say.at(-1)?.text).toBe('รับกี่ตัวดีคะ');
      expect(got.handedOver).toBe(false);
    }
  });

  it('asks back for a bare unclear number, and drops the number it had before', () => {
    for (const amount of ['สองสาม', '2-3', 'สิบค่ะ', '-2']) {
      const got = talk('เอาเสื้อยืดดำ M', amount).at(-1)!;
      expect(got.say.at(-1)?.text, amount).toBe('รับกี่ตัวดีคะ');
      expect(got.handedOver, amount).toBe(false);
    }
    expect(talk('เอาเสื้อยืด 2 ตัว', 'เอาสองสามตัว').at(-1)?.state.draft.qty).toBeUndefined();
  });

  it('reads a very long row of digits without hanging', () => {
    const before = performance.now();
    ask(`เอาเสื้อยืด ${'1'.repeat(180)}`);
    expect(performance.now() - before).toBeLessThan(1000);
  });

  it('still reads one clear number', () => {
    for (const [text, qty] of [['2 ตัว', 2], ['12ตัว', 12], ['ห้าตัว', 5], ['ตัวเดียว', 1], ['ตัวหนึ่ง', 1], ['๓ ตัว', 3], ['ไซซ์ 2xl 3 ตัว', 3], ['- 2 ตัว', 2], ['ดำ-2 ตัว', 2]] as const) {
      expect(readDetails(clean(`เสื้อยืด ${text}`)), text).toMatchObject({ qty, qtyUnclear: false });
    }
    for (const text of ['3', 'สอง', 'เอา 1 ค่ะ']) expect(talk('เอาเสื้อยืดดำ M', text).at(-1)?.state.step, text).toBe('more');
  });

  it('tells understood words from the rest', () => {
    expect(unknownPart(clean('ขอเสื้อยืดสีดำ ไซซ์ M 2 ตัวค่ะ'))).toBe('');
    expect(unknownPart(clean('เสื้อยืดสีดำใส่ไปงานศพ')).length).toBeGreaterThan(3);
  });
});

describe('answers the shop has given', () => {
  it.each([
    ['มีสีอะไรบ้าง', /เสื้อยืดคอกลมมี 3 สี ดำ ขาว และส้มอิฐ/],
    ['เสื้อเชิ้ตมีสีอะไรบ้างคะ', /^เสื้อเชิ้ตลินินมี 2 สี ขาวและกรมท่าค่ะ$/],
    ['มีสีแดงไหม', /สีแดงไม่มีค่ะ/],
    ['ไซซ์เป็นยังไง', /M อก 38 ยาว 27 นิ้ว/],
    ['มีไซซ์ XXL ไหม', /ไซซ์ XXL ไม่มีค่ะ/],
    ['กระเป๋ามีขนาดอะไรบ้าง', /ขนาดเดียว/],
    ['ราคาเท่าไหร่', /กระเป๋าผ้า ใบละ 190 บาท/],
    ['เสื้อยืด 2 ตัวเท่าไหร่', /580 บาทค่ะ ค่าส่ง 40 บาท รวมเป็น 620 บาท/],
    ['เสื้อยืด 3 ตัวเท่าไหร่', /870 บาทค่ะ ส่งฟรี/],
    ['ค่าส่งเท่าไหร่', /40 บาทค่ะ ซื้อครบ 800 บาทส่งฟรี/],
    ['ร้านเปิดกี่โมง', /10:00–19:00/],
    ['เปลี่ยนไซซ์ได้ไหม', /ภายใน 7 วัน/],
    ['รับบัตรเครดิตไหม', /ยังไม่รับบัตร/],
    ['เสื้อยืดดำ XL มีไหม', /หมดชั่วคราว/],
    ['เชิ้ตขาว L มีไหม', /พร้อมส่ง 590 บาท/],
    ['เชิ้ต S มีไหม', /ไม่มีไซซ์ S/],
  ])('%s', (question, answer) => {
    const got = ask(question);
    expect(words(got)).toMatch(answer);
    expect(got.handedOver).toBe(false);
  });

  it('answers a question about changing sizes with the exchange rule alone', () => {
    expect(ask('เปลี่ยนไซซ์ได้ไหม').say).toHaveLength(1);
  });
});

describe('what it does not know goes to a person', () => {
  it.each([
    'asdfgh', 'ใครเป็นนายก', 'ลดราคาได้ไหม', 'มีส่วนลดไหม', 'ส่งต่างประเทศไหม', 'ส่งพรุ่งนี้ได้ไหม', 'มีกางเกงไหม', 'มีเสื้อเด็กไหม', 'ผ้าบางไหม', 'ซักเครื่องได้ไหม',
    'สีไหนขายดี', 'พัสดุถึงไหนแล้ว', 'โอนแล้วค่ะ', 'ใบกำกับภาษีได้ไหม', 'ปีใหม่เปิดไหม', 'ร้านอยู่ที่ไหน', 'ได้ของผิดสี', 'ขอคุยกับแอดมิน', 'เสื้อยืดกับเชิ้ตต่างกันยังไง',
  ])('%s', (question) => {
    const got = ask(question);
    expect(got.handedOver).toBe(true);
    expect(got.state.waiting).toEqual([question]);
    expect(got.say).toHaveLength(1);
    expect(words(got)).toMatch(/พี่ที่ร้าน/);
    expect(words(got)).not.toMatch(/บาท|นิ้ว/);
  });

  it('keeps the order going when the question comes in the middle of it', () => {
    const [, , asked] = talk('สั่งของ', 'เสื้อยืดคอกลม', 'ลดได้ไหม');
    expect(asked.handedOver).toBe(true);
    expect(asked.state.draft).toEqual({ product: 'tee' });
    expect(asked.chips).toEqual(['สีดำ', 'สีขาว', 'สีส้มอิฐ']);
  });

  it('sends a large number to the shop instead of taking it', () => {
    const got = ask('เอาเสื้อยืดดำ M 50 ตัว');
    expect(got.handedOver).toBe(true);
    expect(got.state.cart).toEqual([]);
  });
});

describe('taking an order', () => {
  it('asks one thing at a time, shows a summary and lands the order only after the yes', () => {
    const answers = talk('สั่งของ', 'เสื้อยืดคอกลม', 'สีดำ', 'ไซซ์ M', '2 ตัว', 'แค่นี้ค่ะ', 'ใช้ที่อยู่ตัวอย่าง', 'ยืนยันออเดอร์');
    expect(answers.map((item) => item.state.step)).toEqual(['choosing', 'choosing', 'choosing', 'choosing', 'more', 'address', 'confirm', 'idle']);
    // Sold out: not among the sizes to press.
    expect(answers[2].chips).toEqual(['ไซซ์ S', 'ไซซ์ M', 'ไซซ์ L']);
    expect(answers[6].say[0].show).toEqual({ summary: { no: 'A-1043', lines: [{ product: 'tee', colour: 'ดำ', size: 'M', qty: 2 }], subtotal: 580, shipping: 40, total: 620 } });
    expect(answers[6].state.orders).toEqual([]);
    expect(answers[7].ordered?.total).toBe(620);
    expect(answers[7].state.orders).toHaveLength(1);
    expect(answers[7].state.cart).toEqual([]);
  });

  it('takes a whole order in one line, and a second item', () => {
    const answers = talk('เอาเสื้อยืดดำ M 2 ตัว', 'เพิ่มกระเป๋าผ้าสีครีม 2 ใบ', 'พอแล้ว', 'ใช้ที่อยู่ตัวอย่าง', 'โอเคค่ะ');
    expect(answers.at(-1)?.ordered).toMatchObject({ subtotal: 960, shipping: 0, total: 960 });
  });

  it('lets the customer change their mind about adding one more', () => {
    const answers = talk('เอาเสื้อยืดดำ M 1 ตัว', 'เพิ่มอีกอย่าง', 'แค่นี้ค่ะ');
    expect(answers.map((item) => item.state.step)).toEqual(['more', 'choosing', 'address']);
    expect(answers[2].handedOver).toBe(false);
  });

  it('knows which one "this one" is', () => {
    const answers = talk('เสื้อยืดคอกลม', 'เอาตัวนี้สีขาว L 1 ตัว');
    expect(answers[1].state.cart).toEqual([{ product: 'tee', colour: 'ขาว', size: 'L', qty: 1 }]);
  });

  it('refuses what is sold out or not made, and asks again', () => {
    expect(ask('เอาเสื้อยืดดำ XL 1 ตัว').state).toMatchObject({ step: 'choosing', cart: [], draft: { product: 'tee', colour: 'ดำ', size: undefined, qty: 1 } });
    expect(words(ask('อยากได้เชิ้ตสีดำ'))).toMatch(/เสื้อเชิ้ตลินินไม่มีสีดำ/);
  });

  it('does not take "not yet" for a yes, and starts over on a change', () => {
    const before = ['เอาเสื้อยืดดำ M 1 ตัว', 'แค่นี้', 'ใช้ที่อยู่ตัวอย่าง'];
    expect(talk(...before, 'ยังไม่ยืนยัน').at(-1)).toMatchObject({ ordered: undefined, handedOver: false, state: { step: 'confirm' } });
    for (const asked of ['ต้องกดยืนยันหรือเปล่า', 'ยืนยันยังไง']) expect(talk(...before, asked).at(-1), asked).toMatchObject({ ordered: undefined, state: { step: 'confirm', orders: [] } });
    expect(talk(...before, 'ยืนยันค่ะ').at(-1)?.ordered).toBeDefined();
    expect(talk(...before, 'เปลี่ยนเป็นสีขาวได้ไหม').at(-1)?.state).toMatchObject({ step: 'choosing', cart: [] });
    expect(talk(...before, 'ยกเลิก').at(-1)?.state).toMatchObject({ step: 'idle', cart: [], orders: [] });
  });

  it('adds up: same item once, delivery free from 800 baht', () => {
    const line = { product: 'tote', colour: 'ดำ', qty: 1 } as const;
    expect(orderSummary([line, line], 'A-1')).toEqual({ no: 'A-1', lines: [{ ...line, qty: 2 }], subtotal: 380, shipping: 40, total: 420 });
    expect(orderSummary([{ ...line, qty: 5 }], 'A-2').shipping).toBe(0);
  });
});
