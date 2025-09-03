<script name="XInput" lang="ts" setup>
const props = defineProps({
    modelValue: {
        type: String,
        default: ''
    },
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
    },

    innerClass: {
        type: String,
        default: ''
    },
    color: {
        type: String,
        default: '#FFFFFF'
    },
    font: {
        type: String,
        default: '0.8rem sans-serif'
    },
    readonly: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits<{
    (eventName: 'update:modelValue', value: string): void
    (eventName: 'change' | 'input', value: string): void
}>()

const nativeValue = computed({
    set: val => emit('update:modelValue', val),
    get: () => props.modelValue
})
</script>

<template>
    <XSlice :wdf="wdf" :path-hash="pathHash" :slice="slice" class="pointer-events-auto text-left">
        <slot name="prefix" />
        <div v-if="$slots.default" class="x-input__inner">
            <slot />
        </div>
        <input
            v-else
            v-model="nativeValue"
            v-hover:input
            :readonly="readonly"
            :class="innerClass"
            class="x-input__inner"
            @change="emit('change', nativeValue)"
            @input="emit('input', nativeValue)">
    </XSlice>
</template>

<style scoped>
.x-input__inner {
    width: 100%;
    height: 100%;
    background: transparent;
    border: 0;
    outline-width: 0;
    font: v-bind('props.font');
    color: v-bind('props.color');
}
</style>
