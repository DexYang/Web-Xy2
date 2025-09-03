import type { AttributeComponent } from '../component/AttributeComponent'
import type { CharacterComponent } from '../component/CharacterComponent'
import type { MovementComponent } from '../component/MovementComponent'
import type { PlayerComponent } from '../component/PlayerComponent'
import type { Entity } from '../entity/Entity'
import { Text } from 'pixi.js'
import { useGlobalState } from '~/states/global'
import { 名字颜色 } from '../component/PlayerComponent'
import { System } from './System'

export default class PlayerSystem extends System {
    order = 10

    tag = 'PlayerSystem'

    requirements = ['Player', 'Character', 'Attribute', 'Movement']

    noUpdate = true

    entityIndex: Record<string, Entity> = {}

    entityMapIndex: Record<string, Record<string, boolean>> = {}

    async mount(_entity: Entity) {
        super.mount(_entity)

        const cc = _entity.c('Character') as CharacterComponent
        const pc = _entity.c('Player') as PlayerComponent
        const ac = _entity.c('Attribute') as AttributeComponent

        // 添加名字sprite
        const 名字 = new Text({
            text: pc.properties.value.名字,
            style: getTextStyle(名字颜色[ac.properties.value.转生])
        })
        名字.zIndex = 99
        名字.anchor = 0.5
        名字.y = 25
        cc.container.addChild(名字)

        cc.container.eventMode = 'static'

        const { cursor, setCursor, startBattle } = useGlobalState()
        cc.container.onclick = () => {
            if (cursor.value === 'attack') {
                setCursor('default')
                startBattle([_entity])
            }
        }

        const mc = _entity.c('Movement') as MovementComponent

        this.entityIndex[_entity.key!] = _entity
        // 建立 索引
        pc.mapWatch = watch(() => mc.properties.value.map, (newValue, oldValue) => {
            if (this.entityMapIndex[newValue!] === undefined)
                this.entityMapIndex[newValue!] = {}

            this.entityMapIndex[newValue!][_entity.key!] = true

            if (oldValue !== undefined)
                delete this.entityMapIndex[oldValue][_entity.key!]
        }, {
            immediate: true
        })

        // update
        const pm = usePixiManager()

        pm.app.ticker.add(() => _entity.update(), _entity)
    }
}
