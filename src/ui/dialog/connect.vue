<!-- <script setup lang="ts">
const visible = defineModel<boolean>()

const { connect } = usePeerState()
const { id } = storeToRefs(usePeerState())

const accountValue = ref('')
</script>

<template>
    <Xy2Window
        v-model:visible="visible!"
        :width="480"
        :height="210">
        <div
            absolute
            left-35px>
            <h4 mb-20px ml-160px mt-5px>
                P2P 连 接
            </h4>
            <div h-20px />
            <Xy2Input
                v-model="id"
                :width="300"
                readonly
                label="本地连接码: " />
            <div h-10px />
            <Xy2Input
                v-model="accountValue"
                :width="300"
                label="对方连接码: " />
            <div />
            <Xy2Button
                v-click
                text="连 接"
                ml-180px mt-20px
                @click="connect(accountValue)" />
        </div>
    </Xy2Window>
</template> -->
