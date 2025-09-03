<template>
    <div class="fixed z-100 text-white">
        fps: {{ fps }}
    </div>

    <div v-if="!loaded" class="pointer-events-auto fixed z-2 h-100vh w-100vw bg-black">
        <div class="window relative top-25vh m-auto h-100px w-360px text-center">
            <div class="title-bar inactive">
                <img src="/xy2.ico" class="h-16px w-16px">
                {{ settings.title }}
                <div class="title-bar-controls">
                    <button aria-label="Close" />
                </div>
            </div>
            <div v-if="!needToLoadAutomatically" mt-30px>
                正在进入
            </div>
            <div v-else mt-20px>
                <p mt-20px>
                    由于浏览器限制, 请手动选择{{ settings.title }}官方目录
                </p>
                <button mt-10px @click="rm.loadManually()">
                    选择
                </button>
            </div>
        </div>
    </div>
    <div v-else class="z-1">
        <XCursor />
        <div id="ui" ref="ui" class="fixed z-1 h-full w-full text-white">
            <component :is="components[sceneState.currentScene]" :key="sceneState.currentScene + sceneState.map" />
        </div>
    </div>
</template>

<script setup lang="ts">
import type { PixiManager } from './managers/PixiManager'
import type { ResourceManager } from '~/managers/ResourceManager'
import { useFps } from '@vueuse/core'
import { computed, ref } from 'vue'
import { usePixiManager, useResourceManager } from '~/composables/useManagers'
import { components } from '~/scenes'
import { settings } from '~/settings'

const rm: ResourceManager = useResourceManager()
const pm: PixiManager = usePixiManager()

const sceneState = pm.sceneState

const fps = useFps()

const loaded = computed(() => rm.loaded.value)
const needToLoadAutomatically = computed(() => rm.needToLoadAutomatically.value)
const ui = ref()
</script>

<style scoped>
@import '98.css';
</style>
