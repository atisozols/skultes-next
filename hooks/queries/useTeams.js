'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';

export const MY_TEAM_KEY = ['team', 'me'];
export const TEAM_RANKING_KEY = ['team', 'ranking'];

const retry = (count, error) => (error?.status >= 400 && error?.status < 500 ? false : count < 2);

export function useMyTeam() {
  const { getToken, isLoaded, isSignedIn, userId } = useAuth();
  return useQuery({
    queryKey: [...MY_TEAM_KEY, userId],
    queryFn: async () => (await apiFetch(getToken, '/api/teams/me')).data,
    enabled: isLoaded && isSignedIn,
    staleTime: 60 * 1000,
    retry,
  });
}

export function useTeamRanking(period, enabled = true) {
  const { getToken, isLoaded, isSignedIn, userId } = useAuth();
  return useQuery({
    queryKey: [...TEAM_RANKING_KEY, userId, period],
    queryFn: async () => (await apiFetch(getToken, `/api/teams/ranking?period=${period}`)).data,
    enabled: isLoaded && isSignedIn && enabled,
    staleTime: 60 * 1000,
    placeholderData: (prev) => prev,
    retry,
  });
}

function useTeamMutation(fn) {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars) => fn(getToken, vars),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team'] });
      queryClient.invalidateQueries({ queryKey: ['club'] });
    },
  });
}

export const useCreateTeam = () =>
  useTeamMutation((t, name) => apiFetch(t, '/api/teams', { method: 'POST', body: { name } }));
export const useJoinTeam = () =>
  useTeamMutation((t, code) => apiFetch(t, '/api/teams/join', { method: 'POST', body: { code } }));
export const useLeaveTeam = () => useTeamMutation((t) => apiFetch(t, '/api/teams/leave', { method: 'POST' }));
export const useRenameTeam = () =>
  useTeamMutation((t, name) => apiFetch(t, '/api/teams', { method: 'PATCH', body: { name } }));
export const useRotateCode = () => useTeamMutation((t) => apiFetch(t, '/api/teams/code', { method: 'POST' }));
export const useRemoveMember = () =>
  useTeamMutation((t, id) => apiFetch(t, `/api/teams/members/${id}`, { method: 'DELETE' }));
export const useDeleteTeam = () => useTeamMutation((t) => apiFetch(t, '/api/teams', { method: 'DELETE' }));
export const useMarkIntroSeen = () =>
  useTeamMutation((t) => apiFetch(t, '/api/teams/intro-seen', { method: 'POST' }));
