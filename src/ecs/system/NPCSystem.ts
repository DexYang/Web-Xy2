import type { CharacterComponent } from '../component/CharacterComponent'
import type { NPCComponent } from '../component/NPCComponent'
import type { Entity } from '../entity/Entity'
import { Text } from 'pixi.js'
import { System } from './System'

export default class NPCSystem extends System {
    order = 10

    tag = 'NPCSystem'

    requirements = ['NPC', 'Character']

    noUpdate = true

    async mount(_entity: Entity) {
        super.mount(_entity)

        const cc = _entity.c('Character') as CharacterComponent
        const npc = _entity.c('NPC') as NPCComponent

        const 名字 = new Text({
            text: npc.properties.value.名字,
            style: getTextStyle('#FFFF00')
        })
        名字.zIndex = 99
        名字.anchor = 0.5
        名字.y = 25
        名字.eventMode = 'none'
        cc.container.addChild(名字)

        cc.container.eventMode = 'static'
        cc.container.onclick = npc.properties.value.script
    }
}
