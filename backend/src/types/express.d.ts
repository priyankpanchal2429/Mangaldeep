import { AuthTokenPayload } from '../services/auth.service';

declare global {
  namespace Express {
    interface Request {
      admin?: AuthTokenPayload;
    }
  }
}

export {};
