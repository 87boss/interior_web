---
name: typescript-expert
description: Enforce strict TypeScript patterns and type safety.
---
# TypeScript Expert

Use this skill to ensure type safety and fix type errors.

## Rules
- **No Any**: Avoid `any`; use `unknown` if necessary or define proper types.
- **Interfaces**: Use `interface` for object definitions.
- **Strict Mode**: Assume strict null checks are enabled.
- **Props**: Define props interfaces for all React components.

## Example
```typescript
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}
```
