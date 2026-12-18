import { ImageAsset } from './common';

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
