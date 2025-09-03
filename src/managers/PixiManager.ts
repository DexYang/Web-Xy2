import type { Viewport } from 'pixi-viewport'
import type { Container } from 'pixi.js'
import type { Ref } from 'vue'
import type { Login } from '~/core/login'
import type { World } from '~/core/world'
import type { Entity } from '~/ecs/entity/Entity'
import { gsap } from 'gsap'
import { PixiPlugin } from 'gsap/PixiPlugin'
import { Application } from 'pixi.js'
import { nextTick, ref } from 'vue'
import { getLogin } from '~/core/login'
import { getWorld } from '~/core/world'
import 'pixi.js/advanced-blend-modes'

gsap.registerPlugin(PixiPlugin)

interface IScenesState {
    currentScene: string
    map?: string

    loaded: boolean

    battle: boolean
}

export class PixiManager {
    private static instance: PixiManager

    sceneState: Ref<IScenesState>

    app: Application

    viewport: Viewport | undefined

    world?: World

    login?: Login

    constructor() {
        this.app = new Application()
        this.sceneState = ref({
            currentScene: 'Start',
            loaded: false,
            key: '',
            battle: false
        })
    }

    async setup(canvas?: HTMLCanvasElement) {
        await this.app.init({
            canvas,
            background: '#000',
            resizeTo: window,
            useBackBuffer: true
        })
        this.app.ticker.minFPS = 60
        this.app.ticker.maxFPS = 60

        this.switchScene('Start')
    }

    async rollup() {
        const oldViewport = this.viewport
        const oldWorld = this.world
        const oldLogin = this.login

        if (oldViewport) {
            oldViewport.zIndex = 10000
            if (oldLogin) {
                await gsap.to(oldViewport, { y: -window.innerHeight }).duration(1)
                oldLogin.destroy()
            }
            if (oldWorld) {
                oldWorld.destroy()
            }
            oldViewport.destroy()
        }
    }

    async switchScene(scene: string, map?: string) {
        this.sceneState.value.currentScene = scene
        this.sceneState.value.map = map
        this.sceneState.value.loaded = false

        this.rollup()

        if (scene === 'World') {
            this.world = await getWorld(map!, this)
        } else {
            this.login = await getLogin(scene, this)
        }

        nextTick(() => this.sceneState.value.loaded = true)
    }

    calcZ(x: number, y: number) {
        let z = y

        if (this.world!.mapx) {
            const block_index = Math.floor(y / 240) * this.world!.mapx.col_num + Math.floor(x / 320)
            const ownMasks = this.world!.mapx.blocks[block_index].ownMasks

            for (let i = 0; i < ownMasks.length; i++) {
                const mask = this.world!.mapx.masks[ownMasks[i]]
                if (mask.calc_sort_z(x, y))
                    z = Math.max(z, mask.z + 2)
            }
        }

        return z
    }

    addShape(map: string, target: Entity) {
        this.world && this.world.map === map && this.world.addShape(target)
    }

    follow(map: string, target: Container) {
        this.world && this.world.map === map && this.world.follow(target)
    }

    public static getInstance() {
        if (!PixiManager.instance) {
            PixiManager.instance = new PixiManager()
            const canvas = document.getElementById('canvas')
            PixiManager.instance.setup(canvas as HTMLCanvasElement)
        }
        return PixiManager.instance
    }
}

export function getPixiManager() {
    const pixiManager = PixiManager.getInstance()

    return pixiManager
}

export default {
    install: async (app: any) => {
        const pm = await getPixiManager()
        // @ts-expect-error any
        globalThis.__PIXI_MANAGER__ = pm
        app.provide('__PIXI_MANAGER__', pm)
        // @ts-expect-error any
        globalThis.__PIXI_APP__ = pm.app
        app.provide('__PIXI_APP__', pm.app)
    }
}
