'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { LuArrowLeft, LuEye, LuMail, LuTrophy, LuUsers, LuSparkles } from 'react-icons/lu';
import { EASE_OUT_EXPO, EASE_OUT_QUART } from '@/lib/motion';

export const TEAMS_INTRO_STEPS = [
  {
    icon: LuUsers,
    title: 'Trenējies kopā ar draugiem',
    body: 'Izveido komandu vai pievienojies draugiem ar 6 simbolu kodu. Vienlaikus vari būt vienā komandā.',
  },
  {
    icon: LuEye,
    title: 'Redzi, kurš jau bijis klubā',
    body: 'Komandā redzi katra dalībnieka apmeklējumus šonedēļ, šomēnes un visu laiku.',
  },
  {
    icon: LuTrophy,
    title: 'Sacenšaties savā starpā',
    body: 'Reitingā redzami tie, kuri periodā bijuši klubā. Ja ienākat 90 minūšu laikā viens pēc otra, tas skaitās kopīgs treniņš.',
  },
  {
    icon: LuMail,
    title: 'Katru pirmdienu kopsavilkums',
    body: 'E-pastā saņemsi savu un komandas pagājušo nedēļu. No e-pastiem vari atteikties jebkurā brīdī.',
  },
];

const TOTAL = TEAMS_INTRO_STEPS.length;

/**
 * Full-screen 4-step intro, built like the entry-rules consent modal. Shown the
 * first time a member opens Komanda. Reaching the last step counts as seen
 * (that clears the "Jauns" badge); "Ne tagad" before that keeps it for next time.
 */
const TeamsIntro = ({ onFinish, onLater, onSeen }) => {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [mounted, setMounted] = useState(false);
  const reduce = useReducedMotion();
  const seenSent = useRef(false);

  // Rendered into <body>: TeamsView sits inside the Komanda overlay (z-30),
  // which would otherwise keep this dialog under the bottom nav (z-50).
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (step === TOTAL - 1 && !seenSent.current) {
      seenSent.current = true;
      onSeen?.();
    }
  }, [step, onSeen]);

  const isLast = step === TOTAL - 1;
  const { icon: Icon, title, body } = TEAMS_INTRO_STEPS[step];
  const offset = reduce ? 0 : 24;

  const next = () => {
    if (isLast) return onFinish?.();
    setDirection(1);
    return setStep((s) => s + 1);
  };
  const back = () => {
    if (step === 0) return;
    setDirection(-1);
    setStep((s) => s - 1);
  };

  if (!mounted) return null;

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="teams-intro-title"
      className="dark-theme-lock fixed inset-0 z-[60] flex flex-col bg-background"
      initial={reduce ? false : { y: '100%' }}
      animate={{ y: 0 }}
      transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
    >
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]">
        <div className="mb-5 flex items-center gap-2">
          <LuSparkles className="shrink-0 text-lg text-accent" aria-hidden />
          <p className="text-xs font-semibold uppercase tracking-wide text-alternate">Jaunums: komandas</p>
          <p className="ml-auto text-xs font-medium tabular-nums text-alternate">
            {step + 1} / {TOTAL}
          </p>
        </div>

        <div className="flex gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={TOTAL} aria-valuenow={step + 1}>
          {TEAMS_INTRO_STEPS.map((_, i) => (
            <div key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full origin-left rounded-full bg-accent"
                initial={false}
                animate={{ scaleX: i <= step ? 1 : 0 }}
                transition={reduce ? { duration: 0 } : { duration: 0.5, ease: EASE_OUT_EXPO }}
              />
            </div>
          ))}
        </div>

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
              <h2 id="teams-intro-title" className="mb-3 text-2xl font-bold text-balance">
                {title}
              </h2>
              <p className="text-lg leading-relaxed text-alternate">{body}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex gap-2.5">
            <AnimatePresence initial={false}>
              {step > 0 && (
                <motion.button
                  key="back"
                  type="button"
                  onClick={back}
                  aria-label="Atpakaļ"
                  initial={reduce ? false : { opacity: 0, width: 0, marginRight: -10 }}
                  animate={{ opacity: 1, width: 52, marginRight: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, width: 0, marginRight: -10 }}
                  transition={{ duration: 0.22, ease: EASE_OUT_QUART }}
                  className="flex h-[52px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white/5 text-foreground transition-transform duration-150 active:scale-[0.97]"
                >
                  <LuArrowLeft className="text-xl" />
                </motion.button>
              )}
            </AnimatePresence>
            <button
              type="button"
              onClick={next}
              className="flex h-[52px] flex-1 items-center justify-center rounded-lg bg-accent px-4 font-medium uppercase text-background transition-transform duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.97]"
            >
              {isLast ? 'Izveidot vai pievienoties' : 'Tālāk'}
            </button>
          </div>
          <button type="button" onClick={onLater} className="text-center text-sm text-alternate underline underline-offset-4">
            Ne tagad
          </button>
        </div>
      </div>
    </motion.div>,
    document.body,
  );
};

export default TeamsIntro;
