<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
    width: {
        type: Number,
        default: 300
    },
    height: {
        type: Number,
        default: 300
    }
})
const visible = defineModel<boolean>('visible', { required: true })

const { ui_prefer, ui_flag } = useUI()

const width_px = computed(() => `${props.width}px`)
const height_px = computed(() => `${props.height}px`)
</script>

<template>
    <XDialog
        v-model:visible="visible"
        :right-close="false"
        :width="width_px">
        <div :style="{ width: width_px, height: height_px }">
            <XSlice
                wdf="gires4.wdf"
                :path-hash="`${ui_prefer}/窗口底图/普通界面底.tcp`"
                :class="`absolute pointer-events-none ${ui_flag ? 'z-0' : 'z--1'}`"
                :slice="105"
                h-full w-full />

            <XStatic
                wdf="gires4.wdf"
                :path-hash="`${ui_prefer}/窗口底图/普通界面花.tcp`"
                :class="`absolute pointer-events-none box-border p-2 ${ui_flag ? 'z--1' : 'z-0'}`"
                :style="{ width: width_px, height: height_px } " />

            <XButton
                wdf="gires4.wdf"
                :path-hash="`${ui_prefer}/窗口底图/关闭按钮.tcp`"
                class="absolute right-2px z-1"
                @click="visible = false" />

            <div :class="`text-5 font-隶书 ${ui_flag ? 'text-gold' : 'text-black'}`">
                <slot />
            </div>
        </div>
    </XDialog>
</template>
