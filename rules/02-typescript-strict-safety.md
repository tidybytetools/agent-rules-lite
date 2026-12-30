---
title: TypeScript Strict Safety & Runtime Narrowing
description: Eliminate unsafe casts, implicit any, and unchecked external data in TypeScript.
globs: ["**/*.ts", "**/*.tsx"]
alwaysApply: false
---
- Require `strict: true`, `noUncheckedIndexedAccess: true`, and `exactOptionalPropertyTypes` where supported.
- Never silence type errors with `as any`, `@ts-ignore`, or non-null assertions (`!`) on external or optional values; narrow with type guards or schema validators.
- Use discriminated unions (`{ ok: true; data: T } | { ok: false; error: AppError }`) for recoverable operations instead of throwing raw strings.
- Validate all `JSON.parse`, `process.env`, URL params, and API responses at the boundary with Zod or Valibot.
- Run `npx tsc --noEmit` before claiming any TypeScript task is complete.
