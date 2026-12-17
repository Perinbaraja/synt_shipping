# SYNT SHIPPING

Production-ready logistics and shipping management web application built with React, TypeScript, Vite, Tailwind CSS, Node.js, Express, Prisma ORM, and PostgreSQL.

---

## Project Structure

```text
synt-shipping/
├── frontend/
│   ├── public/
│   │   └── assets/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   ├── Login.tsx
│   │   │   │   ├── ForgotPassword.tsx
│   │   │   │   └── ResetPassword.tsx
│   │   │   └── dashboard/
│   │   │       └── Dashboard.tsx
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   ├── index.html
│   └── package.json
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env.example
│   └── package.json
├── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** >= 20.x
- **npm** >= 10.x
- **PostgreSQL** >= 15.x

---

## 1. Install Dependencies

From the repository root:

```bash
npm install
```

---

## 2. PostgreSQL Database Setup

1. Connect to your local PostgreSQL instance using `psql` or pgAdmin:

```sql
CREATE DATABASE synt_shipping;
```

*(Optional)* Create a dedicated database user instead of using the superuser:

```sql
CREATE USER synt_app WITH ENCRYPTED PASSWORD 'your-strong-db-password';
GRANT ALL PRIVILEGES ON DATABASE synt_shipping TO synt_app;
\c synt_shipping
GRANT ALL ON SCHEMA public TO synt_app;
```

---

## 3. Environment Configuration

Copy the example environment files and fill in strong secrets (**never commit `.env` files**):

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Generate cryptographically random JWT secrets (64+ characters recommended):

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Set `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` in `backend/.env` with distinct values, and configure `DATABASE_URL`:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/synt_shipping?schema=public"
```

---

## 4. Prisma Initialization & Database Migrations

Generate the Prisma Client and apply the initial database migration:

```bash
# Generate Prisma client
npm run prisma:generate

# Apply existing migrations to PostgreSQL
npm --workspace=backend run prisma:migrate:deploy
```

If you modify `backend/prisma/schema.prisma` during development, create a new migration with:

```bash
npm --workspace=backend run prisma:migrate -- --name <migration_name>
```

---

## 5. Creating the Initial Admin User Securely

Set strong initial credentials in `backend/.env` (or pass them only for the seed command and remove them afterward):

```env
SEED_ADMIN_NAME="SYNT Admin"
SEED_ADMIN_EMAIL="admin@syntshipping.com"
SEED_ADMIN_PASSWORD="UseAStrongUniquePassword!123"
```

Run the seed script (hashes the password with `bcrypt` using 12 salt rounds):

```bash
npm run prisma:seed
```

After seeding, rotate or remove `SEED_ADMIN_PASSWORD` from `.env` in shared/production environments.

---

## 6. Running the Application

### Development

Starts both backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) concurrently:

```bash
npm run dev
```

Or run each workspace separately:

```bash
npm run dev:backend
npm run dev:frontend
```

### Type Checking & Production Build

```bash
npm run typecheck
npm run build
```

### Production Start (Backend)

```bash
npm --workspace=backend run start
```

Serve `frontend/dist` with a static host or reverse proxy (Nginx, Caddy, etc.) configured with HTTPS, and set `COOKIE_SECURE=true` and `NODE_ENV=production` in `backend/.env`.

---

## Authentication API Endpoints (`/api/v1`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Health check |
| `POST` | `/auth/login` | Public (Rate-limited) | Authenticates user, returns access token & sets `HttpOnly` refresh cookie |
| `POST` | `/auth/refresh` | Refresh Cookie | Rotates refresh token and returns a new access token |
| `POST` | `/auth/logout` | Refresh Cookie | Revokes refresh token in DB and clears cookie |
| `GET` | `/auth/me` | Bearer Access Token | Returns current authenticated user profile |
| `POST` | `/auth/forgot-password` | Public (Rate-limited) | Creates hashed reset token in PostgreSQL and sends reset email |
| `POST` | `/auth/reset-password` | Public (Rate-limited) | Validates token, updates password hash, revokes active sessions |
