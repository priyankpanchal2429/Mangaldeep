import { ImageAsset } from './common';

export type HomepageSectionKey =
  | 'hero'
  | 'categories'
  | 'featured'
  | 'promo_banners'
  | 'new_arrivals'
  | 'popular';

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
