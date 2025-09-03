<script setup lang="ts">
const visible = defineModel<boolean>()

const { ui_prefer } = useUI()

const { accountState } = useAccount()

const character = usePrimary('Character')
const attribute = usePrimary('Attribute')
const player = usePrimary('Player')

const tempAdd = ref({
    done: true,
    潜力: 0,
    根骨: 0,
    灵性: 0,
    力量: 0,
    敏捷: 0
})

function initTempAdd() {
    tempAdd.value.潜力 = attribute?.value ? attribute?.value.潜力 : 0
    tempAdd.value.done = tempAdd.value.潜力 <= 0
    tempAdd.value.根骨 = attribute?.value ? attribute?.value.根骨 : 0
    tempAdd.value.灵性 = attribute?.value ? attribute?.value.灵性 : 0
    tempAdd.value.力量 = attribute?.value ? attribute?.value.力量 : 0
    tempAdd.value.敏捷 = attribute?.value ? attribute?.value.敏捷 : 0
}

watch(() => accountState.value.primary, initTempAdd, { immediate: true })

function addOrSubtract(type: 'add' | 'subtract', attr: '根骨' | '灵性' | '力量' | '敏捷') {
    if (type === 'add') {
        if (tempAdd.value.潜力 > 0) {
            tempAdd.value[attr] += 1
            tempAdd.value.潜力 -= 1
        }
    } else {
        if (attribute?.value && tempAdd.value[attr] > attribute?.value[attr]) {
            tempAdd.value[attr] -= 1
            tempAdd.value.潜力 += 1
        }
    }
}

function confirmAdd() {
    if (attribute?.value) {
        attribute.value.潜力 = tempAdd.value.潜力
        attribute.value.根骨 = tempAdd.value.根骨
        attribute.value.灵性 = tempAdd.value.灵性
        attribute.value.力量 = tempAdd.value.力量
        attribute.value.敏捷 = tempAdd.value.敏捷
        initTempAdd()
    }
}
</script>

<template>
    <Xy2Window
        v-model:visible="visible!"
        :width="320"
        :height="490">
        <div relative p-2>
            <h4 text-center>
                人 物 属 性
            </h4>
            <div absolute left-140px top-45px>
                <Xy2Description
                    :value="player.名字"
                    :width="120"
                    label-class="inline-block w-12 text-center text-4"
                    readonly
                    label="名字" />
                <Xy2Description
                    value=""
                    :width="120"
                    class="mt-1"
                    label-class="inline-block w-12 text-center text-4"
                    readonly
                    label="I D" />
                <Xy2Description
                    :value="player.帮派"
                    :width="120"
                    class="mt-1"
                    label-class="inline-block w-12 text-center text-4"
                    readonly
                    label="帮派" />
                <Xy2Description
                    :width="120"
                    class="mt-1"
                    label-class="inline-block w-12 text-center text-4"
                    readonly
                    label="声望">
                    {{ `${player.声望[0]} / ${player.声望[1]}` }}
                </Xy2Description>
                <Xy2Description
                    :width="120"
                    class="mt-1"
                    label-class="inline-block w-12 text-center text-4"
                    readonly
                    label="战绩">
                    {{ `${player.战绩[0]} / ${player.战绩[1]}` }}
                </Xy2Description>
                <Xy2Description
                    :value="player.称谓.selected"
                    :width="120"
                    class="mt-1"
                    readonly>
                    <template #label>
                        <XLink
                            v-click
                            class="inline-block w-12 text-center text-4! font-隶书! text-gold! active:text-gold-dark!"
                            @click="console.log('QWE')">
                            称谓
                        </XLink>
                    </template>
                </Xy2Description>
            </div>

            <div absolute left-30px top-55px>
                <XStatic
                    :key="`facelarge/${character.charId}.tga`"
                    wdf="photo.wdf"
                    absolute
                    left-12px
                    top-4px
                    :path-hash="`facelarge/${character.charId}.tga`" />
                <XStatic
                    wdf="gires4.wdf"
                    absolute
                    left-10px
                    :path-hash="`${ui_prefer}/元件按钮/头像框花.tcp`" />
                <h5 absolute top-120px w-30>
                    {{ `${player.种族}族·${character.charName}` }}
                </h5>
            </div>

            <div absolute left-10px top-220px>
                <Xy2Description
                    :value="attribute?.等级"
                    :width="120"
                    label-class="inline-block w-12 text-center text-4"
                    readonly
                    label="等级" />
                <Xy2Description
                    :width="120"
                    class="mt-1"
                    label-class="inline-block w-12 text-center text-4"
                    readonly
                    label="气血">
                    {{ `${attribute?.气血[0]} / ${attribute?.气血[1]}` }}
                </Xy2Description>
                <Xy2Description
                    :width="120"
                    class="mt-1"
                    label-class="inline-block w-12 text-center text-4"
                    readonly
                    label="法力">
                    {{ `${attribute?.法力[0]} / ${attribute?.法力[1]}` }}
                </Xy2Description>
                <Xy2Description
                    :value="attribute?.攻击"
                    :width="120"
                    class="mt-1"
                    label-class="inline-block w-12 text-center text-4"
                    readonly
                    label="攻击" />
                <Xy2Description
                    :value="attribute?.速度"
                    :width="120"
                    class="mt-1"
                    label-class="inline-block w-12 text-center text-4"
                    readonly
                    label="速度" />
                <Xy2Description
                    :width="120"
                    class="mt-1"
                    label-class="inline-block w-12 text-center text-4"
                    readonly
                    label="经验">
                    {{ `${player.经验[0]} / ${player.经验[1]}` }}
                </Xy2Description>
            </div>

            <div absolute left-180px top-220px>
                <Xy2Description
                    :value="tempAdd.潜力"
                    :width="80"
                    label-class="inline-block w-12 text-center text-4"
                    readonly
                    label="潜力" />
                <Xy2Description
                    :width="80"
                    class="mt-1"
                    label-class="inline-block w-12 text-center text-4"
                    readonly
                    label="根骨">
                    {{ tempAdd.根骨 }}
                    <span v-if="!tempAdd.done || tempAdd.潜力 > 0" absolute left-38px w-30px>
                        <Xy2SimpleButton
                            mr-1
                            path="元件按钮/微调左.tcp"
                            :disabled="attribute && tempAdd.根骨 <= attribute?.根骨"
                            @click="addOrSubtract('subtract', '根骨')" />
                        <Xy2SimpleButton
                            path="元件按钮/微调右.tcp"
                            :disabled="tempAdd.潜力 <= 0"
                            @click="addOrSubtract('add', '根骨')" />
                    </span>
                </Xy2Description>
                <Xy2Description
                    :width="80"
                    class="mt-1"
                    label-class="inline-block w-12 text-center text-4"
                    readonly
                    label="灵性">
                    {{ tempAdd.灵性 }}
                    <span v-if="!tempAdd.done || tempAdd.潜力 > 0" absolute left-38px w-30px>
                        <Xy2SimpleButton
                            mr-1
                            path="元件按钮/微调左.tcp"
                            :disabled="attribute && tempAdd.灵性 <= attribute?.灵性"
                            @click="addOrSubtract('subtract', '灵性')" />
                        <Xy2SimpleButton
                            path="元件按钮/微调右.tcp"
                            :disabled="tempAdd.潜力 <= 0"
                            @click="addOrSubtract('add', '灵性')" />
                    </span>
                </Xy2Description>
                <Xy2Description
                    :width="80"
                    class="mt-1"
                    label-class="inline-block w-12 text-center text-4"
                    readonly
                    label="力量">
                    {{ tempAdd.力量 }}
                    <span v-if="!tempAdd.done || tempAdd.潜力 > 0" absolute left-38px w-30px>
                        <Xy2SimpleButton
                            mr-1
                            path="元件按钮/微调左.tcp"
                            :disabled="attribute && tempAdd.力量 <= attribute?.力量"
                            @click="addOrSubtract('subtract', '力量')" />
                        <Xy2SimpleButton
                            path="元件按钮/微调右.tcp"
                            :disabled="tempAdd.潜力 <= 0"
                            @click="addOrSubtract('add', '力量')" />
                    </span>
                </Xy2Description>
                <Xy2Description
                    :width="80"
                    class="mt-1"
                    label-class="inline-block w-12 text-center text-4"
                    readonly
                    label="敏捷">
                    {{ tempAdd.敏捷 }}
                    <span v-if="!tempAdd.done || tempAdd.潜力 > 0" absolute left-38px w-30px>
                        <Xy2SimpleButton
                            mr-1
                            path="元件按钮/微调左.tcp"
                            :disabled="attribute && tempAdd.敏捷 <= attribute?.敏捷"
                            @click="addOrSubtract('subtract', '敏捷')" />
                        <Xy2SimpleButton
                            path="元件按钮/微调右.tcp"
                            :disabled="tempAdd.潜力 <= 0"
                            @click="addOrSubtract('add', '敏捷')" />
                    </span>
                </Xy2Description>
                <Xy2Button
                    v-if="!tempAdd.done"
                    v-click
                    text="确认加点"
                    class="ml-10 mt-1"
                    @click="confirmAdd" />
            </div>

            <div absolute left-20px top-400px>
                <div h-8>
                    <Xy2Button
                        v-click
                        text="七十二变"
                        class="mr-3"
                        @click="console.log('!!!')" />

                    <Xy2Button
                        v-click
                        text="转换种族"
                        class="mr-3 text-2"
                        @click="console.log('!!!')" />

                    <Xy2Button
                        v-click
                        text="法 宝"
                        @click="console.log('!!!')" />
                </div>
                <div>
                    <Xy2Button
                        v-click
                        text="抗 性"
                        class="mr-3"
                        @click="console.log('!!!')" />

                    <Xy2Button
                        v-click
                        text="法 术"
                        class="mr-3"
                        @click="console.log('!!!')" />

                    <Xy2Button
                        v-click
                        text="作 坊"
                        @click="console.log('!!!')" />
                </div>
            </div>
        </div>
    </Xy2Window>
</template>
