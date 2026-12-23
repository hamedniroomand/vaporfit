import { createInjectionState } from '@vueuse/core'

export const [provideShared, useShared] = createInjectionState(value => value)
