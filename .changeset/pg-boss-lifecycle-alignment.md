---
"opinionated-machine": major
---

Align pg-boss resolvers with `pg-boss-jobs-common` conventions: `asPgBossProcessorClass` now takes `queueId` instead of
`queueName` and disposes processors with `dispose()` instead of `stop()`. Add `asPgBossQueueManagerFunction`, which
starts the queue manager before the processors, disposes it after them, and enables it when any job queue or enqueued
job worker is enabled (`isPgBossQueueManagerEnabled`).
