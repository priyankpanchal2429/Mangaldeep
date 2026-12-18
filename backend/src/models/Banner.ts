import { Schema, model, Document } from 'mongoose';
import { IImageAsset, imageAssetSchema, baseJsonTransform } from './shared';

export type BannerPlacement = 'hero' | 'promo';

export interface IBanner extends Document {
  title: string;
  description: string;
  image: IImageAsset;
  link: string;
  placement: BannerPlacement;
  active: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const bannerSchema = new Schema<IBanner>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 140,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 400,
    },
    image: {
      type: imageAssetSchema,
      required: true,
    },
    link: {
      type: String,
      default: '/products',
      trim: true,
      maxlength: 300,
    },
    placement: {
      type: String,
      enum: ['hero', 'promo'],
      default: 'hero',
      required: true,
      index: true,
    },
    active: {
      type: Boolean,
      default: true,
      index: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
    toJSON: baseJsonTransform,
  }
);

bannerSchema.index({ placement: 1, active: 1, displayOrder: 1 });

export const Banner = model<IBanner>('Banner', bannerSchema);
