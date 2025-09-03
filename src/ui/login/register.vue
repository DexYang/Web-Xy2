<script name="RegisterDialog" setup lang="ts">
import { useAccount } from '~/composables/useAccount'

const visible = defineModel<boolean>('visible', { required: true })

const accountValue = ref('')

const { exist, register } = useAccount()

function 注册() {
    if (accountValue.value === '') {
        useMessage('请填写用户名#32')
    } else {
        if (exist(accountValue.value)) {
            useMessage(`用户名已存在:${accountValue.value}#99`)
        } else {
            register(accountValue.value)
            useMessage(`注册成功:${accountValue.value}#86`)
            visible.value = false
        }
    }
}
</script>

<template>
    <Xy2Window
        v-model:visible="visible"
        :draggable="false"
        :width="295"
        :height="210">
        <div
            absolute
            left-40px
            top-40px>
            <h3 mb-30px ml-45px>
                注 册 账 号
            </h3>
            <Xy2Input
                v-model="accountValue"
                label="账号: " />
            <Xy2Button
                v-click
                text="注 册"
                mx-70px mt-20px
                @click="注册" />
        </div>
    </Xy2Window>
</template>
