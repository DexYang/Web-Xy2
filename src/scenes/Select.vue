<script lang="ts" setup>
import { ElScrollbar } from 'element-plus'
import LoginScene from '~/components/LoginScene.vue'
import SelectRes from '~/data/path/login/role_select'

const pm = usePixiManager()

const res = SelectRes[useUI().ui_prefer]

const { changePrimary, primary, accountState } = useAccount()

const primaryCharacter = usePrimary('Character')
const primaryAttribute = usePrimary('Attribute')
const primaryPlayer = usePrimary('Player')
const primaryMovement = usePrimary('Movement')

const select = changePrimary

function 创建按钮() {
    pm.switchScene('Create')
}

function 取消按钮() {
    pm.switchScene('Login')
}

function 进入按钮() {
    pm.switchScene('World', primaryMovement!.value.map)
}

const actions: Record<string, () => void> = { 创建按钮, 取消按钮, 进入按钮 }

function handle(name: string | number) {
    (actions[name] ?? (() => console.error('not found action')))()
}

const photo_path = computed(() => `facelarge/${primaryCharacter!.value.charId}.tga`)
</script>

<template>
    <LoginScene :conf="res">
        <template #ui>
            <XStatic v-if="primary" :key="primary.id" wdf="photo.wdf" :path-hash="photo_path" absolute left-206px top-79px />
            <p absolute left-146px top-95px w-50px text-3>
                {{ primaryAttribute ? primaryAttribute.等级 : '' }}
            </p>
            <p absolute left-146px top-120px w-50px text-3>
                {{ primaryPlayer ? primaryPlayer.性别 : '' }}
            </p>
            <p absolute left-146px top-146px w-50px text-3>
                {{ primaryPlayer ? `${primaryPlayer.种族}族` : '' }}
            </p>

            <ElScrollbar v-if="accountState.accountStorage" max-height="150px" class="absolute left-130px top-198px">
                <XLink
                    v-for="item in accountState.accountStorage.players"
                    :key="item.key"
                    mb-2px h-23px flex
                    active-color="#00FF00"
                    :color="accountState.primary && accountState.primary === item.key ? '#00FF00' : '#FFFFFF'"
                    @click="select(item.key)">
                    {{ item.Player.名字 }}
                </XLink>
            </ElScrollbar>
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
