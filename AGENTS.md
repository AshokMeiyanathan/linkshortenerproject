# Link Shortener Project - Agent Instructions

## Overview

This file serves as the main entry point for AI agents working on the Link Shortener project. For detailed coding standards and conventions, refer to the comprehensive documentation in the `/docs` directory.

## Quick Start

This is a **Next.js 16 App Router** application with:
- **Authentication**: Clerk
- **Database**: Neon PostgreSQL + Drizzle ORM
- **UI**: shadcn/ui + Tailwind CSS v4
- **Language**: TypeScript (strict mode)

## Documentation Index

Detailed agent instructions are organized into separate files in the `/docs` directory.
ALWAYS refer to the relevant .md file BEFORE generating any code:

- **[03-authentication.md](docs/03-authentication.md)** - Clerk authentication patterns, route protection, modal auth, and redirect logic
- **[04-components.md](docs/04-components.md)** - shadcn/ui component usage (REQUIRED: ALL UI must use shadcn/ui components)


## Essential Commands

```bash
# Development
npm run dev        # Start development server

# Building
npm run build      # Production build
npm start          # Run production server

# Database (Drizzle)
npx drizzle-kit generate  # Generate migrations
npx drizzle-kit migrate   # Run migrations
npx drizzle-kit studio    # Open Drizzle Studio

# Linting
npm run lint       # Run ESLint

# shadcn/ui
npx shadcn@latest add <component>  # Install UI component
```

## Project Structure

```
linkshortenerproject/
├── app/              # Next.js App Router (routes & pages)
├── components/       # React components
│   └── ui/          # shadcn/ui components
├── db/              # Database layer (schema, queries)
├── lib/             # Utilities and helpers
├── actions/         # Server Actions (optional)
├── docs/            # Agent instruction files
├── public/          # Static assets
└── proxy.ts         # Clerk middleware
```

## Key Conventions

### Import Pattern
Always use `@/` path alias:
```typescript
import { db } from '@/db';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
```

### Server vs Client Components
- **Default**: Server Components (async, can fetch data)
- **Client**: Add `'use client'` directive (for hooks, events, browser APIs)

### Authentication
```typescript
import { auth } from '@clerk/nextjs/server';

const { userId } = await auth();
if (!userId) throw new Error('Unauthorized');
```

### Database Queries
```typescript
import { db } from '@/db';
import { linksTable } from '@/db/schema';
import { eq } from 'drizzle-orm';

const links = await db
  .select()
  .from(linksTable)
  .where(eq(linksTable.userId, userId));
```

### Styling
Use Tailwind utility classes with `cn()` helper:
```typescript
import { cn } from '@/lib/utils';

<div className={cn("base-class", condition && "conditional-class")} />
```

## Environment Variables

Required in `.env.local`:
```bash
DATABASE_URL=<neon-postgres-connection-string>
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=<clerk-publishable-key>
CLERK_SECRET_KEY=<clerk-secret-key>
```

## Golden Rules for AI Agents

1. **Read the relevant docs file first** before implementing features
2. **Use path aliases** (`@/`) for all imports
3. **Server Components by default** - only use `'use client'` when necessary
4. **Always authenticate** server actions and API routes
5. **Type safety** - leverage TypeScript and Drizzle's type inference
6. **Follow established patterns** - consistency is key
7. **Database schema first** - schema changes require migrations
8. **Use shadcn/ui components** - install via CLI, don't rebuild from scratch

## Getting Help

- **Auth questions**: See [03-authentication.md](docs/03-authentication.md)
- **UI/Component questions**: See [04-components.md](docs/04-components.md) ⚠️ **CRITICAL: Read before creating any UI**

## Project Status

⚠️ **Note**: The database schema ([db/schema.ts](db/schema.ts)) is currently empty and needs to be populated with tables for the link shortener functionality (e.g., `links` table with columns for `id`, `shortCode`, `originalUrl`, `userId`, `clicks`, `createdAt`, etc.).

## Contributing

When adding new features or patterns:
1. Follow the conventions documented in `/docs`
2. Update relevant documentation if introducing new patterns
3. Ensure TypeScript types are properly defined
4. Add appropriate authentication checks
5. Test with both server and client components as appropriate
