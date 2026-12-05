# Online Home Appliances: Frontend PRD

Product Requirements Document for the customer storefront and admin dashboard. Intended as the single source of truth for an autonomous AI coding agent (Antigravity) and for human developers.

|  |  |
| --- | --- |
| Product | Online Home Appliances E-commerce Website |
| Scope of this PRD | Frontend only (`client/`) |
| Repository | `online-home-appliances` |
| Frontend stack | React, Vite, JavaScript, Tailwind CSS v4 |
| Backend (separate) | Node.js, Express.js, MongoDB (MERN, MVC) |
| Integration | REST APIs; frontend and backend built separately, then integrated |

## 1. Overview

Build a modern, premium, fully responsive e-commerce website where customers browse home appliances, search, filter, compare options, manage a cart and wishlist, place orders, pay online and track orders. A separate admin interface lets staff manage products, orders, customers, reviews, coupons and view sales analytics.

The result must look like a commercial, trustworthy e-commerce product, not a college project. Quality bar: Apple Store, Dyson and Miele for visual restraint, Amazon for usability.

## 2. Goals and Non-Goals

### Goals

- Deliver a complete, working shopping journey: browse, search, product detail, cart, checkout, order tracking.
- Deliver an admin dashboard for e-commerce operations.
- Keep the code modular and API-ready so it connects to the Express/MongoDB backend without restructuring.
- Work on mobile, tablet, laptop and desktop.

### Non-Goals (explicitly excluded)

- No inventory management system: no warehouse management, supplier management, purchase orders, stock movement tracking, inventory forecasting or dedicated inventory screens.
- A basic availability/stock quantity display on products is allowed.
- No decorative animation at the cost of functionality.
- No libraries beyond the approved stack.

## 3. Users and Roles

| Role | Description | Access |
| --- | --- | --- |
| Guest | Unauthenticated visitor | Home, catalogue, product details, cart, login, register |
| Customer | Registered user | Guest access plus wishlist, checkout, account, orders |
| Admin | Store operator | Everything under `/admin` |

The role comes only from the backend. No UI may let a user choose or assign the admin role.

## 4. Technology Stack

| Technology | Purpose |
| --- | --- |
| React | UI |
| Vite | Dev server and build |
| JavaScript | Application logic |
| Tailwind CSS v4 | Styling (tokens via `@theme`) |
| React Router DOM | Routing |
| Axios | Backend communication |
| Context API | Global Auth, Cart and Wishlist state |
| Lucide React | Icons |
| React Hook Form + Zod | Forms and validation |
| Recharts | Admin charts |
| Sonner | Notifications |
| Swiper | Carousels, only where truly needed |

Do not add other libraries without a recorded justification.

## 5. Design System

### 5.1 Direction

Minimalist, premium, trustworthy. Generous whitespace, strong typographic hierarchy, large product photography, 1px borders instead of heavy shadows (a very soft shadow only on hover and modals), 150 to 250 ms transitions, no decorative gradients, no emoji in the UI, no pure black backgrounds, no default Tailwind blue or gray palettes.

### 5.2 Color Tokens

Define in `src/index.css` using Tailwind v4 `@theme`. Use only these.

| Token | Hex | Role |
| --- | --- | --- |
| `--color-bg` | `#F8F6F2` | Page background |
| `--color-surface` | `#FFFFFF` | Cards, inputs, modals |
| `--color-bone` | `#E6E0D6` | Borders, dividers, alternate section bands |
| `--color-primary` | `#1C2430` | Midnight Blue: primary buttons, navbar accents, footer |
| `--color-primary-hover` | `#2A3547` | Hover and active states |
| `--color-ink` | `#121212` | Graphite: headings and body text |
| `--color-muted` | `#5C5A55` | Secondary text |
| `--color-accent` | `#8A5A2B` | Tobacco: rating stars, small highlights, hover accents |
| `--color-sale` | `#4B1E23` | Merlot: discount badges, errors, destructive actions |
| `--color-success` | `#6B6F4E` | Olive: in stock, success states |

### 5.3 Color Rules

- Midnight Blue is the only primary button color.
- Tobacco is used sparingly.
- Merlot is only for sale badges, errors and delete actions.
- Olive is only for availability and success.
- Footer and announcement bar use Midnight Blue background with Bone text.
- All text and controls meet WCAG AA contrast.
- Recharts colors come from the tokens (Midnight Blue, Tobacco, Olive, Merlot, Bone), never defaults.

### 5.4 Typography and Layout

- Playfair Display for hero and section headings only; Inter for everything else.
- Consistent type scale and 8 px spacing grid.
- Card radius 12 px; input and button radius 8 px.
- Max content width 1280 px, centered.
- Visible keyboard focus rings in the primary color.
- Fixed image aspect ratios to avoid layout shift.

## 6. Architecture

### 6.1 Folder Structure

Create inside `client/` as features are built (not every empty file up front).

```
client/
  public/{images,logo,banners}
  src/
    assets/{images,icons,fonts}
    components/
      common/    Button, Input, Modal, Loader (skeletons), Pagination, ConfirmDialog, EmptyState, ErrorState
      layout/    Navbar, Footer, AnnouncementBar, MobileNavigation
      products/  ProductCard, ProductGrid, ProductFilters, ProductGallery, ProductRating, RelatedProducts
      cart/      CartItem, CartSummary, CouponInput
      checkout/  AddressForm, PaymentMethod, OrderSummary
      admin/     AdminSidebar, AdminNavbar, StatsCard, DataTable
      assistant/ AIChatWidget
    pages/
      Home, Products, ProductDetails, SearchResults, Wishlist, Cart, Checkout,
      OrderSuccess, Login, Register, ForgotPassword, NotFound
      account/ AccountDashboard, MyProfile, MyOrders, OrderDetails, MyAddresses
      admin/   AdminDashboard, AdminProducts, AddProduct, EditProduct, AdminOrders,
               AdminCustomers, AdminReviews, AdminCoupons, AdminAnalytics
    layouts/   MainLayout, AccountLayout, AdminLayout
    context/   AuthContext, CartContext, WishlistContext
    hooks/     useAuth, useCart
    services/  api, authService, productService, orderService, userService,
               paymentService, couponService, aiService (+ reviewService, wishlistService, cartService)
    routes/    ProtectedRoute, AdminRoute
    data/      mockProducts, categories, mockOrders, mockCustomers, mockReviews, mockCoupons
    utils/     formatCurrency (INR, en-IN), formatDate, validators
    App.jsx, main.jsx, index.css
  .env, .env.example, package.json, vite.config.js
```

Add `.env` to `.gitignore`.

### 6.2 API Layer Rules

- `services/api.js` is the one central Axios instance: `baseURL = import.meta.env.VITE_API_URL`, JSON headers.
- Every backend call lives in `src/services/`. No Axios calls inside pages or components.
- `VITE_USE_MOCK=true` (default) switches every service between mock data in `src/data/` and real API calls. Going live must require zero page changes.
- Mock functions simulate 300 to 600 ms latency and can be forced to fail so loading and error states are testable.
- Token handling is isolated in `authService` and `AuthContext`, attached with `api.defaults.headers.common.Authorization = \`Bearer ${token}\`\`.
- An Axios response interceptor handles 401 centrally (clear auth, redirect to login).
- Include a code comment that `localStorage` is not a secure token store and HTTP-only cookies are the production goal.
- Environment: `VITE_API_URL=http://localhost:5000/api`.

## 7. Customer Functional Requirements

### 7.1 Home (`/`, public)

- Announcement bar for offers.
- Responsive navbar: logo and brand name, search bar with suggestions, account, wishlist and cart icons with count badges.
- Hero banner with promotional content.
- Featured categories, best sellers, trending, special offers, recommended products.
- Brands strip, customer testimonials, newsletter subscription.
- Professional footer.
- Realistic product imagery; no grey placeholder boxes.

### 7.2 Product Catalogue (`/products`, public)

- Product grid. Cards show image, name, price, original price, discount percentage, rating and an availability indicator.
- Filters: category, brand, price range, rating.
- Sorting: price, popularity, newest.
- Pagination or load more; mobile filter drawer; filters and search synced to URL params.
- Search results page reached from the navbar search.
- Categories: Refrigerators, Washing Machines, Air Conditioners, Televisions, Kitchen Appliances, Microwave Ovens, Dishwashers, Water Purifiers, Small Home Appliances.

### 7.3 Product Details (`/products/:id`, public)

- Image gallery with thumbnails and zoom.
- Name, brand, price and discount, rating and review count, description, specifications table, availability.
- Quantity selector, Add to cart, Add to wishlist, Buy now.
- Delivery PIN code checker (UI only; 6-digit validation).
- Customer reviews list and a write-review form (logged-in only).
- Related products.

### 7.4 Authentication (`/login`, `/register`, `/forgot-password`, public)

- Register fields: full name, email, phone (10-digit Indian mobile), password, confirm password.
- Login fields: email, password.
- React Hook Form and Zod validation, password visibility toggle, loading state, inline errors, success toast.
- Redirect back to the originally requested page after login.
- No admin role selector anywhere.
- Must call the real existing endpoints when `VITE_USE_MOCK=false`.

### 7.5 Cart (`/cart`, public)

- Image, name, unit price, quantity controls, remove, subtotal, discount, coupon input, estimated total, continue shopping, proceed to checkout.
- Global state in `CartContext`, persisted across refresh.

### 7.6 Wishlist (`/wishlist`, customer)

Saved products, remove, add to cart, availability display.

### 7.7 Checkout (`/checkout`, customer)

- Contact details, delivery address (saved address picker and new address form), order summary, coupon discount, delivery charges, final payable amount, payment method (Razorpay and Cash on Delivery UI), Place order.
- The frontend must not calculate or independently trust the final payable amount. It sends item ids, quantities, coupon code and address, and displays totals returned by the backend (mocked for now).
- Razorpay: `paymentService` is structured as create order, open Razorpay checkout, then verify. The backend creates the order and verifies the signature. Only the public key id may come from env.
- `/order-success` confirmation page.

### 7.8 Customer Account (customer)

Routes: `/account`, `/account/profile`, `/account/orders`, `/account/orders/:id`, `/account/addresses`.

- Profile view and edit, saved addresses CRUD, order history, order details with status timeline, logout.

### 7.9 Not Found

A branded 404 page with a path back to the storefront.

## 8. Admin Functional Requirements

Separate `AdminLayout` with collapsible sidebar and top bar. All routes under `/admin`, guarded by `AdminRoute`. Admin screens are for e-commerce operations only.

| Route | Requirements |
| --- | --- |
| `/admin` | Stat cards (total sales, orders, customers, products), recent orders, sales chart, top-selling products, recent customer activity |
| `/admin/products` | Searchable table; add, edit, delete (with confirm dialog); image upload UI with previews; manage categories; set price and discount; basic availability toggle or stock number only |
| `/admin/orders` | List all orders; search and filter by status, payment status and date; order details; update order status; view payment status |
| `/admin/customers` | List and search customers; customer details and order history; account status toggle (flagged "if backend supports") |
| `/admin/reviews` | View reviews; approve, hide or delete inappropriate reviews |
| `/admin/coupons` | Create and edit coupons; discount type (percent or flat); value; minimum order amount; expiry date; activate or deactivate |
| `/admin/analytics` | Revenue chart, orders over time, best-selling products, sales by category, date range filter |

Admin routes are code-split with `React.lazy` and `Suspense`.

## 9. Routing and Access

| Route | Page | Access |
| --- | --- | --- |
| `/` | Home | Public |
| `/products`, `/products/:id` | Catalogue, Details | Public |
| `/login`, `/register`, `/forgot-password` | Auth | Public |
| `/cart` | Cart | Public |
| `/wishlist`, `/checkout`, `/account/*` | Customer area | Customer |
| `/admin/*` | Admin area | Admin |

Implement `ProtectedRoute` and `AdminRoute`. Add a code comment that frontend guards are only a UI safeguard and the backend must verify the JWT and permissions on every protected API. Denied access shows a proper unauthorized state, never a blank page.

## 10. Backend Integration Contract

### 10.1 Existing Endpoints (integrate for real)

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Register customer. Body: `{name, email, password, phone}` |
| POST | `/api/auth/login` | Login. Body: `{email, password}` |
| GET | `/api/users/profile` | Authenticated profile (Bearer token), no password |

Auth success response:

```json
{ "message": "Login successful", "token": "JWT_TOKEN", "user": { "id": "USER_ID", "name": "Test Customer", "email": "customer@example.com", "role": "customer" } }
```

`GET /api/users/admin-test` is a temporary development endpoint. Do not build UI around it.

### 10.2 Planned Endpoints (build service functions around these; mock until confirmed)

| Area | Endpoints |
| --- | --- |
| Products | `GET /api/products`, `GET /api/products/:id`, `GET /api/products/featured`, `GET /api/products/search`, `POST`, `PUT /:id`, `DELETE /:id` (admin) |
| Categories | `GET /api/categories`; `POST`, `PUT /:id`, `DELETE /:id` (admin) |
| Cart | `GET /api/cart`, `POST /api/cart`, `PUT /api/cart/:itemId`, `DELETE /api/cart/:itemId` |
| Wishlist | `GET /api/wishlist`, `POST /api/wishlist`, `DELETE /api/wishlist/:productId` |
| Orders | `POST /api/orders`, `GET /api/orders/my-orders`, `GET /api/orders/:id`, `GET /api/orders` (admin), `PUT /api/orders/:id/status` (admin) |
| Payments | `POST /api/payments/create-order`, `POST /api/payments/verify` |
| Reviews | `GET /api/reviews/product/:productId`, `POST /api/reviews`, `PUT /api/reviews/:id` (admin moderation), `DELETE /api/reviews/:id` |
| Coupons | `POST /api/coupons/validate`; `GET`, `POST`, `PUT /:id`, `DELETE /:id` (admin) |
| AI assistant | `POST /api/ai/chat` |

Request and response shapes for planned endpoints must be agreed with the backend developer before integration. Record this in the README.

## 11. Product Data Model (proposed)

```json
{
  "_id": "PRODUCT_ID",
  "name": "Samsung 253L Double Door Refrigerator",
  "slug": "samsung-253l-refrigerator",
  "brand": "Samsung",
  "category": "Refrigerators",
  "description": "Energy-efficient double-door refrigerator",
  "price": 28990,
  "originalPrice": 32990,
  "discount": 12,
  "images": ["product-image-url"],
  "specifications": { "capacity": "253L", "energyRating": "3 Star", "type": "Double Door" },
  "rating": 4.5,
  "reviewCount": 120,
  "stockQuantity": 10,
  "isActive": true
}
```

This is a proposed contract, not a final schema. The backend developer finalizes field names and validation.

## 12. Mock Data Requirements

- 30+ realistic products across all 9 categories, with Indian-market brands (Samsung, LG, Whirlpool, Bosch, Godrej, Voltas, Sony, IFB, Havells, Philips, Kent and similar), INR prices, believable specs, discounts, ratings and review counts.
- 15+ orders in varied statuses, 20+ customers, 30+ reviews, 6+ coupons.
- Realistic product photography via reliable remote image URLs.
- Every image has alt text, lazy loading and an `onError` fallback (neutral Bone tile with a Lucide icon).
- Mock demo logins are clearly labeled as mock and active only when `VITE_USE_MOCK=true`.
- Mock data is never the production data source.

## 13. UI States

Every API-connected screen must handle:

1. Loading (skeletons for lists and grids, not spinners)
2. Success
3. Empty (helpful message and action)
4. Error (with retry)
5. Unauthorized
6. Network failure (offline message and retry)

Build reusable `EmptyState` and `ErrorState` components and use them everywhere.

## 14. AI Shopping Assistant

- Floating chat widget, bottom-right, positioned above the mobile bottom nav.
- Chat panel with messages, typing indicator, suggested prompts, error and retry.
- Calls `POST /api/ai/chat` through `aiService`; canned helpful replies when `VITE_USE_MOCK=true`.
- No AI provider keys anywhere in the frontend.

## 15. Non-Functional Requirements

### Responsiveness

- Works at 360 to 430 px mobile, tablet, laptop and desktop.
- Mobile bottom navigation and slide-in drawer menu; filters in a drawer; tables become cards or scroll gracefully.
- Touch targets at least 44 px.

### Accessibility

- Semantic HTML, aria labels on icon buttons, alt text on images.
- Keyboard-accessible modals and drawers (focus trap, Esc to close).
- Respect `prefers-reduced-motion`.
- Per-route page titles.

### Performance

- Code-split admin routes, lazy-load images, fixed aspect ratios to avoid layout shift.

## 16. Security Rules (non-negotiable)

1. Never expose backend secrets, JWT secrets, Razorpay secret or AI keys in React.
2. Never verify payments in frontend JavaScript.
3. Never trust a frontend-calculated order total.
4. Never allow users to assign themselves the admin role.
5. Never rely only on frontend route protection.
6. No hardcoded real credentials.
7. Never store passwords in browser storage.
8. Validate forms on the frontend and assume the backend validates again.
9. Do not use mock data as the final production data source.
10. Never commit `.env`, `node_modules` or secrets.

## 17. Delivery Plan

Build in this order. Prioritize a complete working shopping journey over decorative animation.

| # | Phase | Priority |
| --- | --- | --- |
| 1 | Project setup, theme tokens, routing skeleton, layouts, contexts, services scaffold, mock data | Critical |
| 2 | Navbar, announcement bar, footer, mobile navigation, home page | Critical |
| 3 | Product listing (filters, sort, pagination) and product details | Critical |
| 4 | Login, registration, forgot password, real auth wiring | Critical |
| 5 | Cart and wishlist | Critical |
| 6 | Checkout interface | Critical |
| 7 | Customer account and orders | High |
| 8 | Admin layout and dashboard | High |
| 9 | Admin products, orders, customers, reviews, coupons, analytics | High |
| 10 | Razorpay checkout interface shell | High |
| 11 | Customer-side reviews and coupons | Medium |
| 12 | AI shopping assistant widget | Medium |
| 13 | Responsive polish, accessibility pass, testing | Critical |

## 18. Agent Execution Protocol (anti-drift)

This section applies when an AI agent builds from this PRD.

1. Run autonomously end to end. Do not pause for approval between phases. When something is ambiguous, choose the most sensible option, record it under "Decisions" in `client/PROGRESS.md`, and continue.
2. First create `client/PROGRESS.md` containing the phase checklist above (with sub-tasks as checkboxes) and a "Decisions" section.
3. Before each phase, re-read `PROGRESS.md`, Section 5 (Design System) and Section 16 (Security Rules). After each phase, tick the boxes, run `npm run build` and fix all errors before moving on.
4. Never invent colors, fonts or libraries. Reuse existing components before writing new UI.
5. After phases 2, 6, 9 and 13, run the dev server, take screenshots at 390 px and 1440 px for key pages (home, products, product details, cart, checkout, admin dashboard), fix spacing, overflow, contrast and alignment problems, and check the console for errors.
6. If a run is interrupted, resume by reading `PROGRESS.md` and continuing from the first unchecked item.

## 19. Definition of Done

- [ ] All customer pages implemented
- [ ] All admin pages implemented
- [ ] React Router navigation works; ProtectedRoute and AdminRoute in place
- [ ] Responsive layouts verified on mobile and desktop
- [ ] All forms validated (React Hook Form and Zod)
- [ ] Cart and wishlist state work and persist
- [ ] Loading, empty, error, unauthorized and network-failure states implemented
- [ ] Axios service layer configured; no Axios calls in pages or components
- [ ] Mock data isolated behind `VITE_USE_MOCK`
- [ ] Authentication state centralized
- [ ] Admin and customer layouts separate
- [ ] Design tokens used throughout; no off-palette colors
- [ ] No backend secrets in frontend code
- [ ] `npm run build` passes with zero errors and no console errors
- [ ] `README.md` covers setup, env vars, the mock-to-API switch, folder structure and endpoints awaiting backend confirmation
- [ ] `PROGRESS.md` finalized with a summary of what was built, decisions made and items left for backend integration

## 20. Collaboration and Open Items

- Branches: `main` (stable), `frontend`, `backend`. The frontend developer works in `client/`; the backend developer works in `server/`.
- Use meaningful commits, for example `feat: create responsive homepage`.
- Open items to settle with the backend developer: request and response shapes for all planned endpoints, final product schema, migration from JWT in JSON to HTTP-only secure cookies, and whether customer account status management is supported.
