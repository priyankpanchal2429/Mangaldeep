# Environment & Database Parity Specification

To guarantee zero key drift, typos, or missing fields across `development`, `staging`, and `production`:

## 1. Backend Environment Keys (100% identical across envs)
| Key | Required | Notes |
| --- | --- | --- |
| `NODE_ENV` | Yes | `development` \| `staging` \| `production` |
| `PORT` | Yes | Default `5000` (Render sets automatically) |
| `MONGODB_URI` | Yes | Dedicated DB per env (`mangaldeep_dev`, `mangaldeep_staging`, `mangaldeep_prod`) |
| `JWT_SECRET` | Yes | Minimum 32 random bytes (`openssl rand -hex 32`) |
| `JWT_EXPIRES_IN` | Yes | Default `7d` |
| `FRONTEND_URL` | Yes | Exact public origin (e.g. `https://mangaldeep.vercel.app`). Used for CORS, CSRF, and QR code. |
| `ALLOWED_ORIGINS` | No | Comma-separated extra origins if needed |
| `ADMIN_USERNAME` | Seed | Initial admin username for `npm run seed` |
| `ADMIN_PASSWORD` | Seed | Initial admin password for `npm run seed` (never logged) |
| `ADMIN_PASSWORD_HASH_B64` | No | Optional base64-encoded bcrypt hash alternative (avoids `$` dotenv corruption) |
| `CLOUDINARY_CLOUD_NAME` | Yes | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Yes | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Yes | Cloudinary API secret |
| `COOKIE_SECURE` | Yes | `true` in production/HTTPS, `false` only on localhost HTTP |
| `TRUST_PROXY` | Yes | `1` on Render/Vercel proxy, `0` locally |

## 2. Frontend Environment Keys (100% identical across envs)
| Key | Required | Notes |
| --- | --- | --- |
| `BACKEND_API_URL` | Yes | Server-side proxy destination (e.g. `https://mangaldeep-api.onrender.com` or `http://localhost:5000`) |
| `NEXT_PUBLIC_SITE_URL` | Yes | Public canonical URL of the customer panel (e.g. `https://yourdomain.com`) |
| `NEXT_PUBLIC_API_URL` | Yes | Set to `/api` for same-origin proxy mode (or full API URL if using `api.yourdomain.com`) |

## 3. Canonical Database Collections & Keys
All environments run the identical idempotent seed script (`npm run seed` inside `/backend`):
- `admins`: `username`, `passwordHash`, `role`, `createdAt`, `updatedAt`
- `categories`: 7 default categories (`Sarees`, `Chaniya Choli`, `Blouses`, `Dupattas`, `Lehengas`, `Traditional Wear`, `Accessories`) with `name`, `slug`, `description`, `image`, `displayOrder`, `active`, `createdAt`, `updatedAt`
- `products`: `name`, `slug`, `sku`, `description`, `categoryId`, `images`, `price`, `colors`, `sizes`, `fabric`, `availability`, `featured`, `newArrival`, `popular`, `displayOrder`, `active`, `createdAt`, `updatedAt`
- `banners`: `title`, `description`, `image`, `link`, `placement`, `active`, `displayOrder`, `createdAt`, `updatedAt`
- `websitesettings`: singleton keyed by `singletonKey: "default"` containing `companyName`, `logo`, `description`, `phone`, `whatsappNumber`, `email`, `address`, `socialLinks`, `showPrices`, `catalogEnabled`, `homepageSections`, `updatedAt`
- `catalogmetas`: singleton keyed by `singletonKey: "default"` containing `version`, `updatedAt`
