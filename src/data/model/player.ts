import { characters } from '~/data/path/characters'
import { newItem } from './item'
import { newMonster } from './monster'

export interface IPlayerComponentsData {

}

export interface IPlayerData extends IPlayerComponentsData {
    id: string
    key: string
    lastHeartbeat: Date
}

export function newPlayer(charId: number, name: string): IPlayerComponentsData {
    const race = charId <= 6 ? '人' : (charId <= 12 ? '魔' : (charId <= 18 ? '仙' : '鬼'))

    const gender = [1, 2, 3].includes(charId % 6) ? '男' : '女'

    return {
        Character: {
            charId,
            charName: characters[charId].角色名
        },
        Movement: {
            x: 500,
            y: 500,
            map: '新长安'
        },
        Player: {
            名字: name,
            种族: race,
            性别: gender,
            声望: [0, 100],
            战绩: [0, 0],
            称谓: {
                selected: '',
                all: []
            },
            经验: [0, 100]
        },
        Attribute: {
            转生: 0,
            等级: 0,
            气血: [100, 100],
            法力: [100, 100],
            攻击: 50,
            速度: 0,
            潜力: 0,
            根骨: 0,
            灵性: 0,
            力量: 0,
            敏捷: 0
        },
        Resistance: {
            抗风: 0,
            抗火: 0,
            抗水: 0,
            抗雷: 0,

            抗混乱: 0,
            抗封印: 0,
            抗昏睡: 0,
            抗中毒: 0,
            抗毒伤害: 0,
            抗中毒上限: 0,

            抗震慑: 0,

            抗遗忘: 0,
            抗鬼火: 0,
            抗三尸虫: 0,

            抗反震: 0,
            抗灵宝伤害: 0,

            抗物理: 0,
            防御: 0,

            抗水法狂暴率: 0,
            抗火法狂暴率: 0,
            抗雷法狂暴率: 0,
            抗风法狂暴率: 0,
            抗鬼火狂暴率: 0,

            躲闪率: 0,
            反震率: 0,
            反震程度: 0,

            每回合HP: 0,
            每回合MP: 0,

            尘埃落定: 0,
            化血成碧: 0,
            上善若水: 0,
            灵犀一点: 0,
            明珠有泪: 0,
            美人迟暮: 0
        },
        WuXing: {
            金: 0,
            木: 0,
            水: 0,
            火: 0,
            土: 0,

            强力克金: 0,
            强力克木: 0,
            强力克水: 0,
            强力克火: 0,
            强力克土: 0,

            增加强克效果: 0,
            抵御强克效果: 0
        },
        Pet: {
            召唤兽: {
                selected: -1,
                all: {
                    ...newMonster('猴精'),
                    ...newMonster('黄金兽')
                }
            },
            宠物: {
                charId: -1,
                name: '',
                等级: 0
            }
        },
        Inventory: {
            金钱: 10000,
            存款: 200000,
            包裹: {
                一: {
                    1: {
                        size: 1,
                        item: newItem('香草')
                    }
                },
                任务: {

                }
            },
            当铺: {
                一: {

                }
            }
        }
    }
}
