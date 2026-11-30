'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';

const retry = (count, error) => (error?.status >= 400 && error?.status < 500 ? false : count < 2);

export function useClubStatus() {
  const { getToken, isLoaded, isSignedIn, userId } = useAuth();
  return useQuery({
    queryKey: ['club', 'status', userId],
    queryFn: async () => (await apiFetch(getToken, '/api/club/status')).data,
    enabled: isLoaded && isSignedIn,
    staleTime: 60 * 1000,
    retry,
  });
}

export function useClubRanking(period, { full = false, enabled = true } = {}) {
  const { getToken, isLoaded, isSignedIn, userId } = useAuth();
  return useQuery({
    queryKey: ['club', 'ranking', userId, period, full],
    queryFn: async () => (await apiFetch(getToken, `/api/club/ranking?period=${period}${full ? '&full=1' : ''}`)).data,
    enabled: isLoaded && isSignedIn && enabled,
    staleTime: 60 * 1000,
    placeholderData: (prev) => prev,
    retry,
  });
}

export function useScoreInfo(enabled) {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  return useQuery({
    queryKey: ['club', 'score-info'],
    queryFn: async () => (await apiFetch(getToken, '/api/club/score-info')).data,
    enabled: isLoaded && isSignedIn && enabled,
    staleTime: 60 * 60 * 1000,
    retry,
  });
}

function useClubMutation(path) {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch(getToken, path, { method: 'POST' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['club'] }),
  });
}

export const useJoinClub = () => useClubMutation('/api/club/join');
export const useLeaveClub = () => useClubMutation('/api/club/leave');
