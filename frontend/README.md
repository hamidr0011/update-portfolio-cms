# Frontend - Portfolio CMS

Next.js 16 frontend for a portfolio CMS with:
- Public-facing portfolio pages
- Admin dashboard for content management
- API integration with the Express backend

For full project setup (frontend + backend + database), see the root README:
- ../README.md

## Features

- Public pages: home, projects, blog, contact, privacy, and terms
- Dynamic project and blog content from backend APIs
- Admin pages for projects, blog posts, contacts, homepage content, and settings
- Strongly typed API layer with compatibility handling for legacy payloads

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- Axios
- React Query
- Zustand
- React Hook Form + Zod

## App Areas

```text
src/app/
├─ (public)/   # Public website routes
└─ (admin)/    # Admin layout and dashboard routes
```

```mermaid
flowchart LR
	Browser --> Next[Next.js Frontend]
	Next --> API[Express API]
	API --> DB[(PostgreSQL)]
```

## Local Development

### 1) Install dependencies

```bash
npm install
```

### 2) Configure environment

Create frontend/.env.local:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### 3) Run development server

```bash
npm run dev
```

Open http://localhost:3000

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Build Notes

- The frontend expects the backend API at port 4000 by default.
- Admin auth uses token-based API requests.
- Some API calls have graceful fallback behavior to support compatibility during endpoint transitions.
