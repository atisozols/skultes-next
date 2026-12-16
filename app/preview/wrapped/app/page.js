'use client';
// DEV PREVIEW — how the Wrapped banner sits at the top of Pārskats.
// Not linked in the app; visit /preview/wrapped/app directly. The greeting and
// the cards below are static stand-ins; tapping the banner opens the demo cards.

import { useState } from 'react';
import WrappedBanner from '@/components/wrapped/WrappedBanner';

export default function WrappedBannerPreview() {
  const [hidden, setHidden] = useState(false);
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col bg-black pb-24 pt-6 text-white">
      <div className="flex flex-col gap-3.5 px-5 py-3.5">
        <div className="flex items-end justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase text-alternate">ceturtdiena, 17. decembris</span>
            <h2 className="text-3xl font-bold">Čau, Ati!</h2>
          </div>
          <span className="h-9 w-9 rounded-full bg-white/10" aria-hidden />
        </div>
        {!hidden && (
          <WrappedBanner
            href="/preview/wrapped"
            thumbnail="/api/wrapped/card?card=visits&v=41"
            onDismiss={() => setHidden(true)}
          />
        )}
      </div>

      <div className="flex flex-col gap-3.5 px-5 py-3.5" aria-hidden>
        <div className="h-5 w-24 rounded bg-white/10" />
        <div className="h-32 rounded-xl bg-container" />
      </div>
      <div className="flex flex-col gap-3.5 px-5 py-3.5" aria-hidden>
        <div className="h-5 w-32 rounded bg-white/10" />
        <div className="h-44 rounded-xl bg-container" />
      </div>

      {hidden && (
        <button type="button" onClick={() => setHidden(false)} className="mx-5 mt-4 text-sm text-accent">
          Rādīt baneri vēlreiz
        </button>
      )}
    </main>
  );
}
