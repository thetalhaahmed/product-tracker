# Product Feature Tracker

Implementation from `product-feature-tracker-PRD.md` using Node.js + Express + JSON storage.

## Run

```bash
npm install
npm start
```

Server starts on `http://localhost:3000`.

## Frontend (React + Redux Toolkit)

```bash
cd client
npm install
npm run dev
```

Frontend starts on Vite default URL (typically `http://localhost:5173`).

Frontend UI uses Tailwind CSS with utility-based modern styling.

Optional environment variable:

- `VITE_API_BASE` (default: `http://localhost:3000/api`)

## Default Admin

- Email: `admin@example.com`
- Password: `admin123`

## API Base

- Public: `POST /api/auth/login`
- Authenticated base: `/api/*` with `Authorization: Bearer <jwt>`

Implemented route groups:

- `/api/auth` (login + admin user management)
- `/api/products` (CRUD + dashboard)
- `/api/products/:productId/features` (CRUD + tree + soft delete)
- `/api/products/:productId/docs` (generate/list/pending/download/approve/reject)
- `/api/notifications` (list + read + read-all with 30-day retention)
