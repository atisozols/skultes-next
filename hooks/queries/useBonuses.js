'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { USER_QUERY_KEY } from './useUser';

export const BONUSES_KEY = ['bonuses'];

export function useBonuses() {
  const { getToken, isLoaded, isSignedIn, userId } = useAuth();
  return useQuery({
    queryKey: [...BONUSES_KEY, userId],
    queryFn: async () => (await apiFetch(getToken, '/api/bonuses')).data,
    enabled: isLoaded && isSignedIn,
    refetchOnWindowFocus: 'always',
    retry: (count, error) => (error?.status >= 400 && error?.status < 500 ? false : count < 2),
  });
}

export function useRedeemBonus() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => apiFetch(getToken, `/api/bonuses/${id}/redeem`, { method: 'POST' }),
    onSuccess: () => {
      // The card shows its own "used" state; refresh the membership date behind it.
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
    },
  });
}
