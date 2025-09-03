<script setup lang="ts">
defineProps({
    label: {
        type: String,
        default: ''
    },
    labelClass: {
        type: String,
        default: ''
    },
    width: {
        type: Number,
        default: 150
    },
    height: {
        type: Number,
        default: 30
    },
    readonly: {
        type: Boolean,
        default: false
    }
})
const value = defineModel<string>({ required: true })

const { ui_prefer } = useUI()
</script>

<template>
    <div>
        <span v-if="!$slots.label" :class="labelClass">{{ label }}</span>
        <slot name="label" />

        <XInput
            v-model="value"
            inline-block
            wdf="gires4.wdf"
            :readonly="readonly"
            :path-hash="`${ui_prefer}/元件按钮/多行文本框.tcp`"
            :margin-top="0"
            :margin-left="2"
            :slice="4"
            :style="{ width: `${width}px`, height: `${height}px` }"
        />
    </div>
</template>
