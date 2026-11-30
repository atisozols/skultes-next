'use client';

import { format } from 'date-fns';
import { LuCheck, LuMail, LuTriangleAlert, LuX } from 'react-icons/lu';
import Loader from '../ui/Loader';
import { useJoinClub } from '@/hooks/queries/useClub';

const SHOWN = [
  ['Vārds un uzvārda pirmais burts', true],
  ['Apmeklējumu skaits un vieta reitingā', true],
  ['Kurās dienās un cikos trenējies', false],
  ['Tava komanda un abonements', false],
];

// Neighbours are drawn as solid placeholder pills (no names, no numbers):
// the member sees where they would land without seeing anyone else.
const Row = ({ rank, name, visits, me }) => (
  <div className={`flex items-center gap-3 px-4 py-3 ${me ? '' : 'opacity-40'}`} aria-hidden={!me}>
    <span className="w-6 text-sm font-semibold tabular-nums text-alternate">{rank}.</span>
    {me ? (
      <>
        <span className="flex flex-1 items-center gap-1.5 font-medium">
          {name}
          <span className="rounded-full bg-accent px-2 text-[11px] font-bold uppercase leading-4 text-background">Tu</span>
        </span>
        <span className="text-lg font-bold tabular-nums">{visits}</span>
      </>
    ) : (
      <>
        <span className="flex flex-1 items-center">
          <span className="h-2.5 w-[92px] rounded-full bg-white/20" />
        </span>
        <span className="h-3 w-5 rounded-full bg-white/20" />
      </>
    )}
  </div>
);

/** Opt-in screen for the club ranking. Nobody appears until they agree. */
export const ClubConsent = ({ displayName, onLater }) => {
  const join = useJoinClub();
  return (
    <div className="flex flex-col gap-3.5 px-5 py-3.5">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold">Salīdzini sevi ar visu klubu</h2>
        <p className="text-alternate">
          Kluba reitingā redzami tikai biedri, kuri paši izvēlējušies piedalīties. To redz arī tikai tie, kuri piedalās.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl bg-container">
        <p className="flex justify-between px-4 pt-4 text-xs font-semibold uppercase tracking-wide text-alternate">
          Tava vieta reitingā <span>30 dienas</span>
        </p>
        <Row rank={10} />
        <div className="border-y border-white/15 bg-white/[0.03]">
          <Row rank={11} name={displayName || 'Tu'} visits={10} me />
        </div>
        <Row rank={12} />
        <p className="px-4 pb-4 pt-1 text-xs text-alternate">Pārējos biedrus redzēsi pēc pievienošanās.</p>
      </div>

      <div className="flex flex-col gap-2 rounded-xl bg-container p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-alternate">Kas tiek rādīts</p>
        {SHOWN.map(([label, shown]) => (
          <p key={label} className="flex items-center justify-between gap-3 text-sm">
            <span>{label}</span>
            <span className={`flex shrink-0 items-center gap-1 text-xs font-medium ${shown ? 'text-success' : 'text-alternate'}`}>
              {shown ? <LuCheck aria-hidden /> : <LuX aria-hidden />}
              {shown ? 'Redzams' : 'Netiek rādīts'}
            </span>
          </p>
        ))}
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-white/10 p-4">
        <LuMail className="mt-0.5 shrink-0 text-lg text-alternate" aria-hidden />
        <p className="text-sm text-alternate">
          <span className="font-semibold text-foreground">Katru pirmdienu saņemsi e-pastu.</span> Nedēļas kopsavilkums ar Tavu
          vietu reitingā. No e-pastiem vari atteikties jebkurā brīdī.
        </p>
      </div>
      <div className="flex items-start gap-3 rounded-xl border border-[var(--warning-border)] p-4">
        <LuTriangleAlert className="mt-0.5 shrink-0 text-lg text-warning" aria-hidden />
        <p className="text-sm text-alternate">
          <span className="font-semibold text-foreground">Pamest var jebkurā brīdī.</span> Tavs vārds uzreiz pazūd no reitinga,
          bet atkārtoti pievienoties varēsi tikai pēc 30 dienām.
        </p>
      </div>

      {join.isError && <p className="text-sm text-error">{join.error.message}</p>}
      <div className="flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => join.mutate()}
          disabled={join.isPending}
          className="flex h-12 items-center justify-center rounded-lg bg-accent font-medium uppercase text-background transition-transform duration-150 active:scale-[0.97]"
        >
          {join.isPending ? <Loader /> : 'Piedalīties'}
        </button>
        <button type="button" onClick={onLater} className="h-12 font-medium text-alternate">
          Ne tagad
        </button>
      </div>
    </div>
  );
};

/** Shown during the 30-day pause after leaving the club ranking. */
export const ClubLocked = ({ lockedUntil }) => {
  const until = new Date(lockedUntil);
  const left = Math.max(1, Math.ceil((until - new Date()) / 86400000));
  return (
    <div className="flex flex-col gap-3.5 px-5 py-3.5">
      <h2 className="text-2xl font-bold">Tu pameti kluba reitingu</h2>
      <p className="text-alternate">Tavs vārds vairs nav redzams citiem. Tava komanda turpina darboties kā līdz šim.</p>
      <div className="flex flex-col gap-1 rounded-xl bg-container p-5">
        <span className="text-sm text-alternate">Atgriezties varēsi pēc</span>
        <span className="text-5xl font-bold tabular-nums">
          {left} <span className="text-lg font-medium text-alternate">{left % 10 === 1 && left % 100 !== 11 ? 'dienas' : 'dienām'}</span>
        </span>
        <span className="pt-2 text-sm text-alternate">Pieejams no {format(until, 'dd.MM.yyyy')}.</span>
      </div>
      <button type="button" disabled className="h-12 rounded-lg bg-white/5 font-medium uppercase text-alternate">
        Piedalīties
      </button>
    </div>
  );
};
