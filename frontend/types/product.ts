import { AvailabilityStatus, ProductImage } from './common';
import { CategorySummary } from './category';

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
