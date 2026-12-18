export type AvailabilityStatus = 'in_stock' | 'low_stock' | 'made_to_order' | 'out_of_stock';
export type BannerPlacement = 'hero' | 'promo';
export type HomepageSectionKey =
  | 'hero'
  | 'categories'
  | 'featured'
  | 'promo_banners'
  | 'new_arrivals'
  | 'popular';

export interface ImageAsset {
  url: string;
  publicId: string;
  alt?: string;
}

export interface ProductImage extends ImageAsset {
  order: number;
}

export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
  active?: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: ImageAsset | null;
  displayOrder: number;
  active: boolean;
  productCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  category: CategorySummary | null;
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
  createdAt: string;
  updatedAt: string;
}

export interface Banner {
  id: string;
  title: string;
  description: string;
  image: ImageAsset;
  link: string;
  placement: BannerPlacement;
  active: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface HomepageSection {
  key: HomepageSectionKey;
  label: string;
  title: string;
  subtitle: string;
  enabled: boolean;
  displayOrder: number;
}

export interface WebsiteSettings {
  id: string;
  companyName: string;
  logo: ImageAsset | null;
  description: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  socialLinks: {
    instagram: string;
    facebook: string;
    website: string;
  };
  showPrices: boolean;
  catalogEnabled: boolean;
  homepageSections: HomepageSection[];
  updatedAt: string;
}

export interface AdminUser {
  id: string;
  username: string;
  role: 'admin';
  lastLoginAt: string | null;
}

export interface DashboardStats {
  totalProducts: number;
  activeProducts: number;
  inactiveProducts: number;
  totalCategories: number;
  outOfStockProducts: number;
  featuredProducts: number;
  newArrivals: number;
  activeBanners: number;
  recentProducts: Array<{
    id: string;
    name: string;
    slug: string;
    sku: string;
    price: number | null;
    availability: AvailabilityStatus;
    active: boolean;
    featured: boolean;
    newArrival: boolean;
    categoryName: string;
    thumbnailUrl: string | null;
    createdAt: string;
  }>;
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
