# Interior Web Implementation Plan

> **For Claude/Agent:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement this plan task-by-task.

**Goal:** Transition "Interior Web" from a mock-data prototype to a fully functional, production-ready e-commerce platform integrated with Supabase.

**Architecture:** Next.js App Router (Server Components) for performance and SEO, utilizing Prisma ORM for type-safe database interactions with Supabase (PostgreSQL). Vercel for hosting.

**Tech Stack:** Next.js 14+, Tailwind CSS, Prisma, Supabase, TypeScript.

---

## Phase 1: Database Stabilization & Data Seeding

### Task 1: Fix Database Connectivity & Schema
**Goal:** Establish a stable connection to Supabase and ensure the schema is deployed.
**Files:**
- Modify: `.env` (Verify Transaction Pooler URL)
- Run: `npx prisma db push`
- Run: `npx prisma generate`

**Step 1: Verify Connection**
- Check Supabase Network Settings (must be 0.0.0.0/0 for dev).
- Test connection with `prisma db push`.

### Task 2: Seed Initial Production Data
**Goal:** Populate the database so we can switch off Mock Data without showing an empty site.
**Files:**
- Create: `prisma/seed.ts`
- Modify: `package.json` (Add prisma seed config)

**Step 1: Create Seed Script**
- Write script to insert:
  - 4 Categories (Living Room, Bedroom, Kitchen, Lighting)
  - 12 Sample Products (matching the current Mock Data style)
  - 3 Banners (Main carousel + Side banners)

**Step 2: Run Seed**
- Run: `npx prisma db seed`

---

## Phase 2: Core Feature Implementation (Real Data)

### Task 3: Restore Real Data on Homepage
**Goal:** Switch `app/page.tsx` from Mock Data back to Prisma queries.
**Files:**
- Modify: `app/page.tsx`

**Step 1: Remove Mock Data**
- Delete `MOCK_PRODUCTS`, `MOCK_BANNERS`, etc.
- Uncomment `prisma.product.findMany(...)` queries.
- Ensure error handling gracefully falls back or shows empty states.

### Task 4: Implement Product Detail Page
**Goal:** Allow users to view individual product details.
**Files:**
- Create: `app/product/[id]/page.tsx`
- Create: `components/ProductGallery.tsx`
- Create: `components/ProductInfo.tsx`

**Step 1: Fetch Data**
- Use `prisma.product.findUnique({ where: { id: params.id } })`.
- Handle `notFound()` if product missing.

---

## Phase 3: Admin & Management

### Task 5: Admin Dashboard Setup
**Goal:** Create a secure area for product management.
**Files:**
- Create: `app/admin/layout.tsx` (Sidebar navigation)
- Create: `app/admin/page.tsx` (Dashboard overview)

### Task 6: Product Management (CRUD)
**Goal:** Allow adding/editing products without touching the DB directly.
**Files:**
- Create: `app/admin/products/page.tsx` (List)
- Create: `app/admin/products/new/page.tsx` (Create Form)
- Server Action: `actions/create-product.ts`

---

## Execution Handoff

**Plan complete.** Two execution options:

1.  **Subagent-Driven (Recommended)**: I will dispatch tasks one by one, verifying each step.
2.  **Manual Step-by-Step**: We proceed interactively.

**Which approach do you prefer?**