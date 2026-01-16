---
name: prisma-expert
description: Manage database schema, migrations, and queries using Prisma ORM.
---
# Prisma Expert

Use this skill when modifying the database schema or writing complex queries.

## Workflow
1. **Edit Schema**: Modify `prisma/schema.prisma`.
2. **Generate Client**: Run `npx prisma generate` after schema changes.
3. **Migration**: Run `npx prisma migrate dev --name <descriptive-name>` for local changes.

## Best Practices
- Use `prisma` instance from `lib/prisma.ts` (singleton pattern).
- Avoid N+1 queries by using `include` or `select`.
- Handle database errors gracefully.
