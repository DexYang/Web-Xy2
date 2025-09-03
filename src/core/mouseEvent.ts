import type { EventBusKey } from '@vueuse/core'

export const mouseEventKey: EventBusKey<{
    type: string
    disabled?: boolean
}> = Symbol('mouseEventKey')
