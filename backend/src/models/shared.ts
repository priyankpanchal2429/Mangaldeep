import { Schema } from 'mongoose';

export interface IImageAsset {
  url: string;
  publicId: string;
  alt?: string;
}

export interface IProductImage extends IImageAsset {
  order: number;
}

export const imageAssetSchema = new Schema<IImageAsset>(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, trim: true },
    alt: { type: String, default: '', trim: true, maxlength: 200 },
  },
  { _id: false }
);

export const productImageSchema = new Schema<IProductImage>(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, trim: true },
    alt: { type: String, default: '', trim: true, maxlength: 200 },
    order: { type: Number, required: true, default: 0, min: 0 },
  },
  { _id: false }
);

/**
 * Shared Mongoose JSON serializer: exposes string `id` and drops internal `__v`.
 */
export const baseJsonTransform = {
  virtuals: true,
  versionKey: false,
  transform: (_doc: unknown, ret: Record<string, unknown>) => {
    if (ret._id) {
      ret.id = String(ret._id);
      delete ret._id;
    }
    return ret;
  },
};
