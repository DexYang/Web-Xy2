import { createGlobalState } from '@vueuse/core'
import { ref } from 'vue'
import { Battle } from '~/ecs/system/battle/battle'

export const useGlobalState = createGlobalState(
    () => {
        const cursor = ref('default')

        const battle = ref<Battle>()

        const battleVisible = ref(false)

        const startBattle = (passiveParty: Array<any>) => {
            battle.value = new Battle(passiveParty)
            battleVisible.value = true
        }

        const setCursor = (state: string) => {
            if (cursor.value === 'attack') {
                return
            }
            cursor.value = state
        }

        // 全局监听鼠标右键事件
        window.addEventListener('contextmenu', (e) => {
            if (cursor.value === 'attack') {
                cursor.value = 'default'
                e.stopPropagation()
            }
        })

        return {
            cursor,
            setCursor,

            battle,
            startBattle,
            battleVisible
        }
    }
)
