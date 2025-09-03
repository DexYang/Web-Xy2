import type { CharacterComponent } from '../component/CharacterComponent'
import type { PositionComponent } from '../component/PositionComponent'
import type { Entity } from '../entity/Entity'
import { System } from './System'

export default class PositionSystem extends System {
    order = 1

    tag = 'PositionSystem'

    requirements = ['Position']

    mount(_entity: Entity): void {
        const mc = _entity.c('Position') as PositionComponent

        const cc = _entity.c('Character') as CharacterComponent
        if (cc) {
            cc.container.position.set(mc.properties.value.x, mc.properties.value.y)
            cc.container.zIndex = mc.properties.value.z || mc.properties.value.y
        }
    }
}
