import { apiClient } from '@/lib/apiClient';

export interface QrPreviewData {
  targetUrl: string;
  dataUrl: string;
}

export const qrApi = {
  async getPreview(): Promise<QrPreviewData> {
    const res = await apiClient.get<QrPreviewData>('/qr', { format: 'data', size: 1024 });
    return res.data;
  },

  getDownloadUrl(format: 'png' | 'svg', size = 1024): string {
    return apiClient.getRawUrl('/qr', { format, size });
  },
};
