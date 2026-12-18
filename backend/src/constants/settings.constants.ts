export const HOMEPAGE_SECTION_KEYS = [
  'hero',
  'categories',
  'featured',
  'promo_banners',
  'new_arrivals',
  'popular',
] as const;

export type HomepageSectionKey = (typeof HOMEPAGE_SECTION_KEYS)[number];

export const DEFAULT_HOMEPAGE_SECTIONS = [
  {
    key: 'hero' as HomepageSectionKey,
    label: 'Hero Banners',
    title: 'Timeless Indian Heritage',
    subtitle: 'Curated traditional wear for celebrations that stay with you.',
    enabled: true,
    displayOrder: 1,
  },
  {
    key: 'categories' as HomepageSectionKey,
    label: 'Product Categories',
    title: 'Shop by Category',
    subtitle: 'Explore handcrafted silhouettes across every festive wardrobe.',
    enabled: true,
    displayOrder: 2,
  },
  {
    key: 'featured' as HomepageSectionKey,
    label: 'Featured Collections',
    title: 'Featured Collections',
    subtitle: 'Signature pieces selected by Mangaldeep.',
    enabled: true,
    displayOrder: 3,
  },
  {
    key: 'promo_banners' as HomepageSectionKey,
    label: 'Promotional Banners',
    title: 'Seasonal Highlights',
    subtitle: '',
    enabled: true,
    displayOrder: 4,
  },
  {
    key: 'new_arrivals' as HomepageSectionKey,
    label: 'New Arrivals',
    title: 'New Arrivals',
    subtitle: 'Fresh designs recently added to our showroom catalog.',
    enabled: true,
    displayOrder: 5,
  },
  {
    key: 'popular' as HomepageSectionKey,
    label: 'Popular Products',
    title: 'Most Loved Pieces',
    subtitle: 'Customer favorites across weddings and festive occasions.',
    enabled: true,
    displayOrder: 6,
  },
];

export const DEFAULT_SETTINGS = {
  singletonKey: 'default',
  companyName: 'Mangaldeep',
  logo: null,
  description:
    'Discover curated Indian traditional clothing at Mangaldeep — sarees, chaniya choli, blouses, dupattas, lehengas, and festive accessories.',
  phone: '+918155899991',
  whatsappNumber: '918155899991',
  email: '',
  address: '',
  socialLinks: {
    instagram: '',
    facebook: '',
    website: '',
  },
  showPrices: true,
  catalogEnabled: true,
  homepageSections: DEFAULT_HOMEPAGE_SECTIONS,
};
