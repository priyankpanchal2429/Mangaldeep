export const AVAILABILITY_STATUSES = [
  'in_stock',
  'low_stock',
  'made_to_order',
  'out_of_stock',
] as const;

export type AvailabilityStatus = (typeof AVAILABILITY_STATUSES)[number];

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
