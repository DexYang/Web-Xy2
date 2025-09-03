<script setup lang='ts'>
import type { PixiManager } from '~/managers/PixiManager'

const pm: PixiManager = usePixiManager()

const sceneState = pm.sceneState

const { width, height } = useWindowSize()

const x = computed(() => Math.max((width.value - 640) / 2, 0))
const y = computed(() => Math.max((height.value - 480) / 2, 0))

const loaded = ref(false)

watch(() => sceneState.value.loaded, (newVal) => {
    if (newVal) {
        loaded.value = true
    }
})
</script>

<template>
    <div
        v-if="sceneState.loaded || loaded"
        fixed
        :style="{ left: `${x}px`, top: `${y}px` }">
        <slot name="ui" />
    </div>
</template>
