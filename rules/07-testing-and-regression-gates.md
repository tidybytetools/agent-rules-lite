---
title: Testing & Regression Verification Gates
description: Prove behavior with fast deterministic tests before marking work done.
globs: ["**/*"]
alwaysApply: true
---
- For every bug fix, write a failing regression test that reproduces the exact bug before applying the fix, then prove it passes.
- Cover happy paths, empty/boundary inputs, malformed payloads, and external failure modes (timeouts, 429s, 500s).
- Keep unit tests deterministic: stub clocks, random seeds, and network calls so tests pass offline and never flake.
- Never weaken assertions, skip failing tests (`.skip`), or mock away the exact unit under test just to turn CI green.
- Always run the project's typecheck, lint, and test commands after edits and report exact pass/fail results.
