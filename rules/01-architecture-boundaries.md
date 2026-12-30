---
title: Architecture Boundaries & Module Cohesion
description: Keep domain logic decoupled from frameworks, HTTP transport, and database drivers.
globs: ["src/**/*", "app/**/*", "lib/**/*"]
alwaysApply: true
---
- Separate pure domain logic from I/O adapters (HTTP handlers, database clients, queues, third-party SDKs).
- Pass dependencies explicitly (constructor or function parameters) instead of hidden module-level singletons so unit tests run without network or database access.
- Keep files focused on one responsibility; split modules once they mix unrelated concerns or exceed ~300 lines of logic.
- Avoid circular imports across feature folders; shared types and utilities belong in a dedicated leaf module.
- Before adding a new abstraction, verify it solves an immediate second use case rather than speculative future flexibility.
