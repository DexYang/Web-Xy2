import type { SpriteComponent } from '../component/SpriteComponent'
import type { Entity } from '../entity/Entity'
import { AnimatedSprite, Sprite, Texture } from 'pixi.js'
import { WAS } from '~/lib/WAS'
import { System } from './System'

export default class SpriteSystem extends System {
    tag = 'SpriteSystem'

    requirements = ['Sprite', 'Position']

    noUpdate = true

    hookedMethod = {
        sprite(this: Entity): Sprite {
            return (this.c('Sprite') as SpriteComponent).sprite!
        }
    }

    async mount(_entity: Entity) {
        super.mount(_entity)

        const sc = _entity.c('Sprite') as SpriteComponent

        const wdf = _entity.c('Sprite', 'wdf') as string
        const pathHash = _entity.c('Sprite', 'pathHash') as string

        const x = _entity.c('Position', 'x') as number
        const y = _entity.c('Position', 'y') as number
        const z = _entity.c('Position', 'z') as number

        const item = await useWAS(wdf, pathHash)

        if (item instanceof WAS) {
            item.readFrames(undefined, 1, true, 100)
            if (item.frame_num === 1) {
                sc.sprite = new Sprite(item.frames[0][0].texture)
            } else {
                const ani = new AnimatedSprite(item.frames[0], true)
                ani.play()
                ani.updateAnchor = true
                ani.visible = true
                sc.sprite = ani
            }
            sc.sprite.label = wdf + pathHash
            sc.sprite.x = x
            sc.sprite.y = y
            sc.sprite.zIndex = z !== undefined ? z : y
        } else if ('image' in item) {
            const image = item.image as any
            const texture = Texture.from({
                resource: image.data,
                width: image.width,
                height: image.height,
                alphaMode: 'no-premultiply-alpha'
            })
            sc.sprite = new Sprite(texture)
            sc.sprite.label = wdf + pathHash
            sc.sprite.x = x
            sc.sprite.y = y
            sc.sprite.zIndex = z !== undefined ? z : y
        }
    }

    unmount(_entity: Entity): void {
        super.unmount(_entity)

        const sc = _entity.c('Sprite') as SpriteComponent
        sc.sprite!.destroy()
    }
}
