'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { bannersApi, BannerPayload } from './api';
import { BannerPlacement } from '@/types';
import { QUERY_KEYS } from '@/lib/constants';

export function useBanners(placement?: BannerPlacement, isAdmin = false) {
  return useQuery({
    queryKey: QUERY_KEYS.banners(placement, isAdmin),
    queryFn: () => bannersApi.list(placement, isAdmin ? 'all' : 'true'),
  });
}

export function useBannerMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ['banners'] });
    void qc.invalidateQueries({ queryKey: QUERY_KEYS.dashboardStats });
  };

  return {
    createBanner: useMutation({
      mutationFn: (payload: BannerPayload) => bannersApi.create(payload),
      onSuccess: invalidate,
    }),
    updateBanner: useMutation({
      mutationFn: ({ id, payload }: { id: string; payload: Partial<BannerPayload> }) =>
        bannersApi.update(id, payload),
      onSuccess: invalidate,
    }),
    deleteBanner: useMutation({
      mutationFn: (id: string) => bannersApi.remove(id),
      onSuccess: invalidate,
    }),
  };
}
