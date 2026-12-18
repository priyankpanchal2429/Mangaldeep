# Deployment Guide — Mangaldeep Digital Catalog PWA

## 1. MongoDB Atlas
1. Create a cluster (M0 for dev/test, M10+ for high-traffic prod).
2. Create a database user with read/write access on your cluster database (`mangaldeep_prod`).
3. Configure Network Access (`0.0.0.0/0` for Render dynamic egress, or Render static IPs on paid plans).
4. Copy connection string into `MONGODB_URI`.

## 2. Cloudinary
1. Create a Cloudinary account and copy `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
2. Uploads are stored under the `mangaldeep/` folder prefix (`products`, `categories`, `banners`, `brand`).

## 3. Backend on Render
1. New **Web Service** → connect repo (`main` branch).
2. Recommended Render build settings (avoids Render Root Directory cwd quirks and ensures `typescript` devDependency is installed when `NODE_ENV=production`):
   - **Root Directory:** *(leave blank)*
   - **Build Command:** `cd /opt/render/project/src/backend && npm install --include=dev && npm run build`
   - **Start Command:** `cd /opt/render/project/src/backend && npm start`
   - **Health Check Path:** `/api/health`
   - *(Note: if your Render service strictly honors `Root Directory: backend`, use `npm install --include=dev && npm run build` and `npm start`.)*
3. Add every env var from [ENV_PARITY.md](ENV_PARITY.md) (`NODE_ENV=production`, `COOKIE_SECURE=true`, `TRUST_PROXY=1`, `FRONTEND_URL=https://mangaldeep-2zij.vercel.app`, `ALLOWED_ORIGINS=https://mangaldeep-2zij.vercel.app`, and `mangaldeep_prod` in `MONGODB_URI`).
4. Run the initial seed once:
   - **Render Shell (paid tier):**
     ```bash
     cd /opt/render/project/src/backend && node dist/scripts/seed.js
     ```
   - **Render Free Tier (no Shell access):** run `npm run seed` once locally from `backend/` pointing temporarily to `mangaldeep_prod`, then immediately switch local `backend/.env` back to `mangaldeep_dev`.
5. **Cold-start warning:** Render Free tier sleeps after 15 minutes (~30–60s cold wake). Use Starter tier (always-on) so QR-code scans in-store open instantly.

## 4. Frontend on Vercel
1. Import repo → set **Root Directory** to `frontend`.
2. Framework Preset: **Next.js** (leave Install/Build/Output overrides at default).
3. Environment Variables:
   - `BACKEND_API_URL` = `https://mangaldeep.onrender.com` (no trailing slash)
   - `NEXT_PUBLIC_SITE_URL` = `https://mangaldeep-2zij.vercel.app` (no trailing slash)
   - `NEXT_PUBLIC_API_URL` = `/api` (keeps HTTP-only cookies first-party across iOS Safari & Chrome)
4. Deploy. Verify `https://mangaldeep-2zij.vercel.app/api/health` proxies to the Render backend.

## 5. Custom Domain & QR Code
1. Bind your custom domain in Vercel.
2. Update `FRONTEND_URL` on Render to match `https://<your-custom-domain>` exactly and redeploy.
3. Log in at `https://<your-domain>/admin`, upload your logo, fill store address/email/social links, and download your high-resolution PNG/SVG catalog QR code from `/admin/qr`.

## 6. Post-Deploy Verification Checklist
- [ ] `GET /api/health` returns `{ success: true, data: { status: "ok", db: "connected" } }`.
- [ ] `/admin` redirects unauthenticated users to `/admin/login`.
- [ ] Admin login sets `HttpOnly`, `Secure`, `SameSite=Lax` cookie and works on iOS Safari.
- [ ] Price toggle off hides prices in both UI **and** `/api/products` JSON responses.
- [ ] QR scan opens customer homepage cleanly (never `/admin`).
- [ ] PWA installs on Android Chrome and iOS Safari displays Add to Home Screen guide.
