<script setup lang="ts">
import { useElementVisibility } from '@vueuse/core'
import { AnimatedSprite, Application, ColorMatrixFilter } from 'pixi.js'
import { ref, watch } from 'vue'
import { WAS } from '~/lib/WAS'

const props = defineProps({
    charId: {
        type: Number,
        default: 0
    },
    action: {
        type: String,
        default: ''
    },
    color: {
        type: String,
        default: ''
    }
})

const canvas_view = ref(null)
const targetIsVisible = useElementVisibility(canvas_view)

watch(() => targetIsVisible.value, async (value: boolean) => {
    value ? await open() : close()
})
watch(() => props.charId, async () => {
    await open()
})
watch(() => props.action, async () => {
    await open()
})
watch(() => props.color, () => {
    colorChange()
})

let app: Application | null = null

async function create() {
    const canvas = document.getElementById('canvas_view') as HTMLCanvasElement

    if (app === null) {
        app = new Application()
        await app.init({
            canvas,
            backgroundAlpha: 0,
            width: 200,
            height: 200,
            useBackBuffer: true
        })
    }
    app.start()
    return app
}

function addChild(ani: AnimatedSprite) {
    if (app !== null) {
        app.stage.removeChildren()
        app.stage.addChild(ani)
    }
}

const colorMatrix = new ColorMatrixFilter()

function colorChange() {
    colorMatrix.reset()
    if (props.color !== '') {
        colorMatrix.tint(props.color, false)
    }
}

async function open() {
    const was = await useShapeWAS(props.charId, props.action)
    if (was instanceof WAS) {
        // for (let j = 0; j < 64; j++) {
        //     was.pal[j * 4 + 0] = 255
        //     was.pal[j * 4 + 1] = 255
        //     was.pal[j * 4 + 2] = 255
        // }
        // for (let j = 64; j < 128; j++) {
        //     was.pal[j * 4 + 0] = 255
        //     was.pal[j * 4 + 1] = 255
        //     was.pal[j * 4 + 2] = 255
        // }
        // for (let j = 128; j < 192; j++) {
        //     was.pal[j * 4 + 0] = 255
        //     was.pal[j * 4 + 1] = 255
        //     was.pal[j * 4 + 2] = 255
        // }
        // for (let j = 192; j < 256; j++) {
        //     was.pal[j * 4 + 0] = 255
        //     was.pal[j * 4 + 1] = 255
        //     was.pal[j * 4 + 2] = 255
        // }
        was.readFrames(was.pal, 1, true, 80)
        const animated_sprite = new AnimatedSprite(was.frames[0], true)

        animated_sprite.updateAnchor = true
        animated_sprite.visible = true

        animated_sprite.position = { x: 80, y: 150 }

        await create()
        addChild(animated_sprite)

        animated_sprite.filters = [colorMatrix]
        colorChange()

        animated_sprite.play()
    }
}

function close() {
    app !== null && app.stop()
}

defineExpose({ open, close })
</script>

<template>
    <canvas
        id="canvas_view"
        ref="canvas_view"
        pointer-events-none />
</template>
