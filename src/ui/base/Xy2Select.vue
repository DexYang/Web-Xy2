<script name="XSelect" lang="ts" setup>
import { useLoad } from '~/composables/useLoad'

const props = defineProps({
    width: {
        type: Number,
        default: 140
    },
    height: {
        type: Number,
        default: 160
    }
})

const { ui_prefer } = useUI()

const { normal: thumb } = useLoad({ wdf: 'gires4.wdf', pathHash: `${ui_prefer}/元件按钮/竖滚动块.tcp` })
const { normal: bar } = useLoad({ wdf: 'gires4.wdf', pathHash: `${ui_prefer}/元件按钮/竖滚动条.tcp` })
const { normal: wrap } = useLoad({ wdf: 'gires4.wdf', pathHash: `${ui_prefer}/元件按钮/列表框底图.tcp` })
</script>

<template>
    <el-scrollbar
        noresize
        wrap-class="xy2-select-wrap"
        view-class="xy2-select-view"
        :height="`${props.height}px`"
        :style="{ width: `${props.width}px` }">
        <slot />
    </el-scrollbar>
</template>

<style>
.xy2-select-wrap {
    border-image: v-bind('wrap.url');
    border-image-slice: 10 fill;
    border-image-width: 10px;
    border-image-repeat: repeat;
}

.xy2-select-view {
    margin-left: 4px;
}

.el-scrollbar__bar {
    right: 0px !important;
    border-image: v-bind('bar.url');
    border-image-slice: 5 fill;
    border-image-width: 5px;
    width: v-bind('bar.w') !important;
}

.el-scrollbar__bar.is-horizontal {
    display: none;
}

.el-scrollbar__thumb {
    background: v-bind('thumb.url');
    width: v-bind('thumb.w') !important;
    opacity: 1;
    margin: auto;
}
</style>
