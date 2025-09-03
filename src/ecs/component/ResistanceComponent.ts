import { Component, type Properties } from './Component'

export interface ResistanceProperties extends Properties {
    抗风: number
    抗火: number
    抗水: number
    抗雷: number

    抗混乱: number
    抗封印: number
    抗昏睡: number
    抗中毒: number
    抗毒伤害: number
    抗中毒上限: number

    抗震慑: number

    抗遗忘: number
    抗鬼火: number
    抗三尸虫: number

    抗反震: number
    抗灵宝伤害: number

    抗物理: number
    防御: number

    抗水法狂暴率: number
    抗火法狂暴率: number
    抗雷法狂暴率: number
    抗风法狂暴率: number
    抗鬼火狂暴率: number

    躲闪率: number
    反震率: number
    反震程度: number

    每回合HP: number
    每回合MP: number

    尘埃落定: number
    化血成碧: number
    上善若水: number
    灵犀一点: number
    明珠有泪: number
    美人迟暮: number
}

export class ResistanceComponent extends Component<ResistanceProperties> {
    tag = 'Resistance'

    props: ResistanceProperties

    constructor(properties: ResistanceProperties) {
        super(properties)
        this.props = properties
    }
}
