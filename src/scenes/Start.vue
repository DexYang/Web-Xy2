<script setup lang="ts">
import LoginScene from '~/components/LoginScene.vue'
import { useUI } from '~/composables/useUI'
import LoginResConf from '~/data/path/login'
import RegisterDialog from '~/ui/login/register.vue'

const pm = usePixiManager()

const res = LoginResConf.Start[useUI().ui_prefer]

function 进入游戏() {
    pm.switchScene('Login')
}

const visible = ref(false)
function 注册账号() {
    visible.value = true
}

function 退出游戏() {

}

const actions: Record<string, () => void> = { 进入游戏, 注册账号, 退出游戏 }

function handle(name: string | number) {
    (actions[name] ?? (() => console.error('not found action')))()
}
</script>

<template>
    <LoginScene :conf="res">
        <template #ui>
            <RegisterDialog v-model:visible="visible" />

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
