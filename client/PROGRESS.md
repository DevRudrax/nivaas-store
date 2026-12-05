# Nivaas (`online-home-appliances`) — Frontend Progress

## Decisions

- **Brand Identity (`BRAND.md` & `BRAND GITHUB.md`)**: User-facing brand is **Nivaas** ("Appliances for better living."), descriptor "Home Appliances", AI assistant "Nivaas Assistant", centralized in `src/config/brand.js`. Repository and `client/package.json` package name updated to `nivaas-store` per `BRAND GITHUB.md`.
- **Fonts**: Loaded `Playfair Display` (500, 600, 700) and `Inter` (400, 500, 600, 700) via Google Fonts in `index.html`, wired into Tailwind v4 `@theme` in `src/index.css`.
- **Tailwind CSS v4**: Configured with `@tailwindcss/vite` and `@theme` tokens in `src/index.css` strictly adhering to PRD Section 5.2 palette. Overrode Swiper's `--swiper-theme-color` with Midnight Blue (`#1C2430`) and muted bullet color (`#5C5A55`) so no off-palette default blue appears.
- **Form Validation**: `react-hook-form` with `zod` and `@hookform/resolvers/zod`.
- **Mock vs Real API**: `VITE_USE_MOCK=true` default in `.env` and `.env.example`, routed through `src/services/`. Auth endpoints (`/api/auth/register`, `/api/auth/login`, `/api/users/profile`) integrate with real backend endpoints when `VITE_USE_MOCK=false`.
- **Product Imagery**: High-resolution remote photography with descriptive alt text, `loading="lazy"`, fixed `aspect-[4/3]` containers, and an `onError` fallback rendering a neutral Bone tile with a Lucide icon.
- **Razorpay Shell**: Configured with `VITE_RAZORPAY_KEY_ID` public key placeholder; creates order via `paymentService.createPaymentOrder`, opens Razorpay Checkout (or branded shell modal when script is absent in mock mode), and posts verification payload to `paymentService.verifyPayment` without verifying signatures in frontend JS.

---

## Delivery Checklist

### Phase 1: Project Setup, Theme Tokens, Routing, Layouts, Contexts, Services, Mock Data
- [x] Initialize `client/` Vite + React + JavaScript + Tailwind CSS v4 project
- [x] Configure `.env`, `.env.example`, `.gitignore`, `package.json` (`online-home-appliances`)
- [x] Configure `src/config/brand.js`, `public/logo/favicon.svg`, `index.html` with Nivaas title/meta & fonts
- [x] Define `@theme` design tokens and base rules in `src/index.css`
- [x] Build utilities (`formatCurrency`, `formatDate`, `validators`, `usePageTitle`)
- [x] Build common components (`Logo`, `Button`, `Input`, `Modal`, `Loader`, `Pagination`, `ConfirmDialog`, `EmptyState`, `ErrorState`, `ProductImage`)
- [x] Create mock data (`categories`, `mockProducts` 33 items across 9 categories, `mockOrders` 16, `mockCustomers` 22, `mockReviews` 32, `mockCoupons` 6)
- [x] Create `services/api.js` (central Axios instance + 401 interceptor) and domain services (`authService`, `productService`, `orderService`, `userService`, `paymentService`, `couponService`, `aiService`, `reviewService`, `wishlistService`, `cartService`)
- [x] Create Contexts & Hooks (`AuthContext`, `CartContext`, `WishlistContext`, `useAuth`, `useCart`)
- [x] Create Route Guards (`ProtectedRoute`, `AdminRoute`) and Layouts (`MainLayout`, `AccountLayout`, `AdminLayout`)
- [x] Set up `App.jsx` routing skeleton with `React.lazy` & `Suspense` for `/admin/*`

### Phase 2: Navbar, Announcement Bar, Footer, Mobile Navigation, Home Page
- [x] `AnnouncementBar`, `Navbar` (search with live suggestions, badges, category sub-nav), `MobileNavigation` (drawer + bottom nav), `Footer`
- [x] `Home` page: Hero banner, Featured categories, Best sellers, Special offers, Trending (Swiper), Recommended products, Brands strip, Customer testimonials, Newsletter subscription

### Phase 3: Product Listing & Product Details
- [x] `ProductCard`, `ProductGrid`, `ProductFilters`, `ProductGallery`, `ProductRating`, `RelatedProducts`
- [x] `Products` page with URL-synced filters (category, brand, price range, rating), sorting, pagination, mobile filter drawer
- [x] `SearchResults` page
- [x] `ProductDetails` page with gallery + zoom, specs table, availability, PIN code checker, quantity, Add to Cart, Wishlist, Buy Now, reviews & related products

### Phase 4: Authentication
- [x] `Login` page (RHF + Zod, password toggle, redirect back, mock demo quick-fill active only when `VITE_USE_MOCK=true`)
- [x] `Register` page (full name, email, 10-digit Indian phone, password, confirm password)
- [x] `ForgotPassword` page

### Phase 5: Cart & Wishlist
- [x] `CartItem`, `CartSummary`, `CouponInput`
- [x] `Cart` page (persisted via `CartContext`, quantity controls, coupon input, continue shopping, checkout)
- [x] `Wishlist` page (saved products, remove, add to cart, availability)

### Phase 6: Checkout Interface (and Phase 10 Razorpay Shell)
- [x] `AddressForm`, `PaymentMethod`, `OrderSummary`
- [x] `Checkout` page (saved address picker + new address form, server-calculated totals via `calculateOrderPreview`, Razorpay & COD options, Place order)
- [x] `paymentService` Razorpay create-order -> checkout modal -> verify flow
- [x] `OrderSuccess` confirmation page

### Phase 7: Customer Account & Orders
- [x] `AccountDashboard`, `MyProfile` (view/edit), `MyOrders`, `OrderDetails` (status timeline), `MyAddresses` (CRUD)

### Phase 8 & 9: Admin Layout, Dashboard & Management Pages
- [x] `AdminSidebar`, `AdminNavbar`, `StatsCard`, `DataTable`, `ProductForm`
- [x] `AdminDashboard` (stat cards, sales chart, recent orders, top-selling products, customer activity)
- [x] `AdminProducts`, `AddProduct`, `EditProduct` (searchable table, add/edit/delete with ConfirmDialog, image upload/URL UI with previews, category management modal, price/discount/stock)
- [x] `AdminOrders` (filter by status, payment status, date; order details modal; update status)
- [x] `AdminCustomers` (list, search, details & order history modal, status toggle flagged for backend support)
- [x] `AdminReviews` (approve, hide, delete)
- [x] `AdminCoupons` (create/edit, percent/flat, min order, expiry, activate/deactivate)
- [x] `AdminAnalytics` (Recharts revenue, orders over time, best-selling, sales by category, date range filter using design tokens)

### Phase 11 & 12: Customer Reviews, Coupons & AI Shopping Assistant
- [x] Customer-side write-review form on `ProductDetails` (logged-in only) & coupon validation
- [x] `AIChatWidget` ("Nivaas Assistant", floating bottom-right above mobile bottom nav, suggested prompts, typing indicator, error & retry)

### Phase 13: Responsive Polish, Accessibility, Testing & Documentation
- [x] `NotFound` page & unauthorized state polish
- [x] Keyboard focus traps, Esc handling on modals/drawers, `prefers-reduced-motion`, per-route `<title>`, aria-labels
- [x] `README.md` with setup, env vars, mock-to-API switch, folder structure, and pending backend contracts
- [x] `npm run build` passes cleanly
- [ ] Live Chrome DevTools visual inspection at 390px and 1440px (blocked in this environment: Chrome remote debugging `DevToolsActivePort` was unavailable)

---

## Summary & Items Left for Backend Integration

1. **Built**: Full customer storefront (`/`, `/products`, `/products/:id`, `/search`, `/cart`, `/wishlist`, `/checkout`, `/order-success`, `/login`, `/register`, `/forgot-password`, `/account/*`, `*`) and code-split admin suite (`/admin`, `/admin/products`, `/admin/products/new`, `/admin/products/edit/:id`, `/admin/orders`, `/admin/customers`, `/admin/reviews`, `/admin/coupons`, `/admin/analytics`).
2. **Backend Integration Pending**:
   - Confirm request/response shapes for planned endpoints (`products`, `categories`, `cart`, `wishlist`, `orders`, `payments`, `reviews`, `coupons`, `customers`, `ai/chat`) listed in `client/README.md`.
   - Switch `VITE_USE_MOCK=false` in `client/.env` once backend endpoints are live.
   - Migrate JWT auth storage from `localStorage` to HTTP-only secure cookies.
   - Verify whether customer account suspension toggle (`PUT /api/users/customers/:id/status`) will be supported by the backend.
