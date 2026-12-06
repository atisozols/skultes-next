'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { LuPencil, LuClock, LuCalendar, LuLock, LuCheck } from 'react-icons/lu';
import Sheet from '../ui/Sheet';
import DayStrip from './DayStrip';
import DayAvailability from './DayAvailability';
import timeSlots from '../../utils/book/timeSlots';
import availableSlotsForEachDuration from '../../utils/book/availableSlotsForEachDuration';
import { bookableDays, monthName, weekdayShort, fromApiDate } from '../../utils/book/bookingWindow';
import { useAvailabilityQuery } from '@/hooks/queries/useAvailability';
import { useRescheduleAppointmentMutation } from '@/hooks/queries/useAppointments';

const indexOfTime = (time) => {
  const key = Object.keys(timeSlots).find((k) => timeSlots[k] === time);
  return key === undefined ? -1 : Number(key);
};
const minutesLabel = (slots) => `${slots * 15} min`;
const shortDate = (day) => `${day.slice(8, 10)}.${day.slice(5, 7)}.`;
const longDay = (day) =>
  new Intl.DateTimeFormat('lv-LV', { weekday: 'long', day: 'numeric', month: 'long' }).format(
    new Date(`${day}T12:00:00Z`),
  );

// Moving a booking: first a warning that it can only be done once, then the
// new day and time (same length), then a confirmation.
const RescheduleSheet = ({ appointment, open, onClose }) => {
  const [step, setStep] = useState('warn');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const currentDay = fromApiDate(appointment.date);
  const length = appointment.durationSlots || indexOfTime(appointment.end) - indexOfTime(appointment.start);
  const [day, setDay] = useState(currentDay);
  const [time, setTime] = useState('');
  const timeRef = useRef(null);
  const days = useMemo(() => bookableDays(), []);
  const { data: availability } = useAvailabilityQuery();
  const { mutate, isPending } = useRescheduleAppointmentMutation();

  useEffect(() => {
    if (open) {
      setStep('warn');
      setError('');
      setResult(null);
      setDay(currentDay);
      setTime('');
    }
  }, [open, currentDay]);

  // The booking being moved must not block its own new time.
  const others = useMemo(() => {
    if (!availability) return [];
    const start = indexOfTime(appointment.start);
    return availability.map((d) =>
      String(d.date).split('T')[0] === currentDay
        ? { ...d, ranges: d.ranges.filter((r) => r.start.index !== start) }
        : d,
    );
  }, [availability, appointment.start, currentDay]);

  const slotsFor = (d) => availableSlotsForEachDuration([], others, d)[length] || [];
  const slots = useMemo(() => slotsFor(day), [others, day, length]); // eslint-disable-line react-hooks/exhaustive-deps
  const fullDays = useMemo(() => {
    const full = new Set();
    days.forEach((d) => slotsFor(d).length === 0 && full.add(d));
    return full;
  }, [others, days, length]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!slots.includes(time)) setTime('');
  }, [slots, time]);

  useEffect(() => {
    const selected = timeRef.current?.querySelector('[data-selected="true"]');
    if (selected) selected.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [time]);

  const endTime = time ? timeSlots[indexOfTime(time) + length] : '';

  const submit = () => {
    if (!time || isPending) return;
    setError('');
    mutate(
      { id: appointment.id, date: day, startIndex: indexOfTime(time) },
      {
        onSuccess: (data) => {
          setResult(data);
          setStep('done');
        },
        onError: (e) => setError(e.message),
      },
    );
  };

  return (
    <Sheet open={open} onClose={onClose} labelledBy="reschedule-title">
      {step === 'warn' && (
        <div className="flex flex-col">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent">
            <LuPencil className="text-2xl" />
          </div>
          <h2 id="reschedule-title" className="mb-2.5 text-2xl font-bold">
            Pārcelt var tikai vienu reizi
          </h2>
          <p className="text-base text-white/65">
            Pēc apstiprināšanas jauno laiku vēl 5 minūtes vari labot. Pēc tam rezervāciju vairs nevarēs
            mainīt.
          </p>
          <ul className="mt-5 rounded-xl bg-white/5 px-3.5 py-1 text-sm">
            <li className="flex items-center gap-3 border-b border-white/10 py-2.5">
              <LuClock className="shrink-0 text-alternate" />
              <span>
                Tāds pats ilgums: <b className="font-semibold">{minutesLabel(length)}</b>
              </span>
            </li>
            <li className="flex items-center gap-3 border-b border-white/10 py-2.5">
              <LuCalendar className="shrink-0 text-alternate" />
              <span>Jebkurš brīvs laiks nākamajās 90 dienās</span>
            </li>
            <li className="flex items-center gap-3 py-2.5">
              <LuLock className="shrink-0 text-alternate" />
              <span>Mainīt var līdz 6 h pirms sākuma</span>
            </li>
          </ul>
          <button
            type="button"
            onClick={() => setStep('pick')}
            className="mt-6 h-[52px] rounded-lg bg-accent font-medium uppercase text-background"
          >
            Saprotu, izvēlēties laiku
          </button>
          <button type="button" onClick={onClose} className="mt-3.5 text-sm text-alternate underline underline-offset-4">
            Nepārcelt
          </button>
        </div>
      )}

      {step === 'pick' && (
        <div className="flex flex-col">
          <div className="flex items-center justify-between">
            <h2 id="reschedule-title" className="text-[22px] font-bold">
              Jauns laiks
            </h2>
            <span className="text-xs font-semibold uppercase tracking-wide text-alternate">
              {minutesLabel(length)}
            </span>
          </div>
          <div className="mt-3.5 rounded-xl bg-white/5 px-3.5 py-1 text-sm">
            <div className="flex items-center gap-3 border-b border-white/10 py-2">
              <span className="w-9 text-[11px] font-semibold uppercase text-alternate">Bija</span>
              <span className="text-white/50 line-through">
                {longDay(currentDay)} · {appointment.start} - {appointment.end}
              </span>
            </div>
            <div className="flex items-center gap-3 py-2">
              <span className="w-9 text-[11px] font-semibold uppercase text-accent">Būs</span>
              <span className="font-semibold">
                {time ? `${longDay(day)} · ${time} - ${endTime}` : 'izvēlies laiku'}
              </span>
            </div>
          </div>

          <div className="mb-2 mt-4 flex items-center justify-between text-sm text-alternate">
            <span>Diena</span>
            <span className="text-xs font-semibold text-foreground">{monthName(day)}</span>
          </div>
          <DayStrip value={day} onChange={setDay} isFull={(d) => fullDays.has(d)} days={days} />

          <div className="-mx-3.5 mt-3">
            <DayAvailability availability={others} date={day} time={time} duration={length} />
          </div>

          <span className="mb-2 mt-3 text-sm text-alternate">Laiks</span>
          {slots.length > 0 ? (
            <div ref={timeRef} className="scrollbar-hide -mx-5 flex gap-1.5 overflow-x-auto px-5">
              {slots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  data-selected={time === slot}
                  onClick={() => setTime(slot)}
                  className={`shrink-0 rounded-lg px-3 py-2 text-xs font-medium ${
                    time === slot ? 'bg-accent text-background' : 'bg-white/5 text-foreground active:bg-white/10'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          ) : (
            <p className="py-1 text-sm text-white/30">Šajā dienā nav brīva laika</p>
          )}

          {error && <p className="mt-3 text-sm text-accent">{error}</p>}

          <button
            type="button"
            onClick={submit}
            disabled={!time || isPending}
            className="mt-6 h-[52px] rounded-lg bg-accent font-medium uppercase text-background disabled:opacity-40"
          >
            {isPending
              ? 'Pārceļ...'
              : time
                ? `Pārcelt uz ${weekdayShort(day).toLowerCase()}, ${shortDate(day)} ${time}`
                : 'Izvēlies laiku'}
          </button>
          <button
            type="button"
            onClick={() => setStep('warn')}
            className="mt-3.5 text-sm text-alternate underline underline-offset-4"
          >
            Atpakaļ
          </button>
        </div>
      )}

      {step === 'done' && result && (
        <div className="flex flex-col">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#34c759]/15 text-[#34c759]">
            <LuCheck className="text-2xl" />
          </div>
          <h2 id="reschedule-title" className="mb-2.5 text-2xl font-bold">
            Rezervācija pārcelta
          </h2>
          <p className="text-base text-white/65">
            {longDay(day)}, {result.start} - {result.end}. 5 minūtes vari to vēl labot. Ieejas kods
            nemainās.
          </p>
          {result.add_to_calendar && (
            <a
              href={result.add_to_calendar}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex h-[52px] items-center justify-center rounded-lg bg-white/5 font-medium"
            >
              Pievienot kalendāram
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className="mt-3 h-[52px] rounded-lg bg-accent font-medium uppercase text-background"
          >
            Labi
          </button>
        </div>
      )}
    </Sheet>
  );
};

export default RescheduleSheet;
