'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT_EXPO, EASE_IN_EXIT } from '@/lib/motion';

/** Bottom sheet with a dimming scrim. Tap the scrim or press Escape to close. */
const Sheet = ({ open, onClose, labelledBy, children }) => {
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="scrim"
            aria-hidden
            onClick={onClose}
            className="fixed inset-0 z-[70] bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
          <motion.div
            key="sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            className="dark-theme-lock fixed inset-x-0 bottom-0 z-[71] mx-auto max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-container px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-2.5"
            style={{ backgroundColor: '#1c1c1e' }}
            initial={reduce ? { opacity: 0 } : { y: '100%' }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: '100%', transition: { duration: 0.28, ease: EASE_IN_EXIT } }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          >
            <div aria-hidden className="mx-auto mb-4 h-[5px] w-9 rounded-full bg-white/20" />
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default Sheet;
