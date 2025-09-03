<script setup lang="ts">
const props = defineProps({
    text: {
        type: String,
        default: ''
    },
    width: {
        type: String,
        default: ''
    }
})

const { ui_prefer, ui_flag } = useUI()

const wdf = ref('')
const path_hash = ref('')
const offset = ref('')

watch(
    () => props.text,
    () => {
        offset.value = ''
        if (props.text.length <= 2) {
            if (ui_prefer === '经典红木') {
                wdf.value = 'gires2.wdf'
                path_hash.value = 'button/button.tcp'
            } else {
                wdf.value = 'gires4.wdf'
                path_hash.value = '水墨书卷/元件按钮/按钮.tcp'
            }
        } else if (props.text.length <= 4) {
            if (ui_prefer === '经典红木') {
                wdf.value = 'gires2.wdf'
                path_hash.value = 'button/longbtn.tcp'
            } else {
                wdf.value = 'gires3.wdf'
                path_hash.value = 'button/longbtn.tcp'
                offset.value = '20%'
            }
        } else {
            if (ui_prefer === '经典红木') {
                wdf.value = 'gires2.wdf'
                path_hash.value = 'button/longlongbtn.tca'
            } else {
                wdf.value = 'gires3.wdf'
                path_hash.value = 'button/longlongbtn.tcp'
                offset.value = '25%'
            }
        }
    },
    {
        immediate: true
    }
)
</script>

<template>
    <XButton
        v-click
        :width="width"
        :wdf="wdf"
        :path-hash="path_hash"
        :class="`relative font-bold text-4 font-隶书 text-left ${ui_flag ? 'text-gold' : 'text-black'}`">
        <span :class="`${offset ? `absolute left-${offset} top-0` : ''}`">{{ text }}</span>
    </XButton>
</template>
