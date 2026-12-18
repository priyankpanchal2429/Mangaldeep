# Mangaldeep — Digital Catalog PWA

Production digital catalog Progressive Web Application for **Mangaldeep** (Indian traditional clothing: Sarees, Chaniya Choli, Blouses, Dupattas, Lehengas, Traditional Wear, Accessories).

Customers browse via QR code and send product inquiries via WhatsApp (`+918155899991` by default, configurable in Admin Settings). No cart, checkout, or payment gateway.

## Architecture

- `/frontend` — Next.js (App Router, TypeScript, Tailwind CSS, TanStack Query, Zod, PWA). Deploy to **Vercel** (`Root Directory: frontend`).
- `/backend` — Node.js, Express 4, TypeScript, Mongoose (MongoDB Atlas), Cloudinary, QRCode, Zod. Deploy to **Render** (`Root Directory: backend`).
- `/docs` — API contract, environment parity rules, and deployment guide.

## Quick Start

### 1. Backend
```bash
cd backend
cp .env.example .env
# Fill MONGODB_URI, JWT_SECRET, ADMIN_USERNAME, ADMIN_PASSWORD, CLOUDINARY_*
npm install
npm run seed          # Idempotently creates admin, 7 default categories, WebsiteSettings, CatalogMeta
npm run dev           # Starts on http://localhost:5000
```

Optional (local development only — blocked in production):
```bash
npm run seed:dev-sample
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env.local
# Set BACKEND_API_URL=http://localhost:5000 (Next.js rewrites /api/* same-origin)
npm install
npm run dev           # Starts on http://localhost:3000
```

- Customer Catalog: `http://localhost:3000`
- Admin Panel: `http://localhost:3000/admin`

## Documentation

- [API Contract](docs/API_CONTRACT.md)
- [Environment & Database Parity](docs/ENV_PARITY.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
