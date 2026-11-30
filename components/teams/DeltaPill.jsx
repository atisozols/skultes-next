'use client';

import { LuTrendingUp, LuTrendingDown } from 'react-icons/lu';

/**
 * "+2 | +50%" split by a thin vertical line. Green when up, neutral grey when
 * down (declines are never red).
 */
const DeltaPill = ({ abs, pct }) => {
  const up = abs >= 0;
  const Icon = up ? LuTrendingUp : LuTrendingDown;
  return (
    <span
      className="inline-flex items-stretch overflow-hidden rounded-full text-[13px] font-semibold tabular-nums leading-[18px]"
      style={up ? { backgroundColor: '#0a2a14', color: '#34c759' } : { backgroundColor: '#2c2c2e', color: '#a0a0a0' }}
    >
      <span className="inline-flex items-center gap-1 px-2.5 py-1">
        <Icon className="text-sm" aria-hidden />
        {up ? '+' : ''}
        {abs}
      </span>
      {pct !== null && pct !== undefined && (
        <>
          <span aria-hidden className="w-px bg-current opacity-35" />
          <span className="inline-flex items-center px-2.5 py-1">
            {pct >= 0 ? '+' : ''}
            {pct}%
          </span>
        </>
      )}
    </span>
  );
};

export default DeltaPill;
