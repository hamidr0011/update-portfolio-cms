# Portfolio CMS Backend API

Production-oriented backend for portfolio CMS using Express, TypeScript, Prisma, and PostgreSQL.

## Stack
- Node.js 18+
- Express 4
- PostgreSQL 14+
- Prisma ORM
- JWT auth + bcryptjs
- Zod validation
- Morgan request logging

## Setup
1. Install dependencies:
   npm install
2. Copy environment template:
   copy .env.example .env
3. Update .env values (especially DATABASE_URL and ADMIN_JWT_SECRET)
4. Generate Prisma client:
   npm run prisma:generate
5. Run database migration:
   npm run prisma:migrate -- --name init
6. Seed admin account:
   npm run seed
7. Start development server:
   npm run dev

Default seed credentials:
- Email: admin@example.com
- Password: SecurePass123!

## API Base URL
- Development: http://localhost:4000/api

## Implemented Endpoints
### Public
- GET /api/projects
- GET /api/projects/:slug
- GET /api/projects/related/:slug
- GET /api/blog-posts
- GET /api/blog-posts/:slug
- GET /api/blog-posts/related/:slug
- POST /api/contact
- GET /api/homepage

### Auth
- POST /api/auth/login
- POST /api/auth/change-password

### Admin
- POST /api/admin/projects
- GET /api/admin/projects
- GET /api/admin/projects/:id
- PUT /api/admin/projects/:id
- DELETE /api/admin/projects/:id
- POST /api/admin/blog-posts
- GET /api/admin/blog-posts
- GET /api/admin/blog-posts/:id
- PUT /api/admin/blog-posts/:id
- DELETE /api/admin/blog-posts/:id
- GET /api/admin/homepage
- PUT /api/admin/homepage
- GET /api/admin/dashboard

## Response Contract
Success:
{
  "status": "success",
  "data": {},
  "message": "Optional"
}

Error:
{
  "status": "error",
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "field": "optional",
    "details": []
  }
}

## Testing
Run integration tests:
- npm test

Watch mode:
- npm run test:watch

Notes:
- Tests use Vitest + Supertest.
- Prisma is mocked in tests, so a live database is not required for the default test suite.

## Postman
Import collection:
- backend/postman/portfolio-cms.postman_collection.json

Set collection variables before running admin routes:
- baseUrl (default: http://localhost:4000)
- token (JWT from login response)
- projectId and blogId (resource IDs for update/delete requests)
