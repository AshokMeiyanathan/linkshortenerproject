# Link Shortener Project - AI Agent Instructions

## Architecture Overview

This is a **Next.js 16 App Router** application with TypeScript, designed as a link shortening service with user authentication and database persistence.

### Tech Stack
- **Framework**: Next.js 16 (App Router) with React 19
- **Auth**: Clerk for authentication (`@clerk/nextjs`)
- **Database**: Neon PostgreSQL with Drizzle ORM
- **UI**: shadcn/ui components with Tailwind CSS v4
- **Styling**: Tailwind CSS with custom utility function (`cn()`)

### Project Structure
```
app/              # Next.js App Router pages
  layout.tsx      # Root layout with Clerk auth UI
  page.tsx        # Home page
db/               # Database layer
  schema.ts       # Drizzle schema definitions
  index.ts        # DB client initialization
  drizzle.config.js # Drizzle migration config
lib/              # Shared utilities
  utils.ts        # Tailwind class merging utility (cn)
proxy.ts          # Clerk middleware for auth
```

## Key Patterns & Conventions

### 1. Authentication Integration
- **Clerk middleware** is configured in [proxy.ts](proxy.ts) to protect routes
- Use Clerk's `<SignedIn>`, `<SignedOut>`, `<UserButton>` components in UI
- Auth UI is embedded in [app/layout.tsx](app/layout.tsx) header navigation
- Middleware matcher excludes Next.js internals and static files

### 2. Database Access Pattern
- **Import DB client**: `import { db } from '@/db'`
- Database is Neon PostgreSQL (serverless) via `@neondatabase/serverless`
- Drizzle ORM for type-safe queries
- Schema definitions go in [db/schema.ts](db/schema.ts) (currently empty - schema needs to be defined)
- Environment variable: `DATABASE_URL` required for connection

### 3. UI Component Conventions
- Use **shadcn/ui** components (install via CLI: `npx shadcn@latest add <component>`)
- Configuration: [components.json](components.json) with "new-york" style
- Import pattern: `import { Button } from '@/components/ui/button'`
- Utility function: Use `cn()` from [lib/utils.ts](lib/utils.ts) for conditional Tailwind classes
- Lucide React for icons

### 4. Styling & Theming
- **Tailwind CSS v4** with PostCSS
- Global styles: [app/globals.css](app/globals.css)
- CSS variables for theming (light/dark mode support)
- Fonts: Geist Sans and Geist Mono from `next/font/google`

### 5. Path Aliases
- `@/*` maps to project root (configured in [tsconfig.json](tsconfig.json))
- Examples: `@/db`, `@/lib/utils`, `@/components/ui`

## Essential Commands

```bash
# Development
npm run dev        # Start dev server (http://localhost:3000)

# Building & Production
npm run build      # Production build
npm start          # Run production server

# Database Migrations (Drizzle)
npx drizzle-kit generate  # Generate migrations from schema
npx drizzle-kit migrate   # Run migrations
npx drizzle-kit studio    # Open Drizzle Studio GUI

# Linting
npm run lint       # Run ESLint
```

## Environment Variables Required

Create `.env.local` in project root:
```
DATABASE_URL=<neon-postgres-connection-string>
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=<clerk-key>
CLERK_SECRET_KEY=<clerk-secret>
```

## Development Workflow

1. **Adding Database Tables**: Update [db/schema.ts](db/schema.ts) with Drizzle schema → run `drizzle-kit generate` → `drizzle-kit migrate`
2. **Adding UI Components**: Use `npx shadcn@latest add <component-name>` to add pre-styled components
3. **Creating Pages**: Add route folders under `app/` following Next.js App Router conventions
4. **Protected Routes**: Ensure [proxy.ts](proxy.ts) middleware covers new routes requiring auth

## Project-Specific Notes

- **Schema is Empty**: [db/schema.ts](db/schema.ts) needs to be populated with link shortener tables (likely `links` table with `originalUrl`, `shortCode`, `userId`, etc.)
- **Starter Template**: [app/page.tsx](app/page.tsx) contains boilerplate—replace with link shortening UI
- **Metadata**: App title is "Link Shortener" (see [app/layout.tsx](app/layout.tsx))
- **TypeScript Config**: Strict mode enabled, target ES2017

## When Implementing Features

- **Server Components by Default**: Use React Server Components unless interactivity is needed
- **Client Components**: Add `"use client"` directive for hooks, event handlers, or browser APIs
- **Server Actions**: Prefer Server Actions for mutations (create in separate files or inline in server components)
- **Type Safety**: Leverage TypeScript and Drizzle's inferred types from schema
