# Nestify

A full-stack stay booking and local services web application built with **Node.js**, **Express**, **MongoDB / Mongoose**, **EJS**, and **Bootstrap 5**. Nestify supports **Normal** and **Co-Nest (Shared)** stays, sustainability checklists, women safety ratings, booking approval workflows, local services, and an admin moderation dashboard.

---

## Features

- **Listings & Discovery (`/listings`)**
  - Browse approved stays (**Normal** and **Co-Nest** shared listings) with cover images, pricing, eco tags, and women safety ratings.
  - Top search bar with a collapsible filter menu for price range, women safety rating, listing type, check-in/check-out dates, and sustainability features (`hasSolar`, `wasteSegregation`, `rainwaterHarvesting`, `energyEfficientAppliances`, `publicTransportAccess`, `waterSavingFixtures`).
- **Booking & Owner Approval Workflow**
  - Guests can request bookings on approved listings and track them under **My Bookings** (`/my-bookings`).
  - Property owners can view, accept, or reject incoming requests under **Booking Requests** (`/owner/bookings`) and view availability on the **Calendar** (`/owner/calendar`).
- **Reviews & Women Safety Ratings**
  - Completed stays support property reviews and women safety ratings with safety tags (lighting, host behavior, neighborhood, privacy, transport access).
- **Local Services (`/services`)**
  - Directory for local `tour guide`, `Driver`, and `House Help` providers.
- **Admin Dashboard (`/admin`)**
  - Super-admin & admin login (`/admin/login`) to approve/reject pending listing submissions, manage users, and manage admins.
- **Light / Dark Mode**
  - Built-in theme toggle persisted in `localStorage`.

---

## Tech Stack

- **Backend:** Node.js, Express 5, Mongoose 9, Passport (`passport-local`, `passport-local-mongoose`), `express-session`, `connect-flash`, `multer`
- **Frontend:** EJS, `ejs-mate`, Bootstrap 5, Font Awesome, Poppins & DM Sans (Google Fonts)
- **Database:** MongoDB / MongoDB Atlas

---

## Setup & Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your values:
   ```env
   MONGO_URL=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/Nestify?appName=Cluster0
   SESSION_SECRET=your-session-secret-key
   ```
   Optional super-admin overrides (used by `init/admin.js`):
   ```env
   SUPER_ADMIN_USERNAME=Super Admin
   SUPER_ADMIN_EMAIL=admin@nestify.com
   SUPER_ADMIN_PASSWORD=admin12345
   ```

3. **Seed sample data (optional):**
   - Seed 29 approved listings and the demo host account:
     ```bash
     node init/index.js
     ```
   - Create the default super-admin account:
     ```bash
     node init/admin.js
     ```
   - Alternatively, you can import `init/listings_atlas.json` directly into your MongoDB Atlas `listings` collection via MongoDB Compass or `mongoimport`.

4. **Run the application:**
   ```bash
   npm start
   # or for development with nodemon:
   npm run dev
   ```
   The server listens on `http://localhost:3000`.

---

## Demo Accounts

> Use these accounts when testing seeded data:

### Demo Host (Seeded Listings Owner)
All seeded listings from `init/index.js` (and JSON-imported listings on first booking) are owned by this account. Log in with it to view and accept/reject incoming **Booking Requests** (`/owner/bookings`).
- **Login URL:** `/login`
- **Email:** `host@nestify.com`
- **Password:** `DemoHost@123`

### Default Super Admin
Created by running `node init/admin.js` (unless overridden in `.env`).
- **Login URL:** `/admin/login`
- **Email:** `admin@nestify.com`
- **Password:** `admin12345`
