import { Schema, model, Document } from 'mongoose';
import {
  DEFAULT_HOMEPAGE_SECTIONS,
  DEFAULT_SETTINGS,
  HOMEPAGE_SECTION_KEYS,
  HomepageSectionKey,
} from '../constants';
import { IImageAsset, imageAssetSchema, baseJsonTransform } from './shared';

export interface IHomepageSection {
  key: HomepageSectionKey;
  label: string;
  title: string;
  subtitle: string;
  enabled: boolean;
  displayOrder: number;
}

export interface IWebsiteSettings extends Document {
  singletonKey: 'default';
  companyName: string;
  logo: IImageAsset | null;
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
  homepageSections: IHomepageSection[];
  createdAt: Date;
  updatedAt: Date;
}

const homepageSectionSchema = new Schema<IHomepageSection>(
  {
    key: { type: String, enum: HOMEPAGE_SECTION_KEYS, required: true },
    label: { type: String, required: true, trim: true, maxlength: 80 },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    subtitle: { type: String, default: '', trim: true, maxlength: 240 },
    enabled: { type: Boolean, default: true },
    displayOrder: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const websiteSettingsSchema = new Schema<IWebsiteSettings>(
  {
    singletonKey: {
      type: String,
      enum: ['default'],
      default: 'default',
      unique: true,
      required: true,
    },
    companyName: {
      type: String,
      required: true,
      trim: true,
      default: DEFAULT_SETTINGS.companyName,
      maxlength: 100,
    },
    logo: {
      type: imageAssetSchema,
      default: null,
    },
    description: {
      type: String,
      default: DEFAULT_SETTINGS.description,
      trim: true,
      maxlength: 800,
    },
    phone: {
      type: String,
      default: DEFAULT_SETTINGS.phone,
      trim: true,
      maxlength: 30,
    },
    whatsappNumber: {
      type: String,
      default: DEFAULT_SETTINGS.whatsappNumber,
      trim: true,
      maxlength: 20,
    },
    email: {
      type: String,
      default: '',
      trim: true,
      maxlength: 120,
    },
    address: {
      type: String,
      default: '',
      trim: true,
      maxlength: 500,
    },
    socialLinks: {
      instagram: { type: String, default: '', trim: true, maxlength: 300 },
      facebook: { type: String, default: '', trim: true, maxlength: 300 },
      website: { type: String, default: '', trim: true, maxlength: 300 },
    },
    showPrices: {
      type: Boolean,
      default: true,
    },
    catalogEnabled: {
      type: Boolean,
      default: true,
    },
    homepageSections: {
      type: [homepageSectionSchema],
      default: () => DEFAULT_HOMEPAGE_SECTIONS.map((s) => ({ ...s })),
      validate: {
        validator: (sections: IHomepageSection[]) => {
          const keys = sections.map((s) => s.key);
          return new Set(keys).size === keys.length;
        },
        message: 'Duplicate homepage section keys are not allowed',
      },
    },
  },
  {
    timestamps: true,
    toJSON: baseJsonTransform,
  }
);

export const WebsiteSettings = model<IWebsiteSettings>('WebsiteSettings', websiteSettingsSchema);
