import type { Application, Container, Ticker } from 'pixi.js'
import type { Viewport } from 'pixi-viewport'
import type { WatchStopHandle } from 'vue'
import type { Properties } from './Component'
import type { MapX } from '~/lib/MapX'
import { Component } from './Component'

export interface MapIdProperties extends Properties {
    map: string
}

export class BattleComponent extends Component<MapIdProperties> {
    tag = 'Battle'

    app?: Application

    mapx?: MapX

    viewport?: Viewport

    shapeContainer?: Container

    blockContainer?: Container

    unWatchWidth?: WatchStopHandle

    unWatchHeight?: WatchStopHandle

    updateTicker?: Ticker

    blockTicker?: Ticker
}
