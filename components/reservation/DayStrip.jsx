'use client';
import { useEffect, useRef } from 'react';
import getCurrentDateInRiga from '../../utils/book/getCurrentDateInRiga';
import { bookableDays, weekdayShort, dayOfMonth } from '../../utils/book/bookingWindow';

// A horizontally scrolling row of days, from today up to the booking limit.
// Days with no free time for the chosen length are struck through, but can
// still be opened.
const DayStrip = ({ value, onChange, isFull = () => false, days = bookableDays() }) => {
  const ref = useRef(null);
  const today = getCurrentDateInRiga();

  useEffect(() => {
    const selected = ref.current?.querySelector('[data-selected="true"]');
    if (selected) selected.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [value]);

  return (
    <div
      ref={ref}
      role="listbox"
      aria-label="Datums"
      className="scrollbar-hide -mx-3.5 flex gap-1.5 overflow-x-auto px-3.5"
    >
      {days.map((day) => {
        const selected = day === value;
        const full = isFull(day);
        return (
          <button
            key={day}
            type="button"
            role="option"
            aria-selected={selected}
            data-selected={selected}
            onClick={() => onChange(day)}
            className={`flex w-[46px] shrink-0 flex-col items-center gap-px rounded-[10px] py-[7px] transition-colors ${
              selected
                ? 'bg-accent text-background'
                : full
                  ? 'bg-white/[0.03] text-white/30'
                  : 'bg-white/5 text-foreground active:bg-white/10'
            }`}
          >
            <span className="text-[11px] font-semibold opacity-75">
              {day === today ? 'Šod.' : weekdayShort(day)}
            </span>
            <span className={`text-base font-semibold ${full && !selected ? 'line-through' : ''}`}>
              {dayOfMonth(day)}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default DayStrip;
