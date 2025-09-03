<script name="XSlice" lang="ts" setup>
import { useLoad } from '~/composables/useLoad'

const props = defineProps({
    wdf: {
        type: String,
        default: ''
    },
    pathHash: {
        type: String,
        default: ''
    },
    slice: {
        type: [Number, Array<number>],
        default: 20
    }
})

const { normal } = useLoad(props)

const borderWidth = computed(() => typeof props.slice === 'number' ? `${props.slice}px` : '')
const borderImageSlice = computed(() => typeof props.slice === 'number' ? props.slice : props.slice.join(' '))
const borderImageWidth = computed(() => typeof props.slice === 'number' ? '' : `${props.slice.join('px ')}px`)
</script>

<template>
    <div :class="{ 'x-slice': wdf && pathHash }">
        <slot />
    </div>
</template>

<style scoped>
.x-slice {
    text-align: left;
    box-sizing: border-box;
    border-image: v-bind('normal.url');
    border-width: v-bind('borderWidth');
    border-style: solid;
    border-image-slice: v-bind('borderImageSlice') fill;
    border-image-width: v-bind('borderImageWidth');
    border-image-repeat: round;
    /* border-image-slice: v-bind('margin.top') v-bind('margin.right')
        v-bind('margin.bottom') v-bind('margin.left') fill; */
    /* border-image-width: v-bind('`${margin.top}px`')
        v-bind('`${margin.right}px`') v-bind('`${margin.bottom}px`')
        v-bind('`${margin.left}px`'); */
}
</style>
