import { describe, expect, it, vi } from 'vitest'
import { DIContext } from '../lib/DIContext.js'
import { ContainerBoundTestContextFactory } from './ContainerBoundTestContextFactory.js'
import { testContextFactory } from './ExampleTestContextFactory.js'
import { TestMessageQueueConsumer, TestModule } from './TestModule.js'
import { TestModuleSecondary } from './TestModuleSecondary.js'

describe('TestContext', () => {
  it('bootstraps for all modules', async () => {
    const testContext = await testContextFactory.createTestContext({
      diOptions: {
        messageQueueConsumersEnabled: [TestMessageQueueConsumer.QUEUE_ID],
        enqueuedJobWorkersEnabled: false,
      },
    })

    const { messageQueueConsumer, jobWorker } = testContext.diContainer.cradle

    expect(messageQueueConsumer.isStarted).toBe(true)
    expect(jobWorker.isStarted).toBe(false)

    await testContext.destroy()

    expect(messageQueueConsumer.isStarted).toBe(false)
    expect(jobWorker.isStarted).toBe(false)
  })

  it('creates a working test context after the previous one is destroyed', async () => {
    const firstContext = await testContextFactory.createTestContext()
    await firstContext.destroy()

    const secondContext = await testContextFactory.createTestContext({
      diOptions: { messageQueueConsumersEnabled: [TestMessageQueueConsumer.QUEUE_ID] },
    })

    try {
      expect(secondContext.diContainer).not.toBe(firstContext.diContainer)
      expect(secondContext.diContainer.cradle.messageQueueConsumer.isStarted).toBe(true)
    } finally {
      await secondContext.destroy()
    }
  })

  it('gives each test context external dependencies built for its container', async () => {
    const factory = new ContainerBoundTestContextFactory()

    const firstContext = await factory.createTestContext()
    await firstContext.destroy()
    const secondContext = await factory.createTestContext()

    try {
      expect(factory.containers).toHaveLength(2)
      expect(factory.containers[0]).toBe(firstContext.diContainer)
      expect(factory.containers[1]).toBe(secondContext.diContainer)
    } finally {
      await secondContext.destroy()
    }
  })

  it('destroys the test context when it fails to initialize', async () => {
    const initError = new Error('init failed')
    const initSpy = vi.spyOn(DIContext.prototype, 'init').mockRejectedValueOnce(initError)
    const destroySpy = vi.spyOn(DIContext.prototype, 'destroy')

    try {
      await expect(testContextFactory.createTestContext()).rejects.toBe(initError)
      expect(destroySpy).toHaveBeenCalledOnce()
    } finally {
      initSpy.mockRestore()
      destroySpy.mockRestore()
    }
  })

  it('does not resolve private dependency from a secondary module', async () => {
    const testContext = await testContextFactory.createTestContext({
      modules: [new TestModule()],
      secondaryModules: [new TestModuleSecondary()],
    })

    // @ts-expect-error private dependency
    expect(() => testContext.diContainer.cradle.testRepository).toThrowError(/Could not resolve/)
  })

  it('resolves public dependency from a secondary module', async () => {
    const testContext = await testContextFactory.createTestContext({
      modules: [new TestModule()],
      secondaryModules: [new TestModuleSecondary()],
    })

    const { testServiceWithTransitive } = testContext.diContainer.cradle

    await testServiceWithTransitive.execute()
  })
})
