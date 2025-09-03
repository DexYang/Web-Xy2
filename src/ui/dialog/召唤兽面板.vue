<script setup lang="ts">
import { PetFormula } from '~/data/path/pet'

const visible = defineModel<boolean>()

const { ui_prefer } = useUI()

const action = ref<'attack' | 'guard'>('attack')

const Pet = usePrimary("Pet")

const tempAdd = ref({
    done: true,
    潜力: 0,
    根骨: 0,
    灵性: 0,
    力量: 0,
    敏捷: 0
})

const activeOne = ref(-1)
const activePet = computed(() => {
    if (activeOne.value === -1 || activeOne.value >= Pet?.value.召唤兽.all.length) {
        return void 0
    }
    return Pet?.value.召唤兽.all[activeOne.value]
})

watch(() => activePet.value, initTempAdd)

function initTempAdd() {
    tempAdd.value.潜力 = activePet.value ? activePet.value?.Attribute.潜力 : 0
    tempAdd.value.done = tempAdd.value.潜力 <= 0
    tempAdd.value.根骨 = activePet.value ? activePet.value?.Attribute.根骨 : 0
    tempAdd.value.灵性 = activePet.value ? activePet.value?.Attribute.灵性 : 0
    tempAdd.value.力量 = activePet.value ? activePet.value?.Attribute.力量 : 0
    tempAdd.value.敏捷 = activePet.value ? activePet.value?.Attribute.敏捷 : 0
}

function addOrSubtract(type: 'add' | 'subtract', attr: '根骨' | '灵性' | '力量' | '敏捷') {
    if (type === 'add') {
        if (tempAdd.value.潜力 > 0) {
            tempAdd.value[attr] += 1
            tempAdd.value.潜力 -= 1
        }
    } else {
        if (activePet.value && tempAdd.value[attr] > activePet.value[attr]) {
            tempAdd.value[attr] -= 1
            tempAdd.value.潜力 += 1
        }
    }
}

function confirmAdd() {
    if (activePet.value) {
        activePet.value.Attribute.潜力 = tempAdd.value.潜力
        activePet.value.Attribute.根骨 = tempAdd.value.根骨
        activePet.value.Attribute.气血[1] = PetFormula.HP(activePet.value.Attribute.等级, activePet.value.Monster.成长率, activePet.value.Attribute.根骨, activePet.value.Monster.初始气血)
        activePet.value.Attribute.灵性 = tempAdd.value.灵性
        activePet.value.Attribute.法力[1] = PetFormula.MP(activePet.value.Attribute.等级, activePet.value.Monster.成长率, activePet.value.Attribute.灵性, activePet.value.Monster.初始法力)
        activePet.value.Attribute.力量 = tempAdd.value.力量
        activePet.value.Attribute.攻击 = PetFormula.AP(activePet.value.Attribute.等级, activePet.value.Monster.成长率, activePet.value.Attribute.力量, activePet.value.Monster.初始攻击)
        activePet.value.Attribute.敏捷 = tempAdd.value.敏捷
        activePet.value.Attribute.速度 = PetFormula.SP(activePet.value.Monster.成长率, activePet.value.Attribute.敏捷, activePet.value.Monster.初始速度)
        initTempAdd()
    }
}

const color = ref('')
</script>

<template>
    <Xy2Window
        v-model:visible="visible!"
        :width="320"
        :height="480">
        <div relative p-2>
            <h4 text-center>
                召  唤  兽
            </h4>
            <div absolute left-180px top-35px>
                <XSlice
                    wdf="gires4.wdf"
                    :path-hash="`${ui_prefer}/元件按钮/动画展示框.tcp`"
                    class="pointer-events-none absolute z--1"
                    :slice="[88, 60]"
                    h-180px w-120px />
                <!-- <el-color-picker v-model="color" show-alpha color-format="hex" /> -->
                <AnotherCanvas
                    v-if="activePet"
                    :char-id="activePet.Character.charId"
                    :action="action"
                    :color="color"
                    absolute
                    left--20px
                />
            </div>

            <div absolute left-20px top-35px>
                <Xy2Select
                    wdf="gires4.wdf"
                    :height="140"
                    :width="143"
                    :path-hash="`${ui_prefer}/元件按钮/按钮.tcp`">
                    <Xy2Option v-for="(pet, id) in Pet.召唤兽.all" :key="pet.id" @click="activeOne = id">
                        <span mx-3px text-sm>
                            <div h-14px w-14px whitespace-nowrap border-2 border-amber-950 border-rounded border-groove text-center>
                                {{ (Object.keys(Pet.召唤兽.all)).indexOf(id.toString()) + 1 }}
                            </div>
                        </span>
                        <span overflow-hidden text-ellipsis text-nowrap text-sm text-zinc-300 font-sans :class="activeOne === id ? 'text-yellow!' : ''">
                            {{ pet.Monster.名字 }}
                            <span v-if="Pet.召唤兽.selected === id" text-2>
                                当前参战
                            </span>
                        </span>
                    </Xy2Option>
                </Xy2Select>
            </div>

            <div absolute left-15px top-180px>
                <Xy2Description
                    :value="activePet ? activePet.Monster.名字 : ''"
                    :width="115"
                    label-class="inline-block w-10 text-center text-4"
                    readonly
                    label="名称" />
                <Xy2Description
                    :value="activePet ? activePet.Attribute.等级 : ''"
                    :width="115"
                    label-class="inline-block w-10 text-center text-4"
                    readonly
                    label="等级" />
                <Xy2Description
                    :value="activePet ? activePet.Monster.忠诚 : ''"
                    :width="115"
                    label-class="inline-block w-10 text-center text-4"
                    readonly
                    label="忠诚" />
                <Xy2Description
                    :value="activePet ? activePet.Monster.亲密 : ''"
                    :width="115"
                    label-class="inline-block w-10 text-center text-4"
                    readonly
                    label="亲密" />
                <Xy2Description
                    :width="115"
                    class="mt-1"
                    label-class="inline-block w-10 text-center text-4"
                    readonly
                    label="气血">
                    {{ activePet ? `${activePet.Attribute.气血[0]} / ${activePet.Attribute.气血[1]}` : '' }}
                </Xy2Description>
                <Xy2Description
                    :width="115"
                    class="mt-1"
                    label-class="inline-block w-10 text-center text-4"
                    readonly
                    label="法力">
                    {{ activePet ? `${activePet.Attribute.法力[0]} / ${activePet.Attribute.法力[1]}` : '' }}
                </Xy2Description>
                <Xy2Description
                    :value="activePet ? activePet.Attribute.攻击 : ''"
                    :width="115"
                    class="mt-1"
                    label-class="inline-block w-10 text-center text-4"
                    readonly
                    label="攻击" />
                <Xy2Description
                    :value="activePet ? activePet.Attribute.速度 : ''"
                    :width="115"
                    class="mt-1"
                    label-class="inline-block w-10 text-center text-4"
                    readonly
                    label="速度" />
                <Xy2Description
                    :width="115"
                    class="mt-1"
                    label-class="inline-block w-10 text-center text-4"
                    readonly
                    label="经验">
                    {{ activePet ? `${activePet.Monster.经验[0]} / ${activePet.Monster.经验[1]}` : '' }}
                </Xy2Description>
            </div>

            <div absolute left-180px top-225px>
                <Xy2Button
                    v-click
                    :text="action !== 'attack' ? '攻击' : '站立'"
                    width="55px"
                    class="mb-2"
                    @click="action !== 'guard' ? action = 'guard' : action = 'attack'" />
                <Xy2Button
                    v-click
                    :text="Pet.召唤兽.selected === activeOne ? '休息' : '参战'"
                    width="55px"
                    class="mb-1 ml-3"
                    @click="Pet.召唤兽.selected === activeOne ? Pet.召唤兽.selected = '' : Pet.召唤兽.selected = activeOne" />
                <Xy2Description
                    :value="activePet ? tempAdd.潜力 : ''"
                    :width="85"
                    label-class="inline-block w-10 text-center text-4"
                    readonly
                    label="潜力" />
                <Xy2Description
                    :width="85"
                    class="mt-1"
                    label-class="inline-block w-10 text-center text-4"
                    readonly
                    label="根骨">
                    {{ activePet ? tempAdd.根骨 : '' }}
                    <span v-if="!tempAdd.done || tempAdd.潜力 > 0" absolute left-45px w-30px>
                        <Xy2SimpleButton
                            mr-1
                            path="元件按钮/微调左.tcp"
                            :disabled="activePet && tempAdd.根骨 <= activePet.Attribute.根骨"
                            @click="addOrSubtract('subtract', '根骨')"
                            @long-press="console.log('qwe')" />
                        <Xy2SimpleButton
                            path="元件按钮/微调右.tcp"
                            :disabled="tempAdd.潜力 <= 0"
                            @click="addOrSubtract('add', '根骨')" />
                    </span>
                </Xy2Description>

                <Xy2Description
                    :width="85"
                    class="mt-1"
                    label-class="inline-block w-10 text-center text-4"
                    readonly
                    label="灵性">
                    {{ activePet ? tempAdd.灵性 : '' }}
                    <span v-if="!tempAdd.done || tempAdd.潜力 > 0" absolute left-45px w-30px>
                        <Xy2SimpleButton
                            mr-1
                            path="元件按钮/微调左.tcp"
                            :disabled="activePet && tempAdd.灵性 <= activePet.Attribute.灵性"
                            @click="addOrSubtract('subtract', '灵性')" />
                        <Xy2SimpleButton
                            path="元件按钮/微调右.tcp"
                            :disabled="tempAdd.潜力 <= 0"
                            @click="addOrSubtract('add', '灵性')" />
                    </span>
                </Xy2Description>
                <Xy2Description
                    :width="85"
                    class="mt-1"
                    label-class="inline-block w-10 text-center text-4"
                    readonly
                    label="力量">
                    {{ activePet ? tempAdd.力量 : '' }}
                    <span v-if="!tempAdd.done || tempAdd.潜力 > 0" absolute left-45px w-30px>
                        <Xy2SimpleButton
                            mr-1
                            path="元件按钮/微调左.tcp"
                            :disabled="activePet && tempAdd.力量 <= activePet.Attribute.力量"
                            @click="addOrSubtract('subtract', '力量')" />
                        <Xy2SimpleButton
                            path="元件按钮/微调右.tcp"
                            :disabled="tempAdd.潜力 <= 0"
                            @click="addOrSubtract('add', '力量')" />
                    </span>
                </Xy2Description>
                <Xy2Description
                    :width="85"
                    class="mt-1"
                    label-class="inline-block w-10 text-center text-4"
                    readonly
                    label="敏捷">
                    {{ activePet ? tempAdd.敏捷 : '' }}
                    <span v-if="!tempAdd.done || tempAdd.潜力 > 0" absolute left-45px w-30px>
                        <Xy2SimpleButton
                            mr-1
                            path="元件按钮/微调左.tcp"
                            :disabled="activePet && tempAdd.敏捷 <= activePet.Attribute.敏捷"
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
                    class="ml-9 mt-1"
                    @click="confirmAdd" />
            </div>

            <div absolute left-20px top-430px>
                <div>
                    <Xy2Button
                        v-click
                        text="物品"
                        width="55px"
                        class="mr-5"
                        @click="console.log('!!!')" />

                    <Xy2Button
                        v-click
                        text="炼妖"
                        width="55px"
                        class="mr-5"
                        @click="console.log('!!!')" />

                    <Xy2Button
                        v-click
                        text="抗性"
                        width="55px"
                        class="mr-5"
                        @click="console.log('!!!')" />

                    <Xy2Button
                        v-click
                        width="55px"
                        text="技能"
                        @click="console.log('!!!')" />
                </div>
            </div>
        </div>
    </Xy2Window>
</template>
