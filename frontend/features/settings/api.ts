import { apiClient } from '@/lib/apiClient';
import { WebsiteSettings } from '@/types';

export const settingsApi = {
  async getSettings(): Promise<WebsiteSettings> {
    const res = await apiClient.get<WebsiteSettings>('/settings');
    return res.data;
  },

  async updateSettings(payload: Partial<WebsiteSettings>): Promise<WebsiteSettings> {
    const res = await apiClient.put<WebsiteSettings>('/settings', payload);
    return res.data;
  },
};
