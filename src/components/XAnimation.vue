<script name="XAnimation" lang="ts" setup>
import { useLoad } from '~/composables/useLoad'

const props = defineProps({
    wdf: {
        type: String,
        required: true
    },
    pathHash: {
        type: String,
        required: true
    }
})

const { normal } = useLoad(props, true)
</script>

<template>
    <img :src="normal._url">
</template>
