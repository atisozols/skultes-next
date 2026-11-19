'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { LuArrowLeft, LuLock, LuScanQrCode, LuTriangleAlert, LuUsers } from 'react-icons/lu';
import Loader from './Loader';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];
const EASE_OUT_QUART = [0.25, 1, 0.5, 1];

// One paragraph of the entry rules per step. The wording of `body` is the
// club's notice verbatim — titles are the only added copy.
export const ENTRY_RULES_STEPS = [
  {
    icon: LuScanQrCode,
    title: 'Skenē abonementu katru reizi',
    body: 'Katram sporta kluba apmeklētājam, ienākot klubā, ir obligāti jānoskenē savs abonements, arī tad, ja tas ir aktīvs.',
  },
  {
    icon: LuUsers,
    title: 'Neielaid klubā citus',
    body: 'Ielaižot klubā citu personu bez apmeklējuma reģistrācijas, tiek riskēts ar abu personu kontu bloķēšanu.',
    emphasis: true,
  },
  {
    icon: LuLock,
    title: 'Piekļuvi var bloķēt abiem',
    body: 'Sporta klubs “Ozols” patur tiesības bloķēt piekļuvi gan personai, kura ielaidusi citu apmeklētāju, gan personai, kura ienākusi bez reģistrācijas.',
  },
];

const TOTAL = ENTRY_RULES_STEPS.length;

const StepProgress = ({ current, reduce }) => (
  <div className="flex gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={TOTAL} aria-valuenow={current + 1}>
    {ENTRY_RULES_STEPS.map((_, i) => (
      <div key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full origin-left rounded-full bg-accent"
          initial={false}
          animate={{ scaleX: i <= current ? 1 : 0 }}
          transition={reduce ? { duration: 0 } : { duration: 0.5, ease: EASE_OUT_EXPO }}
        />
      </div>
    ))}
  </div>
);

/**
 * Full-screen, non-dismissable notice that walks the member through the entry
 * rules one paragraph at a time. The only ways out are accepting on the last
 * step or signing out. Purely presentational — the caller owns persistence.
 */
const EntryRulesConsentModal = ({ onAccept, onSignOut, isSubmitting = false, errorMessage = '' }) => {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const reduce = useReducedMotion();

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const isLast = step === TOTAL - 1;
  const { icon: Icon, title, body, emphasis } = ENTRY_RULES_STEPS[step];

  const goNext = () => {
    if (isSubmitting) return;
    if (isLast) {
      onAccept?.();
      return;
    }
    setDirection(1);
    setStep((s) => s + 1);
  };

  const goBack = () => {
    if (step === 0 || isSubmitting) return;
    setDirection(-1);
    setStep((s) => s - 1);
  };

  const offset = reduce ? 0 : 24;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="entry-rules-title"
      className="dark-theme-lock fixed inset-0 z-[60] flex flex-col bg-background"
      initial={reduce ? false : { y: '100%' }}
      animate={{ y: 0 }}
      transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
    >
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]">
        {/* Header */}
        <div className="mb-5 flex items-center gap-2">
          <LuTriangleAlert className="shrink-0 text-lg text-accent" aria-hidden />
          <p className="text-xs font-semibold uppercase tracking-wide text-alternate">Svarīgs paziņojums</p>
          <p className="ml-auto text-xs font-medium tabular-nums text-alternate">
            {step + 1} / {TOTAL}
          </p>
        </div>

        <StepProgress current={step} reduce={reduce} />

        {/* Step content */}
        <div className="relative flex flex-1 flex-col justify-center py-10">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={{
                enter: (d) => ({ opacity: 0, x: d * offset }),
                center: { opacity: 1, x: 0 },
                exit: (d) => ({ opacity: 0, x: d * -offset }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.22, ease: EASE_OUT_QUART }}
              className="flex flex-col"
            >
              <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-2xl bg-container">
                <Icon className="text-[30px] text-accent" aria-hidden />
              </div>
              <h2 id="entry-rules-title" className="mb-3 text-2xl font-bold text-balance">
                {title}
              </h2>
              <p
                className={
                  emphasis
                    ? 'text-lg font-medium leading-relaxed text-foreground'
                    : 'text-lg leading-relaxed text-alternate'
                }
              >
                {body}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-4">
          {errorMessage && (
            <p className="rounded-xl border border-[var(--error-border)] bg-[var(--error-surface)] px-3.5 py-2.5 text-sm text-error">
              {errorMessage}
            </p>
          )}

          <div className="flex gap-2.5">
            <AnimatePresence initial={false}>
              {step > 0 && (
                <motion.button
                  key="back"
                  type="button"
                  onClick={goBack}
                  disabled={isSubmitting}
                  aria-label="Atpakaļ"
                  initial={reduce ? false : { opacity: 0, width: 0, marginRight: -10 }}
                  animate={{ opacity: 1, width: 52, marginRight: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, width: 0, marginRight: -10 }}
                  transition={{ duration: 0.22, ease: EASE_OUT_QUART }}
                  className="flex h-[52px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white/5 text-foreground transition-transform duration-150 active:scale-[0.97] disabled:opacity-40"
                >
                  <LuArrowLeft className="text-xl" />
                </motion.button>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={goNext}
              disabled={isSubmitting}
              className="flex h-[52px] flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-4 font-medium uppercase text-background transition-transform duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.97] disabled:opacity-70"
            >
              {isSubmitting ? <Loader /> : isLast ? 'Piekrītu un apstiprinu' : 'Tālāk'}
            </button>
          </div>

          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="text-center text-xs text-alternate underline underline-offset-4"
            >
              Iziet no konta
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default EntryRulesConsentModal;
