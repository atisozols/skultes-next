'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { LuArrowDown, LuArrowUp, LuInfo } from 'react-icons/lu';
import SegmentedTabs from './SegmentedTabs';
import ScoreInfoSheet from './ScoreInfoSheet';
import Sheet from '../ui/Sheet';
import Loader from '../ui/Loader';
import { useClubRanking, useLeaveClub } from '@/hooks/queries/useClub';
import { EASE_OUT_EXPO } from '@/lib/motion';
import { isOne } from '@/lib/plural';

const PERIODS = [
  { value: 'd30', label: '30 dienas' },
  { value: 'year', label: 'Gads' },
  { value: 'all', label: 'Visu laiku' },
];

const fmt1 = (x) => Number(x).toFixed(1);

const RankList = ({ rows, reduce, startIndex = 0 }) =>
  rows.map((r, i) => {
    const prev = rows[i - 1];
    const newPlace = !prev || prev.rank !== r.rank;
    return (
      <motion.li
        key={r.id}
        className={`flex items-center gap-3 px-5 py-3 ${r.isMe ? 'bg-white/[0.04]' : ''}`}
        style={i === 0 ? undefined : { borderTop: newPlace ? '1px solid rgba(255,255,255,0.14)' : '0.5px solid #212121' }}
        initial={reduce ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: reduce ? 0 : Math.min(i + startIndex, 12) * 0.025, ease: EASE_OUT_EXPO }}
      >
        <span className="w-7 text-sm font-semibold tabular-nums text-alternate">{newPlace ? `${r.rank}.` : ''}</span>
        <span className="flex min-w-0 flex-1 items-center gap-1.5">
          <span className="truncate font-medium">{r.name}</span>
          {r.isMe && <span className="rounded-full bg-accent px-2 text-[11px] font-bold uppercase leading-4 text-background">Tu</span>}
        </span>
        <span className="text-lg font-bold tabular-nums">{r.visits}</span>
      </motion.li>
    );
  });

/** Club ranking for participants: own place, top 10, window around you, team top 5. */
const ClubRanking = ({ inTeam }) => {
  const [period, setPeriod] = useState('d30');
  const [full, setFull] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const reduce = useReducedMotion();
  const { data, isLoading } = useClubRanking(period, { full });
  const leave = useLeaveClub();

  const change = data?.me?.change;
  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-1 px-5 pt-3.5">
        <p className="text-xs font-semibold uppercase tracking-wide text-alternate">Kluba kopiena</p>
        <h1 className="text-3xl font-bold">Kluba reitings</h1>
      </div>
      <div className="flex flex-col gap-2 px-5 py-3.5">
        <SegmentedTabs
          id="club-period"
          label="Periods"
          tabs={PERIODS}
          value={period}
          onChange={(p) => {
            setPeriod(p);
            setFull(false);
          }}
        />
        {data?.range && (
          <p className="text-center text-xs text-alternate">
            {data.range.from} - {data.range.to}
          </p>
        )}
      </div>

      {isLoading && !data ? (
        <div className="flex h-40 items-center justify-center">
          <Loader />
        </div>
      ) : (
        data && (
          <>
            <section className="px-5 py-3.5">
              <div className="flex items-center justify-between gap-3 rounded-xl bg-container p-5">
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm text-alternate">Tava vieta</span>
                  {data.me.rank ? (
                    <span className="text-5xl font-bold tabular-nums tracking-tight">
                      {data.me.rank}. <span className="text-lg font-medium text-alternate">no {data.total}</span>
                    </span>
                  ) : (
                    <span className="pt-1 text-sm text-alternate">Šajā periodā vēl nav apmeklējumu.</span>
                  )}
                  <span className="text-sm text-alternate">
                    {data.me.visits} {isOne(data.me.visits) ? 'apmeklējums' : 'apmeklējumi'}
                  </span>
                </div>
                {change ? (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-semibold"
                    style={change > 0 ? { backgroundColor: '#0a2a14', color: '#34c759' } : { backgroundColor: '#2c2c2e', color: '#a0a0a0' }}
                  >
                    {change > 0 ? <LuArrowUp aria-hidden /> : <LuArrowDown aria-hidden />}
                    {Math.abs(change)} {isOne(Math.abs(change)) ? 'vieta' : 'vietas'}
                  </span>
                ) : null}
              </div>
            </section>

            <section className="flex flex-col gap-3.5 px-5 py-3.5">
              <h2 className="text-lg font-bold">Aktīvākie biedri</h2>
              {data.top.length ? (
                <ol className="overflow-hidden rounded-xl bg-container">
                  <RankList rows={data.top} reduce={reduce} />
                  {data.around.length > 0 && (
                    <>
                      {data.gap && (
                        <li aria-hidden className="border-t border-white/15 py-1 text-center text-alternate">
                          ···
                        </li>
                      )}
                      <RankList rows={data.around} reduce={reduce} startIndex={data.top.length} />
                    </>
                  )}
                </ol>
              ) : (
                <p className="rounded-xl bg-container p-5 text-sm text-alternate">Šajā periodā vēl neviens nav bijis klubā.</p>
              )}
              {data.hasMore && (
                <button
                  type="button"
                  onClick={() => setFull(true)}
                  className="h-12 rounded-lg bg-white/5 font-medium transition-transform duration-150 active:scale-[0.97]"
                >
                  Rādīt visu reitingu
                </button>
              )}
            </section>

            {period === 'd30' && inTeam && data.teams && data.teams.teams.length > 0 && (
              <section className="flex flex-col gap-3.5 px-5 py-3.5">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-lg font-bold">Komandu top 5</h2>
                  <button type="button" onClick={() => setInfoOpen(true)} className="flex min-h-11 items-center gap-1.5 text-sm text-alternate">
                    <LuInfo aria-hidden /> Kā tiek vērtēts?
                  </button>
                </div>
                <ol className="overflow-hidden rounded-xl bg-container">
                  {data.teams.teams.map((t, i) => {
                    const mine = t.id === data.teams.myTeamId;
                    return (
                      <li
                        key={t.id}
                        className={`flex items-center gap-3 px-5 py-3 ${mine ? 'bg-white/[0.04]' : ''}`}
                        style={i ? { borderTop: '1px solid rgba(255,255,255,0.14)' } : undefined}
                      >
                        <span className="w-7 text-sm font-semibold tabular-nums text-alternate">{t.rank}.</span>
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="flex items-center gap-1.5 truncate font-medium">
                            {t.name}
                            {mine && <span className="rounded-full bg-accent px-2 text-[11px] font-bold uppercase leading-4 text-background">Jūs</span>}
                          </span>
                          <span className="text-xs text-alternate">
                            {t.size} dalībn. · vidēji {fmt1(t.avg)}
                          </span>
                        </span>
                        <span className="text-lg font-bold tabular-nums">{fmt1(t.score)}</span>
                      </li>
                    );
                  })}
                </ol>
              </section>
            )}

            <div className="flex flex-col items-center gap-1 px-5 pb-6 pt-2">
              <button type="button" onClick={() => setLeaveOpen(true)} className="min-h-11 rounded-lg px-3 text-sm font-medium text-accent">
                Pamest reitingu
              </button>
            </div>
          </>
        )
      )}

      <ScoreInfoSheet open={infoOpen} onClose={() => setInfoOpen(false)} />

      <Sheet open={leaveOpen} onClose={() => setLeaveOpen(false)} labelledBy="leave-club-title">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <h2 id="leave-club-title" className="text-xl font-bold">
              Pamest kluba reitingu?
            </h2>
            <p className="text-sm text-alternate">Tava komanda un tās reitings paliek kā bijis.</p>
          </div>
          <ul className="flex flex-col gap-2 text-sm">
            <li>Tavs vārds uzreiz pazudīs no reitinga, un Tu vairs neredzēsi citus</li>
            <li>Nedēļas e-pastā vairs nebūs Tavas vietas klubā</li>
            <li>Atgriezties varēsi pēc 30 dienām</li>
          </ul>
          {leave.isError && <p className="text-sm text-error">{leave.error.message}</p>}
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => setLeaveOpen(false)}
              className="h-12 rounded-lg bg-white/5 font-medium uppercase transition-transform duration-150 active:scale-[0.97]"
            >
              Palikt reitingā
            </button>
            <button
              type="button"
              onClick={() => leave.mutate(undefined, { onSuccess: () => setLeaveOpen(false) })}
              className="flex h-12 items-center justify-center font-medium text-accent"
            >
              {leave.isPending ? <Loader /> : 'Pamest reitingu'}
            </button>
          </div>
        </div>
      </Sheet>
    </div>
  );
};

export default ClubRanking;
