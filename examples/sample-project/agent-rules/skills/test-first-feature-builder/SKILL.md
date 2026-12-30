---
name: test-first-feature-builder
description: Spec-and-test-first feature implementation that locks down contracts, edge cases, and rollback safety before writing production code.
---
# Test-First Feature Builder

## When to Use
Use when implementing a new endpoint, CLI command, UI flow, or library function where correctness matters more than speed.

## Execution Steps
1. **Clarify the contract**: Write down inputs, outputs, error cases, performance limits, and non-goals in 5–10 bullet points.
2. **Design the boundary**: Define TypeScript interfaces / Zod schemas / Pydantic models first so invalid states are unrepresentable.
3. **Write tests before implementation**:
   - 1–2 happy-path tests
   - Boundary & empty-input tests
   - Invalid-input / auth-failure tests
   - External dependency failure / timeout test
4. **Confirm tests fail for the right reason**: Run the test runner and verify failure is due to missing implementation, not broken test setup.
5. **Implement the minimal clean solution**: Keep domain logic pure and adapters thin.
6. **Verify & audit diff**: Run typecheck, lint, tests, and `git diff --stat`. Remove any debug statements before finishing.
