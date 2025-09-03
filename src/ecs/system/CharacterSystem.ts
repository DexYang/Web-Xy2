import type { Container } from 'pixi.js'
import type { CharacterComponent } from '../component/CharacterComponent'
import type { MovementComponent } from '../component/MovementComponent'
import { mouseEventKey } from '~/core/mouseEvent'
import { get_state, StateEnum } from '~/core/state'
import { Entity } from '../entity/Entity'
import { System } from './System'

export default class CharacterSystem extends System {
    tag = 'CharacterSystem'

    requirements = ['Character']

    noUpdate = true

    hookedMethod = {
        switchState(this: Entity, state: StateEnum) {
            (this.c('Character') as CharacterComponent).state.value = state
        },
        container(this: Entity): Container {
            return (this.c('Character') as CharacterComponent).container
        }
    }

    async mount(_entity: Entity) {
        super.mount(_entity)

        const cc = _entity.c('Character') as CharacterComponent

        const stateEnums = cc.properties.value.states || Object.values(StateEnum)

        const charId = cc.properties.value.charId

        const isNPC = _entity.c('NPC')

        const bus = useEventBus(mouseEventKey)

        for (const stateEnum of stateEnums) {
            const state = await get_state(charId, stateEnum, isNPC)
            cc.states.set(stateEnum, state)
            state.parentEntity = _entity
            cc.container.addChild(state)
        }

        cc.container.eventMode = 'static'
        cc.container.onmouseenter = () => {
            // @ts-expect-error any
            cc.container.blendMode = 'lightening'
            bus.emit({ type: 'pointer' })
        }
        cc.container.onmouseleave = () => {
            cc.container.blendMode = 'normal'
            bus.emit({ type: 'default' })
        }

        _entity.call('switchState', cc.properties.value.states ? cc.properties.value.states[0] : StateEnum.stand)

        // 监控Movement中的值，以改变Character中的值
        const mc = _entity.c('Movement') as MovementComponent
        // watch state
        watch(cc.state, (newState, oldState) => {
            const d = mc ? mc.direction.value : 0
            let state
            if (oldState) {
                state = cc.states.get(oldState)!
                state.stop(d)
                state.visible = false
            }
            state = cc.states.get(newState)!
            state.play(d)
            state.visible = true
        }, { immediate: true })
    }

    onSwitchState(id: string | Entity, state: StateEnum) {
        const _entity = id instanceof Entity ? id : this.entityIds[id]!
        const cc = _entity.c('Character') as CharacterComponent

        if (cc.state.value === state)
            return
        cc.state.value = state
    }
}
