<script lang="ts" setup>
import LoginScene from '~/components/LoginScene.vue'
import { useAccount } from '~/composables/useAccount'
import { useMessage } from '~/composables/useMassage'
import { useUI } from '~/composables/useUI'
import LoginRes from '~/data/path/login/login_scene'

const pm = usePixiManager()

const { login } = useAccount()

const res = LoginRes[useUI().ui_prefer]

const username = ref('')
const password = ref('')

async function 进入() {
    try {
        await login(username.value)
        useMessage(`欢迎回来  ${username.value}#32`)
        pm.switchScene('Select')
    } catch (e: any) {
        useMessage(`#R${e.message}#32`)
    }
}

function 取消() {
    pm.switchScene('Start')
}

function 离开() {
    pm.switchScene('Start')
}

const actions: Record<string, () => void> = { 进入, 取消, 离开 }

function handle(name: string | number) {
    (actions[name] ?? (() => console.error('not found action')))()
}
</script>

<template>
    <LoginScene :conf="res">
        <template #ui>
            <XButton
                v-for="(item, key) in res.buttons"
                :key="key"
                v-click
                :wdf="item.wdf"
                :path-hash="item.was_hash"
                absolute
                z-100
                :style="{ left: `${item.x}px`, top: `${item.y}px` }" @click="handle(key)" />
            <XInput
                v-model="username"
                absolute
                z-100
                :style="{ width: `${res.input.username.w}px`, left: `${res.input.username.x}px`, top: `${res.input.username.y}px` }" />
            <XInput
                v-model="password"
                absolute
                z-100
                :style="{ width: `${res.input.password.w}px`, left: `${res.input.password.x}px`, top: `${res.input.password.y}px` }" />
        </template>
    </LoginScene>
</template>
