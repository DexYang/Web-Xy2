<script name="XEmote" lang="ts" setup>
import { inject } from 'vue'
import { EMOTE_PATH_KEY, EMOTE_WDF_KEY } from '../core/richText'
import XAnimation from './XAnimation.vue'

const props = defineProps({
    num: {
        type: Number,
        required: true
    }
})

const emote_wdf = inject<string>(EMOTE_WDF_KEY, 'gires.wdf')
const emote_path = inject<string>(EMOTE_PATH_KEY, `EMOTE/${props.num}.tca`)
</script>

<template>
    <XAnimation :wdf="emote_wdf" :path-hash="emote_path" />
</template>
