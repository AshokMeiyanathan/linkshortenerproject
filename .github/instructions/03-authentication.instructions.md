---
description: Read this before implementing or authentication-related features in the project
---
# Authentication with Clerk

## Overview

This application uses **Clerk** exclusively for all authentication and user management. No other authentication methods should be used.

## Critical Rules

⚠️ **MANDATORY**: 
- **ONLY use Clerk** for authentication - no custom auth, no other providers
- **Sign-in and sign-up must ALWAYS launch as modals** (never full-page redirects)
- **Protected routes** must verify authentication server-side
- **Redirect authenticated users** from homepage to dashboard

## Route Protection Requirements

### Protected Routes
- `/dashboard` - **MUST** require authentication
- Any other admin/user-specific routes

### Public Routes
- `/` (homepage) - accessible to unauthenticated users
- `/api/public/*` - any public API routes

### Redirect Logic
- **Homepage (`/`)**: If user is authenticated → redirect to `/dashboard`
- **Dashboard (`/dashboard`)**: If user is NOT authenticated → redirect to sign-in modal

## Implementation Patterns

### 1. Middleware Configuration ([proxy.ts](proxy.ts))

```typescript
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

const isProtectedRoute = createRouteMatcher(['/dashboard(.*)']);
const isPublicRoute = createRouteMatcher(['/']);

export default clerkMiddleware(async (auth, req) => {
  const { userId } = await auth();
  const isProtected = isProtectedRoute(req);
  const isPublic = isPublicRoute(req);

  // Protect dashboard routes
  if (isProtected && !userId) {
    const signInUrl = new URL('/sign-in', req.url);
    signInUrl.searchParams.set('redirect_url', req.url);
    return NextResponse.redirect(signInUrl);
  }

  // Redirect authenticated users from homepage to dashboard
  if (isPublic && userId && req.nextUrl.pathname === '/') {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
```

### 2. Server-Side Authentication Check

**In Server Components:**
```typescript
import { auth } from '@clerk/nextjs/server';

export default async function DashboardPage() {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error('Unauthorized');
  }

  // Fetch user-specific data
  const userData = await fetchUserData(userId);
  
  return <div>Dashboard Content</div>;
}
```

**In Server Actions:**
```typescript
'use server';

import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';

export async function createLink(formData: FormData) {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error('Unauthorized');
  }

  // Proceed with authenticated action
  const url = formData.get('url');
  // ... create link logic
}
```

**In API Routes:**
```typescript
import { auth } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { userId } = await auth();
  
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // ... API logic
}
```

### 3. Client-Side UI Components

**Navigation with Auth UI:**
```typescript
import { SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/nextjs';

export default function Navigation() {
  return (
    <nav>
      <SignedOut>
        <SignInButton mode="modal">
          <button>Sign In</button>
        </SignInButton>
      </SignedOut>
      
      <SignedIn>
        <UserButton afterSignOutUrl="/" />
      </SignedIn>
    </nav>
  );
}
```

**Conditional Rendering:**
```typescript
import { SignedIn, SignedOut } from '@clerk/nextjs';

export default function HomePage() {
  return (
    <div>
      <SignedOut>
        <h1>Welcome! Please sign in to create short links.</h1>
      </SignedOut>
      
      <SignedIn>
        <h1>Welcome back! Redirecting to dashboard...</h1>
      </SignedIn>
    </div>
  );
}
```

### 4. Modal-Only Authentication

**ALWAYS use `mode="modal"` for sign-in/sign-up:**

```typescript
import { SignInButton, SignUpButton } from '@clerk/nextjs';

// ✅ CORRECT - Modal mode
<SignInButton mode="modal">
  <button>Sign In</button>
</SignInButton>

<SignUpButton mode="modal">
  <button>Sign Up</button>
</SignUpButton>

// ❌ WRONG - Never use redirect mode
<SignInButton mode="redirect">  // DON'T DO THIS
  <button>Sign In</button>
</SignInButton>
```

## Common Patterns

### Getting User Information

```typescript
import { currentUser } from '@clerk/nextjs/server';

export default async function ProfilePage() {
  const user = await currentUser();
  
  if (!user) {
    throw new Error('Unauthorized');
  }

  const email = user.emailAddresses[0]?.emailAddress;
  const name = user.firstName + ' ' + user.lastName;
  
  return (
    <div>
      <h1>Profile: {name}</h1>
      <p>Email: {email}</p>
    </div>
  );
}
```

### Database Queries with User Context

```typescript
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { linksTable } from '@/db/schema';
import { eq } from 'drizzle-orm';

export default async function UserLinksPage() {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error('Unauthorized');
  }

  const userLinks = await db
    .select()
    .from(linksTable)
    .where(eq(linksTable.userId, userId));

  return (
    <div>
      {userLinks.map(link => (
        <div key={link.id}>{link.shortCode}</div>
      ))}
    </div>
  );
}
```

## Environment Variables

Required in `.env.local`:
```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

## Common Pitfalls to Avoid

❌ **DON'T**:
- Use any authentication method other than Clerk
- Use full-page redirects for sign-in/sign-up (always use modals)
- Skip authentication checks in server actions
- Store sensitive user data without authentication
- Allow unauthenticated access to `/dashboard`
- Let authenticated users see the homepage (redirect them)

✅ **DO**:
- Always use `mode="modal"` for Clerk auth buttons
- Verify `userId` in all protected server components and actions
- Redirect authenticated users from `/` to `/dashboard`
- Use Clerk's built-in UI components (`<UserButton>`, `<SignInButton>`, etc.)
- Handle auth errors gracefully
- Use TypeScript types from `@clerk/nextjs`

## Testing Authentication

```typescript
// In development, you can use Clerk's test users
// Sign up at https://dashboard.clerk.com

// Test protected route
// 1. Navigate to /dashboard without signing in → should redirect/block
// 2. Sign in via modal → should access /dashboard
// 3. Navigate to / while signed in → should redirect to /dashboard
```

## Reference Links

- [Clerk Next.js Documentation](https://clerk.com/docs/nextjs)
- [Clerk Middleware](https://clerk.com/docs/references/nextjs/clerk-middleware)
- [Clerk Components](https://clerk.com/docs/components/overview)
