import { AnimatedSprite, Sprite, Texture } from 'pixi.js'
import { WAS } from '~/lib/WAS'
import { WDFManager } from '~/managers/WDFManager'

const wdf_manager = WDFManager.getInstance()

export function useWAS(wdf: string, path_or_hash: string | number) {
    return wdf_manager.get(wdf, path_or_hash)
}

export async function getWAS(wdf: string, path_or_hash: string | number, direction_num = 1) {
    const was = await wdf_manager.get(wdf, path_or_hash)
    if (was instanceof WAS) {
        was.readFrames(undefined, direction_num)
        return was
    }
}

export function generateAnimation(was: WAS, direction_num = 1, duration = 100) {
    if (was instanceof WAS) {
        was.readFrames(undefined, direction_num, true, duration)
        const as_arr = []
        for (let i = 0; i < (direction_num || was.direction_num); i++) {
            const animated_sprite = new AnimatedSprite(was.frames[i], true)
            animated_sprite.play()
            animated_sprite.updateAnchor = true
            animated_sprite.visible = true
            as_arr.push(animated_sprite)
        }
        return as_arr
    }
}

export async function useShapeWAS(id: number, action: string) {
    return await wdf_manager.getShape(id, action)
}

export async function getShapeAnimation(id: number, action: string, direction_num = 1, duration = 100) {
    const was = await wdf_manager.getShape(id, action)
    return generateAnimation(was, direction_num, duration)
}

export async function getWASAnimation(wdf: string, path_or_hash: string | number, direction_num = 1, duration = 100) {
    const was = await wdf_manager.get(wdf, path_or_hash)
    return generateAnimation(was, direction_num, duration)
}

export async function getWASStatic(wdf: string, path_or_hash: string | number) {
    const item = await wdf_manager.get(wdf, path_or_hash)
    if (item instanceof WAS) {
        item.readFrames(undefined, 1, true)
        return new Sprite(item.frames[0][0].texture)
    } else if ('image' in item) {
        const texture = Texture.from({
            resource: item.image.data,
            width: item.image.width,
            height: item.image.height,
            alphaMode: 'no-premultiply-alpha'
        })
        return new Sprite(texture)
    }
}

export async function getAnimationOnce(wdf: string, hash_or_path: string | number) {
    const as_arr = await getWASAnimation(wdf, hash_or_path)
    if (as_arr) {
        const ani = as_arr[0]
        ani.loop = false
        ani.onComplete = () => {
            ani.stop()
            ani.destroy()
        }
        return ani
    }
}
