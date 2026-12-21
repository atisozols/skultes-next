'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Sheet from '../ui/Sheet';
import Section from '../ui/Section';
import Loader from '../ui/Loader';
import { useBonuses, useRedeemBonus } from '@/hooks/queries/useBonuses';
import { EASE_OUT_EXPO } from '@/lib/motion';
import { eur, scrollToReservation } from '@/lib/privateBonus';

// Colours are hard-coded on purpose: some Samsung browsers re-tint CSS-variable
// colours in their forced dark mode, which broke earlier cards.
const C = {
  bg: '#1c1c1e',
  border: '#2c2c2e',
  red: '#ff2429',
  white: '#ffffff',
  muted: '#a0a0a0',
  grey: '#808080',
  black: '#000000',
  okBg: '#0a2a14',
  okBorder: 'rgba(52, 199, 89, 0.34)',
  ok: '#34c759',
};

const d = (x) => format(new Date(x), 'dd.MM.yyyy.');

const GiftIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={C.red} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flexShrink: 0 }}>
    <rect x="3" y="8" width="18" height="4" rx="1" />
    <path d="M12 8v13" />
    <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
    <path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
  </svg>
);

const btn = {
  border: 0,
  borderRadius: 8,
  backgroundColor: C.red,
  color: C.black,
  fontWeight: 500,
  textTransform: 'uppercase',
};

/** Collapsed row shared by both kinds: gift icon, title, deadline, open/close. */
const BonusRow = ({ bonus, open, setOpen }) => (
  <div className="flex items-center gap-3 py-3 pl-4 pr-3">
    <GiftIcon />
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="text-sm font-semibold" style={{ color: C.white }}>
        Tev ir bonuss
      </span>
      <span className="text-xs font-medium tabular-nums" style={{ color: C.muted }}>
        Derīgs līdz {d(bonus.expiresAt)}
      </span>
    </span>
    <button
      type="button"
      onClick={() => setOpen((o) => !o)}
      aria-expanded={open}
      aria-controls={`bonus-${bonus.id}`}
      className="min-h-10 px-3.5 py-2 text-sm transition-transform duration-150 active:scale-[0.97]"
      style={btn}
    >
      {open ? 'Aizvērt' : 'Atvērt'}
    </button>
  </div>
);

/**
 * Private hall bonus: a percentage off bookings up to a cap, for one payment.
 * Nothing to redeem here: checkout applies it, so the button takes the member
 * to booking.
 */
const PrivateBonus = ({ bonus }) => {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const book = () => {
    setOpen(false);
    scrollToReservation();
  };
  return (
    <div style={{ borderRadius: 12, border: `1px solid ${C.border}`, backgroundColor: C.bg, color: C.white, overflow: 'hidden' }}>
      <BonusRow bonus={bonus} open={open} setOpen={setOpen} />
      <div
        id={`bonus-${bonus.id}`}
        className="grid"
        style={{
          gridTemplateRows: open ? '1fr' : '0fr',
          opacity: open ? 1 : 0,
          transition: reduce ? 'none' : 'grid-template-rows 350ms cubic-bezier(0.16,1,0.3,1), opacity 250ms ease',
        }}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="flex flex-col gap-[18px] px-4 pb-4 pt-0.5">
            <div className="flex flex-col items-center gap-1 pb-1 pt-5 text-center" style={{ borderTop: `1px solid ${C.border}` }}>
              <span className="text-[44px] font-extrabold leading-[48px] tracking-[-0.03em] tabular-nums" style={{ color: C.white }}>
                −{bonus.percent}%
              </span>
              <span className="text-[17px] font-semibold leading-6" style={{ color: C.white }}>
                Privātās zāles rezervācijām
              </span>
              <span className="text-sm tabular-nums" style={{ color: C.muted }}>
                Vienam maksājumam, līdz &euro;{eur(bonus.maxBaseAmount)} rezervāciju
              </span>
              {bonus.note && (
                <span className="text-sm" style={{ color: C.muted }}>
                  {bonus.note}
                </span>
              )}
            </div>
            <p className="text-center text-xs" style={{ color: C.grey }}>
              Atlaide tiek piemērota automātiski vienā maksājumā. Ieliec grozā visas rezervācijas, ko vēlies apmaksāt ar bonusu.
            </p>
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              onClick={book}
              className="w-full px-4 py-2.5 text-base transition-transform duration-150 active:scale-[0.97]"
              style={btn}
            >
              Rezervēt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/** One bonus: collapsed row, expanded value, confirm sheet, then a done state. */
const OneBonus = ({ bonus, bestBefore }) => {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState(null);
  const reduce = useReducedMotion();
  const redeem = useRedeemBonus();

  const base = Math.max(bestBefore ? new Date(bestBefore).getTime() : 0, Date.now());
  const after = new Date(base + bonus.hours * 3600000);
  const { amount, unit } = bonus.value;

  const submit = () =>
    redeem.mutate(bonus.id, {
      onSuccess: (res) => {
        setConfirm(false);
        setOpen(false);
        setDone(res?.data?.bestBeforeAfter || after);
      },
    });

  return (
    <div
      style={{
        borderRadius: 12,
        border: `1px solid ${done ? C.okBorder : C.border}`,
        backgroundColor: done ? C.okBg : C.bg,
        color: C.white,
        overflow: 'hidden',
        transition: 'background-color 300ms ease, border-color 300ms ease',
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.div
            key="done"
            className="flex items-center gap-3 p-4"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
            role="status"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={C.ok} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M20 6 9 17l-5-5" />
            </svg>
            <span className="flex flex-col">
              <span className="text-sm font-semibold">Bonuss izmantots</span>
              <span className="text-xs font-medium tabular-nums" style={{ color: 'rgba(255,255,255,0.75)' }}>
                Abonements derīgs līdz {d(done)}
              </span>
            </span>
          </motion.div>
        ) : (
          <motion.div key="idle" exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            <BonusRow bonus={bonus} open={open} setOpen={setOpen} />
            <div
              id={`bonus-${bonus.id}`}
              className="grid"
              style={{
                gridTemplateRows: open ? '1fr' : '0fr',
                opacity: open ? 1 : 0,
                transition: reduce ? 'none' : 'grid-template-rows 350ms cubic-bezier(0.16,1,0.3,1), opacity 250ms ease',
              }}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="flex flex-col gap-[18px] px-4 pb-4 pt-0.5">
                  <div className="flex flex-col items-center gap-1 pb-1 pt-5 text-center" style={{ borderTop: `1px solid ${C.border}` }}>
                    <span className="text-[44px] font-extrabold leading-[48px] tracking-[-0.03em] tabular-nums" style={{ color: C.white }}>
                      +{amount} <span className="text-[22px] font-semibold leading-7 tracking-[-0.01em]">{unit}</span>
                    </span>
                    {bonus.note && (
                      <span className="text-sm" style={{ color: C.muted }}>
                        {bonus.note}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    tabIndex={open ? 0 : -1}
                    onClick={() => setConfirm(true)}
                    className="w-full px-4 py-2.5 text-base transition-transform duration-150 active:scale-[0.97]"
                    style={btn}
                  >
                    Izmantot
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Sheet open={confirm} onClose={() => setConfirm(false)} labelledBy={`redeem-${bonus.id}`}>
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <h2 id={`redeem-${bonus.id}`} className="text-xl font-bold">
              Izmantot bonusu?
            </h2>
            <p className="text-sm" style={{ color: C.grey }}>
              Abonements tiks pagarināts par {amount} {amount % 10 === 1 && amount % 100 !== 11 ? unit.replace(/a$/, 'u') : unit.replace(/as$/, 'ām')}. Bonusu var
              izmantot vienu reizi.
            </p>
          </div>
          <div className="overflow-hidden rounded-xl" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
            <div className="flex justify-between px-3.5 py-3 text-sm" style={{ borderBottom: '0.5px solid rgba(255,255,255,0.08)' }}>
              <span style={{ color: C.grey }}>Pašreizējais termiņš</span>
              <span className="font-medium tabular-nums">{bestBefore && new Date(bestBefore) > new Date() ? d(bestBefore) : 'Nav aktīvs'}</span>
            </div>
            <div className="flex justify-between px-3.5 py-3 text-sm">
              <span style={{ color: C.grey }}>Jaunais termiņš</span>
              <span className="font-bold tabular-nums">{d(after)}</span>
            </div>
          </div>
          {redeem.isError && (
            <p className="text-sm" style={{ color: C.red }}>
              {redeem.error.message}
            </p>
          )}
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={submit}
              disabled={redeem.isPending}
              className="flex h-12 w-full items-center justify-center text-base transition-transform duration-150 active:scale-[0.97]"
              style={btn}
            >
              {redeem.isPending ? <Loader /> : 'Izmantot'}
            </button>
            <button type="button" onClick={() => setConfirm(false)} className="h-12 w-full font-medium" style={{ color: C.white }}>
              Atcelt
            </button>
          </div>
        </div>
      </Sheet>
    </div>
  );
};

/** Awarded bonuses under the Progress card. Nothing shows until one is awarded. */
const BonusCard = ({ section = false }) => {
  const { data } = useBonuses();
  // Keep a redeemed card on screen for its done state until the next visit.
  const [shown] = useState(() => new Set());
  if (!data) return null;
  data.active.forEach((b) => shown.add(b.id));
  // Redeemed main hall bonuses keep their done state; a used-up private hall
  // bonus just disappears (it is used at checkout, not here).
  const list = [...data.active, ...data.history.filter((b) => b.kind !== 'private' && shown.has(b.id))];
  if (!list.length) return null;
  const cards = (
    <div className="flex flex-col gap-3">
      {list.map((b) =>
        b.kind === 'private' ? (
          <PrivateBonus key={b.id} bonus={b} />
        ) : (
          <OneBonus key={b.id} bonus={b} bestBefore={data.bestBefore} />
        ),
      )}
    </div>
  );
  return section ? <Section title="Bonuss">{cards}</Section> : cards;
};

export default BonusCard;
