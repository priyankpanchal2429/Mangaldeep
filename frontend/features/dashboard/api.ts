import { apiClient } from '@/lib/apiClient';
import { DashboardStats } from '@/types';

export const dashboardApi = {
  async getStats(): Promise<DashboardStats> {
    const res = await apiClient.get<DashboardStats>('/dashboard/stats');
    return res.data;
  },
};
