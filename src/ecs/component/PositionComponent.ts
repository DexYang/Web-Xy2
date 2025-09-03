import type { Properties } from './Component'
import { Component } from './Component'

export interface PositionProperties extends Properties {
    x: number
    y: number
    z?: number
    map?: string
}

export class PositionComponent extends Component<PositionProperties> {
    tag = 'Position'
}
