import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { Admin } from '../models/Admin';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

export interface AuthTokenPayload {
  sub: string;
  username: string;
  role: 'admin';
}

export class AuthService {
  static async login(username: string, password: string) {
    const normalizedUsername = username.trim().toLowerCase();
    const admin = await Admin.findOne({ username: normalizedUsername }).select('+passwordHash');

    if (!admin) {
      // Constant-time-ish dummy compare reduces user enumeration timing leaks
      await bcrypt.compare(password, '$2a$12$invalidhashplaceholderinvalidhashplaceholder0000000000');
      throw new AppError('Invalid username or password', 401, 'INVALID_CREDENTIALS');
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      throw new AppError('Invalid username or password', 401, 'INVALID_CREDENTIALS');
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const payload: AuthTokenPayload = {
      sub: String(admin._id),
      username: admin.username,
      role: admin.role,
    };

    const options: SignOptions = {
      expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
    };

    const token = jwt.sign(payload, env.JWT_SECRET, options);

    return {
      token,
      admin: {
        id: String(admin._id),
        username: admin.username,
        role: admin.role,
        lastLoginAt: admin.lastLoginAt,
      },
    };
  }

  static verifyToken(token: string): AuthTokenPayload {
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as AuthTokenPayload;
      if (!decoded?.sub || decoded.role !== 'admin') {
        throw new AppError('Invalid session token', 401, 'UNAUTHORIZED');
      }
      return decoded;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Session expired or invalid', 401, 'UNAUTHORIZED');
    }
  }

  static async getAdminById(id: string) {
    const admin = await Admin.findById(id).lean();
    if (!admin) return null;
    return {
      id: String(admin._id),
      username: admin.username,
      role: admin.role,
      lastLoginAt: admin.lastLoginAt ?? null,
    };
  }
}
