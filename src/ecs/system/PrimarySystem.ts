import type { CharacterComponent } from '../component/CharacterComponent'
import type { MovementComponent } from '../component/MovementComponent'
import type { Entity } from '../entity/Entity'
import { System } from './System'

export default class PrimarySystem extends System {
    tag = 'PrimarySystem'

    requirements = ['Primary', 'Movement', 'Character']

    noUpdate = true

    async mount(_entity: Entity) {
        const mc = _entity.c('Movement') as MovementComponent
        const cc = _entity.c('Character') as CharacterComponent

        const pm = usePixiManager()

        if (pm.world) {
            if (pm.sceneState.value.map !== mc.properties.value.map) {
                await pm.switchScene('World', mc.properties.value.map)
            }
            pm.follow(mc.properties.value.map!, cc.container)
        }

        for (const id in this.entityIds) {
            const entity = this.entityIds[id]
            entity.removeComponent('Primary')
            entity.mountSystem()
        }
        // 此时当前这个entity还没有加到entityIds中
        // 因此这时，将已有的entity remove掉
    }
}
