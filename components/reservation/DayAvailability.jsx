'use client';
import { useMemo } from 'react';
import timeSlots from '../../utils/book/timeSlots';
import getCurrentDateInRiga from '../../utils/book/getCurrentDateInRiga';

// The private gym's day at a glance: one cell per hour from 05:00 to 23:00,
// each split into its four 15-minute slots (the booking grid's unit).
// Taken slots are grey, the member's current choice is red, slots already
// in the cart are a dimmer red, and past slots today fade out.

const FIRST_HOUR = 5;
const HOURS = 18; // 05:00 - 23:00
const SLOTS = HOURS * 4;
const LABELS = [5, 9, 13, 17, 21];

const indexOf = (time) => {
  const key = Object.keys(timeSlots).find((k) => timeSlots[k] === time);
  return key === undefined ? -1 : Number(key);
};

const DayAvailability = ({ availability, cart = [], date, time, duration }) => {
  const slots = useMemo(() => {
    const out = new Array(SLOTS).fill('free');

    if (date === getCurrentDateInRiga()) {
      const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Riga' }));
      const nowIndex = Math.ceil(((now.getHours() - FIRST_HOUR) * 60 + now.getMinutes()) / 15);
      for (let i = 0; i < Math.min(nowIndex, SLOTS); i++) out[i] = 'past';
    }

    const day = availability?.find((d) => String(d.date).split('T')[0] === date);
    day?.ranges.forEach((r) => {
      for (let i = r.start.index; i < r.end.index && i < SLOTS; i++) out[i] = 'taken';
    });

    cart
      .filter((item) => String(item.date).split('T')[0] === date)
      .forEach((item) => {
        for (let i = item.start_index; i < item.end_index && i < SLOTS; i++) out[i] = 'cart';
      });

    const start = time ? indexOf(time) : -1;
    if (start >= 0) for (let i = start; i < start + duration && i < SLOTS; i++) out[i] = 'mine';

    return out;
  }, [availability, cart, date, time, duration]);

  // Each hour is one element painted with hard-stop gradient bands, not four
  // spans: iOS Safari left a stale sliver of red at a span edge after the
  // selection moved, and adjacent spans could show hairline seams.
  const tone = {
    free: 'rgba(255,255,255,0.07)',
    past: 'rgba(255,255,255,0.025)',
    taken: 'rgba(255,255,255,0.25)',
    cart: 'rgba(255,36,41,0.4)',
    mine: 'var(--accent)',
  };
  const paint = (h) => {
    const c = [0, 1, 2, 3].map((q) => tone[slots[h * 4 + q]]);
    return `linear-gradient(to right, ${c[0]} 0 25%, ${c[1]} 25% 50%, ${c[2]} 50% 75%, ${c[3]} 75% 100%)`;
  };

  return (
    <div className="flex flex-col gap-1.5 px-3.5 pb-1">
      <div className="flex gap-[3px]" role="img" aria-label="Privātās zāles noslogojums izvēlētajā dienā">
        {Array.from({ length: HOURS }).map((_, h) => (
          <div key={h} className="h-[26px] flex-1 rounded-[4px]" style={{ background: paint(h) }} />
        ))}
      </div>
      <div className="relative h-3.5 text-[11px] leading-[14px] text-alternate">
        {LABELS.map((h) => (
          <span key={h} className="absolute" style={{ left: `${((h - FIRST_HOUR) / HOURS) * 100}%` }}>
            {String(h).padStart(2, '0')}
          </span>
        ))}
      </div>
      <div className="flex items-center gap-3 text-[11px] text-alternate">
        <span className="flex items-center gap-1.5">
          <i className="h-2 w-2 rounded-[2px] bg-white/25" /> Aizņemts
        </span>
        <span className="flex items-center gap-1.5">
          <i className="h-2 w-2 rounded-[2px] bg-accent" /> Tava izvēle
        </span>
      </div>
    </div>
  );
};

export default DayAvailability;
