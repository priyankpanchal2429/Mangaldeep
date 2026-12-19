import { apiClient } from '@/lib/apiClient';
import { AvailabilityStatus, PaginationMeta, Product, ProductImage } from '@/types';

export interface ProductQueryParams {
  q?: string;
  category?: string;
  color?: string;
  size?: string;
  availability?: AvailabilityStatus | '';
  featured?: boolean;
  newArrival?: boolean;
  popular?: boolean;
  includeFacets?: boolean;
  active?: 'true' | 'false' | 'all';
  sort?: string;
  page?: number;
  limit?: number;
}

export interface ProductListResponse {
  items: Product[];
  showPrices: boolean;
  availableColors: string[];
  availableSizes: string[];
  meta: PaginationMeta;
}

export interface ProductPayload {
  name: string;
  sku: string;
  description?: string;
  categoryId: string;
  images: ProductImage[];
  price: number | null;
  colors: string[];
  sizes: string[];
  fabric: string;
  availability: AvailabilityStatus;
  featured: boolean;
  newArrival: boolean;
  popular: boolean;
  displayOrder: number;
  active: boolean;
}

export const productsApi = {
  async list(params: ProductQueryParams = {}): Promise<ProductListResponse> {
    const res = await apiClient.get<{
      items: Product[];
      showPrices: boolean;
      availableColors?: string[];
      availableSizes?: string[];
    }>('/products', {
      q: params.q,
      category: params.category,
      color: params.color || undefined,
      size: params.size || undefined,
      availability: params.availability || undefined,
      featured: params.featured ? 'true' : undefined,
      newArrival: params.newArrival ? 'true' : undefined,
      popular: params.popular ? 'true' : undefined,
      includeFacets: params.includeFacets ? 'true' : undefined,
      active: params.active,
      sort: params.sort,
      page: params.page,
      limit: params.limit,
    });
    return {
      items: res.data.items,
      showPrices: res.data.showPrices,
      availableColors: res.data.availableColors ?? [],
      availableSizes: res.data.availableSizes ?? [],
      meta: res.meta ?? { page: 1, limit: 12, total: res.data.items.length, totalPages: 1 },
    };
  },

  async getOne(idOrSlug: string): Promise<{ product: Product; showPrices: boolean }> {
    const res = await apiClient.get<{ product: Product; showPrices: boolean }>(
      `/products/${encodeURIComponent(idOrSlug)}`
    );
    return res.data;
  },

  async create(payload: ProductPayload): Promise<Product> {
    const res = await apiClient.post<Product>('/products', payload);
    return res.data;
  },

  async update(id: string, payload: Partial<ProductPayload>): Promise<Product> {
    const res = await apiClient.put<Product>(`/products/${id}`, payload);
    return res.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/products/${id}`);
  },
};
