'use client';

import { useState } from 'react';
import { LuMail, LuUsers } from 'react-icons/lu';
import Loader from '../ui/Loader';
import { useCreateTeam, useJoinTeam } from '@/hooks/queries/useTeams';

const inputClass =
  'w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-base text-foreground placeholder:text-alternate focus:border-accent focus:outline-none';

/** Shown to members without a team: join with a code, or create one. */
const JoinOrCreate = () => {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);
  const join = useJoinTeam();
  const create = useCreateTeam();

  const cleanCode = code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);

  return (
    <div className="flex flex-col gap-3.5 px-5 py-3.5">
      <div className="flex flex-col gap-2 pb-2">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-container">
          <LuUsers className="text-[26px] text-accent" aria-hidden />
        </div>
        <h2 className="text-2xl font-bold">Trenējies kopā ar draugiem</h2>
        <p className="text-alternate">Katrs apmeklējums skaitās komandai. Redzi, kurš šonedēļ jau bijis, un trenējieties kopā.</p>
      </div>

      <form
        className="flex flex-col gap-3 rounded-xl bg-container p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (cleanCode.length === 6) join.mutate(cleanCode);
        }}
      >
        <label htmlFor="team-code" className="text-lg font-bold">
          Pievienoties ar kodu
        </label>
        <p className="-mt-2 text-sm text-alternate">Ievadi 6 simbolu kodu, ko saņēmi no drauga</p>
        <input
          id="team-code"
          value={cleanCode}
          onChange={(e) => setCode(e.target.value)}
          inputMode="text"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          placeholder="K7M4QX"
          className={`${inputClass} text-center font-mono text-2xl tracking-[0.4em]`}
          aria-describedby="team-code-note"
        />
        {join.isError && <p className="text-sm text-error">{join.error.message}</p>}
        <button
          type="submit"
          disabled={cleanCode.length !== 6 || join.isPending}
          className="flex h-12 items-center justify-center rounded-lg bg-accent font-medium uppercase text-background transition-transform duration-150 active:scale-[0.97] disabled:opacity-40"
        >
          {join.isPending ? <Loader /> : 'Pievienoties'}
        </button>
        <p id="team-code-note" className="text-xs text-alternate">
          Vari būt tikai vienā privātā komandā.
        </p>
      </form>

      <div className="flex items-center gap-3 text-xs uppercase text-alternate">
        <span className="h-px flex-1 bg-white/10" />
        vai
        <span className="h-px flex-1 bg-white/10" />
      </div>

      <div className="flex flex-col gap-3 rounded-xl bg-container p-5">
        <h3 className="text-lg font-bold">Izveido savu komandu</h3>
        <p className="-mt-2 text-sm text-alternate">Tu kļūsi par administratoru un saņemsi kodu, ko nosūtīt draugiem.</p>
        {creating ? (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim().length >= 2) create.mutate(name);
            }}
          >
            <label htmlFor="team-name" className="sr-only">
              Komandas nosaukums
            </label>
            <input
              id="team-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={30}
              autoFocus
              placeholder="Komandas nosaukums"
              className={inputClass}
            />
            <p className="text-xs text-alternate">Nosaukums būs redzams citiem kluba biedriem, arī komandu reitingā.</p>
            {create.isError && <p className="text-sm text-error">{create.error.message}</p>}
            <button
              type="submit"
              disabled={name.trim().length < 2 || create.isPending}
              className="flex h-12 items-center justify-center rounded-lg bg-accent font-medium uppercase text-background transition-transform duration-150 active:scale-[0.97] disabled:opacity-40"
            >
              {create.isPending ? <Loader /> : 'Izveidot komandu'}
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="flex h-12 items-center justify-center rounded-lg bg-white/5 font-medium uppercase text-foreground transition-transform duration-150 active:scale-[0.97]"
          >
            Izveidot komandu
          </button>
        )}
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-white/10 p-4">
        <LuMail className="mt-0.5 shrink-0 text-lg text-alternate" aria-hidden />
        <p className="text-sm text-alternate">
          <span className="font-semibold text-foreground">Katru pirmdienu saņemsi e-pastu.</span> Komandas nedēļas
          kopsavilkums. No e-pastiem vari atteikties jebkurā brīdī.
        </p>
      </div>
    </div>
  );
};

export default JoinOrCreate;
