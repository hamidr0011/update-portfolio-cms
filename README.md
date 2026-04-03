# Portfolio CMS Monorepo

![Next.js](https://img.shields.io/badge/Frontend-Next.js%2016-000000?style=for-the-badge&logo=nextdotjs)
![Express](https://img.shields.io/badge/Backend-Express%204-111827?style=for-the-badge&logo=express)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/ORM-Prisma-2D3748?style=for-the-badge&logo=prisma)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-336791?style=for-the-badge&logo=postgresql&logoColor=white)

A production-ready portfolio CMS with a public website, secure admin dashboard, and robust backend API.

The project is split into two apps:
- frontend: Next.js 16 application (public pages + admin interface)
- backend: Express + TypeScript API with Prisma and PostgreSQL

## Visual Overview

![System Architecture](docs/images/system-architecture.svg)

```mermaid
flowchart LR
    U[Visitors and Admins] --> F[Frontend - Next.js]
    F -->|REST calls| B[Backend API - Express]
    B -->|Prisma Client| D[(PostgreSQL)]
    B --> A[Audit Logs]
    B --> J[JWT Auth]
```

```mermaid
erDiagram
    ADMIN ||--o{ PROJECT : creates
    ADMIN ||--o{ BLOG_POST : writes
    ADMIN ||--o{ AUDIT_LOG : triggers
    ADMIN ||--o{ HOMEPAGE_SETTINGS : updates

    PROJECT {
      uuid id
      string title
      string slug
      string status
      datetime published_at
    }

    BLOG_POST {
      uuid id
      string title
      string slug
      string category
      string status
      datetime published_at
    }

    CONTACT {
      uuid id
      string name
      string email
      boolean read
      datetime created_at
    }
```

## Highlights

- Modern public portfolio with projects, articles, contact, and legal pages
- Admin dashboard for managing projects, blog posts, and homepage content
- JWT-based authentication and password change workflow
- Zod-driven validation and consistent API response envelopes
- Prisma ORM with migrations and seed support
- Integration tests using Vitest and Supertest

## Monorepo Structure

```text
.
├─ frontend/   # Next.js app
├─ backend/    # Express API + Prisma
└─ docs/
   └─ images/
```

## Tech Stack

### Frontend
- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- Axios
- React Query
- Zustand

### Backend
- Node.js + Express 4
- TypeScript
- Prisma ORM
- PostgreSQL
- Zod
- JWT + bcryptjs
- Vitest + Supertest

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+
- PostgreSQL 14+

### 1) Clone and install dependencies

```bash
git clone <your-repository-url>
cd "portfolio site project"

cd backend
npm install

cd ../frontend
npm install
```

### 2) Configure environment variables

Create a backend environment file:

```bash
cd backend
copy .env.example .env
```

Set at least these variables in backend/.env:

```env
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/portfolio_cms
ADMIN_JWT_SECRET=replace_with_a_long_secure_secret_at_least_32_chars
JWT_EXPIRY=1h
REFRESH_TOKEN_EXPIRY=7d
FRONTEND_URL=http://localhost:3000
LOG_LEVEL=debug
MAX_REQUEST_SIZE=10mb
```

Optional frontend variable in frontend/.env.local:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### 3) Prepare database

```bash
cd backend
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run seed
```

### 4) Start both apps

Run in separate terminals:

```bash
cd backend
npm run dev
```

```bash
cd frontend
npm run dev
```

Applications:
- Frontend: http://localhost:3000
- Backend API: http://localhost:4000/api
- Health check: http://localhost:4000/health

## Available Scripts

### Backend

```bash
npm run dev              # Start API in watch mode
npm run build            # Compile TypeScript
npm run start            # Run compiled server
npm run test             # Run integration tests
npm run prisma:migrate   # Run Prisma migrations
npm run prisma:studio    # Open Prisma Studio
npm run seed             # Seed initial admin user
```

### Frontend

```bash
npm run dev              # Start Next.js dev server
npm run build            # Build production app
npm run start            # Start production server
npm run lint             # Run ESLint
```

## API Scope

Implemented route groups:
- Public: projects, blog posts, contact, homepage
- Auth: admin login and password updates
- Admin: CRUD for projects and blog posts, homepage update, dashboard metrics

Postman collection:
- backend/postman/portfolio-cms.postman_collection.json

## Testing

Backend tests run with Vitest + Supertest:

```bash
cd backend
npm test
```

Note: Default tests mock Prisma, so a live database is not required for most test runs.

## Deployment Notes

- Build backend: npm run build (inside backend)
- Build frontend: npm run build (inside frontend)
- Apply production migrations with npm run prisma:deploy
- Ensure CORS and FRONTEND_URL are configured correctly for production domains

## Security Practices Included

- Helmet for secure HTTP headers
- CORS restrictions
- Request payload size limits
- API rate limiting
- Input validation with Zod
- JWT-based admin authentication

## Roadmap Ideas

- Add Docker and docker-compose for one-command local startup
- Add CI workflow for lint, typecheck, and tests
- Add end-to-end tests for admin flows
- Add media storage integration for project/blog assets

## License

No license file is included yet. Add a LICENSE file (for example MIT) before open distribution.
