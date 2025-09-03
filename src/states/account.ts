import type { Entity } from '~/ecs/entity/Entity'
import type PlayerSystem from '~/ecs/system/PlayerSystem'
import { newPlayer } from '~/data/model/player'
import { PrimaryComponent } from '~/ecs/component/PrimaryComponent'
import { getSystem } from '~/ecs/system'
import hydrate from '~/ecs/utils/hydrate'

const __ACCOUNT__ = '__ACCOUNT__'

export interface IAccount {
    account: string
    players: Record<string, any>
}

export const useAccountState = createGlobalState(() => {
    const accountState = ref<{ account: string, accountStorage: any, primary: string }>({
        account: '',
        accountStorage: void 0,
        primary: ''
    })

    function useAccountStorage(__account__: string) {
        return useStorage(
            __ACCOUNT__ + __account__,
            {
                __account__,
                players: {}
            }
        )
    }

    const _getAllAccounts = () => {
        return Object.keys(localStorage).filter(key => key.startsWith(__ACCOUNT__)).map(key => key.replace(__ACCOUNT__, ''))
    }

    const exist = (k: string) => _getAllAccounts().includes(k)

    const register = (__account__: string) => {
        useAccountStorage(__account__)
    }

    const primary = computed(() => {
        const playerSystem = getSystem('Player') as PlayerSystem

        return playerSystem.entityIndex[accountState.value.primary]
    })

    const changePrimary = (key: string) => {
        accountState.value.primary = key

        const playerSystem = getSystem('Player') as PlayerSystem

        playerSystem.entityIndex[key].addComponent(new PrimaryComponent({}), true)
    }

    const genPlayer = async (key: string) => {
        await hydrate(
            accountState.value.accountStorage,
            key
        ) as Entity

        if (accountState.value.primary === '') {
            changePrimary(key)
        }
    }

    const login = async (__account__: string) => {
        if (!exist(__account__))
            throw new Error(`用户名不存在: ${__account__}`)

        accountState.value.account = __account__
        accountState.value.accountStorage = useAccountStorage(__account__)

        const keys = Object.keys(accountState.value.accountStorage.players)

        for (let i = 0; i < keys.length; i++) {
            await genPlayer(keys[i])
        }
    }

    const createPlayer = async (charId: number, name: string) => {
        const id = crypto.randomUUID()

        const key = `${accountState.value.account}/${id}`

        const data = { id, key, ...newPlayer(charId, name) }

        accountState.value.accountStorage!.players[key] = data

        await genPlayer(key)
    }

    const isPlayerNameExist = (name: string) => {
        const keys = Object.keys(accountState.value.accountStorage!.players)

        for (let i = 0; i < keys.length; i++) {
            if (name === accountState.value.accountStorage!.players[keys[i]].Player['名字'])
                return true
        }

        return false
    }

    const currentPlayers = (map: string) => {
        const playerSystem = getSystem('Player') as PlayerSystem

        const entityKeys = playerSystem.entityMapIndex[map]

        if (entityKeys === undefined)
            return []

        return Object.keys(entityKeys).map(key => playerSystem.entityIndex[key])
    }

    return {
        primary,
        accountState,
        exist,
        register,
        login,
        createPlayer,
        isPlayerNameExist,
        changePrimary,
        currentPlayers,
        genPlayer
    }
})
