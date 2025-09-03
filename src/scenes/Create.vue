<script lang="ts" setup>
import type { Container } from 'pixi.js'
import LoginScene from '~/components/LoginScene.vue'
import { useAccount } from '~/composables/useAccount'
import { characters } from '~/data/path/characters'
import CreateRes from '~/data/path/login/role_create'

const { isPlayerNameExist, createPlayer } = useAccount()

const res = CreateRes[useUI().ui_prefer]

const pm = usePixiManager()

const selected = ref(0)
const name = ref('')
const desc = computed(() => characters[selected.value])

function select(char_id: number) {
    selected.value = Number.parseInt(char_id.toString())
}

async function 创建按钮() {
    if (name.value === '') {
        useMessage('请填写角色名称')
        return
    }
    if (isPlayerNameExist(name.value)) {
        useMessage('角色名称已存在')
        return
    }
    await createPlayer(selected.value, name.value)

    pm.switchScene('Select')
}

function 取消按钮() {
    pm.switchScene('Select')
}

function 离开按钮() {
    pm.switchScene('Start')
}

const actions: Record<string, () => void> = { 创建按钮, 取消按钮, 离开按钮 }

function handle(name: string | number) {
    (actions[name] ?? (() => console.error('not found action')))()
}

let ani_1: Container
let ani_2: Container

watch(selected, async () => {
    if (selected.value !== 0) {
        if (ani_1)
            pm.viewport!.removeChild(ani_1)
        if (ani_2)
            pm.viewport!.removeChild(ani_2)

        let arr = await getShapeAnimation(selected.value, 'attack', 1, 80)
        if (arr && arr[0]) {
            ani_1 = arr[0]
            ani_1.x = 72
            ani_1.y = 435
            pm.viewport!.addChild(ani_1)
        }
        arr = await getShapeAnimation(selected.value + 18, 'attack', 1, 80)
        if (arr && arr[0]) {
            ani_2 = arr[0]
            ani_2.x = 182
            ani_2.y = 435
            pm.viewport!.addChild(ani_2)
        }
    }
})
</script>

<template>
    <LoginScene :conf="res">
        <template #ui>
            <div
                v-if="desc"
                class="absolute left-105px top-335px border-1 border-red-500 border-rounded border-groove text-xs text-red-500 font-bold font-stsong">
                {{ Object.keys(desc['武器'])[0] }}
            </div>
            <div
                v-if="desc"
                class="absolute left-218px top-335px border-1 border-red-500 border-rounded border-groove text-xs text-red-500 font-bold font-stsong">
                {{ Object.keys(desc['武器'])[1] }}
            </div>
            <div
                v-if="desc"
                class="absolute left-255px top-335px h-95px w-250px overflow-hidden text-xs text-white">
                <span mr-2 text-yellow>角色名: </span>{{ desc['角色名'] }}
                <span mx-2 text-yellow>性别: </span>{{ desc['性别'] }}
                <div />
                <span mr-2 text-yellow>种族: </span>{{ desc['种族'] }}
                <span mx-2 text-yellow>门派: </span>{{ desc['门派'].join(' ') }}
                <div />
                <span mr-2 text-yellow>描述: </span>{{ desc['描述'] }}
            </div>
            <XInput
                v-model="name"
                absolute
                left-345px
                top-434px
                h-20px
                w-115px />
            <XButton
                v-for="(item, key) in res.char"
                :key="key"
                v-click
                :wdf="item.wdf"
                :path-hash="item.was_hash"
                absolute
                :style="{ left: `${item.x}px`, top: `${item.y}px` }"
                @click="select(key)" />
            <XButton
                v-for="(item, key) in res.buttons"
                :key="key"
                v-click
                :wdf="item.wdf"
                :path-hash="item.was_hash"
                absolute
                z-100
                :style="{ left: `${item.x}px`, top: `${item.y}px` }" @click="handle(key)" />
        </template>
    </LoginScene>
</template>
