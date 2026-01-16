# Supabase Setup & Synchronization Plan

**Goal:** Finalize the connection between your Next.js application and the Supabase database.

**Current Status:**
- Configuration: `.env` is correctly set to use the Supabase Connection Pooler (IPv4 compatible).
- Blocker: The database is rejecting connections due to "Network Restrictions" (IP Allow-list).

**Plan:**

1.  **Resolve Network Restrictions (User Action Required)**
    - You need to disable "Enforce Network Restrictions" in Supabase Dashboard to allow our development environment to connect.
    - Path: `Settings` -> `Network Restrictions` -> Toggle off or add `0.0.0.0/0`.

2.  **Synchronize Database Schema**
    - Run `npx prisma db push` to push your schema structure to the Supabase database.

3.  **Seed Initial Data**
    - Run `npx ts-node prisma/seed.ts` to populate the database with:
        - 4 Categories (Living Room, etc.)
        - 12 Sample Products (Luxury Interior Items)
        - 3 Banners (Carousel & Side banners)

4.  **Verify & Launch**
    - Restart the dev server (`npm run dev`).
    - Verify the homepage loads real data instead of errors.

**Ready to proceed?** I will execute steps 2-4 once you confirm the network settings are adjusted.