<script name="XSelect" lang="ts" setup>
import Xy2SimpleButton from './Xy2SimpleButton.vue'

const props = defineProps({
    where: {
        type: String,
        default: '包裹'
    },
    user: {
        type: Object,
        required: true
    }
})

const { primary } = useAccount()

const { ui_prefer } = useUI()

const bag: { [key: number]: string } = {
    1: '一',
    2: '二',
    3: '三',
    4: '四',
    5: '任务'
}

const drawer = ref(1)
const hover = ref(-1)
const selected = ref(-1)

function switchDrawer(_drawer: number) {
    drawer.value = _drawer
    selected.value = -1
}

const inventoryRef = ref()

const drawers = computed(() => primary.value.c('Inventory').properties.value[props.where])

const inventory = computed(() => drawers.value[bag[drawer.value]])

function onUse(i?: number) {
    if (i || (selected.value !== -1 && inventory.value[selected.value]))
        primary.value.call('useItem', props.user, props.where, bag[drawer.value], i || selected.value)
}

let dragImage = null
let dragIndex = 0

function onDragStart(e: DragEvent, i: number) {
    dragImage = (e.target as any).cloneNode(true)
    dragImage.style.opacity = 1
    dragImage.style['background-color'] = 'rgba(255, 255, 255, 0.1)'
    dragImage.style.position = 'absolute'
    dragImage.style.top = '-9999px' // 移出屏幕
    document.body.appendChild(dragImage) // 添加到 DOM
    e.dataTransfer!.setDragImage(dragImage, 40, 40)
    dragIndex = i
}

function onDragEnd(e: DragEvent) {
    document.body.removeChild(dragImage!)

    const { left, top } = inventoryRef.value.getBoundingClientRect()

    const offsetX = e.x - left
    const offsetY = e.y - top

    if (offsetX > 300 && offsetX < 325 && offsetY > 0 && offsetY < 200) {
        primary.value.call('moveItem', props.where, bag[drawer.value], dragIndex, Math.floor(offsetY / 37) + 1, true)
        return
    }

    if (offsetX < 0 || offsetX > 325 || offsetY < 0 || offsetY > 200) {
        primary.value.call('dropItem', props.where, bag[drawer.value], dragIndex)
        return
    }

    const i = Math.floor(offsetX / 50)
    const j = Math.floor(offsetY / 50)
    const index = j * 6 + i + 1

    if (index > 24 || index < 1)
        return

    primary.value.call('moveItem', props.where, bag[drawer.value], dragIndex, index)
}

defineExpose({ onUse })
</script>

<template>
    <div
        ref="inventoryRef"
        @drag.stop.prevent>
        <XStatic
            v-if="selected > 0"
            wdf="gires2.wdf"
            :img="false"
            path-hash="dialog/high_light_frame.tcp"
            pointer-events-none absolute z-10
            :style="{ left: `${((selected - 1) % 6) * 50}px`, top: `${Math.floor((selected - 1) / 6) * 50}px`, filter: 'drop-shadow(0 0 3px #FFFF00)' }"
        />
        <XStatic
            v-if="hover > 0"
            wdf="gires2.wdf"
            path-hash="dialog/high_light_frame.tcp"
            pointer-events-none absolute z-10
            :style="{ left: `${((hover - 1) % 6) * 50}px`, top: `${Math.floor((hover - 1) / 6) * 50}px` }"
        />
        <XStatic
            v-for="i in 24"
            :key="i"
            absolute
            :draggable="false"
            wdf="gires4.wdf"
            :path-hash="`${ui_prefer}/元件按钮/物品栏-格子.tcp`"
            :style="{ left: `${((i - 1) % 6) * 50}px`, top: `${Math.floor((i - 1) / 6) * 50}px` }"
            @click="selected = i"
            @mouseenter="hover = i"
            @mouseleave="hover = -1"
        />
        <div
            v-for="i in 24"
            :key="i"
        >
            <div
                v-if="inventory[i]"
                class="absolute z-99 text-sm text-gray-400 font-sans"
                :style="{ left: `${((i - 1) % 6) * 50}px`, top: `${Math.floor((i - 1) / 6) * 50}px` }">
                {{ inventory[i].size }}
            </div>
            <XStatic
                v-if="inventory[i]"
                wdf="item.wdf"
                :path-hash="`item120/${inventory[i].item.code}.tga`"
                absolute h-48px w-48px
                :style="{ left: `${((i - 1) % 6) * 50}px`, top: `${Math.floor((i - 1) / 6) * 50}px` }"
                @click="selected = i"
                @contextmenu.stop.prevent="onUse(i)"
                @mousedown.stop
                @dragstart="(e: any) => onDragStart(e, i)"
                @dragend="onDragEnd"
                @mouseenter="hover = i"
                @mouseleave="hover = -1"
            />
        </div>

        <XSlice
            wdf="gires4.wdf"
            :path-hash="`${ui_prefer}/元件按钮/物品栏-边框.tcp`"
            pointer-events-none absolute h-202px w-302px
        />
        <div absolute left-302px>
            <Xy2SimpleButton
                v-if="drawers['一']"
                path="元件按钮/物品栏-壹.tcp"
                class="mt-2px h-37px!"
                :disabled="drawer === 1"
                @click="switchDrawer(1)" />
            <Xy2SimpleButton
                v-if="drawers['二']"
                path="元件按钮/物品栏-贰.tcp"
                class="h-37px!"
                :disabled="drawer === 2"
                @click="switchDrawer(2)" />
            <Xy2SimpleButton
                v-if="drawers['三']"
                path="元件按钮/物品栏-叁.tcp"
                class="h-37px!"
                :disabled="drawer === 3"
                @click="switchDrawer(3)" />
            <Xy2SimpleButton
                v-if="drawers['四']"
                path="元件按钮/物品栏-肆.tcp"
                class="h-37px!"
                :disabled="drawer === 4"
                @click="switchDrawer(4)" />
            <Xy2SimpleButton
                v-if="drawers['任务']"
                path="元件按钮/物品栏-任务物品.tcp"
                :disabled="drawer === 5"
                @click="switchDrawer(5)" />
        </div>
    </div>
</template>
