---
name: seven-phase-bug-hunter
description: Seven-phase deterministic root-cause debugging workflow with minimal reproduction, hypothesis testing, and regression test gate.
---
# 7-Phase Root-Cause Bug Hunter

## When to Use
Use whenever a bug, crash, flaky test, or silent data corruption occurs — especially intermittent or cross-layer failures.

## Execution Phases
1. **Capture exact failure evidence**: Record the exact command, input, stack trace, HTTP status, and environment version. Do not guess.
2. **Build a minimal reproduction**: Reduce the failure to the smallest failing test or standalone command that triggers in seconds.
3. **Isolate the boundary**: Narrow whether the fault lives in input parsing, state mutation, async timing, external I/O, or serialization (use `git bisect` if it is a regression).
4. **Form & test falsifiable hypotheses**: State one hypothesis at a time and test it with targeted logs or assertions; discard disproven ideas immediately.
5. **Write the failing regression test first**: Add a permanent test in the test suite that fails before the fix and asserts the exact expected behavior.
6. **Apply the smallest root-cause fix**: Fix the underlying invariant rather than masking symptoms with try/catch or arbitrary sleeps.
7. **Verify end-to-end**: Re-run the new regression test, full test suite, typecheck, and linter. Report root cause, fix, and verification output.
