// Rules behind the booking demo (/demos/booking/): one made-up hair salon with one chair, in half-hour steps.
// Pure functions, no network and no storage.

export const SALON = { name: 'ร้านผมตัดดี', opens: 10 * 60, closes: 19 * 60 } as const;
export const STEP_MINUTES = 30;

export type ServiceId = 'men' | 'women' | 'blow' | 'colour';
export type Service = { id: ServiceId; name: string; minutes: number; price: number };
export const services: readonly Service[] = [
  { id: 'women', name: 'ตัดผมหญิง + สระ', minutes: 60, price: 450 },
  { id: 'men', name: 'ตัดผมชาย', minutes: 30, price: 250 },
  { id: 'blow', name: 'สระไดร์', minutes: 30, price: 200 },
  { id: 'colour', name: 'ทำสีผม', minutes: 120, price: 1800 },
];
export const serviceOf = (id: ServiceId) => services.find((item) => item.id === id)!;

export type Booking = { no: string; service: ServiceId; day: number; start: number; customer: string; mine?: boolean };

/** Days on offer: tomorrow (0) to a week from now (6). The shop is closed on one of them. */
export const DAY_COUNT = 7;
export const CLOSED_DAY = 4;

const at = (hours: number, minutes = 0) => hours * 60 + minutes;
const sample = (day: number, start: number, service: ServiceId, customer: string): Booking => ({ no: `s${day}-${start}`, service, day, start, customer });

/** Queue the shop already has. Day 2 is full. */
export const sampleBookings: readonly Booking[] = [
  sample(0, at(10), 'women', 'คุณแนน'), sample(0, at(11, 30), 'men', 'คุณเอก'), sample(0, at(13), 'colour', 'คุณฝน'), sample(0, at(17), 'blow', 'คุณปุ๊ก'),
  sample(1, at(10, 30), 'men', 'คุณต้น'), sample(1, at(14), 'women', 'คุณอ้อม'), sample(1, at(16), 'men', 'คุณบอล'),
  sample(2, at(10), 'colour', 'คุณนก'), sample(2, at(12), 'women', 'คุณแพร'), sample(2, at(13), 'colour', 'คุณมิ้นท์'), sample(2, at(15), 'women', 'คุณจูน'), sample(2, at(16), 'colour', 'คุณหญิง'), sample(2, at(18), 'women', 'คุณกิ๊ฟ'),
  sample(3, at(11), 'women', 'คุณตาล'), sample(3, at(13, 30), 'men', 'คุณพีท'), sample(3, at(15), 'colour', 'คุณเมย์'),
  sample(5, at(10), 'men', 'คุณโอ๊ต'), sample(5, at(10, 30), 'men', 'คุณนัท'), sample(5, at(12), 'colour', 'คุณแอน'), sample(5, at(17, 30), 'women', 'คุณเจน'),
  sample(6, at(13), 'women', 'คุณปลา'), sample(6, at(15, 30), 'blow', 'คุณวิ'),
];

export const endOf = (booking: Pick<Booking, 'service' | 'start'>) => booking.start + serviceOf(booking.service).minutes;

export type SlotState = 'free' | 'taken' | 'short';
export type Slot = { start: number; state: SlotState };

/**
 * Every start time of a day for one service. `taken`: someone sits in the chair then. `short`: the chair is free but
 * the service would run into the next customer or past closing time.
 */
export function slotsFor(service: ServiceId, day: number, bookings: readonly Booking[]): Slot[] {
  if (day === CLOSED_DAY) return [];
  const { minutes } = serviceOf(service);
  const today = bookings.filter((item) => item.day === day);
  const slots: Slot[] = [];
  for (let start: number = SALON.opens; start < SALON.closes; start += STEP_MINUTES) {
    const end = start + minutes;
    const taken = today.some((item) => item.start <= start && start < endOf(item));
    const clash = today.some((item) => item.start < end && start < endOf(item));
    slots.push({ start, state: taken ? 'taken' : clash || end > SALON.closes ? 'short' : 'free' });
  }
  return slots;
}

export type DayState = 'open' | 'full' | 'closed';
export function dayState(service: ServiceId, day: number, bookings: readonly Booking[]): DayState {
  if (day === CLOSED_DAY) return 'closed';
  return slotsFor(service, day, bookings).some((slot) => slot.state === 'free') ? 'open' : 'full';
}

/** Adds the booking, or returns null when that time cannot be booked. A booking already in the list moves. */
export function book(bookings: readonly Booking[], next: Booking): Booking[] | null {
  const others = bookings.filter((item) => item.no !== next.no);
  const slot = slotsFor(next.service, next.day, others).find((item) => item.start === next.start);
  return slot?.state === 'free' ? [...others, next] : null;
}

export const bookingsOn = (day: number, bookings: readonly Booking[]) => bookings.filter((item) => item.day === day).sort((a, b) => a.start - b.start);

export const clock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
export const duration = (minutes: number) => (minutes % 60 ? `${minutes} นาที` : `${minutes / 60} ชั่วโมง`);

const weekdays = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
const weekdaysLong = ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์'];
const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
export type DayName = { weekday: string; date: string; full: string };

/** Names of day 0-6 counted from the visitor's own date (year, month from 0, date). */
export function dayName(today: readonly [number, number, number], day: number): DayName {
  const date = new Date(today[0], today[1], today[2] + 1 + day);
  const short = `${date.getDate()} ${months[date.getMonth()]}`;
  return { weekday: weekdays[date.getDay()], date: String(date.getDate()), full: `${weekdaysLong[date.getDay()]}ที่ ${short}` };
}

/** The message the customer gets in LINE after booking, line by line. */
export function confirmation(booking: Booking, day: DayName): { title: string; rows: [string, string][] } {
  const service = serviceOf(booking.service);
  return {
    title: 'จองคิวเรียบร้อยค่ะ',
    rows: [
      ['บริการ', service.name],
      ['วัน', day.full],
      ['เวลา', `${clock(booking.start)}–${clock(endOf(booking))} น.`],
      ['ราคา', `${service.price.toLocaleString('en-US')} บาท จ่ายที่ร้าน`],
      ['เลขคิว', booking.no],
    ],
  };
}
export const reminder = (booking: Booking) => `พรุ่งนี้ ${clock(booking.start)} น. คุณมีคิว${serviceOf(booking.service).name}ที่${SALON.name}นะคะ ถ้ามาไม่ได้ กดเลื่อนนัดได้เลยค่ะ`;
