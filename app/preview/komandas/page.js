'use client';
// DEV PREVIEW — the Komandas release screens with fixed demo data, no backend
// needed. Not linked in the app; visit /preview/komandas directly.

import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MyTeam from '@/components/teams/MyTeam';
import JoinOrCreate from '@/components/teams/JoinOrCreate';
import ClubRanking from '@/components/teams/ClubRanking';
import { ClubConsent, ClubLocked } from '@/components/teams/ClubConsent';
import BonusCard from '@/components/membership/BonusCard';
import Section from '@/components/ui/Section';
import Container from '@/components/ui/Container';
import DayAvailability from '@/components/reservation/DayAvailability';

const U = undefined; // Clerk userId is undefined here, so the cache keys use it too.
const DAY = 86400000;

const TEAM = {
  id: 't1',
  name: 'Rīta ekipāža',
  code: 'RITA42',
  isAdmin: true,
  memberCount: 7,
  members: [],
};

const teamRanking = (period) => ({
  period,
  total: period === 'week' ? 19 : period === 'month' ? 74 : 812,
  prevTotal: period === 'all' ? null : period === 'week' ? 15 : 69,
  change: period === 'all' ? null : period === 'week' ? 4 : 5,
  changePct: period === 'all' ? null : period === 'week' ? 27 : 7,
  memberCount: 7,
  activeCount: 6,
  hiddenCount: 1,
  trainedTogether: period === 'all' ? 96 : period === 'week' ? 3 : 11,
  prevTrainedTogether: period === 'all' ? null : period === 'week' ? 2 : 9,
  rows: [
    { id: 'a', name: 'Laura K.', isMe: false, visits: 5, rank: 1 },
    { id: 'me', name: 'Kārlis F.', isMe: true, visits: 4, rank: 2 },
    { id: 'b', name: 'Rūdolfs B.', isMe: false, visits: 4, rank: 2 },
    { id: 'c', name: 'Elīna S.', isMe: false, visits: 3, rank: 4 },
    { id: 'd', name: 'Kristaps V.', isMe: false, visits: 2, rank: 5 },
    { id: 'e', name: 'Marta L.', isMe: false, visits: 1, rank: 6 },
  ],
});

const clubRanking = (period) => ({
  period,
  range: { from: '01.11.2026', to: '30.11.2026' },
  total: 64,
  me: { rank: 11, visits: 12, change: 3 },
  top: [
    ['Laura K.', 21], ['Jānis P.', 19], ['Rūdolfs B.', 18], ['Anna M.', 18], ['Gatis Z.', 16],
    ['Elīna S.', 15], ['Toms R.', 15], ['Ieva D.', 14], ['Mārtiņš A.', 14], ['Dace K.', 13],
  ].map(([name, visits], i, all) => ({
    id: `top${i}`,
    name,
    visits,
    isMe: false,
    rank: all.findIndex((r) => r[1] === visits) + 1,
  })),
  gap: false,
  around: [
    { id: 'me', name: 'Kārlis F.', visits: 12, isMe: true, rank: 11 },
    { id: 'x1', name: 'Sanita G.', visits: 11, isMe: false, rank: 12 },
  ],
  hasMore: true,
  teams: {
    clubAvg: 7.6,
    myTeamId: 't1',
    teams: [
      { id: 't1', name: 'Rīta ekipāža', size: 7, avg: 11.6, score: 10.1, rank: 1 },
      { id: 't2', name: 'Brāļi', size: 2, avg: 13.0, score: 9.4, rank: 2 },
      { id: 't3', name: 'Spēka vienība', size: 5, avg: 9.8, score: 8.8, rank: 3 },
      { id: 't4', name: 'Ozola zari', size: 6, avg: 8.9, score: 8.4, rank: 4 },
      { id: 't5', name: 'Pusdienu pauze', size: 4, avg: 7.0, score: 7.3, rank: 5 },
    ],
  },
});

function seeded() {
  const qc = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });
  ['week', 'month', 'all'].forEach((p) => qc.setQueryData(['team', 'ranking', U, p], teamRanking(p)));
  ['d30', 'year', 'all'].forEach((p) => qc.setQueryData(['club', 'ranking', U, p, false], clubRanking(p)));
  qc.setQueryData(['club', 'score-info'], { clubAvg: 7.6 });
  qc.setQueryData(['bonuses', U], {
    bestBefore: new Date(Date.now() + 15 * DAY).toISOString(),
    history: [],
    active: [
      {
        id: 'b1',
        hours: 72,
        value: { amount: 3, unit: 'dienas' },
        note: 'Sasniegts 3. līmenis',
        expiresAt: new Date(Date.now() + 30 * DAY).toISOString(),
      },
      {
        id: 'b2',
        kind: 'private',
        percent: 50,
        maxBaseAmount: 5000,
        usedBaseAmount: 2500,
        availableBase: 2500,
        value: { amount: 50, unit: '%' },
        note: 'Paldies par aptauju',
        expiresAt: new Date(Date.now() + 6 * DAY).toISOString(),
      },
    ],
  });
  return qc;
}

const Phone = ({ caption, children }) => (
  <div className="flex flex-col gap-2">
    <span className="font-mono text-xs text-alternate">{caption}</span>
    <div className="relative w-[390px] overflow-hidden rounded-[28px] border border-white/10 bg-background pb-6">{children}</div>
  </div>
);

export default function KomandasPreview() {
  const [qc] = useState(seeded);
  return (
    <QueryClientProvider client={qc}>
      <main className="flex min-h-screen flex-wrap items-start gap-8 bg-[#0b0b0b] p-8 text-foreground">
        <Phone caption="Mana komanda">
          <MyTeam team={TEAM} />
        </Phone>
        <Phone caption="Kluba reitings">
          <ClubRanking inTeam />
        </Phone>
        <Phone caption="Bonuss zem Progress">
          <Section title="Progress">
            <div className="h-40 rounded-xl bg-container" />
            <BonusCard />
          </Section>
        </Phone>
        <Phone caption="Kluba piekrišana">
          <ClubConsent displayName="Kārlis F." onLater={() => {}} />
        </Phone>
        <Phone caption="Bez komandas">
          <JoinOrCreate />
        </Phone>
        <Phone caption="Privātā zāle: dienas noslogojums">
          <Section title="Privātā zāle">
            <Container className="pt-3.5">
              <DayAvailability
                availability={[
                  {
                    date: '2026-12-02T00:00:00.000Z',
                    ranges: [
                      { start: { index: 8 }, end: { index: 14 } },
                      { start: { index: 20 }, end: { index: 26 } },
                      { start: { index: 36 }, end: { index: 42 } },
                      { start: { index: 44 }, end: { index: 48 } },
                    ],
                  },
                ]}
                cart={[{ date: '2026-12-02', start_index: 62, end_index: 66 }]}
                date="2026-12-02"
                time="18:00"
                duration={6}
              />
              <div className="h-3.5" />
            </Container>
          </Section>
        </Phone>
        <Phone caption="Pēc pamešanas">
          <ClubLocked lockedUntil={new Date(Date.now() + 23 * DAY).toISOString()} />
        </Phone>
      </main>
    </QueryClientProvider>
  );
}
