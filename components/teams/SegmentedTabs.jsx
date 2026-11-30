'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT_QUART } from '@/lib/motion';

/** Period switch with a sliding highlight (Nedēļa / Mēnesis / Visu laiku). */
const SegmentedTabs = ({ tabs, value, onChange, id, label }) => {
  const reduce = useReducedMotion();
  return (
    <div
      role="tablist"
      aria-label={label}
      className="relative grid rounded-[10px] bg-white/5 p-[3px]"
      style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
    >
      {tabs.map((t) => {
        const selected = t.value === value;
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(t.value)}
            className={`relative z-[1] py-2.5 text-sm font-medium transition-colors duration-200 active:scale-[0.97] ${
              selected ? 'text-background' : 'text-foreground'
            }`}
          >
            {selected && (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 -z-[1] rounded-lg bg-accent"
                transition={reduce ? { duration: 0 } : { duration: 0.3, ease: EASE_OUT_QUART }}
              />
            )}
            {t.label}
          </button>
        );
      })}
    </div>
  );
};

export default SegmentedTabs;
