<script lang="ts" setup>
import conf from '~/data/path/ui/world'

const { ui_prefer } = useUI()

const res = conf[ui_prefer]

const { changePrimary, accountState } = useAccount()

const primaryMovement = usePrimary('Movement')

const x = computed(() => primaryMovement?.value.x)
const y = computed(() => primaryMovement?.value.y)
const map = computed(() => primaryMovement?.value.map)
</script>

<template>
    <div fixed left-0 top-0>
        <XStatic
            absolute
            :wdf="res.static.坐标.wdf"
            :path-hash="res.static.坐标.was_hash"
        />
        <div absolute top-10px w-150px text-center text-3>
            {{ `${map} (${Math.floor(x / 20)}, ${Math.floor(y / 20)})` }}
        </div>
        <Xy2SimpleButton
            absolute
            left-153px
            top-3px
            path="其他/坐标栏/坐标-世界地图.tcp" />
        <Xy2SimpleButton
            absolute
            left-153px
            top-18px
            path="其他/坐标栏/坐标-当前地图.tcp" />
    </div>
    <div absolute left-0 top-100px>
        <div v-for="(player, key) in accountState.accountStorage!.players" :key="key">
            <XButton
                v-click
                absolute
                ml-1.5px
                mt-1.5px
                wdf="photo.wdf"
                class="h-27px! w-27px!"
                :path-hash="`facesmall/${player.Character.charId}.tga`"
                @click="changePrimary(key as any)" />
            <XStatic
                wdf="gires4.wdf"
                class="h-30px! w-30px!"
                :path-hash="`${ui_prefer}/元件按钮/头像底框.tcp`" />
        </div>
    </div>
</template>
