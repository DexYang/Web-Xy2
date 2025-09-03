<script setup lang="ts">
import Xy2Inventory from '../base/Xy2Inventory.vue'

const visible = defineModel<boolean>()

const { ui_prefer, ui_path } = useUI()

const { primary } = useAccount()

const primaryInventory = usePrimary('Inventory')

const inventoryRef = ref()
</script>

<template>
    <Xy2Window
        v-model:visible="visible!"
        :width="359"
        :height="480">
        <div relative p-2>
            <h4 text-center>
                物  品  栏
            </h4>
        </div>
        <div absolute left-15px top-35px>
            <XStatic
                absolute
                wdf="gires3.wdf"
                :path-hash="`${ui_path}/单个物品格子.tcp`"
            />
            <XStatic
                absolute
                top-60px
                wdf="gires3.wdf"
                :path-hash="`${ui_path}/单个物品格子.tcp`"
            />
            <XStatic
                absolute
                top-120px
                wdf="gires3.wdf"
                :path-hash="`${ui_path}/单个物品格子.tcp`"
            />
            <XStatic
                absolute
                left-60px
                wdf="gires3.wdf"
                :path-hash="`${ui_path}/单个物品格子.tcp`"
            />
            <XStatic
                absolute
                left-60px
                top-60px
                wdf="gires3.wdf"
                :path-hash="`${ui_path}/单个物品格子.tcp`"
            />
            <XStatic
                absolute
                left-60px
                top-120px
                wdf="gires3.wdf"
                :path-hash="`${ui_path}/单个物品格子.tcp`"
            />
        </div>
        <div absolute left-134px top-50px>
            <XSlice
                h-150px
                w-90px
                wdf="gires4.wdf"
                :path-hash="`${ui_prefer}/元件按钮/多行文本框.tcp`"
                :slice="10" />
        </div>
        <div absolute left-225px top-35px>
            <XStatic
                absolute
                wdf="gires3.wdf"
                :path-hash="`${ui_path}/单个物品格子.tcp`"
            />
            <XStatic
                absolute
                top-60px
                wdf="gires3.wdf"
                :path-hash="`${ui_path}/单个物品格子.tcp`"
            />
            <XStatic
                absolute
                top-120px
                wdf="gires3.wdf"
                :path-hash="`${ui_path}/单个物品格子.tcp`"
            />
            <XStatic
                absolute
                left-60px
                wdf="gires3.wdf"
                :path-hash="`${ui_path}/单个物品格子.tcp`"
            />
            <XStatic
                absolute
                left-60px
                top-60px
                wdf="gires3.wdf"
                :path-hash="`${ui_path}/单个物品格子.tcp`"
            />
            <XStatic
                absolute
                left-60px
                top-120px
                wdf="gires3.wdf"
                :path-hash="`${ui_path}/单个物品格子.tcp`"
            />
        </div>
        <Xy2Description
            :width="120"
            class="absolute left-10px top-215px"
            label-class="inline-block w-12 text-center text-4"
            readonly
            label="现金">
            {{ primaryInventory.金钱 }}
        </Xy2Description>
        <Xy2Description
            :width="120"
            class="absolute left-175px top-215px"
            label-class="inline-block w-12 text-center text-4"
            readonly
            label="存款">
            {{ primaryInventory.存款 }}
        </Xy2Description>

        <div absolute left-15px top-250px>
            <Xy2Inventory ref="inventoryRef" :user="primary" />
        </div>
    </Xy2Window>
</template>
