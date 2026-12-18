import { AvailabilityStatus } from './common';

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
