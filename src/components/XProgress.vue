<script name="XProgress" lang="ts" setup>
import { useLoad } from '~/composables/useLoad'

const props = defineProps({
    value: {
        type: Number,
        required: true
    },
    wdf: {
        type: String,
        required: true
    },
    pathHash: {
        type: String,
        required: true
    },
    disabled: {
        type: Boolean,
        default: false
    },
    releasable: {
        type: Boolean,
        default: false
    }
})

const { normal } = useLoad(props)
</script>

<template>
    <div class="x-progress">
        <div class="x-progress__inner" :disabled="props.disabled">
            <slot />
        </div>
    </div>
</template>

<style scoped>
.x-progress {
    background: transparent;
    width: v-bind('normal.wpx');
    height: v-bind('normal.hpx');
}
.x-progress__inner {
    background: v-bind('normal.url');
    width: v-bind('`${Math.min(100, props.value)}%`');
    height: 100%;
}
.x-progress__inner:disabled {
    filter: grayscale(100%);
}
</style>
