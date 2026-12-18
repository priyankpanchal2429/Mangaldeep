export type AvailabilityStatus = 'in_stock' | 'low_stock' | 'made_to_order' | 'out_of_stock';
export type BannerPlacement = 'hero' | 'promo';

export interface ImageAsset {
  url: string;
  publicId: string;
  alt?: string;
}

export interface ProductImage extends ImageAsset {
  order: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiEnvelope<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorEnvelope {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
}
