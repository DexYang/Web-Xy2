<script lang="ts" setup>
import conf from '~/data/path/ui/world'
import MonsterProperties from '~/ui/dialog/召唤兽面板.vue'

const selectedPet = computed(() => {
    const primaryPet = usePrimary("Pet")
    return primaryPet?.value.召唤兽.selected !== '' ? primaryPet?.value.召唤兽.all[primaryPet?.value.召唤兽.selected] : void 0
})

const 兽经验 = computed(() => selectedPet.value ? selectedPet.value.Monster.经验[0] / selectedPet.value.Monster.经验[1] * 100 : 0)
const 兽血 = computed(() => selectedPet.value ? selectedPet.value.Attribute.气血[0] / selectedPet.value.Attribute.气血[1] * 100 : 0)
const 兽法 = computed(() => selectedPet.value ? selectedPet.value.Attribute.法力[0] / selectedPet.value.Attribute.法力[1] * 100 : 0)

const { ui_prefer } = useUI()

const res = conf[ui_prefer]

const dialogsState = ref({
    monsterPropertiesVisible: false
})
</script>

<template>
    <div fixed right-128px top-0>
        <XStatic
            :wdf="res.static.兽面板.wdf"
            vertical-top
            :path-hash="res.static.兽面板.was_hash" />

        <XButton
            v-click
            wdf="gires2.wdf"
            path-hash="main/pet.tca"
            absolute
            left-4px
            top-2px
            @click="dialogsState.monsterPropertiesVisible = true" />
    </div>
    <div fixed right-128px top-0>
        <XProgress
            mt-4px
            :value="兽经验"
            :wdf="res.state.兽经验.wdf"
            :path-hash="res.state.兽经验.was_hash" />

        <XProgress
            mt-1px
            :value="兽血"
            :wdf="res.state.兽血.wdf"
            :path-hash="res.state.兽血.was_hash" />

        <XProgress
            mt-1px
            :value="兽法"
            :wdf="res.state.兽法.wdf"
            :path-hash="res.state.兽法.was_hash" />
    </div>

    <MonsterProperties v-model:visible="dialogsState.monsterPropertiesVisible" />
</template>
