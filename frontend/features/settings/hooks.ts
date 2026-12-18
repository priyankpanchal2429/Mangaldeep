'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { settingsApi } from './api';
import { QUERY_KEYS } from '@/lib/constants';
import { WebsiteSettings } from '@/types';

export function useSettings() {
  return useQuery({
    queryKey: QUERY_KEYS.settings,
    queryFn: settingsApi.getSettings,
    staleTime: 0, // Price visibility & catalog availability must never be stale
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<WebsiteSettings>) => settingsApi.updateSettings(payload),
    onSuccess: (data) => {
      qc.setQueryData(QUERY_KEYS.settings, data);
      void qc.invalidateQueries({ queryKey: ['products'] });
      void qc.invalidateQueries({ queryKey: ['product'] });
    },
  });
}
