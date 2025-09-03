<script name="XLink" lang="ts" setup>
const props = defineProps({
    disabled: {
        type: Boolean,
        default: false
    },
    color: {
        type: String,
        default: '#00FF00'
    },
    hoverColor: {
        type: String,
        default: '#FFFF00'
    },
    activeColor: {
        type: String,
        default: '#FF0000'
    },
    font: {
        type: String,
        default: '0.8rem "Fira Sans", sans-serif'
    }
})

const emit = defineEmits<{ (eventName: 'click', event: MouseEvent): void }>()

function handleClick(event: MouseEvent) {
    mousedown()
    !props.disabled && emit('click', event)
}
</script>

<template>
    <a
        class="x-link pointer-events-auto"
        :class="{ enabled: !props.disabled, disabled: props.disabled }"
        :disabled="props.disabled"
        @click="handleClick">
        <slot />
    </a>
</template>

<style scoped>
.x-link {
    font: v-bind('props.font');
}
.enabled {
    color: v-bind('props.color');
    cursor: pointer;
}
.enabled:hover {
    color: v-bind('props.hoverColor');
    text-decoration-line: underline;
}
.enabled:active {
    color: v-bind('props.activeColor');
    text-decoration-line: underline;
}
.disabled {
    color: #505050;
    cursor: not-allowed;
}
</style>
