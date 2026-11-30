'use client';

import { useQuery } from '@tanstack/react-query';

/**
 * Public live count for the landing page. The API returns { live: null } unless
 * more than 5 people are in, so a quiet gym is never advertised.
 */
export function useOccupancy() {
  return useQuery({
    queryKey: ['public', 'occupancy'],
    queryFn: async () => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/public/occupancy`);
      if (!res.ok) return { live: null };
      const json = await res.json();
      return json.data ?? json;
    },
    refetchInterval: 60 * 1000,
    refetchOnWindowFocus: true,
    retry: false,
    staleTime: 30 * 1000,
  });
}

export const peopleLabel = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'cilvēks' : 'cilvēki'}`;
