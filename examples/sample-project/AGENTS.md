<!-- agent-rules-lite:begin (generated; edit the source rules, not this block) -->
# Agent instructions

Shared rules for every coding agent in this repository. To change them, edit the files in `agent-rules/` and run `agent-rules-lite sync`.

## Architecture Boundaries & Module Cohesion

- Separate pure domain logic from I/O adapters (HTTP handlers, database clients, queues, third-party SDKs).
- Pass dependencies explicitly (constructor or function parameters) instead of hidden module-level singletons so unit tests run without network or database access.
- Keep files focused on one responsibility; split modules once they mix unrelated concerns or exceed ~300 lines of logic.
- Avoid circular imports across feature folders; shared types and utilities belong in a dedicated leaf module.
- Before adding a new abstraction, verify it solves an immediate second use case rather than speculative future flexibility.

## TypeScript Strict Safety & Runtime Narrowing

- Require `strict: true`, `noUncheckedIndexedAccess: true`, and `exactOptionalPropertyTypes` where supported.
- Never silence type errors with `as any`, `@ts-ignore`, or non-null assertions (`!`) on external or optional values; narrow with type guards or schema validators.
- Use discriminated unions (`{ ok: true; data: T } | { ok: false; error: AppError }`) for recoverable operations instead of throwing raw strings.
- Validate all `JSON.parse`, `process.env`, URL params, and API responses at the boundary with Zod or Valibot.
- Run `npx tsc --noEmit` before claiming any TypeScript task is complete.

## Testing & Regression Verification Gates

- For every bug fix, write a failing regression test that reproduces the exact bug before applying the fix, then prove it passes.
- Cover happy paths, empty/boundary inputs, malformed payloads, and external failure modes (timeouts, 429s, 500s).
- Keep unit tests deterministic: stub clocks, random seeds, and network calls so tests pass offline and never flake.
- Never weaken assertions, skip failing tests (`.skip`), or mock away the exact unit under test just to turn CI green.
- Always run the project's typecheck, lint, and test commands after edits and report exact pass/fail results.

## Skills

Step-by-step workflows. They are installed in `.claude/skills/` (Claude Code) and `.agents/skills/` (Codex and Cursor). Use one when the task matches:

- **seven-phase-bug-hunter**: Seven-phase deterministic root-cause debugging workflow with minimal reproduction, hypothesis testing, and regression test gate.
- **test-first-feature-builder**: Spec-and-test-first feature implementation that locks down contracts, edge cases, and rollback safety before writing production code.

<!-- agent-rules-lite:end -->

# My project

- Use pnpm, not npm.
- Run `pnpm test` before opening a pull request.
