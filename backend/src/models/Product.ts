import { Schema, model, Document, Types } from 'mongoose';
import { AVAILABILITY_STATUSES, AvailabilityStatus } from '../constants';
import { IProductImage, productImageSchema, baseJsonTransform } from './shared';

function normalizeUniqueList(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const val of values) {
    if (typeof val !== 'string') continue;
    const trimmed = val.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }
  return result;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  sku: string;
  description: string;
  categoryId: Types.ObjectId;
  images: IProductImage[];
  price: number | null;
  colors: string[];
  sizes: string[];
  fabric: string;
  availability: AvailabilityStatus;
  featured: boolean;
  newArrival: boolean;
  popular: boolean;
  displayOrder: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 160,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 180,
    },
    sku: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: 60,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 4000,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    images: {
      type: [productImageSchema],
      default: [],
      validate: {
        validator: (arr: unknown[]) => arr.length <= 12,
        message: 'Maximum 12 images allowed per product',
      },
    },
    price: {
      type: Number,
      default: null,
      min: 0,
    },
    colors: {
      type: [String],
      default: [],
      set: normalizeUniqueList,
    },
    sizes: {
      type: [String],
      default: [],
      set: normalizeUniqueList,
    },
    fabric: {
      type: String,
      default: '',
      trim: true,
      maxlength: 200,
    },
    availability: {
      type: String,
      enum: AVAILABILITY_STATUSES,
      default: 'in_stock',
      required: true,
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    newArrival: {
      type: Boolean,
      default: false,
      index: true,
    },
    popular: {
      type: Boolean,
      default: false,
      index: true,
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

productSchema.index({ name: 'text', sku: 'text', description: 'text', fabric: 'text' });
productSchema.index({ active: 1, createdAt: -1 });
productSchema.index({ active: 1, price: 1, createdAt: -1 });
productSchema.index({ active: 1, categoryId: 1, createdAt: -1 });
productSchema.index({ active: 1, featured: 1, displayOrder: 1 });
productSchema.index({ active: 1, newArrival: 1, createdAt: -1 });
productSchema.index({ active: 1, popular: 1, displayOrder: 1 });
productSchema.index({ active: 1, categoryId: 1, colors: 1 });
productSchema.index({ active: 1, categoryId: 1, sizes: 1 });

export const Product = model<IProduct>('Product', productSchema);
