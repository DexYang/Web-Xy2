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
    value: {
        type: [String, Number],
        default: undefined
    },
    width: {
        type: Number,
        default: 150
    },
    height: {
        type: Number,
        default: 25
    },
    readonly: {
        type: Boolean,
        default: false
    }
})

const { ui_prefer } = useUI()
</script>

<template>
    <div>
        <span v-if="!$slots.label" :class="labelClass">{{ label }}</span>
        <slot name="label" />

        <XInput
            inline-block
            wdf="gires4.wdf"
            vertical-mid
            :path-hash="`${ui_prefer}/元件按钮/多行文本框.tcp`"
            :slice="4"
            :style="{ width: `${width}px`, height: `${height}px` }">
            <span v-if="!$slots.default" class="inline-block">
                {{ value }}
            </span>
            <span v-else class="relative inline-block">
                <slot />
            </span>
        </XInput>
    </div>
</template>
