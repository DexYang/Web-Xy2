import type { FederatedPointerEvent } from 'pixi.js'
import type { Entity } from '~/ecs/entity/Entity'
import type { MapX } from '~/lib/MapX'
import type { PixiManager } from '~/managers/PixiManager'
import { useWindowSize } from '@vueuse/core'
import { Simple } from 'pixi-cull'
import { Viewport } from 'pixi-viewport'
import { Container, Sprite, Texture, Ticker } from 'pixi.js'
import { watch } from 'vue'
import { useAccount } from '~/composables/useAccount'
import { getAnimationOnce } from '~/composables/useWDF'
import hydrate from '~/ecs/utils/hydrate'
import { getMapX } from '~/lib/MapX'
import { scenes } from '~/scenes'
import { useConnectionState } from '~/states/connection'

export class World {
    map: string

    pm: PixiManager

    mapx?: MapX

    cull?: Simple

    shapeContainer?: Container

    blockContainer?: Container

    worldTicker?: Ticker

    worldEntities: Entity[] = []

    unWatchWidth?: any

    unWatchHeight?: any

    constructor(map: string, pm: PixiManager) {
        this.map = map
        this.pm = pm
    }

    destroy() {
        this.unWatchWidth!()
        this.unWatchHeight!()

        this.blockContainer!.destroy()
        this.shapeContainer!.destroy()

        this.mapx?.destroy()
        this.cull = void 0

        for (const entity of this.worldEntities) {
            entity.destroy()
        }
    }

    async setup() {
        await this.initViewport()
        await this.initMapx()
        this.initContainer()
        this.initTicker()
        await this.load()
    }

    async initViewport() {
        const { width, height } = useWindowSize()

        this.pm.viewport = new Viewport({
            screenHeight: height.value,
            screenWidth: width.value,
            events: this.pm.app.renderer.events
        })
        this.pm.app.stage.addChild(this.pm.viewport)

        this.unWatchWidth = watch(width, () => this.pm.viewport!.screenWidth = width.value)
        this.unWatchHeight = watch(height, () => this.pm.viewport!.screenHeight = height.value)

        this.cull = new Simple()

        this.pm.viewport.on('moved', ({ viewport, type }) => {
            if (type === 'follow')
                this.move(viewport.left, viewport.top)
        })
    }

    async initMapx() {
        this.mapx = await getMapX(scenes[this.map].map_id)

        this.pm.viewport!.worldHeight = this.mapx.height
        this.pm.viewport!.worldWidth = this.mapx.width
        this.pm.viewport!.clamp({ direction: 'all', underflow: 'center' })
        this.pm.viewport!.resize()
    }

    initContainer() {
        this.blockContainer = new Container()
        this.blockContainer.zIndex = 0
        this.blockContainer.eventMode = 'static'
        this.pm.viewport!.addChild(this.blockContainer)

        this.shapeContainer = new Container()
        this.shapeContainer.sortableChildren = true
        this.shapeContainer.zIndex = 99999
        this.pm.viewport!.addChild(this.shapeContainer)

        const { broadcast } = useConnectionState()
        const { primary } = useAccount()

        this.blockContainer!.onrightclick = async (event: FederatedPointerEvent) => {
            const ani = await getAnimationOnce('gires.wdf', 'scene/walkpoint.tca')
            if (ani) {
                ani.position.set(this.pm.viewport!.left + event.x, this.pm.viewport!.top + event.y)
                this.shapeContainer!.addChild(ani)
            }

            queueMicrotask(() => {
                const path = this.mapx!.path_find(
                    primary.value.call('container').position.x,
                    primary.value.call('container').position.y,
                    this.pm.viewport!.left + event.x,
                    this.pm.viewport!.top + event.y
                )
                primary.value!.call('setNewTarget', path, true, this.map)
                broadcast({
                    type: 'path',
                    data: {
                        path,
                        key: primary.value.key,
                        isRunning: true,
                        map: this.map
                    }
                })
            })
        }
    }

    initTicker() {
        this.worldTicker = new Ticker()
        this.worldTicker.maxFPS = 10
        this.worldTicker.start()
    }

    async load() {
        // portal
        for (const _p of scenes[this.map].portals) {
            const portal = await hydrate({
                Sprite: { wdf: 'mapani.wdf', pathHash: 'change_point.tcp' },
                Portal: { target: _p.target, targetX: _p.targetX, targetY: _p.targetY },
                Position: { x: _p.x, y: _p.y }
            })

            const sp = portal.call('sprite')

            this.shapeContainer?.addChild(sp as Sprite)

            this.worldTicker!.add(() => portal.update())

            this.cull!.add(sp, false)

            this.worldEntities.push(portal)
        }

        // npc
        for (const npcData of Object.values(scenes[this.map].npc)) {
            const npc = await hydrate(npcData)

            this.addShape(npc)

            this.worldEntities.push(npc)
        }

        // players
        const { primary, currentPlayers } = useAccount()

        this.follow(primary.value.call('container'))

        for (const p of currentPlayers(this.map)) {
            this.addShape(p)
        }
    }

    addShape(target: Entity) {
        if (this.shapeContainer!.getChildByLabel(target.id, false))
            return

        const container = target.call('container') as Container
        this.shapeContainer!.addChild(container)

        // @ts-expect-error any
        this.cull!.add(container, false)
        this.pm.viewport!.dirty = true
    }

    follow(target: Container) {
        this.pm.viewport!.follow(target)

        const fn = () => this.updateWindow(target.x, target.y)

        this.worldTicker!.remove(fn)

        this.worldTicker!.add(fn)
    }

    move(x: number, y: number) {
        this.updateWindow(x, y)

        if (this.pm.viewport!.dirty) {
            // 这里可以优化的点：划分
            this.cull!.cull(this.pm.viewport!.getVisibleBounds())
            this.pm.viewport!.dirty = false
        }
    }

    updateWindow(x: number, y: number) {
        const { start_col, end_col, start_row, end_row } = this.getWindow(x, y)
        const max_col = Math.min(end_col, this.mapx!.col_num - 1)
        const max_row = Math.min(end_row, this.mapx!.row_num - 1)

        for (let i = start_row; i <= max_row; i++) {
            for (let j = start_col; j <= max_col; j++) {
                const block_index = i * this.mapx!.col_num + j
                const block = this.mapx!.blocks[block_index]
                if (block_index >= this.mapx!.block_num)
                    continue
                if (!block.requested) {
                    this.mapx!.getJpeg(block_index)
                } else if (block.decoded && !block.loaded) {
                    const label = `block-x${j * 320}y${i * 240}`

                    if (this.blockContainer!.getChildByLabel(label, false))
                        continue

                    const texture = Texture.from({
                        resource: block.RGB,
                        width: 320,
                        height: 240,
                        alphaMode: 'no-premultiply-alpha'
                    })

                    const block_sprite = new Sprite(texture)
                    // const block_sprite = new Graphics();
                    // block_sprite.beginFill(0xFF0000);
                    // block_sprite.drawRect(0, 0, 320, 240);
                    // block_sprite.endFill();

                    block_sprite.label = label
                    block_sprite.position.x = j * 320
                    block_sprite.position.y = i * 240
                    block_sprite.zIndex = 0

                    this.blockContainer!.addChild(block_sprite)
                    block.loaded = true
                    // @ts-expect-error any
                    this.cull!.add(block_sprite, true)

                    this.pm.viewport!.dirty = true
                }

                for (let k = 0; k < block.ownMasks.length; k++) {
                    const maskIndex = block.ownMasks[k]
                    const mask = this.mapx!.masks[maskIndex]
                    if (!mask.requested) {
                        this.mapx!.getMask(maskIndex)
                    } else if (mask.RGBA && !mask.loaded) {
                        const label = `mask-x${mask.x}y${mask.y}w${mask.width}h${mask.height}`
                        if (this.shapeContainer!.getChildByLabel(label, false))
                            continue

                        const texture = Texture.from({
                            resource: mask.RGBA,
                            width: mask.width,
                            height: mask.height,
                            alphaMode: 'no-premultiply-alpha'
                        })
                        const mask_sprite = new Sprite(texture)
                        mask_sprite.label = label
                        mask_sprite.position.x = mask.x
                        mask_sprite.position.y = mask.y
                        mask_sprite.zIndex = mask.z
                        mask_sprite.eventMode = 'none'

                        // mask_sprite.blendMode = 'simple-over'

                        // let i = 0
                        // for (let x = 0; x <= mask.width; x += mask.sample_gap) {
                        //     const dot = new Graphics().circle(0, 0, 2).fill({ color: 0xFF0000 })
                        //     dot.x = mask.x + x
                        //     dot.y = mask.y + mask.sort_table[i]
                        //     i += 1
                        //     this.shapeContainer!.addChild(dot)
                        // }

                        this.shapeContainer!.addChild(mask_sprite)
                        mask.loaded = true
                        mask.RGBA = void 0
                        // @ts-expect-error any
                        this.cull!.add(mask_sprite, true)

                        this.pm.viewport!.dirty = true
                    }
                }
            }
        }
    }

    getWindow(x: number, y: number) {
        const innerWidth = window.innerWidth
        const innerHeight = window.innerHeight

        const halfWidth = Math.floor(innerWidth / 2)
        const halfHeight = Math.floor(innerHeight / 2)

        const left = Math.min(Math.max(x - halfWidth, 0), this.mapx!.width - innerWidth)
        const top = Math.min(Math.max(y - halfHeight, 0), this.mapx!.height - halfHeight)

        const start_col = Math.max(Math.floor(left / 320), 0)
        const window_cols = Math.ceil(innerWidth / 320)
        const end_col = Math.min(start_col + window_cols, this.mapx!.col_num)

        const start_row = Math.max(Math.floor(top / 240), 0)
        const window_rows = Math.ceil(innerHeight / 240)
        const end_row = Math.min(start_row + window_rows, this.mapx!.row_num)

        return { left, top, start_col, end_col, start_row, end_row }
    }
}

export async function getWorld(map: string, pm: PixiManager): Promise<World> {
    const w = new World(map, pm)
    await w.setup()
    return w
}
