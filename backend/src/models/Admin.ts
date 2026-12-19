import { Schema, model, Document } from 'mongoose';
import { baseJsonTransform } from './shared';

export interface IAdmin extends Document {
  username: string;
  passwordHash: string;
  role: 'admin';
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const adminSchema = new Schema<IAdmin>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 60,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['admin'],
      default: 'admin',
      required: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      ...baseJsonTransform,
      transform: (_doc: unknown, ret: Record<string, unknown>) => {
        delete ret.passwordHash;
        if (ret._id) {
          ret.id = String(ret._id);
          delete ret._id;
        }
        return ret;
      },
    },
  }
);

export const Admin = model<IAdmin>('Admin', adminSchema);
