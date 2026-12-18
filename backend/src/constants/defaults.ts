export const AUTH_COOKIE_NAME = 'mangaldeep_admin_token';

export const DEFAULT_CATEGORIES = [
  {
    name: 'Sarees',
    slug: 'sarees',
    description: 'Handpicked silk, Banarasi, Kanjeevaram, and festive drapes crafted with timeless grace.',
    displayOrder: 1,
    active: true,
  },
  {
    name: 'Chaniya Choli',
    slug: 'chaniya-choli',
    description: 'Vibrant Navratri and bridal chaniya cholis featuring mirror work and intricate embroidery.',
    displayOrder: 2,
    active: true,
  },
  {
    name: 'Blouses',
    slug: 'blouses',
    description: 'Designer stitched and unstitched ethnic blouses tailored to elevate every drape.',
    displayOrder: 3,
    active: true,
  },
  {
    name: 'Dupattas',
    slug: 'dupattas',
    description: 'Rich Bandhani, Patola, organza, and embroidered dupattas for festive layering.',
    displayOrder: 4,
    active: true,
  },
  {
    name: 'Lehengas',
    slug: 'lehengas',
    description: 'Bridal and occasion-wear lehengas blending royal craftsmanship with modern silhouettes.',
    displayOrder: 5,
    active: true,
  },
  {
    name: 'Traditional Wear',
    slug: 'traditional-wear',
    description: 'Curated kurtas, ethnic sets, and ceremonial silhouettes for every celebration.',
    displayOrder: 6,
    active: true,
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    description: 'Ethnic potlis, brooches, waist belts, and finishing accents to complete your ensemble.',
    displayOrder: 7,
    active: true,
  },
] as const;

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

export const AVAILABILITY_STATUSES = [
  'in_stock',
  'low_stock',
  'made_to_order',
  'out_of_stock',
] as const;

export type AvailabilityStatus = (typeof AVAILABILITY_STATUSES)[number];
