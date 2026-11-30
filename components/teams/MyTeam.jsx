'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { LuCheck, LuCopy, LuSettings, LuUsers } from 'react-icons/lu';
import moment from 'moment-timezone';
import SegmentedTabs from './SegmentedTabs';
import DeltaPill from './DeltaPill';
import TeamAdminSheet from './TeamAdminSheet';
import Sheet from '../ui/Sheet';
import Loader from '../ui/Loader';
import { useLeaveTeam, useTeamRanking } from '@/hooks/queries/useTeams';
import { EASE_OUT_EXPO } from '@/lib/motion';
import { isOne, plural } from '@/lib/plural';

const PERIODS = [
  { value: 'week', label: 'Nedēļa' },
  { value: 'month', label: 'Mēnesis' },
  { value: 'all', label: 'Visu laiku' },
];

const MONTHS_LOC = ['janvārī', 'februārī', 'martā', 'aprīlī', 'maijā', 'jūnijā', 'jūlijā', 'augustā', 'septembrī', 'oktobrī', 'novembrī', 'decembrī'];
const DAYS_GEN = ['pirmdienai', 'otrdienai', 'trešdienai', 'ceturtdienai', 'piektdienai', 'sestdienai', 'svētdienai'];

function periodCopy(period) {
  const now = moment.tz('Europe/Riga');
  if (period === 'week')
    return {
      label: 'Apmeklējumi šonedēļ',
      cur: 'Šonedēļ',
      prev: 'Iepr. nedēļa',
      note: `Salīdzinot ar iepriekšējo nedēļu līdz ${DAYS_GEN[now.isoWeekday() - 1]}`,
      empty: 'Šonedēļ vēl neviens nav bijis klubā.',
    };
  if (period === 'month')
    return {
      label: `Apmeklējumi ${MONTHS_LOC[now.month()]}`,
      cur: 'Šomēnes',
      prev: 'Iepr. mēnesis',
      note: `Salīdzinot ar iepriekšējo mēnesi līdz ${now.date()}. datumam`,
      empty: 'Šomēnes vēl neviens nav bijis klubā.',
    };
  return { label: 'Apmeklējumi kopā', note: 'Kopš komandas dalībnieki trenējas Ozolā', empty: 'Vēl nav apmeklējumu.' };
}

const Bar = ({ scale, color, reduce }) => (
  <span className="relative block h-[3px] flex-1 overflow-hidden rounded-full bg-white/10">
    <motion.span
      className="absolute inset-0 origin-left rounded-full"
      style={{ backgroundColor: color }}
      initial={reduce ? false : { scaleX: 0 }}
      animate={{ scaleX: scale }}
      transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
    />
  </span>
);

/** The member's team: header with code, period summary, ranking. */
const MyTeam = ({ team }) => {
  const [period, setPeriod] = useState('week');
  const [copied, setCopied] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const reduce = useReducedMotion();
  const { data, isLoading } = useTeamRanking(period);
  const leave = useLeaveTeam();
  const copy = periodCopy(period);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(team.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked: the code is visible anyway */
    }
  };

  const max = data ? Math.max(1, data.total, data.prevTotal || 0) : 1;
  const topVisits = data?.rows?.[0]?.visits || 1;

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-3 px-5 pb-2 pt-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-alternate">Tava komanda</p>
            <h1 className="truncate text-3xl font-bold">{team.name}</h1>
            <p className="flex items-center gap-1.5 text-sm text-alternate">
              <LuUsers aria-hidden /> {plural(team.memberCount, 'dalībnieks', 'dalībnieki')}
            </p>
          </div>
          {team.isAdmin && (
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              aria-label="Komandas iestatījumi"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/5 transition-transform duration-150 active:scale-[0.97]"
            >
              <LuSettings className="text-xl" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={copyCode}
          aria-label={`Kopēt komandas kodu ${team.code}`}
          className="inline-flex min-h-9 items-center gap-2 self-start rounded-full bg-white/5 px-3.5 py-2 text-sm transition-transform duration-150 active:scale-[0.97]"
        >
          <span className="font-mono tracking-[0.2em]">{team.code}</span>
          {copied ? <LuCheck className="text-success" aria-hidden /> : <LuCopy className="text-alternate" aria-hidden />}
          <span className="sr-only" aria-live="polite">
            {copied ? 'Nokopēts' : ''}
          </span>
        </button>
      </div>

      <div className="px-5 py-3.5">
        <SegmentedTabs id="team-period" label="Periods" tabs={PERIODS} value={period} onChange={setPeriod} />
      </div>

      <section className="px-5 py-3.5">
        <div className="flex flex-col gap-4 rounded-xl bg-container p-5">
          {isLoading && !data ? (
            <div className="flex h-28 items-center justify-center">
              <Loader />
            </div>
          ) : (
            data && (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm text-alternate">{copy.label}</span>
                    <span className="text-5xl font-bold tabular-nums tracking-tight">{data.total}</span>
                  </div>
                  {data.change !== null && <DeltaPill abs={data.change} pct={data.changePct} />}
                </div>

                {data.prevTotal !== null ? (
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center gap-3">
                      <span className="w-[84px] text-xs font-medium">{copy.cur}</span>
                      <Bar scale={data.total / max} color="#ff2429" reduce={reduce} />
                      <span className="w-7 text-right text-sm font-bold tabular-nums">{data.total}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="w-[84px] text-xs font-medium text-alternate">{copy.prev}</span>
                      <Bar scale={data.prevTotal / max} color="#808080" reduce={reduce} />
                      <span className="w-7 text-right text-sm font-medium tabular-nums text-alternate">{data.prevTotal}</span>
                    </div>
                    <span className="text-xs font-medium text-alternate">{copy.note}</span>
                  </div>
                ) : (
                  <span className="text-sm text-alternate">{copy.note}</span>
                )}

                <div className="flex items-center justify-between border-t border-border pt-3.5 text-sm">
                  <span className="flex items-center gap-2 text-alternate">
                    <LuUsers aria-hidden /> Kopīgi treniņi
                  </span>
                  <span className="flex items-baseline gap-2">
                    {data.prevTrainedTogether !== null && data.prevTrainedTogether !== undefined && (
                      <span className="text-xs tabular-nums text-alternate">iepr. {data.prevTrainedTogether}</span>
                    )}
                    <span className="text-base font-bold tabular-nums">{data.trainedTogether}</span>
                  </span>
                </div>
              </>
            )
          )}
        </div>
      </section>

      <section className="flex flex-col gap-3.5 px-5 py-3.5">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-bold">Reitings</h2>
          {data && <span className="text-sm text-alternate">{plural(data.activeCount, 'aktīvs', 'aktīvi')}</span>}
        </div>
        {data && data.rows.length > 0 ? (
          <ol className="overflow-hidden rounded-xl bg-container">
            {data.rows.map((r, i) => {
              const newPlace = i === 0 || data.rows[i - 1].rank !== r.rank;
              return (
                <motion.li
                  key={`${period}-${r.id}`}
                  className="flex items-center gap-3 px-5 py-3.5"
                  style={i === 0 ? undefined : { borderTop: newPlace ? '1px solid rgba(255,255,255,0.14)' : '0.5px solid #212121' }}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: reduce ? 0 : i * 0.03, ease: EASE_OUT_EXPO }}
                >
                  <span className="w-[22px] text-sm font-semibold tabular-nums text-alternate">{newPlace ? r.rank : ''}</span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate font-medium">{r.name}</span>
                      {r.isMe && (
                        <span className="rounded-full bg-accent px-2 text-[11px] font-bold uppercase leading-4 text-background">Tu</span>
                      )}
                    </span>
                    <Bar scale={r.visits / topVisits} color="#ff2429" reduce={reduce} />
                  </div>
                  <span className="min-w-8 text-right text-lg font-bold tabular-nums">{r.visits}</span>
                </motion.li>
              );
            })}
          </ol>
        ) : (
          data && <p className="rounded-xl bg-container p-5 text-sm text-alternate">{copy.empty}</p>
        )}
        {data && data.hiddenCount > 0 && (
          <p className="text-center text-xs font-medium text-alternate">
            {`Vēl ${plural(data.hiddenCount, 'dalībnieks', 'dalībnieki')} šajā periodā ${isOne(data.hiddenCount) ? 'nav bijis' : 'nav bijuši'} klubā`}
          </p>
        )}
        <button
          type="button"
          onClick={() => setLeaveOpen(true)}
          className="min-h-11 self-center rounded-lg px-3 text-sm font-medium text-accent"
        >
          Pamest komandu
        </button>
      </section>

      <TeamAdminSheet open={adminOpen} onClose={() => setAdminOpen(false)} team={team} />

      <Sheet open={leaveOpen} onClose={() => setLeaveOpen(false)} labelledBy="leave-team-title">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <h2 id="leave-team-title" className="text-xl font-bold">
              Pamest komandu?
            </h2>
            <p className="text-sm text-alternate">
              {team.isAdmin && team.memberCount > 1
                ? 'Administratora tiesības pāries dalībniekam, kurš komandā ir visilgāk. Atpakaļ varēsi pievienoties ar kodu.'
                : team.memberCount === 1
                  ? 'Tu esi vienīgais dalībnieks, tāpēc komanda tiks dzēsta.'
                  : 'Tavi apmeklējumi vairs neskaitīsies komandai. Atpakaļ varēsi pievienoties ar kodu.'}
            </p>
          </div>
          {leave.isError && <p className="text-sm text-error">{leave.error.message}</p>}
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => leave.mutate(undefined, { onSuccess: () => setLeaveOpen(false) })}
              className="flex h-12 items-center justify-center rounded-lg bg-accent font-medium uppercase text-background transition-transform duration-150 active:scale-[0.97]"
            >
              {leave.isPending ? <Loader /> : 'Pamest komandu'}
            </button>
            <button type="button" onClick={() => setLeaveOpen(false)} className="h-12 font-medium">
              Palikt
            </button>
          </div>
        </div>
      </Sheet>
    </div>
  );
};

export default MyTeam;
