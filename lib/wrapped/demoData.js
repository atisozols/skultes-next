// Ozols Wrapped 2026 — sample data for the /preview/wrapped demo.
// Each step is one story card; each variant is one possible outcome of that card.
// The real feature will build the same props per member from the API.

const DAYS = ['Pirmdiena', 'Otrdiena', 'Trešdiena', 'Ceturtdiena', 'Piektdiena', 'Sestdiena', 'Svētdiena'];
const DAYS_LOC = ['Pirmdienās', 'Otrdienās', 'Trešdienās', 'Ceturtdienās', 'Piektdienās', 'Sestdienās', 'Svētdienās'];

// Deterministic pseudo-random numbers so the demo image is the same on every load.
const rng = (seed) => {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
};

// 2026 as 53 ISO weeks × 7 days (1 Jan is a Thursday): null outside the year,
// true on visit days. Low counts start late in the year.
const yearDays = (n, seed) => {
  const r = rng(seed);
  const start = n > 60 ? 0 : 150 + Math.floor(r() * 150);
  const pool = [];
  for (let d = 3 + start; d < 3 + 360; d += 1) pool.push(d);
  const days = Array.from({ length: 371 }, (_, i) => (i < 3 || i >= 368 ? null : false));
  for (let i = 0; i < Math.min(n, pool.length); i += 1) {
    const j = i + Math.floor(r() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
    days[pool[i]] = true;
  }
  return days;
};

// Arrival counts per hour 04..23 around a peak.
const hourHist = (peak, total, spread, seed) => {
  const r = rng(seed);
  const hist = {};
  for (let i = 0; i < total; i += 1) {
    const g = (r() + r() + r() - 1.5) * 2 * spread;
    const h = Math.min(23, Math.max(4, Math.round(peak + g)));
    hist[h] = (hist[h] || 0) + 1;
  }
  hist[peak] = Math.max(...Object.values(hist)) + 3;
  return hist;
};

const visits = (n, line) => ({ type: 'visits', n, line, days: yearDays(n, n * 7 + 3) });

const hour = (h, total, spread) => {
  const hist = total === 1 ? { [h]: 1 } : hourHist(h, total, spread, h * 13);
  const sum = Object.values(hist).reduce((a, b) => a + b, 0);
  return { type: 'hour', hour: h, count: hist[h], total: sum, hist };
};

const day = (fav, counts, title, line) => ({ type: 'day', fav, counts, title, line });

const singleDay = (i) => {
  const peak = [14, 11, 16, 13, 12, 9, 7][i];
  const counts = [9, 8, 10, 9, 6, 3, 2].map((c) => Math.min(c, peak - 2));
  counts[i] = peak;
  return day([i], counts, DAYS[i], `${DAYS_LOC[i]} tu biji ${peak} ${peak % 10 === 1 && peak % 100 !== 11 ? 'reizi' : 'reizes'}.`);
};

const privateHall = (hours, months) => ({ type: 'private', hours, months });

export const STEPS = [
  {
    key: 'visits',
    label: 'Apmeklējumi',
    variants: [
      { id: '1', label: '1', props: visits(1, 'Pirmais solis ir sperts. Gaidīsim tevi atkal.') },
      { id: '7', label: '2–19', props: visits(7, 'Labs sākums. Katrs apmeklējums skaitās.') },
      { id: '41', label: '20–79', props: visits(41, 'Gandrīz katru nedēļu. Stabili.') },
      { id: '128', label: '80+', props: visits(128, 'Vidēji 2.6 reizes nedēļā. Tas ir nopietni.') },
    ],
  },
  {
    key: 'hour',
    label: 'Stunda',
    variants: [
      { id: '07', label: 'Rīts', props: hour(7, 40, 1.6) },
      { id: '13', label: 'Diena', props: hour(13, 52, 2.2) },
      { id: '18', label: 'Vakars', props: hour(18, 86, 1.4) },
      { id: '19-1', label: '1 apm.', props: hour(19, 1, 0) },
    ],
  },
  {
    key: 'day',
    label: 'Diena',
    variants: [
      ...DAYS.map((d, i) => ({ id: String(i + 1), label: d.slice(0, 3) + '.', props: singleDay(i) })),
      { id: 'tie', label: 'Divas', props: day([1, 3], [6, 9, 7, 9, 5, 2, 1], 'Otrdiena un ceturtdiena', 'Abās dienās pa 9 reizēm.') },
      { id: 'none', label: 'Jebkura', props: day([], [3, 3, 3, 2, 3, 1, 1], 'Jebkura diena', 'Tev der jebkura nedēļas diena.') },
    ],
  },
  {
    key: 'private',
    label: 'Privātā zāle',
    variants: [
      { id: '13.5', label: '13.5 h', props: privateHall(13.5, [0, 0, 1.5, 2, 1, 0, 0, 0, 2.5, 3, 2, 1.5]) },
      { id: '1', label: '1 h', props: privateHall(1, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0]) },
      { id: '179.75', label: '179.75 h', props: privateHall(179.75, [3, 4, 5, 4.5, 3, 2, 1, 2, 5, 6, 5.5, 5]) },
    ],
  },
  {
    key: 'club',
    label: 'Klubs',
    variants: [
      {
        id: '2026',
        label: '2026',
        props: {
          type: 'club',
          total: '33 036',
          rows: [
            ['Cilvēki', '1 445'],
            ['Jauni šogad', '841'],
            ['Rosīgākā diena', '26. februāris'],
            ['Rosīgākais laiks', 'Darbdienās 17–20'],
            ['Mierīgākais laiks', 'Darbdienās 10–14'],
          ],
        },
      },
    ],
  },
];

export const findVariant = (card, variant) => {
  const step = STEPS.find((s) => s.key === card);
  if (!step) return null;
  return (step.variants.find((v) => v.id === variant) || step.variants[0]).props;
};
