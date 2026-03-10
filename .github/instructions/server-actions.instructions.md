---
description: Read this before implementing data mutations or server actions in the project
---
# Server Actions & Data Mutations

## Overview

This application uses **Next.js Server Actions** exclusively for all data mutations. Direct API routes or client-side mutations should not be used for data changes.

## Critical Rules

⚠️ **MANDATORY**: 
- **All data mutations** must be done via Server Actions
- **Server Actions must be called from Client Components** (use `"use client"` directive)
- **Server Action files MUST be named `actions.ts`** and colocated with the component
- **NO FormData type** - use proper TypeScript types for all parameters
- **Validate all data with Zod** before processing
- **Check authentication first** before any database operations
- **Use database helper functions** from `/data` directory (no direct Drizzle queries)
- **NEVER throw errors** - always return objects with `success` boolean and `error` properties

## File Structure Pattern

```
app/
  dashboard/
    page.tsx           # Client component
    actions.ts         # Server actions for dashboard
  admin/
    users/
      page.tsx         # Client component
      actions.ts       # Server actions for user management
data/
  links.ts            # Database helper functions for links
  users.ts            # Database helper functions for users
```

## Implementation Patterns

### 1. Server Action File (`actions.ts`)

**Location**: Colocated with the component that calls it

```typescript
'use server';

import { auth } from '@clerk/nextjs/server';
import { z } from 'zod';
import { createLink, updateLink, deleteLink } from '@/data/links';
import { revalidatePath } from 'next/cache';

// Define Zod schema for validation
const CreateLinkSchema = z.object({
  originalUrl: z.string().url('Must be a valid URL'),
  customAlias: z.string().min(3).max(50).optional(),
});

type CreateLinkInput = z.infer<typeof CreateLinkSchema>;

export async function createLinkAction(input: CreateLinkInput) {
  // 1. Check authentication FIRST
  const { userId } = await auth();
  if (!userId) {
    return { success: false, error: 'Unauthorized' };
  }

  // 2. Validate input with Zod
  try {
    const validatedData = CreateLinkSchema.parse(input);

    // 3. Use database helper function (NOT direct Drizzle query)
    const link = await createLink({
      userId,
      originalUrl: validatedData.originalUrl,
      customAlias: validatedData.customAlias,
    });

    // 4. Revalidate relevant paths
    revalidatePath('/dashboard');

    return { success: true, link };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: 'Invalid input', details: error.errors };
    }
    return { success: false, error: 'Failed to create link' };
  }
}
```

### 2. Database Helper Functions (`/data` directory)

**Location**: `/data/[entity].ts`

```typescript
// data/links.ts
import { db } from '@/db';
import { linksTable } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

export async function createLink(data: {
  userId: string;
  originalUrl: string;
  customAlias?: string;
}) {
  const [link] = await db
    .insert(linksTable)
    .values({
      userId: data.userId,
      originalUrl: data.originalUrl,
      shortCode: data.customAlias || generateShortCode(),
      createdAt: new Date(),
    })
    .returning();

  return link;
}

export async function getLinksByUserId(userId: string) {
  return await db
    .select()
    .from(linksTable)
    .where(eq(linksTable.userId, userId));
}

export async function updateLink(linkId: number, userId: string, data: Partial<typeof linksTable.$inferInsert>) {
  const [updated] = await db
    .update(linksTable)
    .set(data)
    .where(and(
      eq(linksTable.id, linkId),
      eq(linksTable.userId, userId) // Ensure user owns the link
    ))
    .returning();

  return updated;
}

export async function deleteLink(linkId: number, userId: string) {
  await db
    .delete(linksTable)
    .where(and(
      eq(linksTable.id, linkId),
      eq(linksTable.userId, userId)
    ));
}
```

### 3. Client Component Calling Server Action

```typescript
'use client';

import { useState } from 'react';
import { createLinkAction } from './actions';
import { Button } from '@/components/ui/button';

export default function CreateLinkForm() {
  const [url, setUrl] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Call server action with typed data (NOT FormData)
    const result = await createLinkAction({
      originalUrl: url,
    });

    if (result.success) {
      // Handle success
      setUrl('');
    } else {
      // Handle error
      console.error(result.error);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Enter URL"
      />
      <Button type="submit">Shorten URL</Button>
    </form>
  );
}
```

## Validation with Zod

### Common Patterns

```typescript
import { z } from 'zod';

// String validation
const UrlSchema = z.string().url();
const ShortCodeSchema = z.string().min(3).max(20).regex(/^[a-zA-Z0-9-_]+$/);

// Object validation
const LinkSchema = z.object({
  originalUrl: UrlSchema,
  customAlias: ShortCodeSchema.optional(),
  expiresAt: z.date().optional(),
});

// Array validation
const BulkDeleteSchema = z.object({
  linkIds: z.array(z.number().positive()).min(1),
});

// Refinements
const CreateLinkSchema = z.object({
  originalUrl: z.string().url(),
  customAlias: z.string().optional(),
}).refine(
  (data) => !data.customAlias || data.customAlias.length >= 3,
  { message: 'Custom alias must be at least 3 characters' }
);
```

## Error Handling

```typescript
export async function exampleAction(input: InputType) {
  const { userId } = await auth();
  if (!userId) {
    return { success: false, error: 'Unauthorized' };
  }

  try {
    const validatedData = InputSchema.parse(input);
    const result = await databaseHelper(validatedData);
    revalidatePath('/dashboard');
    return { success: true, data: result };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: 'Invalid input', details: error.errors };
    }
    console.error('Action error:', error);
    return { success: false, error: 'An unexpected error occurred' };
  }
}
```

## Checklist for New Server Actions

- [ ] File named `actions.ts` and colocated with component
- [ ] `'use server'` directive at top of file
- [ ] Authentication check using `auth()` from Clerk
- [ ] Zod schema defined for input validation
- [ ] Proper TypeScript types (NOT FormData)
- [ ] Database operations via helper functions in `/data`
- [ ] Error handling with try/catch
- [ ] Return type includes `success` boolean
- [ ] `revalidatePath()` called for affected routes
- [ ] Client component uses `'use client'` directive

## Anti-Patterns (DO NOT USE)

❌ **Direct Drizzle queries in Server Actions**
```typescript
// WRONG
export async function createLinkAction(input: CreateLinkInput) {
  await db.insert(linksTable).values({ ... }); // Don't do this
}
```

❌ **Using FormData type**
```typescript
// WRONG
export async function createLinkAction(formData: FormData) { }
```

❌ **No authentication check**
```typescript
// WRONG
export async function deleteAction(id: number) {
  await deleteHelper(id); // Missing auth check!
}
```

❌ **No validation**
```typescript
// WRONG
export async function createAction(input: any) { // No type, no validation
  await createHelper(input);
}
```

❌ **Throwing errors instead of returning error objects**
```typescript
// WRONG
export async function createAction(input: InputType) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error('Unauthorized'); // Don't throw!
  }
  // ...
}

// CORRECT
export async function createAction(input: InputType) {
  const { userId } = await auth();
  if (!userId) {
    return { success: false, error: 'Unauthorized' }; // Return error object
  }
  // ...
}
```

## Additional Resources

- [Next.js Server Actions Documentation](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations)
- [Zod Validation Library](https://zod.dev/)
- [Clerk Authentication](https://clerk.com/docs)
