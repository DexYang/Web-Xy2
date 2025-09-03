<!-- eslint-disable no-console -->
<script lang="ts" setup>
import conf from '~/data/path/ui/world'
import { useGlobalState } from '~/states/global'

// import ConnectDialog from '~/ui/dialog/connect.vue'
import Inventory from '~/ui/dialog/物品栏.vue'

const { ui_prefer } = useUI()

const res = computed(() => conf[ui_prefer])

const { width } = useWindowSize()

const inputValue = ref('')

const dialogsState = ref({
    connectVisible: false,
    inventoryVisible: false
})

const { setCursor } = useGlobalState()

// 远程连接
function 成就() {
    dialogsState.value.connectVisible = true
}

function 宝宝() {
}

function 道具() {
    dialogsState.value.inventoryVisible = true
}

function 组队() {
    console.log('离开 22')
}

function 攻击() {
    setCursor('attack')
}

function 给予() {
    console.log('离开 22')
}

function 交易() {
    console.log('离开 22')
}

function 坐骑() {
    console.log('离开 22')
}

function 宠物() {
    console.log('离开 22')
}

function 技能() {
    console.log('离开 22')
}

function 任务() {
    console.log('离开 22')
}
function 好友() {
    console.log('离开 22')
}

function 帮派() {
    console.log('离开 22')
}

function 系统() {
    console.log('离开 22')
}

const actions: Record<string, () => void> = { 成就, 宝宝, 道具, 组队, 攻击, 给予, 交易, 坐骑, 宠物, 技能, 任务, 好友, 帮派, 系统 }

function handle(name: string | number) {
    (actions[name] ?? (() => console.log('not found action')))()
}
</script>

<template>
    <XInput
        v-model="inputValue"
        :wdf="res.static.聊天框.wdf"
        :path-hash="res.static.聊天框.was_hash"
        fixed bottom-0 left-0
        inner-class="ml-45px"
        :style="{ width: `${width - 406}px` }"
        :slice="[10, 10, 10, 50]"
        @input="console.log(inputValue)" />

    <div fixed bottom-0 right-0 flex>
        <XButton
            v-for="(item, key) in res.buttons"
            :key="item.was_hash"
            :wdf="item.wdf"
            :path-hash="item.was_hash"
            @click="handle(key)" />
    </div>
    <!-- <ConnectDialog v-model:visible="dialogsState.connectVisible" /> -->
    <Inventory v-model:visible="dialogsState.inventoryVisible" />
</template>
