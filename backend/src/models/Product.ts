import { Schema, model, Document, Types } from 'mongoose';
import { AVAILABILITY_STATUSES, AvailabilityStatus } from '../constants/defaults';
import { IProductImage, productImageSchema, baseJsonTransform } from './shared';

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
    },
    price: {
      type: Number,
      default: null,
      min: 0,
    },
    colors: {
      type: [String],
      default: [],
    },
    sizes: {
      type: [String],
      default: [],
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
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: baseJsonTransform,
  }
);

productSchema.index({ name: 'text', sku: 'text', description: 'text', fabric: 'text' });
productSchema.index({ active: 1, categoryId: 1, createdAt: -1 });
productSchema.index({ active: 1, featured: 1, displayOrder: 1 });
productSchema.index({ active: 1, newArrival: 1, createdAt: -1 });
productSchema.index({ active: 1, popular: 1, displayOrder: 1 });

export const Product = model<IProduct>('Product', productSchema);
