'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { categoriesApi, CategoryPayload } from './api';
import { QUERY_KEYS } from '@/lib/constants';

export function useCategories(isAdmin = false) {
  return useQuery({
    queryKey: QUERY_KEYS.categories(isAdmin),
    queryFn: () => categoriesApi.list(!isAdmin),
  });
}

export function useCategoryMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ['categories'] });
    void qc.invalidateQueries({ queryKey: ['products'] });
    void qc.invalidateQueries({ queryKey: QUERY_KEYS.dashboardStats });
  };

  return {
    createCategory: useMutation({
      mutationFn: (payload: CategoryPayload) => categoriesApi.create(payload),
      onSuccess: invalidate,
    }),
    updateCategory: useMutation({
      mutationFn: ({ id, payload }: { id: string; payload: Partial<CategoryPayload> }) =>
        categoriesApi.update(id, payload),
      onSuccess: invalidate,
    }),
    deleteCategory: useMutation({
      mutationFn: ({ id, reassignToCategoryId }: { id: string; reassignToCategoryId?: string }) =>
        categoriesApi.remove(id, reassignToCategoryId),
      onSuccess: invalidate,
    }),
  };
}
