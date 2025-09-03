import type { PositionProperties } from './PositionComponent'
import { Point } from 'pixi.js'
import { PositionComponent } from './PositionComponent'

interface MovementProperties extends PositionProperties {

}

export class MovementComponent extends PositionComponent {
    tag = 'Movement'

    direction: Ref<number>

    zIndex: number

    target: Point

    targetList: Array<Point>

    isRunning: boolean

    isNewTarget: boolean

    watch: any

    constructor(properties: MovementProperties, playerKey: string) {
        super(properties, playerKey)

        this.direction = ref(0)
        this.zIndex = this.properties.value.y

        this.targetList = []
        this.target = new Point()
        this.isRunning = false
        this.isNewTarget = false
    }
}
