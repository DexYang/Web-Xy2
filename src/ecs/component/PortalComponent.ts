import type { Properties } from './Component'
import { Component } from './Component'

export interface PortalProperties extends Properties {
    target: string
    targetX: number
    targetY: number
}

export class PortalComponent extends Component<PortalProperties> {
    tag = 'Portal'
}
