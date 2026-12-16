'use client';

import { LuArrowRight, LuX } from 'react-icons/lu';

/**
 * Ozols Wrapped banner at the top of Pārskats, under the greeting. Shown only
 * while the Wrapped module is live (its start and end come from the API).
 * Tapping it opens the story cards; the close badge hides it.
 */
const WrappedBanner = ({ thumbnail, href, onOpen, onDismiss, cards = 4 }) => {
  const Body = href ? 'a' : 'button';
  return (
    <div className="relative">
      <Body
        {...(href ? { href } : { type: 'button', onClick: onOpen })}
        className="flex w-full items-center gap-3.5 rounded-2xl border-[0.5px] border-[#2c2c2e] bg-container p-2.5 pr-3 text-left transition-transform duration-150 active:scale-[0.98]"
      >
        <span className="relative h-[84px] w-[48px] shrink-0 overflow-hidden rounded-lg bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {thumbnail && <img src={thumbnail} alt="" className="h-full w-full object-cover" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold uppercase tracking-wider text-accent">2026</span>
          <span className="block text-base font-bold leading-6">Tavs gads Ozolā</span>
          <span className="block text-sm text-alternate">
            Apmeklējumi, stunda un diena · {cards} kartītes
          </span>
        </span>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-background">
          <LuArrowRight className="text-lg" aria-hidden />
        </span>
      </Body>
      {onDismiss && (
        <button
          type="button"
          aria-label="Paslēpt"
          onClick={onDismiss}
          className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full border-[0.5px] border-[#3a3a3c] bg-[#2c2c2e] text-alternate"
        >
          <LuX className="text-xs" />
        </button>
      )}
    </div>
  );
};

export default WrappedBanner;
