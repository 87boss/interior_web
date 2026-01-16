---
name: nextjs-expert
description: Expert guidance for Next.js 14+ App Router, Server Components, and API routes.
---
# Next.js Expert

Use this skill for Next.js specific tasks, routing, and data fetching.

## Core Principles
- **App Router**: Use `app/` directory structure.
- **Server Components**: Default to Server Components. Add `"use client"` only when interactivity (hooks, event listeners) is needed.
- **Data Fetching**: Fetch data directly in Server Components using `async/await`.
- **Server Actions**: Use Server Actions for mutations instead of API routes where possible.

## File Structure
- `page.tsx`: Route UI
- `layout.tsx`: Shared UI
- `loading.tsx`: Loading states
- `error.tsx`: Error handling
- `route.ts`: API Endpoints

## Optimization
- Use `next/image` for images.
- Use `next/font` for fonts.
- Implement Metadata API for SEO.
