import { apiClient } from '@/lib/apiClient';
import { Category, ImageAsset } from '@/types';

export interface CategoryPayload {
  name: string;
  description?: string;
  image?: ImageAsset | null;
  displayOrder?: number;
  active?: boolean;
}

export const categoriesApi = {
  async list(onlyActive = false): Promise<Category[]> {
    const res = await apiClient.get<Category[]>('/categories', {
      active: onlyActive ? 'true' : undefined,
    });
    return res.data;
  },

  async create(payload: CategoryPayload): Promise<Category> {
    const res = await apiClient.post<Category>('/categories', payload);
    return res.data;
  },

  async update(id: string, payload: Partial<CategoryPayload>): Promise<Category> {
    const res = await apiClient.put<Category>(`/categories/${id}`, payload);
    return res.data;
  },

  async remove(id: string, reassignToCategoryId?: string): Promise<void> {
    await apiClient.delete(`/categories/${id}`, {
      query: reassignToCategoryId ? { reassignToCategoryId } : undefined,
    });
  },
};
