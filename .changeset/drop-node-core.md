---
"opinionated-machine": major
---

Drop the `@lokalise/node-core` peer dependency. `SSERoomEventPublisher` now throws, and `safePublish` returns, an `InternalError` from `@lokalise/errors` (a regular dependency, as is `@lokalise/universal-ts-utils` for the `Either` type). Match it with `InternalError.isInstance(error)` and `error.code === 'SSE_EVENT_VALIDATION_FAILED'`: an `instanceof` check against node-core's `InternalError` no longer matches. `errorCode` still works as a deprecated alias of `code`.
