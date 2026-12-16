// Ozols Wrapped — turns GET /api/wrapped (skultesapi utilities/wrapped.js) into
// the props of each story card (lib/wrapped/StoryCard.js). All card wording
// lives here.

// The API sends each member's own list (data.cards): 'private' only for
// members with a paid private hall booking this year.
export const CARD_LABELS = { visits: 'Apmeklējumi', hour: 'Stunda', day: 'Diena', private: 'Privātā zāle', club: 'Klubs' };

const DAYS = ['Pirmdiena', 'Otrdiena', 'Trešdiena', 'Ceturtdiena', 'Piektdiena', 'Sestdiena', 'Svētdiena'];
const DAYS_LOC = ['Pirmdienās', 'Otrdienās', 'Trešdienās', 'Ceturtdienās', 'Piektdienās', 'Sestdienās', 'Svētdienās'];
const MONTHS = ['janvāris', 'februāris', 'marts', 'aprīlis', 'maijs', 'jūnijs', 'jūlijs', 'augusts', 'septembris', 'oktobris', 'novembris', 'decembris'];

const isOne = (n) => n % 10 === 1 && n % 100 !== 11;
// 33036 → "33 036" (plain space: the card fonts have no narrow no-break space).
const group = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const decimal = (x) => String(x).replace('.', ',');

function visitsLine({ visits, perWeek, regularity }) {
  if (visits === 1) return 'Pirmais solis ir sperts. Gaidīsim tevi atkal.';
  if (visits < 20) return 'Labs sākums. Katrs apmeklējums skaitās.';
  if (visits < 80) return regularity >= 0.75 ? 'Gandrīz katru nedēļu. Stabili.' : 'Katrs apmeklējums skaitās. Turpini tā.';
  return `Vidēji ${decimal(perWeek)} ${perWeek === 1 ? 'reize' : 'reizes'} nedēļā. Tas ir nopietni.`;
}

function dayCard({ weekdays, favDays }) {
  if (favDays.length === 1) {
    const [i] = favDays;
    const c = weekdays[i];
    return { title: DAYS[i], line: `${DAYS_LOC[i]} tu biji ${c} ${isOne(c) ? 'reizi' : 'reizes'}.` };
  }
  if (favDays.length === 2) {
    const [a, b] = favDays;
    const c = weekdays[a];
    return { title: `${DAYS[a]} un ${DAYS[b].toLowerCase()}`, line: `Abās dienās pa ${c} ${isOne(c) ? 'reizei' : 'reizēm'}.` };
  }
  return { title: 'Jebkura diena', line: 'Tev der jebkura nedēļas diena.' };
}

const dateLv = (iso) => {
  const [, m, d] = iso.split('-').map(Number);
  return `${d}. ${MONTHS[m - 1]}`;
};

/** Props for one card, or null if `key` is unknown or not one of the member's cards. */
export function buildCard(key, { me, club, cards }) {
  if (cards && !cards.includes(key)) return null;
  if (key === 'visits') return { type: 'visits', n: me.visits, line: visitsLine(me), days: me.days };
  if (key === 'hour') return { type: 'hour', hour: me.hour, count: me.hourCount, total: me.visits, hist: me.hist };
  if (key === 'day') return { type: 'day', fav: me.favDays, counts: me.weekdays, ...dayCard(me) };
  if (key === 'private') {
    const p = me.privateHall;
    if (!p) return null;
    return { type: 'private', hours: p.hours, months: p.months };
  }
  if (key === 'club') {
    const rows = [
      ['Cilvēki', group(club.people)],
      ['Jauni šogad', group(club.newcomers)],
    ];
    if (club.busiestDay) rows.push(['Rosīgākā diena', dateLv(club.busiestDay.date)]);
    if (club.busiestHours) rows.push(['Rosīgākais laiks', `Darbdienās ${club.busiestHours.from}–${club.busiestHours.to}`]);
    if (club.quietestHours) rows.push(['Mierīgākais laiks', `Darbdienās ${club.quietestHours.from}–${club.quietestHours.to}`]);
    return { type: 'club', total: group(club.visits), rows };
  }
  return null;
}
