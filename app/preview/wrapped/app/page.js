'use client';
// DEV PREVIEW — how the Wrapped banner sits at the top of Pārskats.
// Not linked in the app; visit /preview/wrapped/app directly. The greeting and
// the cards below are static stand-ins; tapping the banner opens the demo cards.

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import WrappedBanner from '@/components/wrapped/WrappedBanner';

// ?w=375 renders the page at a phone width, to check how the banner fits.
export default function WrappedBannerPreview() {
  return (
    <Suspense>
      <BannerPreview />
    </Suspense>
  );
}

function BannerPreview() {
  const w = Number(useSearchParams().get('w')) || null;
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col bg-black pb-24 pt-6 text-white" style={w ? { maxWidth: w } : undefined}>
      <div className="flex flex-col gap-3.5 px-5 py-3.5">
        <div className="flex items-end justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase text-alternate">ceturtdiena, 17. decembris</span>
            <h2 className="text-3xl font-bold">Čau, Ati!</h2>
          </div>
          <span className="h-9 w-9 rounded-full bg-white/10" aria-hidden />
        </div>
        <WrappedBanner href="/preview/wrapped" />
      </div>

      <div className="flex flex-col gap-3.5 px-5 py-3.5" aria-hidden>
        <div className="h-5 w-24 rounded bg-white/10" />
        <div className="h-32 rounded-xl bg-container" />
      </div>
      <div className="flex flex-col gap-3.5 px-5 py-3.5" aria-hidden>
        <div className="h-5 w-32 rounded bg-white/10" />
        <div className="h-44 rounded-xl bg-container" />
      </div>

    </main>
  );
}
