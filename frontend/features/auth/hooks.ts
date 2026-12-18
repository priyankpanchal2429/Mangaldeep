'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authApi } from './api';
import { QUERY_KEYS } from '@/lib/constants';

export function useAdminMe() {
  return useQuery({
    queryKey: QUERY_KEYS.adminMe,
    queryFn: authApi.me,
    retry: false,
    staleTime: 60_000,
  });
}

export function useDashboardStats() {
  return useQuery({
    queryKey: QUERY_KEYS.dashboardStats,
    queryFn: authApi.getDashboardStats,
    staleTime: 10_000,
  });
}

export function useAdminLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ username, password }: { username: string; password: string }) =>
      authApi.login(username, password),
    onSuccess: (admin) => {
      qc.setQueryData(QUERY_KEYS.adminMe, admin);
    },
  });
}

export function useAdminLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      qc.removeQueries({ queryKey: QUERY_KEYS.adminMe });
      qc.removeQueries({ queryKey: QUERY_KEYS.dashboardStats });
      void qc.invalidateQueries({ queryKey: ['products'] });
      void qc.invalidateQueries({ queryKey: ['categories'] });
      void qc.invalidateQueries({ queryKey: ['banners'] });
    },
  });
}
