# Nivaas — Online Home Appliances Storefront

> **Appliances for better living.**

A modern, responsive e-commerce storefront and operations dashboard for **Nivaas**, built to browse, filter, compare, and purchase home appliances with clarity and restraint.

---

## Highlights

- **Customer Storefront (`client/`)**: Editorial homepage, 9 appliance categories, URL-synced filtering & sorting, product detail gallery with zoom and PIN-code delivery check, cart & wishlist persistence, Razorpay checkout shell + COD, and order tracking with status timelines.
- **Admin Operations (`/admin`)**: Code-split dashboard with Recharts revenue/category analytics, product & category management, order status updates, customer directory, review moderation, and coupon management.
- **Nivaas Assistant**: Floating shopping assistant widget powered by `aiService` with mock appliance guidance and error/retry states.
- **API-Ready Service Layer**: All network calls live in `client/src/services/` behind `VITE_USE_MOCK`, switching cleanly between mock datasets and Express/MongoDB REST APIs.

---

## Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite, JavaScript, Tailwind CSS v4 |
| Routing & State | React Router DOM, Context API |
| Forms & Validation | React Hook Form, Zod |
| UI & Visualization | Lucide React, Recharts, Sonner, Swiper |
| Backend (separate `server/`) | Node.js, Express.js, MongoDB |

---

## Quick Start (`client/`)

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

To build for production:

```bash
cd client
npm run build
```

See [client/README.md](./client/README.md) for environment variables, folder structure, and backend integration contracts.
