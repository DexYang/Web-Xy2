import { Component, type Properties } from './Component'

export interface MonsterProperties extends Properties {
    名字: string

    忠诚: number
    亲密: number

    战绩: [number, number]
    经验: [number, number]

    初始气血: number
    初始法力: number
    初始攻击: number
    初始速度: number
    成长率: number

    龙骨: number

    变色?: Array<number>
}

export class MonsterComponent extends Component<MonsterProperties> {
    tag = 'Monster'
}
