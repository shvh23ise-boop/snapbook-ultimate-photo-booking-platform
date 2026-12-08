# SnapBook — Enterprise Studio & Photography Booking Platform

**SnapBook** is a corporate-grade, full-featured studio booking and operations management platform built with **React 18**, **TypeScript**, **Tailwind CSS**, **Vite**, **React Router**, and **Recharts**.

It transforms the initial static role-selection gateway (`main.html`, `main.css`, `main.js`, `USER/*`, `ADMIN/*`) into a unified, RBAC-protected enterprise web application with synchronized client and administrative portals.

---

## Architecture & Directory Structure

```text
MAIN/
├── index.html                  # SPA entry with FOUC-free Dark/Light theme bootstrap
├── package.json                # Dependencies and npm scripts
├── tsconfig.json               # Strict TypeScript project references
├── tailwind.config.js          # Slate / Indigo / Emerald enterprise design tokens
├── vite.config.ts              # Vite bundler configuration
└── src/
    ├── assets/                 # Self-contained SVG sample studio deliverables
    ├── components/
    │   ├── auth/               # ProtectedRoute RBAC guard (/user/* vs /admin/*)
    │   ├── common/             # BrandLogo, Modal, ConfirmDialog, Toast, Skeleton, StatusBadge, ThemeToggle
    │   ├── layout/             # Navbar, Footer, PortalShell (sidebar + live notification center)
    │   ├── user/               # BookingModal, BookingList, GalleryTab, ProfileSettings
    │   └── admin/              # KpiCards, AnalyticsCharts, BookingsTable, UsersTable, EditBookingModal, AuditLogFeed
    ├── context/                # AuthContext, ThemeContext, ToastContext
    ├── hooks/                  # useAuth, useTheme, useToast, useDebounce
    ├── pages/                  # LandingPage, UserAuthPage, UserDashboardPage, AdminLoginPage, AdminDashboardPage, NotFoundPage
    ├── services/               # Versioned localStorage + BroadcastChannel async repository layer
    ├── types/                  # Strict TypeScript domain models
    └── utils/                  # INR formatters, CSV exporter, form validators
```

---

## Legacy Issues Resolved

- **Broken Gateway Routing (`main.js`):** Removed the leading space in `" USER/index.html"` and stray ` ADMIN/index.html` syntax error; replaced static jumps with React Router routes and backwards-compatible redirects (`/main.html`, `/USER/index.html`, `/ADMIN/admin-login.html`, `/ADMIN/admin-dashboard.html`).
- **Unified Persistence:** Replaced broken `http://localhost:8080/api` requests and mismatched `localStorage` schemas (`tickets` vs `hours`, `userName` vs `userId`) with a single synchronized async service layer (`src/services/*`) using `localStorage` + `BroadcastChannel`.
- **Auth Toggle & Form Typos (`USER/`):** Fixed the broken DOM `innerHTML` login/signup toggle listener and corrected `valueD="Debit Card"` in payment options.
- **Deterministic Pricing & Analytics (`ADMIN/`):** Replaced random booking pricing with deterministic hourly package pricing, implemented interactive Recharts visualizations (Service Breakdown, Pipeline Status Donut, Monthly Revenue Trajectory), and added complete Booking CRUD, Client Governance, CSV export, and Audit Logging.

---

## Routes & Role-Based Access Control (RBAC)

| Route | Access Level | Description |
| :--- | :--- | :--- |
| `/` | Public | Enterprise landing page & role portal gateway |
| `/user/login` | Public | Client sign-in (with one-click demo autofill) |
| `/user/register` | Public | Validated new client registration |
| `/user/dashboard` | `user` role only | Client workspace: Overview, Catalog, Bookings, Photo Gallery, Profile |
| `/admin/login` | Public | Administrator sign-in (`ADMIN/admin-login.html` equivalent) |
| `/admin/dashboard` | `admin` role only | Command Center: KPIs, Charts, Bookings CRUD, Users, Audit Log |

Unauthenticated requests to `/user/*` or `/admin/*` are redirected to their respective login screens. Cross-role access attempts (e.g., a signed-in User visiting `/admin/dashboard`) are blocked by `ProtectedRoute` with an explicit RBAC Access Restricted screen.

---

## Demo Credentials

Both login screens include **one-click Fill Demo buttons** for instant testing:

- **Client / User Portal (`/user/login`)**
  - **Email:** `aarav.mehta@snapbook.io`
  - **Password:** `User@123`
- **Admin Command Center (`/admin/login`)**
  - **Username or Email:** `admin` (or `admin@snapbook.io`)
  - **Password:** `admin123`

---

## Getting Started

### Prerequisites
- **Node.js** `>= 18.x` (verified on Node `v24.15.0`)
- **npm** `>= 9.x`

### Installation & Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start the development server (http://localhost:5173)
npm run dev

# 3. Type-check TypeScript
npm run typecheck

# 4. Build production bundle (dist/)
npm run build

# 5. Preview production build locally
npm run preview
```

---

## Connecting a Real Backend API

All state mutations go through `src/services/*` (`authService.ts`, `bookingService.ts`, `userService.ts`, `galleryService.ts`, `notificationService.ts`, `auditService.ts`). To swap `localStorage` for a REST API (Express, NestJS, Supabase, or PostgreSQL), replace the `readCollection` / `writeCollection` calls inside `src/services/` with `fetch` or `axios` requests while keeping component interfaces unchanged.
