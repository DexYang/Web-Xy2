import type { Properties } from './Component'
import type { State } from '~/core/state'
import { Container } from 'pixi.js'
import { StateEnum } from '~/core/state'
import { Component } from './Component'

export interface CharProperties extends Properties {
    charId: number

    charName?: string

    states?: Array<StateEnum>
}

export class CharacterComponent extends Component<CharProperties> {
    tag = 'Character'

    duration: number

    container: Container

    states: Map<StateEnum, State>

    state: Ref<StateEnum>

    constructor(properties: CharProperties, playerKey: string) {
        super(properties, playerKey)

        this.duration = 100

        this.state = ref(StateEnum.stand)

        this.states = new Map()

        this.container = new Container()
        this.container.sortableChildren = false
    }
}
