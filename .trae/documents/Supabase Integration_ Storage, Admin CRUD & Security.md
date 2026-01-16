# Next Steps: Completing the E-commerce System

**Goal:** Implement full Product Management (CRUD) and secure the Admin Panel, completing the transition to Supabase.

**Status Analysis:**
- **Database:** Supabase is connected, seeded, and running.
- **Admin UI:** Basic layout and list view exist.
- **Missing:**
    1.  **Image Uploads:** Currently pointing to Firebase (`lib/firebase`), but we should switch to Supabase Storage for better integration.
    2.  **Create/Edit Logic:** `app/admin/products/new/page.tsx` exists but uses Firebase. We need to refactor it to use Supabase Storage.
    3.  **Security:** Admin routes are currently public. We need to protect `/admin` with middleware.

**Plan:**

1.  **Setup Supabase Storage**
    - Create a public bucket named `products` in Supabase (via `lib/supabaseAdmin` or manual instruction).
    - Update `next.config.js` to allow Supabase image domains.

2.  **Refactor Product Creation (Switch to Supabase)**
    - Modify `app/admin/products/new/page.tsx` to upload images to Supabase Storage instead of Firebase.
    - Implement the backend API route `app/api/products/route.ts` to handle creation (it likely uses Prisma).

3.  **Secure Admin Panel**
    - Create `middleware.ts` to protect `/admin` routes, ensuring only users with `role: "ADMIN"` can access them.

4.  **Implement Edit Functionality**
    - Create `app/admin/products/[id]/edit/page.tsx` reusing the form logic.

**Ready to proceed?** I will start by configuring Supabase Storage and refactoring the upload logic.