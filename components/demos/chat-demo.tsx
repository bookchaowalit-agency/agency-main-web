'use client';

import { useEffect, useReducer, useRef, useState, type ReactNode } from 'react';
import { ProductArt, ShopFace } from '@/components/demos/demo-art';
import { SAMPLE_ADDRESS, baht, greeting, lineText, newChat, orderSummary, productOf, products, reply, type ChatState, type Order, type Reply, type Say } from '@/lib/demo-chat';

type Message = { from: 'me'; text: string } | ({ from: 'shop' } & Say) | { from: 'note'; text: string };
type View = { chat: ChatState; messages: Message[]; chips: string[]; coming: Reply | null; paid: string[] };
type Action = { type: 'send'; text: string } | { type: 'arrive' } | { type: 'paid'; no: string } | { type: 'reset' };

const start = (): View => {
  const { say, chips } = greeting();
  return { chat: newChat(), messages: say.map((item) => ({ from: 'shop', ...item })), chips, coming: null, paid: [] };
};

function arrive(view: View): View {
  if (!view.coming) return view;
  const { state, say, chips, ordered, handedOver } = view.coming;
  const messages: Message[] = [...view.messages, ...say.map((item) => ({ from: 'shop' as const, ...item }))];
  if (ordered) messages.push({ from: 'note', text: `ออเดอร์ ${ordered.no} ขึ้นที่ฝั่งร้านแล้ว` });
  else if (handedOver) messages.push({ from: 'note', text: 'คำถามขึ้นที่ฝั่งร้านแล้ว' });
  return { ...view, chat: state, messages, chips, coming: null };
}

export function chatReducer(view: View, action: Action): View {
  if (action.type === 'reset') return start();
  if (action.type === 'arrive') return arrive(view);
  if (action.type === 'paid') {
    const now = arrive(view);
    if (now.paid.includes(action.no)) return now;
    const text = `ร้านได้รับเงินแล้วค่ะ กำลังแพ็กออเดอร์ ${action.no} ส่งแล้วจะแจ้งเลขพัสดุในแชตนี้นะคะ`;
    return { ...now, paid: [...now.paid, action.no], messages: [...now.messages, { from: 'shop', text }] };
  }
  // A second message before the answer came: show that answer first, so the talk stays in order.
  const now = arrive(view);
  return { ...now, messages: [...now.messages, { from: 'me', text: action.text }], coming: reply(now.chat, action.text) };
}

const REPLY_MS = 450;
// Orders the shop already has, so the list looks the way it does on a working day.
const earlier: readonly { order: Order; customer: string; status: string }[] = [
  { order: orderSummary([{ product: 'tote', colour: 'ครีม', qty: 2 }], 'A-1042'), customer: 'คุณจอย', status: 'รอแพ็ก' },
  { order: orderSummary([{ product: 'linen', colour: 'ขาว', size: 'L', qty: 1 }, { product: 'tee', colour: 'ดำ', size: 'M', qty: 1 }], 'A-1041'), customer: 'คุณเก่ง', status: 'ส่งแล้ว' },
];

export function ChatDemo({ children }: Readonly<{ children: ReactNode }>) {
  const [view, dispatch] = useReducer(chatReducer, undefined, start);
  const [text, setText] = useState('');
  const log = useRef<HTMLDivElement>(null);
  const chips = useRef<HTMLDivElement>(null);
  const chipPressed = useRef(false);

  useEffect(() => {
    if (!view.coming) return;
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => dispatch({ type: 'arrive' }), calm ? 0 : REPLY_MS);
    return () => clearTimeout(timer);
  }, [view.coming]);

  // Only the chat box scrolls, never the page.
  useEffect(() => {
    if (log.current && view.messages.length > 1) log.current.scrollTop = log.current.scrollHeight;
  }, [view.messages.length, view.coming]);

  // The pressed button may be gone from the new set: keep keyboard users in the row of buttons.
  useEffect(() => {
    if (!chipPressed.current || view.coming) return;
    chipPressed.current = false;
    if (document.activeElement === document.body) chips.current?.querySelector('button')?.focus({ preventScroll: true });
  }, [view.chips, view.coming]);

  const send = (value: string) => {
    if (!value.trim()) return;
    dispatch({ type: 'send', text: value.trim() });
  };
  const sendTyped = () => {
    send(text);
    setText('');
  };

  return (
    <div className="demo-stage">
      <div className="demo-intro">{children}</div>

      <section className="demo-device" aria-label="แชตตัวอย่าง">
        <div className="phone">
          <div className="phone-bar">
            <ShopFace kind="clothes" />
            <p><strong>ร้านฝ้ายดี</strong><span>ตัวอย่าง ข้อมูลสมมติ</span></p>
            <button type="button" className="phone-tool" onClick={() => { dispatch({ type: 'reset' }); setText(''); }}>เริ่มใหม่</button>
          </div>
          <div className="chat-log" role="log" aria-live="polite" aria-label="ข้อความในแชต" tabIndex={0} ref={log}>
            {view.messages.map((message, index) => <Bubble key={index} message={message} onPick={send} />)}
            {view.coming && <p className="bubble bubble-shop typing" aria-hidden="true"><i /><i /><i /></p>}
          </div>
          <div className="chat-chips" role="group" aria-label="กดแทนการพิมพ์" ref={chips}>
            {view.chips.map((chip, index) => (
              <button type="button" key={index} onClick={() => { chipPressed.current = true; send(chip); }}>{chip}</button>
            ))}
          </div>
          {/* Not a <form>: nothing on this page is submitted, even before the script has loaded. */}
          <div className="chat-write">
            <input
              type="text"
              aria-label="พิมพ์ถามร้าน"
              placeholder="เช่น เอาเสื้อยืดดำ M 2 ตัว"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="send"
              maxLength={200}
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
                event.preventDefault();
                sendTyped();
              }}
            />
            <button type="button" aria-label="ส่งข้อความ" onClick={sendTyped}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        </div>
      </section>

      <ShopSide view={view} onPaid={(no) => dispatch({ type: 'paid', no })} />
    </div>
  );
}

function Bubble({ message, onPick }: Readonly<{ message: Message; onPick: (text: string) => void }>) {
  if (message.from === 'note') return <p className="chat-note">{message.text} <a href="#shop-side">ดูฝั่งร้าน</a></p>;
  if (message.from === 'me') return <p className="bubble bubble-me"><span className="sr-only">คุณ: </span>{message.text}</p>;
  return (
    <>
      <p className="bubble bubble-shop"><span className="sr-only">ร้าน: </span>{message.text}</p>
      {message.show === 'products' && (
        <ul className="chat-products" aria-label="สินค้า">
          {products.map((item) => (
            <li key={item.id}>
              <button type="button" onClick={() => onPick(item.name)}>
                <ProductArt id={item.id} />
                <span>{item.name}</span>
                <strong>{baht(item.price)}</strong>
              </button>
            </li>
          ))}
        </ul>
      )}
      {typeof message.show === 'object' && <Receipt order={message.show.summary} />}
    </>
  );
}

function Receipt({ order }: Readonly<{ order: Order }>) {
  return (
    <div className="chat-receipt">
      <p className="receipt-title">ออเดอร์ {order.no}</p>
      <dl>
        {order.lines.map((line) => <div key={lineText(line)}><dt>{lineText(line)}</dt><dd>{baht(productOf(line.product).price * line.qty)}</dd></div>)}
        <div><dt>ค่าส่ง</dt><dd>{order.shipping ? baht(order.shipping) : 'ฟรี'}</dd></div>
        <div className="receipt-total"><dt>รวม</dt><dd>{baht(order.total)}</dd></div>
      </dl>
      <p>ส่งถึง {SAMPLE_ADDRESS}</p>
    </div>
  );
}

function ShopSide({ view, onPaid }: Readonly<{ view: View; onPaid: (no: string) => void }>) {
  const { chat, paid } = view;
  const orders = [...chat.orders].reverse();
  const { draft, cart, step } = chat;
  const parts: [string, string | undefined][] = [
    ['แบบ', draft.product && productOf(draft.product).name],
    ['สี', draft.colour],
    ['ไซซ์', draft.product === 'tote' ? 'ขนาดเดียว' : draft.size],
    ['จำนวน', draft.qty ? String(draft.qty) : undefined],
  ];
  return (
    <section className="shop-side" id="shop-side" aria-labelledby="shop-side-title">
      <div className="shop-side-head">
        <h2 id="shop-side-title">ฝั่งร้านเห็นแบบนี้</h2>
        <p><span>ออเดอร์ <b>{earlier.length + orders.length}</b></span><span className={chat.waiting.length ? 'is-waiting' : undefined}>รอคนตอบ <b>{chat.waiting.length}</b></span></p>
      </div>

      <div className="shop-live">
        <p className="shop-label">บอทกำลังจด</p>
        {step === 'idle' && <p>ยังไม่มีออเดอร์ที่กำลังจด <span className="keep">ลองกด “สั่งของ” ในแชต</span></p>}
        {step === 'choosing' && <dl>{parts.map(([name, value]) => <div key={name} className={value ? 'is-known' : undefined}><dt>{name}</dt><dd>{value ?? '…'}</dd></div>)}</dl>}
        {step !== 'idle' && cart.length > 0 && <p>{cart.map(lineText).join(' + ')}{step === 'choosing' ? '' : ' · รอลูกค้ายืนยัน'}</p>}
      </div>

      <ul className="shop-list">
        {orders.map((order) => {
          const isPaid = paid.includes(order.no);
          return (
            <li key={order.no} className="shop-row is-new" tabIndex={-1}>
              <p><strong>{order.no} · {baht(order.total)}</strong><span>จากคุณ · {order.lines.map(lineText).join(' + ')}</span></p>
              {isPaid
                ? <span className="shop-status">รอแพ็ก · แจ้งลูกค้าแล้ว</span>
                : <button type="button" onClick={(event) => { event.currentTarget.closest('li')?.focus({ preventScroll: true }); onPaid(order.no); }}>ได้รับเงินแล้ว</button>}
            </li>
          );
        })}
        {chat.waiting.map((question, index) => (
          <li key={`q${index}`} className="shop-row is-question">
            <p><strong>“{question}”</strong><span>จากคุณ · บอทไม่ตอบแทน ส่งมาให้คนของร้าน</span></p>
            <span className="shop-status">รอคนตอบ</span>
          </li>
        )).reverse()}
        {earlier.map(({ order, customer, status }) => (
          <li key={order.no} className="shop-row">
            <p><strong>{order.no} · {baht(order.total)}</strong><span>{customer} · {order.lines.map(lineText).join(' + ')}</span></p>
            <span className="shop-status">{status}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
