<script name="XSelect" lang="ts" setup>
const { ui_prefer } = useUI()

const hover = ref(false)
</script>

<template>
    <span box-border h-52px w-52px>
        <XStatic
            v-if="hover"
            wdf="gires2.wdf"
            path-hash="dialog/high_light_frame.tcp"
            pointer-events-none absolute z-10 ml-1px mt-1px
        />
        <XStatic
            wdf="gires4.wdf"
            :path-hash="`${ui_prefer}/元件按钮/物品栏-格子.tcp`"
            @mouseenter="hover = true"
            @mouseleave="hover = false"
        />
    </span>
</template>
