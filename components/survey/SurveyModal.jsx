'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { LuArrowLeft, LuArrowUpRight, LuCheck, LuMessageCircleQuestion } from 'react-icons/lu';
import Loader from '../ui/Loader';
import { useSurveyAnswer, useSurveyComplete } from '@/hooks/queries/useSurvey';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];
const EASE_OUT_QUART = [0.25, 1, 0.5, 1];

const HINTS = {
  single: 'Izvēlies vienu',
  multi: 'Vari izvēlēties vairākas',
  scale: '1 - nemaz, 5 - ļoti',
  yesno: 'Izvēlies vienu',
  text: 'Neobligāti',
};

export const questionWord = (n) => (n % 10 === 1 && n % 100 !== 11 ? 'jautājums' : 'jautājumi');
export const minutesLabel = (n) => (n <= 5 ? '1 minūte' : `${Math.ceil(n / 4)} minūtes`);

const optionsFor = (q) => {
  if (q.type === 'yesno') return [{ id: 'yes', label: 'Jā' }, { id: 'no', label: 'Nē' }];
  if (q.type === 'scale') return [1, 2, 3, 4, 5].map((n) => ({ id: n, label: String(n) }));
  return q.options || [];
};

const hasAnswer = (q, v) => (q.type === 'multi' ? Array.isArray(v) && v.length > 0 : q.type === 'text' ? Boolean(String(v || '').trim()) : v !== undefined && v !== null);

const Progress = ({ total, current, reduce }) => (
  <div className="flex gap-1.5" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={current}>
    {Array.from({ length: total }, (_, i) => (
      <div key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full origin-left rounded-full bg-accent"
          initial={false}
          animate={{ scaleX: i < current ? 1 : 0 }}
          transition={reduce ? { duration: 0 } : { duration: 0.5, ease: EASE_OUT_EXPO }}
        />
      </div>
    ))}
  </div>
);

/**
 * Full-screen survey in the same step layout as the entry rules notice and the
 * Komandas intro: caps header with a counter, 3px segmented progress, one
 * question per step, back button, red primary button and "Ne tagad".
 *
 * With survey.reviewUrl there is one more step after the thank-you: an optional
 * Google review. Everyone sees it whatever they answered, and the reward is
 * already granted by then: Google bans paid or filtered reviews.
 */
const SurveyModal = ({ survey, firstName, onClose }) => {
  const reduce = useReducedMotion();
  const total = survey.questions.length;
  // step: -1 intro, 0..total-1 questions, total = thank-you, total+1 = Google review
  const [step, setStep] = useState(-1);
  const [direction, setDirection] = useState(1);
  const [answers, setAnswers] = useState(() => survey.answers || {});
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const save = useSurveyAnswer(survey.id);
  const complete = useSurveyComplete(survey.id);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const onReview = step === total + 1;
  const q = step >= 0 && step < total ? survey.questions[step] : null;
  const value = q ? answers[q.id] : undefined;
  const options = useMemo(() => (q ? optionsFor(q) : []), [q]);
  const busy = save.isPending || complete.isPending;

  const go = (d) => {
    setError('');
    setDirection(d);
    setStep((s) => s + d);
  };

  const pick = (id) => {
    if (!q) return;
    if (q.type === 'multi') {
      const cur = Array.isArray(value) ? value : [];
      setAnswers((a) => ({ ...a, [q.id]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] }));
    } else {
      setAnswers((a) => ({ ...a, [q.id]: id }));
    }
  };

  const next = async () => {
    if (busy) return;
    if (step === -1) return go(1);
    if (step === total) return survey.reviewUrl ? go(1) : onClose(true);
    if (q && q.required && !hasAnswer(q, value)) {
      setError('Lūdzu, atbildi uz šo jautājumu.');
      return undefined;
    }
    try {
      if (q && hasAnswer(q, value)) await save.mutateAsync({ questionId: q.id, value: q.type === 'text' ? String(value).trim() : value });
      if (step === total - 1) {
        const data = await complete.mutateAsync();
        setResult(data || {});
      }
      go(1);
    } catch (e) {
      setError(e.message || 'Neizdevās saglabāt. Mēģini vēlreiz.');
    }
    return undefined;
  };

  const counter = step === -1 ? `${total} ${questionWord(total)}` : step >= total ? 'Gatavs' : `${step + 1} / ${total}`;
  const cta = step === -1 ? 'Sākam' : step === total ? (survey.reviewUrl ? 'Tālāk' : 'Uz sākumu') : step === total - 1 ? 'Pabeigt' : q && !hasAnswer(q, value) && !q.required ? 'Izlaist' : 'Tālāk';
  const offset = reduce ? 0 : 24;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="survey-title"
      className="dark-theme-lock fixed inset-0 z-[60] flex flex-col bg-background"
      initial={reduce ? false : { y: '100%' }}
      animate={{ y: 0 }}
      exit={reduce ? { opacity: 0 } : { y: '100%' }}
      transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
    >
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]">
        <div className="mb-5 flex items-center gap-2">
          <LuMessageCircleQuestion className="shrink-0 text-lg text-accent" aria-hidden />
          <p className="text-xs font-semibold uppercase tracking-wide text-alternate">Aptauja</p>
          <p className="ml-auto text-xs font-medium tabular-nums text-alternate">{counter}</p>
        </div>

        <Progress total={total} current={step === -1 ? 0 : Math.min(total, step + (step === total ? 0 : 1))} reduce={reduce} />

        <div className="relative flex flex-1 flex-col justify-center overflow-y-auto py-8">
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
              {step === -1 && (
                <>
                  <h2 id="survey-title" className="mb-3 text-2xl font-bold text-balance">
                    {survey.title}
                  </h2>
                  <p className="text-lg leading-relaxed text-alternate">
                    {survey.intro || 'Tavas atbildes palīdzēs mums uzlabot klubu. Tās redz tikai Ozols komanda.'}
                  </p>
                  {survey.reward?.type === 'private' ? (
                    <p className="mt-4 text-base font-medium text-foreground">
                      Par aizpildīšanu: −{survey.reward.percent}% Privātajai zālei
                    </p>
                  ) : (
                    survey.rewardDays > 0 && (
                      <p className="mt-4 text-base font-medium text-foreground">
                        Par aizpildīšanu: +{survey.rewardDays} {survey.rewardDays === 1 ? 'bonusa diena' : 'bonusa dienas'}
                      </p>
                    )
                  )}
                </>
              )}

              {q && (
                <>
                  <h2 id="survey-title" className="mb-1 text-2xl font-bold text-balance">
                    {q.text}
                  </h2>
                  <p className="mb-6 text-sm text-alternate">{HINTS[q.type]}</p>
                  {q.type === 'text' ? (
                    <textarea
                      value={value || ''}
                      onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                      maxLength={1000}
                      rows={4}
                      placeholder="Tava atbilde"
                      className="w-full resize-none rounded-xl border border-[#2c2c2e] bg-container p-4 text-base text-foreground outline-none focus:border-accent"
                    />
                  ) : (
                    <div className={q.type === 'scale' ? 'grid grid-cols-5 gap-2' : 'flex flex-col gap-2.5'}>
                      {options.map((o) => {
                        const on = q.type === 'multi' ? Array.isArray(value) && value.includes(o.id) : value === o.id;
                        return (
                          <button
                            key={o.id}
                            type="button"
                            aria-pressed={on}
                            onClick={() => pick(o.id)}
                            className={`flex min-h-[56px] items-center rounded-xl border bg-container px-4 text-left text-base font-medium transition-colors ${
                              q.type === 'scale' ? 'justify-center' : 'justify-between'
                            } ${on ? 'border-accent' : 'border-[#2c2c2e]'}`}
                          >
                            <span>{o.label}</span>
                            {q.type !== 'scale' && (
                              <span
                                className={`flex h-[22px] w-[22px] items-center justify-center ${q.type === 'multi' ? 'rounded-md' : 'rounded-full'} ${
                                  on ? 'bg-accent text-background' : 'border-[1.5px] border-alternate'
                                }`}
                              >
                                {on && <LuCheck className="text-sm" strokeWidth={3} />}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              )}

              {step === total && (
                <>
                  <h2 id="survey-title" className="mb-3 text-2xl font-bold">
                    Paldies{firstName ? `, ${firstName}` : ''}!
                  </h2>
                  <p className="text-lg leading-relaxed text-alternate">Atbildes saglabātas. Pastāstīsim, ko nolēmām.</p>
                  {result?.bonusDays > 0 && (
                    <p className="mt-4 text-base font-medium text-foreground">
                      +{result.bonusDays} {result.bonusDays === 1 ? 'bonusa diena' : 'bonusa dienas'} gaida Tevi sadaļā Bonusi.
                    </p>
                  )}
                  {result?.bonusPercent > 0 && (
                    <p className="mt-4 text-base font-medium text-foreground">
                      −{result.bonusPercent}% Privātajai zālei gaida Tevi sadaļā Bonusi.
                    </p>
                  )}
                </>
              )}

              {onReview && (
                <>
                  <h2 id="survey-title" className="mb-3 text-2xl font-bold text-balance">
                    Pastāsti par Ozolu arī Google
                  </h2>
                  <p className="text-lg leading-relaxed text-alternate">
                    Uzraksti dažus godīgus vārdus par savu pieredzi klubā. Tas palīdz citiem saprast, ko gaidīt.
                  </p>
                  <p className="mt-4 text-sm text-alternate">
                    {result?.bonusDays > 0 || result?.bonusPercent > 0
                      ? 'Neobligāti. Bonuss par aptauju Tev jau ir piešķirts un nav atkarīgs no atsauksmes.'
                      : 'Neobligāti.'}
                  </p>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex flex-col gap-4">
          {error && (
            <p className="rounded-xl border border-[var(--error-border)] bg-[var(--error-surface)] px-3.5 py-2.5 text-sm text-error">{error}</p>
          )}
          <div className="flex gap-2.5">
            {step > 0 && step < total && (
              <button
                type="button"
                onClick={() => go(-1)}
                disabled={busy}
                aria-label="Atpakaļ"
                className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-lg bg-white/5 text-foreground transition-transform duration-150 active:scale-[0.97] disabled:opacity-40"
              >
                <LuArrowLeft className="text-xl" />
              </button>
            )}
            {onReview ? (
              <a
                href={survey.reviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onClose(true)}
                className="flex h-[52px] flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-4 font-medium uppercase text-background transition-transform duration-150 active:scale-[0.97]"
              >
                Atvērt Google
                <LuArrowUpRight className="text-xl" aria-hidden />
              </a>
            ) : (
              <button
                type="button"
                onClick={next}
                disabled={busy}
                className="flex h-[52px] flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-4 font-medium uppercase text-background transition-transform duration-150 active:scale-[0.97] disabled:opacity-70"
              >
                {busy ? <Loader /> : cta}
              </button>
            )}
          </div>
          {step !== total && (
            <button type="button" onClick={() => onClose(onReview)} className="text-center text-sm text-alternate">
              Ne tagad
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default SurveyModal;
