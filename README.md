# RentHub — Apartment Rental Platform

**RentHub** is a responsive Angular 22 web application for browsing, posting, managing, and discussing apartment rental listings. State is powered by Angular Signals and persisted in `localStorage` with realistic pre-seeded listings, users, and comments.

## Links & Deployment

- **GitHub Repository:** https://github.com/diggusingh08/RentHub.git
- **Vercel Live Deployment URL:** _Pending deployment (Vercel SPA config included via `vercel.json`)_

## Demo User Credentials

| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| Demo Landlord | Demo Landlord | `demo@renthub.com` | `Demo@123` |
| Resident / Landlord | Alex Rivera | `alex@renthub.com` | `Pass@123` |

> Tip: On the `/login` page, you can also click **Fill Demo Credentials** for one-click login.

## Bonus Feature Implemented

- **Bonus Question — Preview and Submit Screen (`/preview`):** Implemented in full. Before publishing or updating a listing from the **Create New Post** form, clicking **Preview Post** validates all reactive form controls and navigates to the **Preview and Submit** screen displaying the 2-column summary cards (`Property Type`, `Number of Beds`, `Address`, `Rent`, `Description`, `Amenities`) and the 3-column **Photos** preview grid, with **Back to Edit** and **Submit Listing** actions.

## Key Features

- **User Authentication & Route Guards:** Register, Login, Logout, and functional `authGuard` protecting `/create`, `/edit/:id`, `/preview`, and `/profile`.
- **Home Screen:** 2-column Hero section with featured apartment carousel (`<` / `>` controls) and **Featured Listings** card, search/filter/sort bar (keyword/location, min/max rent, 12-amenity filter, sort order), 3-column responsive listing grid, and pagination.
- **Create & Manage Listings (CRUD):** Multi-section reactive form with full validation, 12-amenity 3-column checkbox grid, multi-photo URL/file upload support, live 1400-character description counter, plus Edit and Delete controls on owned listings.
- **Show Interest:** Authenticated users can toggle **Mark as Favorite** (synced to their Profile) and send **Direct Inquiries** to landlords from the View Details screen.
- **Interactive Comments & Replies:** View Details screen includes a threaded **Comments** section where authenticated users can post comments and reply to existing comments.

## Tech Stack

- **Angular 22** (Standalone Components, Signals, Reactive Forms, Functional Route Guards, Lazy-Loaded Routes)
- **Tailwind CSS v4** (`@tailwindcss/postcss`)
- **Vitest** (`ng test`)
- **Vercel** (`vercel.json` with SPA fallback rewrites)

## Local Setup & Commands

```bash
# Install dependencies
npm install

# Run local development server (http://localhost:4200)
npm start

# Run unit tests (Vitest)
npx ng test --watch=false

# Build for production (outputs to dist/rent-hub/browser)
npx ng build
```
