'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { LuArrowRight, LuX } from 'react-icons/lu';
import { useUser as useClerkUser } from '@clerk/nextjs';
import { useCurrentSurvey, useSurveyDismiss, SURVEY_KEY } from '@/hooks/queries/useSurvey';
import { useQueryClient } from '@tanstack/react-query';
import SurveyModal, { minutesLabel, questionWord } from './SurveyModal';

// Latvian vocative (same rule as the greeting on Pārskats).
const vocative = (name) => (name && (name.endsWith('š') || name.endsWith('s')) ? name.slice(0, -1) : name);

/**
 * Small floating pill above the bottom navigation, only on Pārskats. Tapping it
 * opens the survey; the close badge hides it for a week.
 */
const SurveyPill = ({ visible }) => {
  const reduce = useReducedMotion();
  const { data: survey } = useCurrentSurvey();
  const { user } = useClerkUser();
  const queryClient = useQueryClient();
  const dismiss = useSurveyDismiss(survey?.id);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  if (!survey) return null;
  const n = survey.questions.length;

  const close = (finished) => {
    setOpen(false);
    if (finished) {
      setHidden(true);
      queryClient.invalidateQueries({ queryKey: SURVEY_KEY });
    }
  };

  return (
    <>
      <AnimatePresence>
        {visible && !hidden && !open && (
          <motion.div
            key="survey-pill"
            className="fixed inset-x-0 bottom-[104px] z-40 mx-auto w-[calc(100%-2.5rem)] max-w-[calc(42rem-2.5rem)]"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex w-full items-center gap-3 rounded-2xl border-[0.5px] border-[#2c2c2e] bg-container py-3 pl-4 pr-3 text-left shadow-[0_8px_24px_rgba(0,0,0,0.5)] transition-transform duration-150 active:scale-[0.98]"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold">{survey.title}</span>
                  <span className="block text-xs text-alternate">
                    {n} īsi {questionWord(n)} · {minutesLabel(n)}
                    {survey.rewardDays > 0 ? ` · +${survey.rewardDays} d.` : ''}
                  </span>
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-background">
                  <LuArrowRight className="text-lg" aria-hidden />
                </span>
              </button>
              <button
                type="button"
                aria-label="Paslēpt aptauju"
                onClick={() => {
                  setHidden(true);
                  dismiss.mutate();
                }}
                className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full border-[0.5px] border-[#3a3a3c] bg-[#2c2c2e] text-alternate"
              >
                <LuX className="text-xs" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {open && <SurveyModal key="survey-modal" survey={survey} firstName={vocative(user?.firstName || '')} onClose={close} />}
      </AnimatePresence>
    </>
  );
};

export default SurveyPill;
