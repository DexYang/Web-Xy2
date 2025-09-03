import type { CharacterComponent } from '../component/CharacterComponent'
import type { MovementComponent } from '../component/MovementComponent'
import type { Entity } from '../entity/Entity'
import { Point } from 'pixi.js'
import { calcDirection8 } from '~/core/misc'
import { StateEnum } from '~/core/state'
import { PixiManager } from '~/managers/PixiManager'
import { settings } from '~/settings'
import { System } from './System'
import 'pixi.js/math-extras'

export default class MovementSystem extends System {
    order = 1

    tag = 'MovementSystem'

    requirements = ['Movement', 'Character']

    hookedMethod = {
        setNewTarget(this: Entity, targetList: Array<{ x: number, y: number }>, isRunning: boolean, map: string) {
            const mc = this.c('Movement') as MovementComponent

            if (mc.properties.value.map !== map)
                return

            mc.targetList = targetList.map((item) => {
                return new Point(item.x, item.y)
            })
            mc.isRunning = isRunning
            mc.isNewTarget = true

            this.call('switchState', isRunning ? StateEnum.run : StateEnum.walk)
        }
    }

    mount(_entity: Entity): void {
        super.mount(_entity)

        const mc = _entity.c('Movement') as MovementComponent
        const cc = _entity.c('Character') as CharacterComponent

        // watch direction
        watch(mc.direction, (newD, oldD) => {
            const state = cc.states.get(cc.state.value)!
            oldD !== undefined && state.stop(oldD)
            state.play(newD)
        }, { immediate: true })

        mc.target = new Point(mc.properties!.value.x, mc.properties!.value.y)
        cc.container.position.set(mc.properties!.value.x, mc.properties!.value.y)

        PixiManager.getInstance().addShape(mc.properties.value.map!, _entity)
    }

    update(_entity: Entity) {
        const mc = _entity.c('Movement') as MovementComponent
        const cc = _entity.c('Character') as CharacterComponent

        if (this.isOnTarget(cc, mc)) {
            if (cc.state.value === StateEnum.walk || cc.state.value === StateEnum.run)
                cc.state.value = StateEnum.stand
        } else {
            this.move(cc, mc)
        }
    }

    isOnTarget(cc: CharacterComponent, mc: MovementComponent) {
        const onTargetOrNewTarget = mc.isNewTarget || cc.container.position.subtract(mc.target).magnitude() < 5
        if (onTargetOrNewTarget && mc.targetList.length > 0) { // 如果已到达当前目标点但还有其他目标点
            mc.target = mc.targetList.shift()! // 取出下一目标点
            this.calcDirection(cc, mc) // 计算方向
            mc.isNewTarget = false
            return false
        }
        return onTargetOrNewTarget
    }

    calcDirection(cc: CharacterComponent, mc: MovementComponent) {
        if (cc.container.position.x === mc.target.x && cc.container.position.y === mc.target.y)
            return
        mc.direction.value = calcDirection8(cc.container.position.x, cc.container.position.y, mc.target.x, mc.target.y)
    }

    move(cc: CharacterComponent, mc: MovementComponent) {
        const vec = mc.target.subtract(cc.container.position).normalize()
        if (Number.isNaN(vec.x) || Number.isNaN(vec.y))
            return
        const speed = mc.isRunning ? settings.run_speed : settings.walk_speed
        cc.container.position.set(
            Math.floor(cc.container.position.x + vec.x * speed + 0.5),
            Math.floor(cc.container.position.y + vec.y * speed + 0.5)
        )

        mc.properties!.value.x = cc.container.position.x
        mc.properties!.value.y = cc.container.position.y

        cc.container.zIndex = PixiManager.getInstance().calcZ(
            mc.properties!.value.x,
            mc.properties!.value.y
        )
    }

    newTarget(id: string, target: Point, isRunning: boolean) {
        if (id in this.entityIds) {
            const entity = this.entityIds[id]
            const mc = entity.c('Movement') as MovementComponent
            const cc = entity.c('Character') as CharacterComponent
            mc.isRunning = isRunning
            cc.state.value = isRunning ? StateEnum.run : StateEnum.walk
            mc.target = target
        }
    }
}
