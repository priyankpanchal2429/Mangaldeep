'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { productsApi, ProductPayload, ProductQueryParams } from './api';
import { QUERY_KEYS } from '@/lib/constants';

export function useProducts(params: ProductQueryParams = {}, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: QUERY_KEYS.products(params as Record<string, unknown>),
    queryFn: () => productsApi.list(params),
    enabled: options?.enabled ?? true,
  });
}

export function useProduct(idOrSlug: string) {
  return useQuery({
    queryKey: QUERY_KEYS.product(idOrSlug),
    queryFn: () => productsApi.getOne(idOrSlug),
    enabled: Boolean(idOrSlug),
  });
}

export function useProductMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ['products'] });
    void qc.invalidateQueries({ queryKey: ['product'] });
    void qc.invalidateQueries({ queryKey: ['categories'] });
    void qc.invalidateQueries({ queryKey: QUERY_KEYS.dashboardStats });
  };

  return {
    createProduct: useMutation({
      mutationFn: (payload: ProductPayload) => productsApi.create(payload),
      onSuccess: invalidate,
    }),
    updateProduct: useMutation({
      mutationFn: ({ id, payload }: { id: string; payload: Partial<ProductPayload> }) =>
        productsApi.update(id, payload),
      onSuccess: invalidate,
    }),
    deleteProduct: useMutation({
      mutationFn: (id: string) => productsApi.remove(id),
      onSuccess: invalidate,
    }),
  };
}
