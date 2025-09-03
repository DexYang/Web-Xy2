import { Component, type Properties } from './Component'

export interface AttributeProperties extends Properties {
    转生: number
    等级: number

    气血: [number, number]
    法力: [number, number]
    攻击: number
    速度: number

    潜力: number

    根骨: number
    灵性: number
    力量: number
    敏捷: number
}

export class AttributeComponent extends Component<AttributeProperties> {
    tag = 'Attribute'
}
