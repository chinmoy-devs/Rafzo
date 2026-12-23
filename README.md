# Rafzo — Next-Gen Electronic E-Commerce Platform

A futuristic, high-performance electronics e-commerce web application inspired by cybernetic aesthetics and modern minimal design. Built from the ground up using **Next.js 16 App Router**, **React 19**, **Tailwind CSS v4**, **TypeScript**, and **Framer Motion**.

---

## 🌟 Key Features

- **Pixel-Perfect Figma Translation**:
  - Implemented strictly from the official Figma design system artboards.
  - Custom 3D metallic typography, holographic cyan badges, and glowing glassmorphism cards.
- **Seamless Dual-Theme System (Light & Dark Mode)**:
  - **Light Mode**: Crisp white background (`#ffffff`), soft neutral containers (`#f6f6f6`), elegant dark slate typography (`#0f172a`), and inverted header icons.
  - **Dark Mode**: Cyberpunk deep navy (`#020d18` / `#041221`), glowing blue borders (`#449df6`), and high-contrast neon accents.
  - Automatic persistence using `localStorage` with zero theme-flicker on load.
- **Complete Suite of Pages & Flows**:
  - **Home (`/`)**: Dynamic hero section, animated category carousel, featured products, "Upgrade Your Tech" deal bento, and interactive testimonial deck.
  - **Shop (`/shop`)**: 3x3 product catalog with custom availability, category, color, and size filter sidebar, search pill, and sorting.
  - **Product Details (`/products/[slug]`)**: High-res image gallery, variant selectors, spec sheets, reviews, and quick add-to-cart.
  - **Cart (`/cart`)**: 4-column blue header table, coupon code voucher engine, instant subtotal/tax calculations, and Order Summary card.
  - **Checkout (`/checkout`)**: Multi-step delivery info, shipping method, and payment selection.
  - **Payment Confirmation (`/payment-confirmation`)**: Order success screen with tracking summary and downloadable invoice receipt.
  - **Order Tracking (`/track-order`)**: Real-time status stepper (Ordered -> Processing -> In Transit -> Delivered).
  - **Discount Deals (`/discount`)**: Mega clearance countdown and flash sale coupon codes (`MEGA50`, `TECH25`, `RAFZO50`).
  - **About Us (`/about`) & Contact (`/contact`)**: Brand story, interactive contact forms, and office locations.
  - **404 Not Found (`/not-found`)**: Cyberpunk error screen with quick navigation.

---

## 🚀 Tech Stack

- **Framework**: Next.js 16.4.6 (App Router with Turbopack)
- **UI Library**: React 19.3.0
- **Styling**: Tailwind CSS 4.3.3
- **Animations**: Framer Motion 12
- **Icons**: Lucide React & Figma Vector SVGs
- **Database**: PostgreSQL (`pg`), tables in `db/schema.sql`
- **Language**: TypeScript 5

---

## 💻 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Database
Put a PostgreSQL connection string in `.env.local` as `DATABASE_URL`. `npm run dev` and `npm start` create missing tables by themselves.

- `npm run db`: start the local database (in `.postgres`, not in git) and create missing tables
- `npm run messages`: show the latest messages from the contact form
- `npm run admin-password`: set the owner's email and password of `/admin` (`/get-access` leads there too). The admin runs the shop: orders, products, coupons, customers, blog, banners, reviews, FAQs, media, messages and team members. `npm run admin-password:online` does the same for the live site

### 3. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ▲ Vercel

1. Import the GitHub repository in Vercel and set `DATABASE_URL` to an online PostgreSQL database (use the pooled connection string).
2. Every deploy creates missing tables by itself (`vercel-build`).
3. Set the admin email and password once with `npm run admin-password:online`.

---

## 🚢 Quick Deploy Script

To push your latest changes directly to GitHub:

```powershell
./deploy.ps1
```

Or provide a custom commit message:
```powershell
./deploy.ps1 -Message "feat: add new feature"
```

Repository: [git@github.com:chinmoy-devs/Rafzo.git](https://github.com/chinmoy-devs/Rafzo)
