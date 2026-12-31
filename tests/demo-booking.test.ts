import { describe, expect, it } from 'vitest';
import { CLOSED_DAY, DAY_COUNT, SALON, book, bookingsOn, clock, confirmation, dayName, dayState, endOf, reminder, sampleBookings, slotsFor, type Booking } from '@/lib/demo-booking';

const stateAt = (service: Parameters<typeof slotsFor>[0], day: number, start: number, bookings: readonly Booking[] = sampleBookings) =>
  slotsFor(service, day, bookings).find((slot) => slot.start === start)?.state;
const mine: Booking = { no: 'B-208', service: 'men', day: 0, start: 11 * 60, customer: 'คุณ', mine: true };

describe('taken times', () => {
  it('a booking holds the chair for its whole length', () => {
    // Day 0: 10:00-11:00 women's cut, 11:30-12:00 men's cut, 13:00-15:00 colour.
    expect([600, 630, 660, 690].map((start) => stateAt('men', 0, start))).toEqual(['taken', 'taken', 'free', 'taken']);
  });

  it('a free chair is not enough when the service would run into the next customer or past closing', () => {
    expect(stateAt('men', 0, 11 * 60)).toBe('free');
    expect(stateAt('women', 0, 11 * 60)).toBe('short');
    expect(stateAt('women', 1, SALON.closes - 30)).toBe('short');
    expect(stateAt('men', 1, SALON.closes - 30)).toBe('free');
  });

  it('the sample queue has no overlaps, one closed day and one full day', () => {
    for (let day = 0; day < DAY_COUNT; day += 1) {
      const list = bookingsOn(day, sampleBookings);
      for (const [index, item] of list.entries()) {
        expect(item.start).toBeGreaterThanOrEqual(index ? endOf(list[index - 1]) : SALON.opens);
        expect(endOf(item)).toBeLessThanOrEqual(SALON.closes);
      }
    }
    expect(dayState('men', CLOSED_DAY, sampleBookings)).toBe('closed');
    expect(slotsFor('men', CLOSED_DAY, sampleBookings)).toEqual([]);
    expect(dayState('men', 2, sampleBookings)).toBe('full');
    for (const service of ['men', 'women', 'blow', 'colour'] as const) expect(dayState(service, 1, sampleBookings)).toBe('open');
  });
});

describe('booking', () => {
  it('takes the time so nobody else can', () => {
    const after = book(sampleBookings, mine)!;
    expect(after).toContain(mine);
    expect(stateAt('men', 0, mine.start, after)).toBe('taken');
    expect(book(after, { ...mine, no: 'B-209' })).toBeNull();
  });

  it('refuses a taken time and the closed day', () => {
    expect(book(sampleBookings, { ...mine, start: 10 * 60 })).toBeNull();
    expect(book(sampleBookings, { ...mine, day: CLOSED_DAY })).toBeNull();
  });

  it('moves a booking: the old time is free again', () => {
    const moved = book(book(sampleBookings, mine)!, { ...mine, start: 12 * 60 })!;
    expect(moved.filter((item) => item.no === mine.no)).toHaveLength(1);
    expect(stateAt('men', 0, mine.start, moved)).toBe('free');
  });

  it('writes the message with day, time and price', () => {
    const day = dayName([2026, 11, 31], 0);
    expect(day).toEqual({ weekday: 'ศ.', date: '1', full: 'วันศุกร์ที่ 1 ม.ค.' });
    expect(Object.fromEntries(confirmation(mine, day).rows)).toEqual({ บริการ: 'ตัดผมชาย', วัน: day.full, เวลา: '11:00–11:30 น.', ราคา: '250 บาท จ่ายที่ร้าน', เลขคิว: 'B-208' });
    expect(reminder(mine)).toContain('11:00');
    expect(clock(570)).toBe('09:30');
  });
});
