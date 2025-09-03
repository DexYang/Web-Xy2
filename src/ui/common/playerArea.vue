<script lang="ts" setup>
import { computed, ref } from 'vue'
import conf from '~/data/path/ui/world'

import PlayerProperties from '~/ui/dialog/人物属性.vue'

const { ui_prefer } = useUI()

const res = conf[ui_prefer]

const dialogsState = ref({
    playerPropertiesVisible: false
})

const primaryCharacter = usePrimary("Character")
const primaryAttribute = usePrimary("Attribute")
const primaryPlayer = usePrimary("Player")

const 人经验 = computed(() => {
    const 经验 = primaryPlayer?.value.经验
    return 经验[0] / 经验[1] * 100
})
const 人血 = computed(() => {
    const 气血 = primaryAttribute?.value.气血
    return 气血[0] / 气血[1] * 100
})
const 人法 = computed(() => {
    const 法力 = primaryAttribute?.value.法力
    return 法力[0] / 法力[1] * 100
})
const photo_path = computed(() => `facesmall/${primaryCharacter?.value.charId}.tga`)
</script>

<template>
    <div fixed right-0 top-0>
        <XButton
            :key="photo_path"
            v-click
            wdf="photo.wdf"
            :path-hash="photo_path"
            absolute
            left-2px
            top-2px
            @click="dialogsState.playerPropertiesVisible = true" />

        <XStatic
            :wdf="res.static.人面板.wdf"
            :path-hash="res.static.人面板.was_hash" />
    </div>
    <div fixed right-0 top-0>
        <XProgress
            mt-3px
            :value="人经验"
            :wdf="res.state.人经验.wdf"
            :path-hash="res.state.人经验.was_hash" />

        <XProgress
            mt-1px
            :value="人血"
            :wdf="res.state.人血.wdf"
            :path-hash="res.state.人血.was_hash" />

        <XProgress
            mt-1px
            :value="人法"
            :wdf="res.state.人法.wdf"
            :path-hash="res.state.人法.was_hash" />
    </div>

    <PlayerProperties v-model:visible="dialogsState.playerPropertiesVisible" />
</template>
