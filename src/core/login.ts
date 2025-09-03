import type { Entity } from '~/ecs/entity/Entity'
import type { PixiManager } from '~/managers/PixiManager'
import { Viewport } from 'pixi-viewport'
import LoginResConf from '~/data/path/login'
import hydrate from '~/ecs/utils/hydrate'

export class Login {
    pm: PixiManager

    scene: string

    unWatchWidth?: any

    unWatchHeight?: any

    entities: Record<string, Entity> = {}

    constructor(scene: string, pm: PixiManager) {
        this.pm = pm
        this.scene = scene

        const { width, height } = useWindowSize()

        this.pm.viewport = new Viewport({
            screenHeight: height.value,
            screenWidth: width.value,
            events: this.pm.app.renderer.events
        })

        this.pm.viewport!.worldHeight = 640
        this.pm.viewport!.worldWidth = 480

        this.pm.viewport!.resize()

        this.pm.app.stage.addChild(this.pm.viewport)

        const x = computed(() => Math.max((width.value - 640) / 2, 0))
        const y = computed(() => Math.max((height.value - 480) / 2, 0))

        this.unWatchWidth = watch(width, () => this.pm.viewport!.x = x.value, { immediate: true })
        this.unWatchHeight = watch(height, () => this.pm.viewport!.y = y.value, { immediate: true })
    }

    async setup() {
        const conf = LoginResConf[this.scene as 'Start' | 'Login' | 'Note' | 'Create' | 'Select'][useUI().ui_prefer]
        const res = {
            ...conf.animation,
            ...conf.static
        }
        for (const key in res) {
            const item = res[key]

            this.entities[key] = await hydrate({
                Sprite: { wdf: item.wdf, pathHash: item.was_hash },
                Position: { x: item.x, y: item.y, z: item.z }
            }) as Entity

            this.pm.viewport!.addChild(this.entities[key].call('sprite'))
        }
    }

    destroy() {
        this.unWatchWidth!()
        this.unWatchHeight!()

        for (const key in this.entities) {
            this.entities[key].destroy()
        }
    }
}

export async function getLogin(scene: string, pm: PixiManager): Promise<Login> {
    const l = new Login(scene, pm)
    await l.setup()
    return l
}
