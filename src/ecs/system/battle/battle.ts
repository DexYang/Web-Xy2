import { Client } from 'boardgame.io/client'
import { Local } from 'boardgame.io/multiplayer'
import type { Entity } from '~/ecs/entity/Entity'
import Game from './game'

if (import.meta.hot)
    import.meta.hot.accept()

export class Battle {
    activeParty: Array<any>
    passiveParty: Array<any>

    constructor(passiveParty: Array<Entity>) {
        const { primaryPlayer } = useAccount()

        // 初始化战斗
        this.activeParty = [primaryPlayer.value]
        this.passiveParty = passiveParty

        const count = this.activeParty.length + this.passiveParty.length

        for (const entity of this.activeParty) {
            entity.c('Player').client = Client({
                game: Game,
                matchID: 'default',
                playerID: entity.id,
                debug: true,
                numPlayers: count,
                multiplayer: Local()
            })

            entity.c('Player').client.start()
        }
    }

    async action() {
        // 等待玩家操作阶段
    }

    async calc() {
        // 计算战斗过程
    }

    async play() {
        // 播放战斗过程
    }
}
