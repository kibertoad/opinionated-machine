import { type AwilixContainer, createContainer, type NameAndRegistrationPair } from 'awilix'
import type { AbstractModule } from './AbstractModule.js'
import type { NestedPartial } from './configUtils.js'
import { type DependencyInjectionOptions, DIContext } from './DIContext.js'

export type CreateTestContextParams<Dependencies, Config extends object> = {
  modules?: readonly AbstractModule<unknown>[]
  secondaryModules?: readonly AbstractModule<unknown>[] // only public dependencies from secondary modules are injected
  diOptions?: DependencyInjectionOptions
  dependencyOverrides?: NameAndRegistrationPair<Dependencies>
  configOverrides?: NestedPartial<Config>
}

export abstract class AbstractTestContextFactory<
  Dependencies extends object,
  ExternalDependencies,
  Config extends object,
> {
  protected configDependencyId = 'config' // override in subclass if different

  private readonly externalDependencies: ExternalDependencies
  private readonly allModules: readonly AbstractModule<unknown>[]

  constructor(
    externalDependencies: ExternalDependencies,
    allModules: readonly AbstractModule<unknown>[],
  ) {
    this.externalDependencies = externalDependencies
    this.allModules = allModules
  }

  abstract resolveBaseAppConfig(): Config

  protected createTestContainer(): AwilixContainer<Dependencies> {
    return createContainer<Dependencies>({
      injectionMode: 'PROXY',
    })
  }

  protected resolveExternalDependencies(
    _diContainer: AwilixContainer<Dependencies>,
  ): ExternalDependencies {
    return this.externalDependencies
  }

  async createTestContext(
    params: CreateTestContextParams<Dependencies, Config> = {},
  ): Promise<DIContext<Dependencies, Config, ExternalDependencies>> {
    const diContainer = this.createTestContainer()

    const context = new DIContext<Dependencies, Config, ExternalDependencies>(
      diContainer,
      params.diOptions ?? {},
      this.resolveBaseAppConfig(),
    )

    try {
      context.registerDependencies(
        {
          dependencyOverrides: params.dependencyOverrides,
          configOverrides: params.configOverrides,
          modules: params.modules ?? this.allModules,
          secondaryModules: params.secondaryModules,
          configDependencyId: this.configDependencyId,
        },
        this.resolveExternalDependencies(diContainer),
        false,
      )

      await context.init()
    } catch (err) {
      // The caller never gets this context, so dispose it here to stop anything already started
      await context.destroy().catch(() => undefined)
      throw err
    }

    return context
  }
}
