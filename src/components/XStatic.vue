<script name="XStatic" lang="ts" setup>
import { useLoad } from '~/composables/useLoad'

const props = defineProps({
    wdf: {
        type: String,
        required: true
    },
    pathHash: {
        type: String,
        required: true
    },
    releasable: {
        type: Boolean,
        default: false
    }
})

const { normal } = useLoad(props)
</script>

<template>
    <img :src="normal._url" style="object-fit: 'cover'">
</template>
