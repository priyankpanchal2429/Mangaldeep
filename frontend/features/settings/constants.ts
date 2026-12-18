import { HomepageSection } from '@/types';

export const DEFAULT_HOMEPAGE_SECTIONS: HomepageSection[] = [
  {
    key: 'hero',
    label: 'Hero Banners',
    title: 'Timeless Indian Heritage',
    subtitle: 'Curated traditional wear for celebrations that stay with you.',
    enabled: true,
    displayOrder: 1,
  },
  {
    key: 'categories',
    label: 'Product Categories',
    title: 'Shop by Category',
    subtitle: 'Explore handcrafted silhouettes across every festive wardrobe.',
    enabled: true,
    displayOrder: 2,
  },
  {
    key: 'featured',
    label: 'Featured Collections',
    title: 'Featured Collections',
    subtitle: 'Signature pieces selected by Mangaldeep.',
    enabled: true,
    displayOrder: 3,
  },
  {
    key: 'promo_banners',
    label: 'Promotional Banners',
    title: 'Seasonal Highlights',
    subtitle: '',
    enabled: true,
    displayOrder: 4,
  },
  {
    key: 'new_arrivals',
    label: 'New Arrivals',
    title: 'New Arrivals',
    subtitle: 'Fresh designs recently added to our showroom catalog.',
    enabled: true,
    displayOrder: 5,
  },
  {
    key: 'popular',
    label: 'Popular Products',
    title: 'Most Loved Pieces',
    subtitle: 'Customer favorites across weddings and festive occasions.',
    enabled: true,
    displayOrder: 6,
  },
];
