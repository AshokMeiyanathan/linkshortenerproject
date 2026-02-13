# Component Guidelines - shadcn/ui

## Core Principle

**ALL UI elements in this application MUST use shadcn/ui components. DO NOT create custom components from scratch.**

## Installing Components

Use the shadcn CLI to add components as needed:

```bash
npx shadcn@latest add <component-name>
```

Example:
```bash
npx shadcn@latest add button
npx shadcn@latest add dialog
npx shadcn@latest add input
```

## Import Pattern

All shadcn/ui components are located in `@/components/ui/`:

```typescript
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
```

## Configuration

shadcn/ui is configured via [components.json](components.json):
- **Style**: "new-york"
- **Base color**: Neutral
- **CSS variables**: Enabled for theming
- **TypeScript**: Enabled
- **Path alias**: `@/*`

## Usage Guidelines

### 1. Never Build Custom Components
❌ **WRONG**: Creating a custom button component
```typescript
// DON'T DO THIS
export function CustomButton({ children }: { children: React.ReactNode }) {
  return <button className="px-4 py-2 rounded bg-blue-500">{children}</button>;
}
```

✅ **CORRECT**: Use shadcn/ui Button
```typescript
import { Button } from '@/components/ui/button';

<Button variant="default">Click me</Button>
```

### 2. Use Available Variants

shadcn/ui components come with built-in variants:

```typescript
// Button variants
<Button variant="default">Default</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline">Cancel</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="link">Link</Button>

// Button sizes
<Button size="default">Default</Button>
<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
<Button size="icon"><Icon /></Button>
```

### 3. Composing Components

shadcn/ui components are designed to be composed:

```typescript
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

<Card>
  <CardHeader>
    <CardTitle>Card Title</CardTitle>
    <CardDescription>Card description goes here</CardDescription>
  </CardHeader>
  <CardContent>
    <p>Card content</p>
  </CardContent>
  <CardFooter>
    <Button>Action</Button>
  </CardFooter>
</Card>
```

### 4. Styling with className

Extend component styles using Tailwind classes:

```typescript
import { cn } from '@/lib/utils';

<Button className="w-full mt-4">
  Full Width Button
</Button>

// Conditional classes
<Button className={cn("w-full", isLoading && "opacity-50")}>
  Submit
</Button>
```

### 5. Icons

Use **Lucide React** for all icons:

```typescript
import { Loader2, Check, X } from 'lucide-react';

<Button disabled={isLoading}>
  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
  Submit
</Button>
```

## Common Components

| Component | Use Case | Command |
|-----------|----------|---------|
| `button` | Buttons, actions | `npx shadcn@latest add button` |
| `input` | Text inputs | `npx shadcn@latest add input` |
| `dialog` | Modals, popups | `npx shadcn@latest add dialog` |
| `card` | Content containers | `npx shadcn@latest add card` |
| `form` | Forms with validation | `npx shadcn@latest add form` |
| `table` | Data tables | `npx shadcn@latest add table` |
| `toast` | Notifications | `npx shadcn@latest add toast` |
| `dropdown-menu` | Dropdown menus | `npx shadcn@latest add dropdown-menu` |
| `select` | Select dropdowns | `npx shadcn@latest add select` |
| `label` | Form labels | `npx shadcn@latest add label` |

## Forms with React Hook Form

shadcn/ui form components integrate with `react-hook-form` and `zod`:

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const schema = z.object({
  url: z.string().url(),
});

export function LinkForm() {
  const form = useForm({
    resolver: zodResolver(schema),
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>URL</FormLabel>
              <FormControl>
                <Input placeholder="https://example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Submit</Button>
      </form>
    </Form>
  );
}
```

## Theming

Components automatically use CSS variables from [app/globals.css](app/globals.css):
- Light and dark mode support
- Customizable via CSS variables
- No manual theme switching needed

## Key Reminders

1. **Always check** if shadcn/ui has a component before building custom UI
2. **Install via CLI** to ensure proper configuration and dependencies
3. **Use Tailwind** for additional styling via `className`
4. **Leverage variants** instead of creating custom props
5. **Compose components** following shadcn/ui patterns
6. **Browse the catalog**: [ui.shadcn.com](https://ui.shadcn.com) for available components
