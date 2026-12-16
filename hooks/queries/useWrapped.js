'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { apiFetch } from '@/lib/api';

export const WRAPPED_KEY = ['wrapped'];

/** Wrapped for the signed-in member: { active, eligible, me, club, … }. */
export function useWrapped() {
  const { getToken, isLoaded, isSignedIn, userId } = useAuth();
  return useQuery({
    queryKey: [...WRAPPED_KEY, userId],
    queryFn: async () => (await apiFetch(getToken, '/api/wrapped')).data,
    enabled: isLoaded && isSignedIn,
    staleTime: 10 * 60 * 1000,
    retry: (count, error) => (error?.status >= 400 && error?.status < 500 ? false : count < 1),
  });
}

/**
 * Logs a Wrapped event (banner, open, card, share) to Customer.wrappedEvents.
 * Fire and forget: tracking never gets in the member's way.
 */
export function useWrappedEvent() {
  const { getToken } = useAuth();
  return useCallback(
    (type, card) => {
      apiFetch(getToken, '/api/wrapped/event', { method: 'POST', body: { type, card } }).catch(() => {});
    },
    [getToken],
  );
}
