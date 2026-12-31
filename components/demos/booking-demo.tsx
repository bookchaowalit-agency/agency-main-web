'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { ShopFace } from '@/components/demos/demo-art';
import {
  DAY_COUNT, SALON, STEP_MINUTES, book, bookingsOn, clock, confirmation, dayName, dayState, duration, endOf, reminder, sampleBookings, serviceOf, services, slotsFor,
  type Booking, type ServiceId,
} from '@/lib/demo-booking';

const never = () => () => {};
const readToday = () => {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
};
// The page is built once, so the exported HTML cannot know the visitor's date: names of days come after loading.
const noToday = () => '';

type Screen = 'service' | 'time' | 'done' | 'cancelled';
const days = Array.from({ length: DAY_COUNT }, (_, day) => day);
const dayStateText = { open: '', full: 'เต็ม', closed: 'หยุด' } as const;

export function BookingDemo({ children }: Readonly<{ children: ReactNode }>) {
  const today = useSyncExternalStore(never, readToday, noToday);
  const nameOf = (day: number) => (today ? dayName(today.split('-').map(Number) as [number, number, number], day) : null);

  const [screen, setScreen] = useState<Screen>('service');
  const [bookings, setBookings] = useState<readonly Booking[]>(sampleBookings);
  const [service, setService] = useState<ServiceId | null>(null);
  const [day, setDay] = useState(0);
  const [start, setStart] = useState<number | null>(null);
  const [mine, setMine] = useState<Booking | null>(null);
  const [moving, setMoving] = useState(false);
  const [count, setCount] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef<Screen>('service');
  const body = useRef<HTMLDivElement>(null);

  // A new screen inside the phone: start at its top and tell keyboard and screen reader users where they are.
  useEffect(() => {
    if (shown.current === screen) return;
    shown.current = screen;
    if (body.current) body.current.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
  }, [screen]);

  // While moving a booking its old time counts as free to pick; the shop keeps it until the new time is confirmed.
  const others = moving && mine ? bookings.filter((item) => item.no !== mine.no) : bookings;
  const slots = service ? slotsFor(service, day, others) : [];

  const pickService = (id: ServiceId) => {
    setService(id);
    setStart(null);
    if (dayState(id, day, others) !== 'open') setDay(days.find((item) => dayState(id, item, others) === 'open') ?? 0);
    setScreen('time');
  };
  const confirm = () => {
    if (!service || start === null) return;
    const no = moving && mine ? mine.no : `B-${208 + count}`;
    const next: Booking = { no, service, day, start, customer: 'คิวของคุณ', mine: true };
    const result = book(bookings, next);
    if (!result) return;
    if (!moving) setCount(count + 1);
    setBookings(result);
    setMine(next);
    setMoving(false);
    setScreen('done');
  };
  const again = () => {
    setMine(null);
    setMoving(false);
    setService(null);
    setStart(null);
    setScreen('service');
  };
  const reset = () => {
    again();
    setBookings(sampleBookings);
    setDay(0);
    setCount(0);
  };

  const picked = service && start !== null && screen === 'time' ? { service, start } : null;
  const viewDay = nameOf(day);

  return (
    <div className="demo-stage">
      <div className="demo-intro">{children}</div>

      <section className="demo-device" aria-label="หน้าจองคิวตัวอย่าง">
        <div className="phone">
          <div className="phone-bar">
            <ShopFace kind="hair" />
            <p><strong>{SALON.name}</strong><span>ตัวอย่าง ข้อมูลสมมติ</span></p>
            <button type="button" className="phone-tool" onClick={reset}>เริ่มใหม่</button>
          </div>

          <div className={`book-body${screen === 'done' || screen === 'cancelled' ? ' is-chat' : ''}`} ref={body}>
            {screen === 'service' && (
              <>
                <h2 className="book-title" ref={heading} tabIndex={-1}>วันนี้ทำอะไรดีคะ</h2>
                <ul className="book-services">
                  {services.map((item) => (
                    <li key={item.id}>
                      <button type="button" onClick={() => pickService(item.id)}>
                        <span><strong>{item.name}</strong>{duration(item.minutes)}</span>
                        <b>{item.price.toLocaleString('en-US')} บาท</b>
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="book-hint">เปิด {clock(SALON.opens)}–{clock(SALON.closes)} น. จองล่วงหน้าได้ 7 วัน</p>
              </>
            )}

            {screen === 'time' && service && (
              <>
                <div className="book-chosen">
                  <h2 className="book-title" ref={heading} tabIndex={-1}>{moving ? 'เลื่อนนัด' : 'เลือกวันและเวลา'}</h2>
                  <p>{serviceOf(service).name} · {duration(serviceOf(service).minutes)}</p>
                  {!moving && <button type="button" className="phone-tool" onClick={() => setScreen('service')}>เปลี่ยนบริการ</button>}
                </div>
                <fieldset className="book-days">
                  <legend>วัน</legend>
                  {days.map((item) => {
                    const state = dayState(service, item, others);
                    const name = nameOf(item);
                    return (
                      <label key={item}>
                        <input type="radio" name="demo-day" checked={day === item} disabled={state !== 'open'} onChange={() => { setDay(item); setStart(null); }} aria-label={`${name?.full ?? ''} ${dayStateText[state]}`.trim()} />
                        <span aria-hidden="true">{name?.weekday}<b>{name?.date}</b>{state !== 'open' && <em>{dayStateText[state]}</em>}</span>
                      </label>
                    );
                  })}
                </fieldset>
                <fieldset className="book-times">
                  <legend>เวลาเริ่ม</legend>
                  {slots.map((slot) => (
                    <label key={slot.start} className={`is-${slot.state}`}>
                      <input type="radio" name="demo-time" checked={start === slot.start} disabled={slot.state !== 'free'} onChange={() => setStart(slot.start)} aria-label={`${clock(slot.start)} น.${slot.state === 'taken' ? ' จองแล้ว' : slot.state === 'short' ? ' เวลาไม่พอ' : ''}`} />
                      <span aria-hidden="true">{clock(slot.start)}</span>
                    </label>
                  ))}
                </fieldset>
                <p className="book-legend"><i className="is-taken" /> จองแล้ว <i className="is-short" /> ว่างไม่พอ {duration(serviceOf(service).minutes)}</p>
              </>
            )}

            {screen === 'done' && mine && <Confirmed booking={mine} day={nameOf(mine.day)!} heading={heading} />}

            {screen === 'cancelled' && (
              <>
                <p className="chat-note">ข้อความที่ลูกค้าได้ใน LINE</p>
                <h2 className="bubble bubble-shop" ref={heading} tabIndex={-1}>ยกเลิกคิวให้แล้วค่ะ เวลานี้กลับมาว่างให้ลูกค้าคนอื่นจองได้แล้ว</h2>
              </>
            )}
          </div>

          <div className="book-actions">
            {screen === 'time' && (
              <button type="button" className="book-go" aria-disabled={start === null} onClick={confirm}>
                {start === null ? 'เลือกเวลาก่อนนะคะ' : `${moving ? 'เลื่อนเป็น' : 'จอง'} ${viewDay?.weekday} ${viewDay?.date} เวลา ${clock(start)} น.`}
              </button>
            )}
            {screen === 'done' && mine && (
              <>
                <button type="button" onClick={() => { setMoving(true); setStart(null); setScreen('time'); }}>เลื่อนนัด</button>
                <button type="button" onClick={() => { setBookings(bookings.filter((item) => item.no !== mine.no)); setMine(null); setScreen('cancelled'); }}>ยกเลิกนัด</button>
                <button type="button" onClick={again}>จองอีกคิว</button>
              </>
            )}
            {screen === 'cancelled' && <button type="button" className="book-go" onClick={again}>จองคิวใหม่</button>}
          </div>
        </div>
      </section>

      <DayView day={day} label={viewDay?.full} bookings={bookings} picked={picked} />
    </div>
  );
}

function Confirmed({ booking, day, heading }: Readonly<{ booking: Booking; day: ReturnType<typeof dayName>; heading: React.RefObject<HTMLHeadingElement | null> }>) {
  const message = confirmation(booking, day);
  return (
    <>
      <p className="chat-note">ข้อความที่ลูกค้าได้ใน LINE</p>
      <div className="chat-receipt">
        <h2 className="receipt-title" ref={heading} tabIndex={-1}>{message.title}</h2>
        <dl>{message.rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
      </div>
      <p className="chat-note">ก่อนวันนัด ระบบเตือนให้เอง</p>
      <p className="bubble bubble-shop">{reminder(booking)}</p>
      <p className="chat-note">คิวขึ้นที่ตารางร้านแล้ว <a href="#shop-side">ดูฝั่งร้าน</a></p>
    </>
  );
}

const rows = (SALON.closes - SALON.opens) / STEP_MINUTES;
const rowOf = (minutes: number) => (minutes - SALON.opens) / STEP_MINUTES + 1;

function DayView({ day, label, bookings, picked }: Readonly<{ day: number; label?: string; bookings: readonly Booking[]; picked: { service: ServiceId; start: number } | null }>) {
  const list = bookingsOn(day, bookings);
  const hours = Array.from({ length: rows / 2 }, (_, index) => SALON.opens + index * 60);
  return (
    <section className="shop-side" id="shop-side" aria-labelledby="shop-side-title">
      <div className="shop-side-head">
        <h2 id="shop-side-title">ฝั่งร้านเห็นแบบนี้</h2>
        <p><span>{label ?? 'พรุ่งนี้'}</span><span>จองแล้ว <b>{list.length}</b> คิว</span></p>
      </div>
      <div className="day-view" style={{ gridTemplateRows: `repeat(${rows}, var(--slot))` }}>
        {hours.map((hour) => <span key={hour} className="day-hour" aria-hidden="true" style={{ gridRow: `${rowOf(hour)} / span 2` }}>{clock(hour)}</span>)}
        <ul aria-label={`คิวของร้าน ${label ?? 'พรุ่งนี้'}`} style={{ gridTemplateRows: `repeat(${rows}, var(--slot))` }}>
          {list.map((item) => (
            <li key={item.no} className={item.mine ? 'is-new' : undefined} style={{ gridRow: `${rowOf(item.start)} / ${rowOf(endOf(item))}` }}>
              <span><b>{clock(item.start)}</b> {item.customer} · {serviceOf(item.service).name}</span>
            </li>
          ))}
          {picked && <li className="is-picked" aria-hidden="true" style={{ gridRow: `${rowOf(picked.start)} / ${rowOf(endOf(picked))}` }}><span><b>{clock(picked.start)}</b> ลูกค้ากำลังเลือก</span></li>}
        </ul>
      </div>
    </section>
  );
}
