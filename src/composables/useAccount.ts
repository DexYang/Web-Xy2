import type { MovementComponent } from '~/ecs/component/MovementComponent'
import { Point } from 'pixi.js'
import { useAccountState } from '~/states/account'

const accountState = useAccountState()

export function useAccount() {
    return {
        ...accountState
    }
}

export function usePrimary(component: string) {
    const { primary } = accountState

    if (primary.value) {
        return computed(() => primary.value.c(component).properties.value)
    }

    return void 0
}

export function jump(target: string, targetX: number, targetY: number) {
    const { primary } = accountState

    if (primary.value) {
        const mc = primary.value.c('Movement') as MovementComponent

        // useTimeoutFn(async () => {
        mc.properties.value.map = target
        mc.properties.value.x = targetX
        mc.properties.value.y = targetY
        primary.value.c('Character').container.position.set(targetX, targetY)
        mc.target = new Point(targetX, targetY)
        mc.targetList = []
        mc.isNewTarget = false
        // }, 50)

        const pm = usePixiManager()

        pm.switchScene('World', target)
    }
}
