'use client';
// DEV PREVIEW — entry rules consent, multi-step.
// Not linked in the app; visit /preview/consent directly.

import { useState } from 'react';
import EntryRulesConsentModal from '@/components/ui/EntryRulesConsentModal';

const VARIANTS = [
  { key: 'default', caption: 'Default' },
  { key: 'submitting', caption: 'Submitting' },
  { key: 'error', caption: 'Save failed' },
];

export default function ConsentPreview() {
  const [active, setActive] = useState(0);
  const [run, setRun] = useState(0);
  const [accepted, setAccepted] = useState(false);
  const variant = VARIANTS[active];

  return (
    <>
      <div className="fixed left-0 right-0 top-0 z-[70] flex flex-wrap gap-2 bg-black/80 p-3 backdrop-blur">
        {VARIANTS.map((v, i) => (
          <button
            key={v.key}
            onClick={() => {
              setActive(i);
              setAccepted(false);
              setRun((r) => r + 1);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              i === active ? 'bg-accent text-black' : 'bg-white/10 text-white'
            }`}
          >
            {v.caption}
          </button>
        ))}
      </div>

      {accepted ? (
        <div className="flex min-h-screen items-center justify-center p-5 text-alternate">
          Apstiprināts — gate dissolves here.
        </div>
      ) : (
        <EntryRulesConsentModal
          key={`${variant.key}-${run}`}
          isSubmitting={variant.key === 'submitting'}
          errorMessage={variant.key === 'error' ? 'Neizdevās saglabāt. Lūdzu mēģini vēlreiz.' : ''}
          onAccept={() => setAccepted(true)}
          onSignOut={() => {}}
        />
      )}
    </>
  );
}
