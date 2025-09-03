import type { Sprite } from 'pixi.js'
import type { Properties } from './Component'
import { Component } from './Component'

export interface ResourceProperties extends Properties {
    wdf: string

    pathHash: string
}

export class SpriteComponent extends Component<ResourceProperties> {
    tag = 'Sprite'

    sprite?: Sprite
}
