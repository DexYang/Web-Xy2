import type { BattleComponent } from '../component/BattleComponent'
import { Application, Container, Point, Sprite, Texture, Ticker } from 'pixi.js'
import { Viewport } from 'pixi-viewport'
import { getMapX } from '~/lib/MapX'
import { scenes } from '~/scenes'
import { Entity } from '../entity/Entity'
import { System } from './System'

export default class BattleSystem extends System {
    tag = 'BattleSystem'

    requirements = ['Battle']

    noUpdate = true

    async mount(_entity: Entity) {
        const bc = _entity.c('Battle') as BattleComponent

        bc.updateTicker = new Ticker()
        bc.updateTicker.start()

        bc.blockTicker = new Ticker()
        bc.blockTicker.start()

        await this.create(bc)

        this.initViewport(bc)

        await this.initMapx(_entity, bc)

        this.initContainer(bc)

        this.loadPlayers(_entity)
    }

    async unmount(_entity: Entity) {
        const bc = _entity.c('Battle') as BattleComponent

        bc.updateTicker?.stop()
        bc.updateTicker?.destroy()

        bc.viewport!.destroy()
        bc.blockContainer!.destroy()
        bc.shapeContainer!.destroy()

        bc.app !== null && bc.app!.stop()
    }

    async create(bc: BattleComponent) {
        const canvas = document.getElementById('canvas_battle') as HTMLCanvasElement

        if (!bc.app) {
            bc.app = new Application()
            await bc.app.init({
                canvas,
                background: '#000',
                width: 640,
                height: 480,
                useBackBuffer: true
            })
        }
        bc.app!.start()
    }

    initViewport(bc: BattleComponent) {
        bc.viewport = new Viewport({
            events: bc.app!.renderer.events
        })
        bc.app!.stage.addChild(bc.viewport)
    }

    async initMapx(_entity: Entity, bc: BattleComponent) {
        const map = _entity.c('Battle', 'map') as string

        bc.mapx = await getMapX(scenes[map].battle_map_id)

        _entity.id = scenes[map].battle_map_id

        bc.viewport!.worldHeight = bc.mapx.height
        bc.viewport!.worldWidth = bc.mapx.width
    }

    initContainer(bc: BattleComponent) {
        bc.blockContainer = new Container()
        bc.blockContainer.zIndex = 0
        bc.blockContainer.eventMode = 'static'
        bc.viewport!.addChild(bc.blockContainer)

        // request block
        const fn = () => this.updateWindow(bc)

        bc.blockTicker!.add(fn)

        // shape layer
        bc.shapeContainer = new Container()
        bc.shapeContainer.sortableChildren = true
        bc.shapeContainer.zIndex = 99999
        bc.viewport!.addChild(bc.shapeContainer)
    }

    loadPlayers(_entity: Entity) {

    }

    onAddPlayer(id: string | Entity, target: Entity, update: boolean = true) {
        const _entity = id instanceof Entity ? id : this.entityIds[id]!

        const bc = _entity.c('Battle') as BattleComponent

        if (bc.shapeContainer!.getChildByLabel(target.id, false))
            return

        const con = target.call('container') as Container
        bc.shapeContainer!.addChild(con)

        update && bc.updateTicker!.add(() => target.update())
    }

    updateWindow(bc: BattleComponent) {
        let loaded_count = 0

        for (let i = 0; i < bc.mapx!.row_num; i++) {
            for (let j = 0; j < bc.mapx!.col_num; j++) {
                const block_index = i * bc.mapx!.col_num + j
                const block = bc.mapx!.blocks[block_index]

                if (block_index >= bc.mapx!.block_num)
                    continue
                if (!block.requested) {
                    bc.mapx!.getJpeg(block_index)
                } else if (block.decoded && !block.loaded) {
                    const label = `block-x${j * 320}y${i * 240}`

                    if (bc.blockContainer!.getChildByLabel(label, false))
                        continue

                    const texture = Texture.from({
                        resource: block.RGB,
                        width: 320,
                        height: 240,
                        alphaMode: 'no-premultiply-alpha'
                    })

                    const block_sprite = new Sprite(texture)

                    block_sprite.label = label
                    block_sprite.position.x = j * 320
                    block_sprite.position.y = i * 240
                    block_sprite.zIndex = 0

                    bc.blockContainer!.addChild(block_sprite)
                    block.loaded = true

                    loaded_count += 1
                }
            }
        }

        if (loaded_count >= bc.mapx!.block_num) {
            bc.blockTicker!.stop()
            bc.blockTicker!.destroy()
        }
    }
}
