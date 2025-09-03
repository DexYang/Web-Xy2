import { Component, type Properties } from './Component'

export interface NPCProperties extends Properties {
    名字: string
    script?: () => void
}

export class NPCComponent extends Component<NPCProperties> {
    tag = 'NPC'
}
