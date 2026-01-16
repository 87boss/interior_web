---
name: frontend-design
description: Implements production-grade UI components using Tailwind CSS, React, and Lucide icons.
---
# Frontend Design

Use this skill when the user asks to create, update, or fix UI components.

## Standards
- **Framework**: React (Functional Components)
- **Styling**: Tailwind CSS (Utility-first)
- **Icons**: Lucide React (`lucide-react`)
- **Accessibility**: Ensure proper ARIA labels and semantic HTML.
- **Mobile-First**: Use `sm:`, `md:`, `lg:` prefixes for responsive design.

## Instructions
1. Check `globals.css` for custom variables.
2. Use `cn()` utility for class merging if available (`lib/utils.ts`).
3. Avoid inline styles; use Tailwind classes.
4. When creating new components, ensure they are responsive and support dark mode (using `dark:` prefix if applicable).
