import { apiClient } from '@/lib/apiClient';
import { Banner, BannerPlacement, ImageAsset } from '@/types';

export interface BannerPayload {
  title: string;
  description?: string;
  image: ImageAsset;
  link?: string;
  placement: BannerPlacement;
  active: boolean;
  displayOrder: number;
}

export const bannersApi = {
  async list(placement?: BannerPlacement, active?: 'true' | 'false' | 'all'): Promise<Banner[]> {
    const res = await apiClient.get<Banner[]>('/banners', { placement, active });
    return res.data;
  },

  async create(payload: BannerPayload): Promise<Banner> {
    const res = await apiClient.post<Banner>('/banners', payload);
    return res.data;
  },

  async update(id: string, payload: Partial<BannerPayload>): Promise<Banner> {
    const res = await apiClient.put<Banner>(`/banners/${id}`, payload);
    return res.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/banners/${id}`);
  },
};
