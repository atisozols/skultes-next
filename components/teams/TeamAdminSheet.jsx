'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import Sheet from '../ui/Sheet';
import Loader from '../ui/Loader';
import { useDeleteTeam, useRemoveMember, useRenameTeam, useRotateCode } from '@/hooks/queries/useTeams';

/** Admin settings: code, name, members, delete. */
const TeamAdminSheet = ({ open, onClose, team }) => {
  const [name, setName] = useState(team?.name || '');
  const [confirmRemove, setConfirmRemove] = useState(null);
  const rename = useRenameTeam();
  const rotate = useRotateCode();
  const remove = useRemoveMember();
  const del = useDeleteTeam();
  if (!team) return null;

  const others = team.members.filter((m) => !m.isMe);

  return (
    <Sheet open={open} onClose={onClose} labelledBy="team-admin-title">
      <div className="flex flex-col gap-6">
        <h2 id="team-admin-title" className="text-xl font-bold">
          Komandas iestatījumi
        </h2>

        <section className="flex flex-col gap-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-alternate">Komandas kods</p>
          <div className="flex items-center gap-3">
            <span className="flex-1 rounded-lg bg-white/5 px-4 py-3 text-center font-mono text-2xl tracking-[0.4em]">{team.code}</span>
            <button
              type="button"
              onClick={() => rotate.mutate()}
              disabled={rotate.isPending}
              className="h-12 rounded-lg bg-white/5 px-4 text-sm font-medium transition-transform duration-150 active:scale-[0.97]"
            >
              {rotate.isPending ? <Loader /> : 'Jauns kods'}
            </button>
          </div>
          <p className="text-xs text-alternate">Jauns kods padara veco nederīgu. Esošie dalībnieki paliek komandā.</p>
        </section>

        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            rename.mutate(name);
          }}
        >
          <label htmlFor="team-rename" className="text-xs font-semibold uppercase tracking-wide text-alternate">
            Nosaukums
          </label>
          <div className="flex gap-3">
            <input
              id="team-rename"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={30}
              className="flex-1 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-foreground focus:border-accent focus:outline-none"
            />
            <button
              type="submit"
              disabled={rename.isPending || name.trim() === team.name}
              className="h-12 rounded-lg bg-accent px-4 text-sm font-medium uppercase text-background transition-transform duration-150 active:scale-[0.97] disabled:opacity-40"
            >
              {rename.isPending ? <Loader /> : 'Saglabāt'}
            </button>
          </div>
          {rename.isError && <p className="text-sm text-error">{rename.error.message}</p>}
        </form>

        <section className="flex flex-col gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-alternate">Dalībnieki · {team.memberCount}</p>
          <ul className="flex flex-col">
            {team.members.map((m) => (
              <li key={m.id} className="flex items-center gap-3 border-b border-white/5 py-3 last:border-0">
                <span className="flex flex-1 flex-col">
                  <span className="font-medium">
                    {m.name}
                    {m.isMe ? ' (Tu)' : ''}
                  </span>
                  <span className="text-xs text-alternate">
                    {m.isAdmin ? 'Administrators' : m.joinedAt ? `Pievienojās ${format(new Date(m.joinedAt), 'dd.MM.yyyy')}` : ''}
                  </span>
                </span>
                {!m.isMe &&
                  (confirmRemove === m.id ? (
                    <button
                      type="button"
                      onClick={() => remove.mutate(m.id, { onSettled: () => setConfirmRemove(null) })}
                      className="h-10 rounded-lg bg-accent px-3 text-sm font-medium text-background"
                    >
                      {remove.isPending ? <Loader /> : 'Apstiprināt'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmRemove(m.id)}
                      className="h-10 rounded-lg bg-white/5 px-3 text-sm font-medium text-foreground"
                    >
                      Noņemt
                    </button>
                  ))}
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-2 border-t border-white/10 pt-5">
          <p className="text-sm text-alternate">
            {others.length
              ? `Komandu var dzēst, kad visi pārējie dalībnieki ir noņemti. Vēl palikuši ${others.length}.`
              : 'Tu esi vienīgais dalībnieks. Komandu var dzēst.'}
          </p>
          <button
            type="button"
            disabled={others.length > 0 || del.isPending}
            onClick={() => del.mutate(undefined, { onSuccess: onClose })}
            className="h-12 rounded-lg border border-accent font-medium uppercase text-accent transition-transform duration-150 active:scale-[0.97] disabled:opacity-30"
          >
            {del.isPending ? <Loader /> : 'Dzēst komandu'}
          </button>
        </section>
      </div>
    </Sheet>
  );
};

export default TeamAdminSheet;
