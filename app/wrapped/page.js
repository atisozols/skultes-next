'use client';
// Ozols Wrapped: the member's year as story cards. Each card is the real
// 1080×1920 image from /api/wrapped/card, and DALĪTIES shares exactly that
// image. A fifth card (private hall) shows for members who booked it this year.
// Opens, cards seen (all of them = complete) and share presses are logged
// to Customer.wrappedEvents through /api/wrapped/event.

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LuShare, LuX } from 'react-icons/lu';
import { Button } from '@/components/ui/Button';
import LoadingLogo from '@/components/wrapped/LoadingLogo';
import { CARD_LABELS } from '@/lib/wrapped/cards';
import { shareImage, toJpeg } from '@/lib/wrapped/share';
import { useWrapped, useWrappedEvent } from '@/hooks/queries/useWrapped';

const cardUrl = (key) => `/api/wrapped/card?card=${key}`;

export default function WrappedPage() {
  const router = useRouter();
  const { data, isLoading, isError } = useWrapped();
  const logEvent = useWrappedEvent();
  const ready = Boolean(data?.active && data?.eligible);
  const cards = useMemo(() => data?.cards || [], [data?.cards]); // 4, or 5 with the private hall card

  const [step, setStep] = useState(0);
  const [images, setImages] = useState({}); // key -> { blob, src }
  const [failed, setFailed] = useState(false);
  const [status, setStatus] = useState('');
  const logged = useRef(new Set());

  // Fetch every card up front, so DALĪTIES can share straight from the tap.
  useEffect(() => {
    if (!ready) return undefined;
    let cancelled = false;
    const urls = [];
    cards.forEach((key) => {
      fetch(cardUrl(key))
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.blob();
        })
        .then(toJpeg)
        .then((blob) => {
          if (cancelled) return;
          const src = URL.createObjectURL(blob);
          urls.push(src);
          setImages((m) => ({ ...m, [key]: { blob, src } }));
        })
        .catch(() => !cancelled && setFailed(true));
    });
    return () => {
      cancelled = true;
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [ready, cards]);

  const once = useCallback(
    (id, type, card) => {
      if (logged.current.has(id)) return;
      logged.current.add(id);
      logEvent(type, card);
    },
    [logEvent],
  );

  useEffect(() => {
    if (ready) once('open', 'open');
  }, [ready, once]);

  // The story starts only once every card has loaded; until then the logo pulses.
  const loaded = cards.length > 0 && cards.every((k) => images[k]);

  // A card counts as seen once its image is on screen.
  const key = cards[step];
  const image = images[key];
  useEffect(() => {
    if (loaded && image) once(`card-${key}`, 'card', key);
  }, [loaded, image, key, once]);

  const go = useCallback(
    (i) => {
      setStatus('');
      setStep(Math.max(0, Math.min(cards.length - 1, i)));
    },
    [cards.length],
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') go(step + 1);
      if (e.key === 'ArrowLeft') go(step - 1);
      if (e.key === 'Escape') router.push('/');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, step, router]);

  const share = async () => {
    if (!image) return;
    logEvent('share', key);
    try {
      const result = await shareImage(image.blob, `ozols-2026-${key}`);
      if (result === 'downloaded') setStatus('Attēls saglabāts. Pievieno to stāstam Instagram lietotnē.');
    } catch {
      setStatus('Neizdevās dalīties. Mēģini vēlreiz.');
    }
  };

  if (isLoading || (!data && !isError) || (ready && !loaded && !failed)) {
    return (
      <Shell>
        <LoadingLogo />
      </Shell>
    );
  }

  if (!ready || failed) {
    return (
      <Shell>
        <div className="m-auto flex flex-col items-center gap-4 text-center">
          <p className="text-alternate">
            {isError || failed
              ? 'Neizdevās ielādēt. Mēģini vēlreiz.'
              : data?.active
                ? 'Šogad vēl nav apmeklējumu, ko parādīt.'
                : 'Gada kopsavilkums šobrīd nav pieejams.'}
          </p>
          <Button href="/" className="font-medium uppercase">
            Uz sākumu
          </Button>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1">
          {cards.map((k, i) => (
            <button key={k} type="button" aria-label={CARD_LABELS[k]} onClick={() => go(i)} className="flex h-6 flex-1 items-center">
              <span className={`h-[3px] w-full rounded-full transition-colors ${i <= step ? 'bg-white' : 'bg-white/20'}`} />
            </button>
          ))}
        </div>
        <Link href="/" aria-label="Aizvērt" className="-mr-2 flex h-10 w-10 items-center justify-center text-2xl text-white">
          <LuX aria-hidden />
        </Link>
      </div>

      <div className="flex min-h-0 flex-1 items-center justify-center py-3">
        <div className="relative aspect-[9/16] h-full max-h-full max-w-full overflow-hidden rounded-xl bg-container">
          <img src={image.src} alt={`Tavs 2026. gads: ${CARD_LABELS[key]}`} className="h-full w-full select-none object-cover" draggable={false} />
          <button type="button" aria-label="Iepriekšējā kartīte" onClick={() => go(step - 1)} className="absolute inset-y-0 left-0 w-1/3" />
          <button type="button" aria-label="Nākamā kartīte" onClick={() => go(step + 1)} className="absolute inset-y-0 right-0 w-2/3" />
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <Button onClick={share} icon={<LuShare className="text-lg" />} className="w-full font-medium uppercase disabled:opacity-50">
          Dalīties
        </Button>
        <p className="min-h-4 text-center text-xs text-alternate">
          {status || 'Ja Instagram nav sarakstā, saglabā attēlu un pievieno to stāstam Instagram lietotnē.'}
        </p>
      </div>
    </Shell>
  );
}

function Shell({ children }) {
  return (
    <main className="fixed inset-0 z-50 flex flex-col bg-black px-5 pb-[max(env(safe-area-inset-bottom),1rem)] pt-[max(env(safe-area-inset-top),0.75rem)] text-white">
      <div className="mx-auto flex h-full w-full max-w-[440px] flex-col">{children}</div>
    </main>
  );
}
