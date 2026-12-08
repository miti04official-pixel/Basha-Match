# BasaMatch - House Rental & Property Matching Web Platform

A full-stack house rental matching platform built to match all 12 SVG design mockups in `BasaMatch_All_SVG_Pages`.

---

## 🍃 MongoDB Environment Setup & Configuration

The application is fully configured for **MongoDB** using **Mongoose** and **dotenv**, featuring auto-seeding and a zero-downtime JSON fallback.

### 1. Environment File (`.env`)
The environment configuration file is located at [`Website/.env`](file:///c:/Users/miti6/Downloads/BasaMatch_All_SVG_Pages/Website/.env) (with template at [`.env.example`](file:///c:/Users/miti6/Downloads/BasaMatch_All_SVG_Pages/Website/.env.example)):

```env
PORT=5000

# ------------------------------------------------------------------
# MongoDB Connection String
# ------------------------------------------------------------------
# Option A: Local MongoDB Community Server
MONGODB_URI=mongodb://127.0.0.1:27017/basamatch

# Option B: MongoDB Atlas (Cloud - Recommended)
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/basamatch?retryWrites=true&w=majority

JWT_SECRET=basamatch_super_secret_jwt_key_2026
NODE_ENV=development
```

### 2. How to Connect to MongoDB

#### Option A: MongoDB Atlas (Free Cloud Database)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free M0 cluster.
2. Click **Connect** -> **Connect your application** -> Driver: **Node.js**.
3. Copy your connection string and paste it into [`Website/.env`](file:///c:/Users/miti6/Downloads/BasaMatch_All_SVG_Pages/Website/.env):
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxx.mongodb.net/basamatch?retryWrites=true&w=majority
   ```
4. Start the server (`npm start` or `node server/server.js`). It will automatically connect, create the collections, and auto-seed demo accounts and listings!

#### Option B: Local MongoDB
1. Start your local MongoDB service:
   ```bash
   mongod --dbpath <path-to-data-folder>
   ```
2. Start the BasaMatch server. It will connect to `mongodb://127.0.0.1:27017/basamatch`.

### 3. Graceful Fallback (Zero Downtime)
If MongoDB is not yet running or if connection credentials have not been configured, BasaMatch automatically detects it and falls back to the verified JSON files in [`server/data/`](file:///c:/Users/miti6/Downloads/BasaMatch_All_SVG_Pages/Website/server/data/). The app never crashes, and you can switch to MongoDB anytime simply by saving `.env`!

### 4. Database Seeding Script
To seed or populate MongoDB with demo properties, accounts, and inquiries on demand:
```bash
npm run seed
```

---

## 🗄️ Mongoose Models Architecture
- [`server/models/User.js`](file:///c:/Users/miti6/Downloads/BasaMatch_All_SVG_Pages/Website/server/models/User.js) — User schema with bcrypt password verification, role (`renter` vs `owner`), rental preferences, and saved homes.
- [`server/models/Property.js`](file:///c:/Users/miti6/Downloads/BasaMatch_All_SVG_Pages/Website/server/models/Property.js) — Property schema with rent, bedrooms, location, amenities, specifications, and owner details.
- [`server/models/Inquiry.js`](file:///c:/Users/miti6/Downloads/BasaMatch_All_SVG_Pages/Website/server/models/Inquiry.js) — Inquiries and viewing requests with tenant contact info, scheduled dates, and landlord reply tracking.

---

## 🎨 Complete Design Mockup Coverage (12 of 12 SVGs Implemented)

1. **`01_home.svg`** — [HomePage.jsx](file:///c:/Users/miti6/Downloads/BasaMatch_All_SVG_Pages/Website/src/pages/HomePage.jsx): Hero search bar, key value points, gated popular listings.
2. **`02_apartments.svg`** — [ApartmentsPage.jsx](file:///c:/Users/miti6/Downloads/BasaMatch_All_SVG_Pages/Website/src/pages/ApartmentsPage.jsx): Full filtering (Location, Type, Rent slider, Bedroom pills, Amenities) and apartment cards.
3. **`03_property_details.svg`** — [PropertyDetailsPage.jsx](file:///c:/Users/miti6/Downloads/BasaMatch_All_SVG_Pages/Website/src/pages/PropertyDetailsPage.jsx): Property specifications, amenities grid, and "Request Viewing" modal.
4. **`04_how_it_works.svg`** — [HowItWorksPage.jsx](file:///c:/Users/miti6/Downloads/BasaMatch_All_SVG_Pages/Website/src/pages/HowItWorksPage.jsx): Step-by-step guidance for both tenants and landlords.
5. **`05_about.svg`** — [AboutPage.jsx](file:///c:/Users/miti6/Downloads/BasaMatch_All_SVG_Pages/Website/src/pages/AboutPage.jsx): Platform mission, safety standards, and team.
6. **`06_sign_in.svg`** — [SignInPage.jsx](file:///c:/Users/miti6/Downloads/BasaMatch_All_SVG_Pages/Website/src/pages/SignInPage.jsx): Authentic Sign In with database authentication and demo 1-click accounts.
7. **`06.2_Sign_up.svg`** — [SignUpPage.jsx](file:///c:/Users/miti6/Downloads/BasaMatch_All_SVG_Pages/Website/src/pages/SignUpPage.jsx): Account registration with role selection (Renter vs Property Owner) and bcrypt hashing.
8. **`07_list_your_property.svg`** — [ListYourPropertyPage.jsx](file:///c:/Users/miti6/Downloads/BasaMatch_All_SVG_Pages/Website/src/pages/ListYourPropertyPage.jsx): Property listing form with real-time live preview card and instant DB publishing.
9. **`08_owner_profile.svg`** — [OwnerProfilePage.jsx](file:///c:/Users/miti6/Downloads/BasaMatch_All_SVG_Pages/Website/src/pages/OwnerProfilePage.jsx): Owner profile banner, overview stats (8 active listings, 24 inquiries, 92% response rate), owner tools, and properties list.
10. **`09_renter_profile.svg`** — [RenterProfilePage.jsx](file:///c:/Users/miti6/Downloads/BasaMatch_All_SVG_Pages/Website/src/pages/RenterProfilePage.jsx): Renter profile banner, "My preferences" panel with live update modal, and saved homes list.
11. **`10_owner_dashboard.svg`** — [OwnerDashboardPage.jsx](file:///c:/Users/miti6/Downloads/BasaMatch_All_SVG_Pages/Website/src/pages/OwnerDashboardPage.jsx): Owner dashboard with 4 metric cards, active property management, and tenant inquiry reply modal.
12. **`11_renter_dashboard.svg`** — [RenterDashboardPage.jsx](file:///c:/Users/miti6/Downloads/BasaMatch_All_SVG_Pages/Website/src/pages/RenterDashboardPage.jsx): Tenant dashboard with 4 rental stat cards, upcoming viewings wide banner card, and personalized recommended properties.

---

## 🔒 Strict Access Control Constraint Enforcement
As requested: **Without log in / sign up, there is NO listing and NO viewing of apartments.**
- **Frontend**: All listing and viewing views gate apartment listings and details behind an interactive authentication lock screen.
- **Backend**: Express `requireAuth` middleware validates session tokens on `/api/properties`, `/api/properties/:id`, `POST /api/properties`, `/api/inquiries`, and `/api/user/*`. Unauthenticated requests receive HTTP `401 Unauthorized`.

---

## 🚀 How to Run

```bash
# In Website directory:
# 1. Start the server (serves API and built UI at http://localhost:5000):
npm start

# 2. Or for Vite development mode with hot reloading:
npm run dev

# 3. To seed MongoDB directly:
npm run seed
```

---

## Deploying to Vercel

This repo is wired for Vercel: the Vite frontend is built to `dist/`, and the
Express API runs as a serverless function at `api/index.js` (routed by
`vercel.json`).

1. Import the repo at [vercel.com/new](https://vercel.com/new).
2. Add these **Environment Variables** in the Vercel project settings:
   - `MONGODB_URI` — your MongoDB Atlas connection string (required; the
     serverless filesystem is read-only, so the JSON fallback cannot persist).
   - `JWT_SECRET` — any strong secret.
   - Optional: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`,
     `CLOUDINARY_API_SECRET` for image uploads.
3. Deploy. Vercel builds `dist/` and exposes the API under `/api/*`.

If `/api/*` returns an HTML page such as "The page could not be found", the
frontend will now show a clear "Cannot reach the BasaMatch API" message instead
of a JSON parse error. Check that `MONGODB_URI` is set and the deployment has
finished.
