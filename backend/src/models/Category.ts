import { Schema, model, Document } from 'mongoose';
import { IImageAsset, imageAssetSchema, baseJsonTransform } from './shared';

export interface ICategory extends Document {
  name: string;
  slug: string;
  description: string;
  image: IImageAsset | null;
  displayOrder: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 120,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 500,
    },
    image: {
      type: imageAssetSchema,
      default: null,
    },
    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: baseJsonTransform,
  }
);

categorySchema.index({ active: 1, displayOrder: 1 });

export const Category = model<ICategory>('Category', categorySchema);
