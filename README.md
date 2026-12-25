# Nestify

Nestify is a community-focused accommodation and local services platform built with Node.js, Express, EJS, and MongoDB. It supports traveler bookings, host listings, administrative vetting, sustainability information, and verified women's safety ratings.

## Features

- User signup, login, logout, profile settings, and profile image uploads
- Host-created listings with location, pricing, capacity, meals, photos, and verification documents
- Admin approval and rejection workflow with audit logging
- Listing filters for location, price, category, sustainability features, and women's safety ratings
- Booking requests, owner approval/rejection, cancellation, and conflict prevention
- Separate guest, owner, and calendar booking views
- Standard property reviews and verified women's safety ratings
- Sustainability checklist and 0-5 sustainability score
- Local service listings for tour guides, drivers, and house help
- Dark/light theme support

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Views:** EJS and EJS-Mate
- **Database:** MongoDB with Mongoose
- **Authentication:** Passport.js and passport-local-mongoose
- **Sessions:** express-session
- **File uploads:** Multer
- **Frontend:** Bootstrap 5, custom CSS, and vanilla JavaScript

## Project Structure

```text
Nestify/
├── app.js               # Application entry point and Express configuration
├── controllers/         # Route handlers and application logic
├── init/                # Initial data and admin bootstrap scripts
├── middleware/          # Authentication and authorization middleware
├── models/              # Mongoose schemas
├── public/              # Static assets and uploaded files
├── routes/              # Express route modules
├── utils/               # Upload, booking, and rating helpers
├── views/               # EJS templates and layouts
├── .env.example         # Environment variable template
└── package.json
```

## Prerequisites

- Node.js 18 or newer
- npm
- A local or hosted MongoDB instance

## Installation

1. Clone the repository and enter the project directory.

```bash
git clone <repository-url>
cd Nestify
```

2. Install dependencies.

```bash
npm install
```

3. Create the environment file.

```bash
cp .env.example .env
```

4. Configure `.env`.

```dotenv
MONGO_URL=mongodb://localhost:27017/Nestify
SESSION_SECRET=replace-with-a-long-random-secret
SUPER_ADMIN_USERNAME=Super Admin
SUPER_ADMIN_EMAIL=admin@nestify.com
SUPER_ADMIN_PASSWORD=replace-with-a-strong-password
```

For MongoDB Atlas or another hosted database, set `MONGO_URL` to its connection string.

5. Start MongoDB and create the initial super admin.

```bash
node init/admin.js
```

The bootstrap script reads `MONGO_URL` and the optional super-admin values from `.env`. It does not create a duplicate super admin if one already exists.

6. Start the application.

```bash
npm start
```

For automatic restarts during development:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Getting Started

### Users

Create an account, complete profile settings, browse approved listings, and submit bookings. Listing and service creation is available to authenticated users.

### Hosts

Submit a listing with at least one listing image, an Aadhar card, and an electricity bill. Listings remain pending until an admin approves them.

Hosts can manage incoming bookings from `/owner/bookings` and view accepted and pending reservations on `/owner/calendar`.

### Administrators

Log in at `/admin/login` using the super-admin account or another admin account created by a super admin.

Admin capabilities include:

- Approving or rejecting pending listings
- Recording listing rejection reasons
- Viewing audit logs
- Managing users and admin accounts
- Reviewing listing submissions and verification documents

## Booking Availability

Nestify prevents double bookings by checking requested date ranges against pending or accepted bookings. When an owner accepts a booking, overlapping pending requests for the same listing are rejected.

## File Uploads

Uploads are stored locally in `public/uploads/`. Multer accepts:

- Images for listing photos, profile photos, and service photos
- Images or PDF files for identity, property, and sustainability evidence

For production deployments, configure persistent storage or replace local disk storage with an external object-storage provider.

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `MONGO_URL` | Yes | MongoDB connection string |
| `SESSION_SECRET` | Yes | Secret used to sign session cookies |
| `SUPER_ADMIN_USERNAME` | No | Initial super-admin display name |
| `SUPER_ADMIN_EMAIL` | No | Initial super-admin login email |
| `SUPER_ADMIN_PASSWORD` | No | Initial super-admin password |

## Current Limitations

- Payments are represented by booking status; no payment gateway is integrated
- Listing verification is manual
- Uploaded files use local server storage
- No real-time guest-host chat or notification service is included

## Available Scripts

```bash
npm start       # Start the server
npm run dev     # Start the server with nodemon
```

The project does not currently include an automated test suite.
