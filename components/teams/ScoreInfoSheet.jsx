'use client';

import Sheet from '../ui/Sheet';
import { useScoreInfo } from '@/hooks/queries/useClub';

const K = 4;
const score = (n, avg, club) => (n * avg + K * club) / (n + K);
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);

// Real members as filled dots, the 4 virtual members as hollow ones.
const Dots = ({ n }) => (
  <span className="flex flex-wrap gap-1.5" aria-hidden>
    {Array.from({ length: n }).map((_, i) => (
      <span key={`m${i}`} className="h-3 w-3 rounded-full bg-accent" />
    ))}
    {Array.from({ length: K }).map((_, i) => (
      <span key={`v${i}`} className="h-3 w-3 rounded-full border border-white/40" />
    ))}
  </span>
);

const EXAMPLES = [
  { name: 'Brāļi', n: 2, avg: 13.0 },
  { name: 'Rīta ekipāža', n: 7, avg: 11.6 },
];

/** "Kā tiek vērtētas komandas?" explainer for the team top 5. */
const ScoreInfoSheet = ({ open, onClose }) => {
  const { data } = useScoreInfo(open);
  const club = data?.clubAvg ?? 7.5;

  return (
    <Sheet open={open} onClose={onClose} labelledBy="score-info-title">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h2 id="score-info-title" className="text-xl font-bold">
            Kā tiek vērtētas komandas?
          </h2>
          <p className="text-sm text-alternate">
            Rezultāts ir apmeklējumi uz vienu dalībnieku pēdējās 30 dienās. Lielākām komandām ir lielāks svars, jo visiem
            astoņiem nākt regulāri ir grūtāk nekā diviem.
          </p>
        </div>

        <ol className="flex flex-col gap-3">
          {[
            'Saskaitām komandas apmeklējumus un dalām ar dalībnieku skaitu.',
            `Katrai komandai pieskaitām 4 papildu dalībniekus ar kluba vidējo pēdējās 30 dienās. Šobrīd tas ir ${f1(club)}.`,
            'Mazā komandā tie maina vairāk, tāpēc tai jābūt daudz aktīvākai, lai apsteigtu lielu.',
          ].map((t, i) => (
            <li key={i} className="flex gap-3 text-sm">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/5 text-xs font-bold">{i + 1}</span>
              <span>{t}</span>
            </li>
          ))}
        </ol>

        <div className="flex flex-col gap-3 rounded-xl bg-white/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-alternate">Piemērs</p>
          {EXAMPLES.map((e) => (
            <div key={e.name} className="flex items-center gap-3">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="font-medium">{e.name}</span>
                <span className="text-xs text-alternate">
                  {e.n} dalībnieki · vidēji {f1(e.avg)}
                </span>
                <Dots n={e.n} />
              </div>
              <span className="text-2xl font-bold tabular-nums">{f1(score(e.n, e.avg, club))}</span>
            </div>
          ))}
          <p className="text-xs text-alternate">Zemāks vidējais, bet augstāks rezultāts: 7 cilvēki nāk regulāri.</p>
          <p className="flex items-center gap-4 text-xs text-alternate">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-accent" /> dalībnieks
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border border-white/40" /> kluba vidējais
            </span>
          </p>
        </div>

        <p className="text-xs text-alternate">
          Kluba vidējo pārrēķinām katru dienu no visiem biedriem, kuri pēdējās 30 dienās bijuši klubā vismaz reizi.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="h-12 rounded-lg bg-accent font-medium uppercase text-background transition-transform duration-150 active:scale-[0.97]"
        >
          Sapratu
        </button>
      </div>
    </Sheet>
  );
};

export default ScoreInfoSheet;
