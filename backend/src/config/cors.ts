import { CorsOptions } from 'cors';
import { getAllowedOrigins } from './env';
import { AppError } from '../utils/AppError';

const allowedOrigins = getAllowedOrigins();

export const corsOptions: CorsOptions = {
  origin(origin, callback) {
    // Allow non-browser requests (health checks, server-to-server proxy, curl)
    if (!origin) {
      callback(null, true);
      return;
    }

    const normalized = origin.replace(/\/+$/, '');
    if (allowedOrigins.includes(normalized)) {
      callback(null, true);
      return;
    }

    callback(new AppError('Origin not allowed by CORS policy', 403, 'CORS_FORBIDDEN'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  maxAge: 600,
};
