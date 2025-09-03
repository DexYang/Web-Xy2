<script name="XButton" lang="ts" setup>
import { useLoad } from '~/composables/useLoad'
import { useGlobalState } from '~/states/global'

const props = defineProps({
    wdf: {
        type: String,
        default: ''
    },
    pathHash: {
        type: String,
        default: ''
    },
    disabled: {
        type: Boolean,
        default: false
    },
    releasable: {
        type: Boolean,
        default: false
    },
    width: {
        type: String,
        default: ''
    }
})

const { normal, active, hover, onePic } = useLoad(props)

const { setCursor } = useGlobalState()

onBeforeUnmount(() => setCursor('default'))
</script>

<template>
    <button
        v-hover
        :class="`x-button pointer-events-auto ${onePic ? 'x-button__onePic' : ''}`"
        v-bind="$attrs"
        :disabled="props.disabled">
        <div class="x-button__text">
            <slot />
        </div>
    </button>
</template>

<style scoped>
.x-button {
    text-align: center;
    border: 0;
    background: v-bind('normal.url');
    width: v-bind('width || normal.wpx');
    background-repeat: no-repeat;
    background-size: 100% 100%;
    height: v-bind('normal.hpx');
}

.x-button:hover {
    text-align: center;
    background: v-bind('hover.url');
    background-repeat: no-repeat;
    background-size: 100% 100%;
    width: v-bind('width || hover.wpx');
    height: v-bind('hover.hpx');
}
.x-button:active {
    text-align: center;
    background: v-bind('active.url');
    background-repeat: no-repeat;
    background-size: 100% 100%;
    width: v-bind('width || active.wpx');
    height: v-bind('active.hpx');
}

.x-button__onePic:active {
    transform: translate(1px, 1px);
}

.x-button__text {
    line-height: v-bind('active.hpx');
}
.x-button__text:active {
    transform: translate(1px, 1px);
}

.x-button:disabled {
    filter: grayscale(100%);
    background: v-bind('normal.url');
    background-repeat: no-repeat;
    background-size: 100% 100%;
    width: v-bind('width || normal.wpx');
    height: v-bind('normal.hpx');
}
</style>
