'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export const CONSENTS_QUERY_KEY = ['consents'];

const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL;

export function useConsents() {
  const { getToken, isLoaded, isSignedIn, userId } = useAuth();

  return useQuery({
    queryKey: [...CONSENTS_QUERY_KEY, isSignedIn ? userId : 'signedOut'],
    queryFn: async () => {
      const res = await fetch(`${SERVER_URL}/api/consent/status`, {
        headers: { Authorization: `Bearer ${await getToken()}` },
        cache: 'no-store',
      });
      if (!res.ok) throw Object.assign(new Error('Failed to fetch consents'), { status: res.status });
      return res.json();
    },
    enabled: isLoaded && isSignedIn,
    staleTime: 5 * 60 * 1000,
    retry: (failureCount, error) => (error?.status === 401 ? false : failureCount < 3),
  });
}

export function useAcceptConsentMutation() {
  const { getToken, userId } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (type) => {
      const res = await fetch(`${SERVER_URL}/api/consent/accept`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${await getToken()}`,
        },
        body: JSON.stringify({ type }),
      });
      if (!res.ok) throw new Error('Failed to save consent');
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.setQueryData([...CONSENTS_QUERY_KEY, userId], data);
    },
  });
}
