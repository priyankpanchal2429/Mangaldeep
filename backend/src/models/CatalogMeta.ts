import { Schema, model, Document } from 'mongoose';

export interface ICatalogMeta extends Document {
  singletonKey: 'default';
  version: number;
  updatedAt: Date;
}

const catalogMetaSchema = new Schema<ICatalogMeta>(
  {
    singletonKey: {
      type: String,
      enum: ['default'],
      default: 'default',
      unique: true,
      required: true,
    },
    version: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  {
    timestamps: { createdAt: false, updatedAt: true },
  }
);

export const CatalogMeta = model<ICatalogMeta>('CatalogMeta', catalogMetaSchema);
