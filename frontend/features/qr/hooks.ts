'use client';

import { useQuery } from '@tanstack/react-query';
import { qrApi } from './api';
import { QUERY_KEYS } from '@/lib/constants';

export function useQrPreview() {
  return useQuery({
    queryKey: QUERY_KEYS.qr,
    queryFn: qrApi.getPreview,
  });
}
