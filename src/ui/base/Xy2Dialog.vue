<script setup lang="ts">
const visible = defineModel<boolean>('visible', { required: true })

const { ui_prefer, ui_flag } = useUI()
</script>

<template>
    <XDialog
        v-model:visible="visible"
        :width="534">
        <div>
            <XStatic
                wdf="gires4.wdf"
                :path-hash="`${ui_prefer}/窗口底图/小对话框.tcp`"
                :class="`absolute pointer-events-none box-border p-2 ${ui_flag ? 'z--1' : 'z-0'}`" />

            <div :class="`text-5 font-隶书 ${ui_flag ? 'text-gold' : 'text-black'}`">
                <slot />
            </div>
        </div>
    </XDialog>
</template>
