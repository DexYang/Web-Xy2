import type { Properties } from './Component'
import { Component } from './Component'

export const 名字颜色: { [key: number]: string } = {
    0: '#00FF00',
    1: '#FF7F50',
    2: '#00BFFF',
    3: '#FF0000'
}

export interface PlayerProperties extends Properties {
    名字: string

    种族: string
    性别: string

    声望: [number, number]
    战绩: [number, number]

    称谓: {
        selected: string
        all: Array<string>
    }

    经验: [number, number]
}

export class PlayerComponent extends Component<PlayerProperties> {
    tag = 'Player'

    mapWatch: any
}
