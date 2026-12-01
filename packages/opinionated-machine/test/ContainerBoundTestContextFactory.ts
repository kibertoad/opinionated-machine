import type { AwilixContainer } from 'awilix'
import { ExampleTestContextFactory } from './ExampleTestContextFactory.js'
import type { TestModuleDependencies } from './TestModule.js'

export class ContainerBoundTestContextFactory extends ExampleTestContextFactory {
  readonly containers: AwilixContainer<TestModuleDependencies>[] = []

  protected override resolveExternalDependencies(
    diContainer: AwilixContainer<TestModuleDependencies>,
  ) {
    this.containers.push(diContainer)
    return super.resolveExternalDependencies(diContainer)
  }
}
