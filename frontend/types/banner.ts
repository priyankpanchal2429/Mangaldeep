import { BannerPlacement, ImageAsset } from './common';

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
