'use client';

import { useAuth } from '@clerk/nextjs';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { BONUSES_KEY } from './useBonuses';

export const SURVEY_KEY = ['survey-current'];

/** The one survey to show on Pārskats, or null. */
export function useCurrentSurvey() {
  const { getToken, isLoaded, isSignedIn, userId } = useAuth();
  return useQuery({
    queryKey: [...SURVEY_KEY, userId],
    queryFn: async () => (await apiFetch(getToken, '/api/surveys/current')).data,
    enabled: isLoaded && isSignedIn,
    staleTime: 5 * 60 * 1000,
    retry: (count, error) => (error?.status >= 400 && error?.status < 500 ? false : count < 1),
  });
}

/** Each answer is saved as it's given, so a half-finished survey still counts. */
export function useSurveyAnswer(surveyId) {
  const { getToken } = useAuth();
  return useMutation({
    mutationFn: ({ questionId, value }) =>
      apiFetch(getToken, `/api/surveys/${surveyId}/answer`, { method: 'POST', body: { questionId, value } }),
  });
}

export function useSurveyComplete(surveyId) {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => (await apiFetch(getToken, `/api/surveys/${surveyId}/complete`, { method: 'POST' })).data,
    onSuccess: (data) => {
      if (data?.bonusDays || data?.bonusPercent) queryClient.invalidateQueries({ queryKey: BONUSES_KEY });
    },
  });
}

export function useSurveyDismiss(surveyId) {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch(getToken, `/api/surveys/${surveyId}/dismiss`, { method: 'POST' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SURVEY_KEY }),
  });
}
