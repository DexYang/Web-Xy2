<script setup lang="ts">
const props = defineProps({
    path: {
        type: String,
        default: ''
    }
})

const { ui_prefer } = useUI()
</script>

<template>
    <XButton
        v-click
        wdf="gires4.wdf"
        :path-hash="`${ui_prefer}/${props.path}`" />
</template>
