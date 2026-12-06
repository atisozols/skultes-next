import getCurrentDateInRiga from './getCurrentDateInRiga';

// How far ahead a booking, or a new time for a moved booking, can be.
// The API checks the same limit.
export const MAX_DAYS_AHEAD = 90;

const WEEKDAYS = ['Sv', 'Pr', 'Ot', 'Tr', 'Ce', 'Pk', 'Se'];
const MONTHS = [
  'Janvāris', 'Februāris', 'Marts', 'Aprīlis', 'Maijs', 'Jūnijs',
  'Jūlijs', 'Augusts', 'Septembris', 'Oktobris', 'Novembris', 'Decembris',
];

const asUTC = (day) => new Date(`${day}T12:00:00Z`);

/** ["YYYY-MM-DD", ...] from today (Riga) up to MAX_DAYS_AHEAD days ahead. */
export const bookableDays = () => {
  const start = asUTC(getCurrentDateInRiga());
  return Array.from({ length: MAX_DAYS_AHEAD + 1 }, (_, i) => {
    const d = new Date(start);
    d.setUTCDate(d.getUTCDate() + i);
    return d.toISOString().slice(0, 10);
  });
};

export const weekdayShort = (day) => WEEKDAYS[asUTC(day).getUTCDay()];
export const dayOfMonth = (day) => String(asUTC(day).getUTCDate());
export const monthName = (day) => MONTHS[asUTC(day).getUTCMonth()];

/** "DD.MM.YYYY" (as the API formats booking dates) to "YYYY-MM-DD". */
export const fromApiDate = (value) => {
  const [dd, mm, yyyy] = String(value).split('.');
  return `${yyyy}-${mm}-${dd}`;
};
