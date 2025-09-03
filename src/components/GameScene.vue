<script setup lang='ts'>
import type { PixiManager } from '~/managers/PixiManager'

const pm: PixiManager = usePixiManager()

const sceneState = pm.sceneState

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
        h-100vh
        w-100vw>
        <slot name="ui" />
    </div>
</template>
