# BMcoins

Live-indexed fine silver bullion storefront built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**.

## Features

- **Live Spot Pricing (`XAG/USD`)**: Continuously syncs bullion unit prices and melt values against the live spot feed with animated rolling numbers.
- **Catalog & Filtering**: Browse by category, sort by featured, lowest premium/oz, or price, and search across coins and bars.
- **Product Showcase (`/product/[slug]`)**: Interactive hover-zoom stage, obverse/assay view switcher, `1×` / `5×` / `10×` / `20×` quick quantity presets, tiered volume pricing, and full specifications.
- **Favourites (`/favourites`)**: Save and manage favourite bullion items with `localStorage` persistence and one-click add-all-to-bag.
- **Bag & Order Request Flow**: Slide-over bag drawer with live server-verified cart quotes, checkout request submission, order confirmation, and WhatsApp concierge link.

## Tech Stack

- **Framework**: Next.js 16 (`next` App Router, Turbopack)
- **UI & Styling**: React 19, Tailwind CSS v4 (`@tailwindcss/postcss`), Framer Motion, Lucide React
- **Language & Linting**: TypeScript, Oxlint

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and set your backend API base URL (defaults to `http://localhost:8000` if omitted):

```bash
cp .env.example .env.local
```

```env
# Django Backend API Base URL (no trailing slash)
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Script | Command | Description |
| --- | --- | --- |
| `dev` | `next dev` | Start Next.js development server |
| `build` | `next build` | Build production bundle and run TypeScript checks |
| `start` | `next start` | Serve the production build |
| `lint` | `oxlint` | Run Oxlint across the codebase |

## Routes

- `/` — Storefront home (hero showcase, live spot ticker, categories, featured bullion catalog)
- `/favourites` — Saved favourites collection
- `/product/[slug]` — Product detail view with live tiered pricing and specifications

## Backend API Integration

The client in `src/services/bullionApi.ts` expects the Django REST API (`/api/v1/`) at `NEXT_PUBLIC_API_BASE_URL`:

- `GET /api/v1/store/config/`
- `GET /api/v1/spot/current/`
- `GET /api/v1/prices/live/`
- `GET /api/v1/spot/history/?range=...`
- `GET /api/v1/categories/`
- `GET /api/v1/products/` & `GET /api/v1/products/:slug/`
- `GET /api/v1/reviews/`
- `POST /api/v1/cart/quote/`
- `POST /api/v1/orders/`

## Project Structure

```text
src/
├── app/                # Next.js App Router pages, root layout, and global styles
├── assets/             # Static hero imagery
├── components/
│   ├── brand/          # BrandLogo and coin hallmark mark
│   ├── bullion/        # SVG bullion coin & bar artwork
│   ├── cart/           # Slide-over bag drawer, quote, and checkout steps
│   ├── favorites/      # Favourites page view
│   ├── hero/           # Editorial hero and 3D coin showcase
│   ├── home/           # Categories, featured catalog, product card, spot widget
│   ├── layout/         # Navbar, spot ticker, storefront shell, footer, WhatsApp CTA
│   ├── product/        # Product detail view
│   └── ui/             # RollingNumber component
├── context/            # StoreContext (live spot polling, cart, favourites, filters)
├── services/           # bullionApi REST client
├── types/              # TypeScript domain and API types
└── utils/              # Spot/melt pricing and product status helpers
```

## Deployment

Configured for Vercel with `"framework": "nextjs"` in `vercel.json`. Set `NEXT_PUBLIC_API_BASE_URL` in your Vercel project environment variables before deploying.
