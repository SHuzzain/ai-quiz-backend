# backend

This project was created with [Better Fullstack](https://github.com/Marve10s/Better-Fullstack), a modern TypeScript stack that combines React, Vite SPA, Express, TRPC, and more.

## Features

- **TypeScript** - For type safety and improved developer experience
- **React + Vite** - Client-routed React SPA powered by Vite
- **TailwindCSS** - CSS framework
- **shadcn/ui** - UI components
- **Express** - Fast, unopinionated web framework
- **tRPC** - End-to-end type-safe APIs
- **Node.js** - Runtime environment
- **ORM** - TypeScript-first ORM
- **PostgreSQL** - Database engine
- **Authentication** - Better Auth
- **Turborepo** - Optimized monorepo build system
- **TanStack Table** - Headless table with sorting, filtering & pagination
- **TanStack Query** - Async state management & data fetching

## Getting Started

First, install the dependencies:

```bash
pnpm install
```

## Database Setup

This project uses PostgreSQL with sequelize.

1. Make sure you have a PostgreSQL database set up.
2. Update your `apps/kid-learns-api/.env` file with your PostgreSQL connection details.

3. Apply the schema to your database:

```bash
pnpm run db:push
```

Then, run the development server:

```bash
pnpm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser to see the web application.
The API is running at [http://localhost:3000](http://localhost:3000).

## Project Structure

```
backend/
├── apps/
│   ├── kid-learns-api/   # Backend REST API (Express)
│   └── kid-learns-web/   # Frontend application (React + Vite SPA)
├── packages/
│   ├── api/              # API layer / business logic
│   ├── auth/             # Authentication configuration & logic
│   └── db/               # Database schema & queries
```

## Available Scripts

- `pnpm run dev`: Start all applications in development mode
- `pnpm run build`: Build all applications
- `pnpm run dev:kid-learns-api`: Start only the REST API
- `pnpm run dev:kid-learns-web`: Start only the web application
- `pnpm run check-types`: Check TypeScript types across all apps
- `pnpm run db:push`: Push schema changes to database
- `pnpm run db:studio`: Open database studio UI
