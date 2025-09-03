<script name="XDialog" lang="ts" setup>
import { ElDialog } from 'element-plus'

const props = defineProps({
    rightClose: {
        type: Boolean,
        default: true
    }
})

const visible = defineModel<boolean>('visible', { required: true })

function rightClick() {
    if (props.rightClose)
        visible.value = false
}
</script>

<template>
    <ElDialog
        v-model="visible"
        v-bind="$attrs"
        :modal="false"
        :show-close="false"
        :close-on-click-modal="false"
        draggable
        modal-class="pointer-events-none"
        class="x-dialog pointer-events-auto"
        @contextmenu="rightClick()">
        <template #header>
            <slot />
        </template>
    </ElDialog>
</template>

<style>
.x-dialog {
    background: transparent !important;
    padding: 0 !important;

    .el-dialog__body {
        padding: 0;
    }

    .el-dialog__header {
        padding: 0;
    }
}
</style>
