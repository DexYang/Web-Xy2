<script name="XCursor" lang="ts" setup>
import { useMouse } from '@vueuse/core'
import { computed, inject, onBeforeMount, ref } from 'vue'
import { BlobManager } from '~/managers/BlobManager'
import { useGlobalState } from '~/states/global'

const { cursor } = useGlobalState()

const res: Record<string, Array<string>> = inject('__CURSOR_RES__', {
    default: ['gires.wdf', 'cursor/a.tca'],
    pointer: ['gires.wdf', 'cursor/c.tca'],
    input: ['gires.wdf', 'cursor/b.tca'],
    chat: ['gires.wdf', 'cursor/chat.tcp'],
    disabled: ['gires.wdf', 'cursor/d.tca'],
    give: ['gires.wdf', 'cursor/m.tca'],
    trade: ['gires.wdf', 'cursor/i.tca'],
    friend: ['gires.wdf', 'cursor/g.tca'],
    magic: ['gires.wdf', 'cursor/k.tca'],
    attack: ['gires.wdf', 'cursor/o.tca'],
    protect: ['gires.wdf', 'cursor/q.tca'],
    capture: ['gires.wdf', 'cursor/s.tca']
})

interface ICursorInfo {
    url: string
    x: number
    y: number
}

const { x, y } = useMouse()

const bm = BlobManager.getInstance()
const cursorRef = ref<Record<string, ICursorInfo>>({})
const loaded = ref(false)

onBeforeMount(async () => {
    if (loaded.value)
        return
    for (const key in res) {
        const data: any = await bm.get(res[key][0], res[key][1], true)

        if (data && data.pics && data.pics[0]) {
            cursorRef.value[key] = {
                url: data.pics[0].url,
                x: data.x,
                y: data.y
            }
        }
    }
    loaded.value = true
})

const _x = computed(() => `${x.value}px`)
const _y = computed(() => `${y.value}px`)
</script>

<template>
    <Teleport to="body">
        <img
            v-if="loaded"
            :src="(cursorRef[cursor] || cursorRef.default).url"
            class="cursor">
    </Teleport>
</template>

<style scoped>
.cursor {
    position: absolute;
    pointer-events: none;
    z-index: 10000;
    left: v-bind(_x);
    top: v-bind(_y);
}
</style>
