import type { PortalComponent } from '../component/PortalComponent'
import type { PositionComponent } from '../component/PositionComponent'
import type { Entity } from '../entity/Entity'
import { jump, usePrimary } from '~/composables/useAccount'
import { distance } from '~/core/misc'
import { System } from './System'

export default class PortalSystem extends System {
    order = 10

    tag = 'PortalSystem'

    requirements = ['Portal', 'Sprite', 'Position']

    noUpdate = false

    async mount(_entity: Entity) {
        super.mount(_entity)

        const sprite = _entity.call('sprite')

        sprite.eventMode = 'none'
    }

    update(_entity: Entity) {
        const sprite = _entity.call('sprite')

        if (sprite.visible) {
            const positionC = _entity.c('Position') as PositionComponent

            const px = positionC.properties.value.x
            const py = positionC.properties.value.y

            const primaryMovement = usePrimary('Movement')
            const x = primaryMovement!.value.x
            const y = primaryMovement!.value.y

            if (distance(x, y, px, py) < 20) {
                const portalC = _entity.c('Portal') as PortalComponent

                const target = portalC.properties.value.target
                const targetX = portalC.properties.value.targetX
                const targetY = portalC.properties.value.targetY

                jump(target, targetX, targetY)
            }
        }
    }
}
