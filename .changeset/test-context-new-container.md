---
"opinionated-machine": major
---

`AbstractTestContextFactory` creates a new DI container for each test context, so a factory keeps working after a test context is destroyed with awilix 14.

Breaking:
- The factory constructor no longer takes a `diContainer`. Override `createTestContainer()` to change the container options.
- `diContainer` is no longer public on the factory. Use `testContext.diContainer` instead.
- Remove `resetExternalDependencies()`. It was never called; use `resolveExternalDependencies()` instead.

Add `resolveExternalDependencies(diContainer)`, so external dependencies bound to the container (like an `AwilixManager`) are built for each test context. To migrate, move the creation of those dependencies from the constructor to this hook.
