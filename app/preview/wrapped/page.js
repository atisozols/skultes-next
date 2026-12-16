'use client';
// DEV PREVIEW — Ozols Wrapped 2026 share demo with sample data.
// Not linked in the app; visit /preview/wrapped directly. Each card is the real
// 1080×1920 PNG from /api/wrapped/card, and DALĪTIES shares exactly that file.

import { useCallback, useEffect, useRef, useState } from 'react';
import { STEPS } from '@/lib/wrapped/demoData';

// Instagram's share target is pickier about PNGs than JPEGs, so the shared
// file is a JPEG made from the server PNG (the PNG is kept if that fails).
const toJpeg = async (png) => {
  try {
    const bitmap = await createImageBitmap(png);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0);
    const jpeg = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
    return jpeg || png;
  } catch {
    return png;
  }
};

const cardUrl = (key, id) => `/api/wrapped/card?card=${key}&v=${encodeURIComponent(id)}`;

export default function WrappedPreviewPage() {
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState(() => Object.fromEntries(STEPS.map((s) => [s.key, s.variants[0].id])));
  const [images, setImages] = useState({}); // url -> { blob, src }
  const [status, setStatus] = useState('');
  const pending = useRef(new Set());

  const current = STEPS[step];
  const url = cardUrl(current.key, picks[current.key]);
  const image = images[url];

  // Fetch the PNG ahead of the tap, so sharing runs straight from the click
  // (iOS drops the share permission if the click waits on a network request).
  const load = useCallback((u) => {
    if (pending.current.has(u)) return;
    pending.current.add(u);
    fetch(u)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.blob();
      })
      .then(toJpeg)
      .then((blob) => setImages((m) => ({ ...m, [u]: { blob, src: URL.createObjectURL(blob) } })))
      .catch((e) => {
        pending.current.delete(u);
        setStatus(`Attēlu neizdevās ielādēt: ${e.message}`);
      });
  }, []);

  useEffect(() => {
    load(url);
    const next = STEPS[step + 1];
    if (next) load(cardUrl(next.key, picks[next.key]));
  }, [url, step, picks, load]);

  const go = (i) => {
    setStatus('');
    setStep(Math.max(0, Math.min(STEPS.length - 1, i)));
  };

  const share = async () => {
    if (!image) return;
    const ext = image.blob.type === 'image/jpeg' ? 'jpg' : 'png';
    const file = new File([image.blob], `ozols-2026-${current.key}.${ext}`, { type: image.blob.type });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        setStatus('Dalīšanas logs aizvērts.');
      } catch (e) {
        setStatus(e.name === 'AbortError' ? 'Dalīšana atcelta.' : `Neizdevās dalīties: ${e.message}`);
      }
      return;
    }
    const a = document.createElement('a');
    a.href = image.src;
    a.download = file.name;
    a.click();
    setStatus('Šī ierīce neatbalsta dalīšanos ar failiem, tāpēc attēls tika lejupielādēts.');
  };

  return (
    <main className="min-h-screen bg-black px-5 pb-10 pt-4 text-white">
      <div className="mx-auto flex max-w-[420px] flex-col gap-3.5">
        <div className="flex gap-1">
          {STEPS.map((s, i) => (
            <button
              key={s.key}
              type="button"
              aria-label={s.label}
              onClick={() => go(i)}
              className="flex h-5 flex-1 items-center"
            >
              <span className={`h-[3px] w-full rounded-full ${i <= step ? 'bg-white' : 'bg-white/20'}`} />
            </button>
          ))}
        </div>

        <div className="relative mx-auto w-full overflow-hidden rounded-xl bg-container" style={{ aspectRatio: '9 / 16', maxHeight: '70vh', maxWidth: 'calc(70vh * 9 / 16)' }}>
          {image ? (
            <img src={image.src} alt={`Wrapped kartīte: ${current.label}`} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-alternate">Gatavo attēlu…</div>
          )}
          {/* Narrow tap strips, so the middle of the image stays free for a long press (iOS: Share / Save to Photos). */}
          <button type="button" aria-label="Iepriekšējā kartīte" onClick={() => go(step - 1)} className="absolute inset-y-0 left-0 w-[15%]" />
          <button type="button" aria-label="Nākamā kartīte" onClick={() => go(step + 1)} className="absolute inset-y-0 right-0 w-[15%]" />
        </div>

        <button
          type="button"
          onClick={share}
          disabled={!image}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 font-medium uppercase tracking-wide text-black disabled:opacity-50"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
            <polyline points="16 6 12 2 8 6" />
            <line x1="12" y1="2" x2="12" y2="15" />
          </svg>
          Dalīties
        </button>
        <p className="text-center text-xs text-alternate">Nav Instagram sarakstā? Turi nospiestu attēlu un izvēlies “Kopīgot”, vai saglabā attēlu un pievieno to stāstam Instagram lietotnē.</p>
        {status && <p className="text-center text-sm text-alternate">{status}</p>}

        <section className="mt-4 flex flex-col gap-2.5 rounded-xl bg-container p-3.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-alternate">Demo · {current.label}: varianti</p>
          <div className="flex flex-wrap gap-1.5">
            {current.variants.map((v) => {
              const on = picks[current.key] === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setStatus('');
                    setPicks((p) => ({ ...p, [current.key]: v.id }));
                  }}
                  className={`min-h-9 rounded-lg px-3 text-xs font-medium ${on ? 'bg-accent text-black' : 'bg-white/5 text-white'}`}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
          <a href={url} target="_blank" rel="noreferrer" className="text-sm text-accent">
            Atvērt PNG jaunā cilnē
          </a>
        </section>
      </div>
    </main>
  );
}
