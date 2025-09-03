import type { Properties } from './Component'
import { Component } from './Component'

export interface WuXingProperties extends Properties {
    金: number
    木: number
    水: number
    火: number
    土: number

    强力克金: number
    强力克木: number
    强力克水: number
    强力克火: number
    强力克土: number

    增加强克效果: number
    抵御强克效果: number
}

export class WuXingComponent extends Component<WuXingProperties> {
    tag = 'WuXing'

    props: WuXingProperties

    constructor(properties: WuXingProperties, playerKey: string) {
        super(properties, playerKey)
        this.props = properties
    }
}
