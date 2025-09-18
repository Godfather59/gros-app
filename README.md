# Wholesale Product Finder (Morocco Focus)

Minimal full-stack web application that helps e-commerce sellers discover **Moroccan** wholesale products and suppliers, estimate landed costs, and keep a saved sourcing list.

## Tech Stack
- Node.js + Express backend
- Prisma ORM with PostgreSQL (`project_business` database)
- React (Vite) frontend with Tailwind CSS
- JWT authentication, bcrypt password hashing
- i18next with English, French, and Arabic translations

## Prerequisites
- Node.js 18+
- PostgreSQL running locally with the database `project_business`

Create a `.env` file (already provided) with the connection string:
```
DATABASE_URL=postgresql://postgres:saidsaid@localhost:5432/project_business
JWT_SECRET=supersecretjwtsecret
```

## Backend Setup
```bash
cd backend
npm install
npm run prisma:migrate   # optional if schema has changed
npm run prisma:seed      # populate demo user + Moroccan suppliers/products
npm run dev              # start API on http://localhost:5000
```

### API Highlights
- `POST /api/auth/register` / `POST /api/auth/login`
- `GET /api/products` (always scoped to Moroccan suppliers) with filters (`category`, `moq`, `leadTime`, `city`)
- `GET /api/suppliers` (Morocco only)
- Authenticated CRUD for products, suppliers, saved items, and calculations
- `GET /api/saved/export/csv` exports saved items

## Frontend Setup
```bash
cd frontend
npm install
npm run dev              # start Vite dev server on http://localhost:5173
```

Update `VITE_API_URL` in `frontend/.env` if you expose the API on a different host/port.

## Seeding Demo Data
Run `npm run prisma:seed` from `backend/` to create:
- Demo user `demo@example.com` / `password123`
- 5 Moroccan suppliers with city metadata
- 10 Moroccan products linked to those suppliers

## Internationalisation
Language switcher (EN/FR/AR) is available in the navigation bar. Selecting Arabic sets the interface to RTL automatically.

## Saved Lists & CSV Export
Authenticated users can save products or suppliers. The Saved List page lets you export selections as `saved-items.csv`.

## Landed Cost Calculator
The calculator (protected route) stores each calculation per user, computing CIF, duty, VAT, and total landed cost.

## Development Notes
- TailwindCSS utility classes power the UI.
- Axios is configured in `frontend/src/services/api.js`; override `VITE_API_URL` if needed.
- Prisma schema lives in `backend/prisma/schema.prisma`.
- Product & supplier endpoints enforce a Moroccan-only sourcing scope with optional city filters.
