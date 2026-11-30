'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import TeamsIntro from './TeamsIntro';
import MyTeam from './MyTeam';
import JoinOrCreate from './JoinOrCreate';
import { ClubConsent, ClubLocked } from './ClubConsent';
import ClubRanking from './ClubRanking';
import Loader from '../ui/Loader';
import { useMarkIntroSeen, useMyTeam } from '@/hooks/queries/useTeams';
import { useClubStatus } from '@/hooks/queries/useClub';
import { EASE_OUT_EXPO } from '@/lib/motion';

const VIEWS = [
  { value: 'team', label: 'Mana komanda' },
  { value: 'club', label: 'Kluba kopiena' },
];

/** Frosted two-way switch that floats above the bottom nav. */
const ViewSwitch = ({ value, onChange }) => (
  <div className="pointer-events-none fixed bottom-[98px] left-1/2 z-[45] w-full max-w-2xl -translate-x-1/2 px-5 pb-3 pt-4">
    <nav
      aria-label="Komandas skats"
      className="pointer-events-auto relative grid grid-cols-2 rounded-full p-1"
      style={{
        backgroundColor: 'rgba(28,28,30,0.7)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '0.5px solid rgba(255,255,255,0.1)',
      }}
    >
      {VIEWS.map((v) => {
        const active = v.value === value;
        return (
          <button
            key={v.value}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => onChange(v.value)}
            className={`relative py-2.5 text-sm transition-colors duration-200 ${active ? 'font-semibold text-white' : 'font-medium text-alternate'}`}
          >
            {active && (
              <motion.span
                layoutId="teams-view-pill"
                className="absolute inset-0 rounded-full"
                style={{ backgroundColor: 'rgba(255,255,255,0.12)' }}
                transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
              />
            )}
            <span className="relative">{v.label}</span>
          </button>
        );
      })}
    </nav>
  </div>
);

const Centered = () => (
  <div className="flex h-60 items-center justify-center">
    <Loader />
  </div>
);

const ClubTab = ({ inTeam, onLater }) => {
  const { data, isLoading } = useClubStatus();
  if (isLoading || !data) return <Centered />;
  if (data.optedIn) return <ClubRanking inTeam={inTeam} />;
  if (data.lockedUntil && new Date(data.lockedUntil) > new Date()) return <ClubLocked lockedUntil={data.lockedUntil} />;
  return <ClubConsent displayName={data.displayName} onLater={onLater} />;
};

/**
 * The Komanda tab: the member's team and the club ranking. Lives in an
 * overlay above Pārskats so the overview keeps its scroll position.
 */
const TeamsView = ({ onExit }) => {
  const [view, setView] = useState('team');
  // Decided once, from the first load: reaching step 4 marks the intro as
  // seen on the server, and the refetch must not pull the dialog away
  // before the member taps "Izveidot vai pievienoties".
  const [showIntro, setShowIntro] = useState(null);
  const reduce = useReducedMotion();
  const { data, isLoading } = useMyTeam();
  const markSeen = useMarkIntroSeen();

  useEffect(() => {
    if (data && showIntro === null) setShowIntro(!data.introSeen);
  }, [data, showIntro]);

  if (isLoading || !data) return <Centered />;

  if (showIntro ?? !data.introSeen) {
    return (
      <TeamsIntro
        onSeen={() => markSeen.mutate()}
        onFinish={() => setShowIntro(false)}
        onLater={() => {
          setShowIntro(false);
          onExit?.();
        }}
      />
    );
  }

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={view}
          className="pb-[190px] pt-[calc(max(env(safe-area-inset-top),12px)+24px)]"
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: view === 'club' ? 16 : -16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: view === 'club' ? -16 : 16 }}
          transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
        >
          {view === 'team' ? (
            data.team ? (
              <MyTeam team={data.team} />
            ) : (
              <JoinOrCreate />
            )
          ) : (
            <ClubTab inTeam={Boolean(data.team)} onLater={() => setView('team')} />
          )}
        </motion.div>
      </AnimatePresence>
      <ViewSwitch value={view} onChange={setView} />
    </>
  );
};

export default TeamsView;
