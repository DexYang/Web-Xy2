<script lang="ts" setup>
import type { Entity } from '~/ecs/entity/Entity'
import hydrate from '~/ecs/utils/hydrate'
import { useGlobalState } from '~/states/global'

const { battleVisible } = useGlobalState()

const map = usePrimary('Movement')?.value.map

let world: Entity | undefined
const loaded = ref(false)

const canvas_battle = ref(null)

const canvas = document.getElementById('canvas') as HTMLCanvasElement

async function open() {
    world = await hydrate({
        Battle: { map }
    }) as Entity
    loaded.value = true
    canvas.style.pointerEvents = 'none'
    canvas.style.filter = 'blur(5px)'
}

async function close() {
    world?.destroy()
    loaded.value = false
    canvas.style.pointerEvents = 'auto'
    canvas.style.filter = ''
}
</script>

<template>
    <XDialog
        :visible="battleVisible"
        :modal="true"
        :width="640"
        :height="480"
        :right-close="false"
        :close-on-press-escape="false"
        modal-class="z-0!"
        @open="open"
        @close="close">
        <canvas
            id="canvas_battle"
            ref="canvas_battle"
            pointer-events-none />
    </XDialog>
</template>
~/states/global
