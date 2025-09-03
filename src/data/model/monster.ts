import MONSTER, { PetFormula } from '~/data/path/pet'

export function newMonster(monster: string) {
    const instance = MONSTER[monster] as any

    const id = crypto.randomUUID()

    return {
        [id]: {
            id,
            Character: {
                charId: instance.charId,
                charName: instance.charName
            },
            Movement: {
                x: 0,
                y: 0
            },
            Monster: {
                名字: instance.charName,

                忠诚: 100,
                亲密: 0,

                战绩: [0, 0],
                经验: [0, 100],

                初始气血: instance.HP,
                初始法力: instance.MP,
                初始攻击: instance.AP,
                初始速度: instance.speed,
                成长率: instance.growth,

                龙骨: 0
            },
            Attribute: {
                转生: 0,
                等级: 0,
                气血: [instance.HP, instance.HP],
                法力: [instance.MP, instance.MP],
                攻击: instance.AP,
                速度: PetFormula.SP(instance.growth, 0, instance.speed),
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
            }
        }
    }
}
