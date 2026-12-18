import type { AvailabilityStatus } from '../types';

export const DEFAULT_BRAND_NAME = 'Mangaldeep';
export const DEFAULT_PHONE = '+918155899991';
export const DEFAULT_WHATSAPP = '918155899991';

export const AVAILABILITY_META: Record<
  AvailabilityStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  in_stock: {
    label: 'In Stock',
    badgeClass: 'bg-[#E9F3ED] text-success border-[#C3DFCD]',
    dotClass: 'bg-success',
  },
  low_stock: {
    label: 'Limited Piece',
    badgeClass: 'bg-[#FAF3E1] text-warning border-[#E8D5A3]',
    dotClass: 'bg-warning',
  },
  made_to_order: {
    label: 'Made to Order',
    badgeClass: 'bg-champagne text-maroon border-border-strong',
    dotClass: 'bg-gold',
  },
  out_of_stock: {
    label: 'Out of Stock',
    badgeClass: 'bg-[#F8EAEB] text-danger border-[#E3BDC0]',
    dotClass: 'bg-danger',
  },
};

export const QUERY_KEYS = {
  settings: ['settings'] as const,
  catalogVersion: ['catalog-version'] as const,
  categories: (admin = false) => ['categories', { admin }] as const,
  banners: (placement?: string, admin = false) => ['banners', { placement, admin }] as const,
  products: (params?: Record<string, unknown>) => ['products', params ?? {}] as const,
  product: (idOrSlug: string) => ['product', idOrSlug] as const,
  adminMe: ['admin-me'] as const,
  dashboardStats: ['dashboard-stats'] as const,
  qr: ['admin-qr'] as const,
};

export const PRODUCT_SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'order', label: 'Curated Order' },
  { value: 'name_asc', label: 'Name: A to Z' },
  { value: 'name_desc', label: 'Name: Z to A' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
] as const;
