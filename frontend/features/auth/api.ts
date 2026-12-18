import { apiClient } from '@/lib/apiClient';
import { AdminUser, DashboardStats } from '@/types';

export const authApi = {
  async login(username: string, password: string): Promise<AdminUser> {
    const res = await apiClient.post<{ admin: AdminUser }>('/auth/login', { username, password });
    return res.data.admin;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async me(): Promise<AdminUser> {
    const res = await apiClient.get<{ admin: AdminUser }>('/auth/me');
    return res.data.admin;
  },

  async getDashboardStats(): Promise<DashboardStats> {
    const res = await apiClient.get<DashboardStats>('/dashboard/stats');
    return res.data;
  },
};
