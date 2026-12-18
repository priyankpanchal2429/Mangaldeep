# Canonical API Contract — Mangaldeep

All responses follow a single envelope:

Success:
```json
{ "success": true, "data": { ... }, "meta": { ... } }
```

Error:
```json
{ "success": false, "error": { "code": "ERROR_CODE", "message": "Human readable message", "details": [] } }
```

## Authentication (First-Party HTTP-Only Cookie)
- Cookie name: `mangaldeep_admin_token` (`HttpOnly`, `Secure` in prod, `SameSite=Lax`, path `/`).
- Frontend calls `/api/*` via Next.js server rewrite to `BACKEND_API_URL` so cookies remain same-origin on iOS Safari & Chrome.

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Health + DB connection state |
| GET | `/api/catalog/version` | Public | Lightweight `{ version, updatedAt }` for auto-sync polling |
| POST | `/api/auth/login` | Public | Rate-limited. Body: `{ username, password }` |
| POST | `/api/auth/logout` | Admin | Clears cookie |
| GET | `/api/auth/me` | Admin | Current admin profile |

## Products
| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/api/products` | Public/Admin | Query: `q`, `category`, `availability`, `featured`, `newArrival`, `popular`, `active`, `sort`, `page`, `limit`. Redacts `price` when unauthenticated & `showPrices === false`. Non-admins only receive `active: true` products in `active: true` categories. |
| GET | `/api/products/:id` | Public/Admin | `:id` accepts Mongo ObjectId or slug. Same price redaction & visibility rules. |
| POST | `/api/products` | Admin | Normalizes SKU (`trim().toUpperCase()`), unique constraint |
| PUT | `/api/products/:id` | Admin | Cleans up removed Cloudinary images |
| DELETE | `/api/products/:id` | Admin | Deletes product and its Cloudinary images |

## Categories
| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/api/categories` | Public/Admin | Public returns `active: true` sorted by `displayOrder`. Includes `productCount`. |
| GET | `/api/categories/:id` | Public/Admin | ObjectId or slug |
| POST | `/api/categories` | Admin | Unique name & slug |
| PUT | `/api/categories/:id` | Admin | Cleans up replaced Cloudinary image |
| DELETE | `/api/categories/:id` | Admin | Query/body `reassignToCategoryId` optional. Fails `409` if products exist and no reassignment target is passed. |

## Banners
| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/api/banners` | Public/Admin | Query `placement=hero|promo`. Public returns `active: true`. |
| POST | `/api/banners` | Admin | Creates hero or promo banner |
| PUT | `/api/banners/:id` | Admin | Updates banner & cleans replaced image |
| DELETE | `/api/banners/:id` | Admin | Deletes banner & Cloudinary image |

## Settings & Dashboard
| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/api/settings` | Public | `Cache-Control: no-store`. Public brand, contact, `showPrices`, `catalogEnabled`, `homepageSections`. |
| PUT | `/api/settings` | Admin | Updates settings & cleans replaced logo |
| GET | `/api/dashboard/stats` | Admin | KPI counts + recently added products |

## Uploads & QR
| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| POST | `/api/uploads` | Admin | Multipart `file` (≤5MB, magic-byte checked JPEG/PNG/WebP/AVIF). Optional `folder`. Returns `{ url, publicId, width, height }`. |
| DELETE | `/api/uploads` | Admin | Body `{ publicId }`. Deletes image from Cloudinary. |
| GET | `/api/qr` | Admin | Query `format=png|svg|data`. Encodes strictly `FRONTEND_URL` (blocks `/admin`). |
