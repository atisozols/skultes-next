'use client';

import { LuArrowUpRight } from 'react-icons/lu';

/**
 * Ozols Wrapped banner at the top of Pārskats, under the greeting. Shown only
 * while the Wrapped module is live (its start and end come from the API).
 * Tapping it opens the story cards.
 */
const WrappedBanner = ({ href, onOpen }) => {
  const Body = href ? 'a' : 'button';
  return (
    <Body
      {...(href ? { href } : { type: 'button', onClick: onOpen })}
      className="flex w-full items-center gap-3.5 rounded-2xl border-[0.5px] border-[#2c2c2e] bg-container py-3 pl-4 pr-3 text-left transition-transform duration-150 active:scale-[0.98]"
    >
      {/* The title scales with the space it has (container query units), so it
          stays on one line from small to large phones. */}
      <span className="min-w-0 flex-1 [container-type:inline-size]">
        <span className="block text-xs font-semibold uppercase tracking-wider text-accent">2026</span>
        <span className="block overflow-hidden text-ellipsis whitespace-nowrap text-[length:clamp(13px,calc(100cqw/14.8),20px)] font-bold leading-6">
          Tavs gads sporta klubā Ozols
        </span>
      </span>
      <span className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-accent pl-3.5 pr-3 font-medium uppercase text-background">
        Atvērt
        <LuArrowUpRight className="text-lg" aria-hidden />
      </span>
    </Body>
  );
};

export default WrappedBanner;
