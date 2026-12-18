import { apiClient } from '@/lib/apiClient';

export interface UploadedImage {
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
}

export const uploadsApi = {
  async uploadImage(file: File, folder: 'products' | 'categories' | 'banners' | 'brand'): Promise<UploadedImage> {
    const formData = new FormData();
    formData.append('folder', folder);
    formData.append('file', file);
    const res = await apiClient.post<UploadedImage>('/uploads', formData);
    return res.data;
  },

  async deleteImage(publicId: string): Promise<void> {
    if (!publicId.startsWith('mangaldeep/')) return;
    await apiClient.delete('/uploads', { payload: { publicId } });
  },
};
