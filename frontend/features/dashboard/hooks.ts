'use client';

import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from './api';
import { QUERY_KEYS } from '@/lib/constants';

export function useDashboardStats() {
  return useQuery({
    queryKey: QUERY_KEYS.dashboardStats,
    queryFn: dashboardApi.getStats,
    staleTime: 10_000,
  });
}
