import type { InjectOptions } from 'fastify'
import { describe, expectTypeOf, it } from 'vitest'
import type { SSEConnectOptions, SSEInjectMethod } from './sseTestTypes.ts'

describe('sseTestTypes type inference', () => {
  describe('SSEInjectMethod', () => {
    it('covers every method inject() accepts, in both spellings', () => {
      expectTypeOf<SSEInjectMethod>().toEqualTypeOf<NonNullable<InjectOptions['method']>>()

      expectTypeOf<'DELETE'>().toExtend<SSEInjectMethod>()
      expectTypeOf<'delete'>().toExtend<SSEInjectMethod>()
      expectTypeOf<'HEAD'>().toExtend<SSEInjectMethod>()
      expectTypeOf<'OPTIONS'>().toExtend<SSEInjectMethod>()
      expectTypeOf<'get'>().toExtend<SSEInjectMethod>()
      expectTypeOf<'post'>().toExtend<SSEInjectMethod>()
      expectTypeOf<'put'>().toExtend<SSEInjectMethod>()
      expectTypeOf<'patch'>().toExtend<SSEInjectMethod>()
      expectTypeOf<'QUERY'>().toExtend<SSEInjectMethod>()
      expectTypeOf<'query'>().toExtend<SSEInjectMethod>()
    })

    it('accepts any other verb, as inject() does since light-my-request 6.8', () => {
      // light-my-request widens its method union with `string & {}`, keeping autocomplete for known verbs
      expectTypeOf<'SEARCH'>().toExtend<SSEInjectMethod>()
      expectTypeOf<'PROPFIND'>().toExtend<SSEInjectMethod>()
      expectTypeOf<string>().toExtend<SSEInjectMethod>()
    })

    it('is what connect options accept, so consumers never redeclare it', () => {
      expectTypeOf<SSEConnectOptions['method']>().toEqualTypeOf<SSEInjectMethod | undefined>()
    })
  })
})
