import type { AnimatedSprite } from 'pixi.js'
import type { Entity } from '~/ecs/entity/Entity'
import { Container } from 'pixi.js'

export enum StateEnum {
    run = 'run',
    walk = 'walk',
    stand = 'stand',
    stand2 = 'stand2',
    attack = 'attack'
}

export class State extends Container<AnimatedSprite> {
    duration = 100

    char_id: number

    action: string

    parentEntity?: Entity

    constructor(char_id: number, action: string) {
        super()
        this.char_id = char_id
        this.action = action
    }

    async setup(direction_num: number) {
        const animatedSpriteArray = await getShapeAnimation(this.char_id, this.action, direction_num, this.duration)
        if (animatedSpriteArray) {
            for (const ani of animatedSpriteArray) {
                ani.onLoop = () => this.onLoop()
                ani.visible = false
                ani.stop()
                this.addChild(ani)
            }
        }
        this.visible = false
    }

    onLoop() {
        //
    }

    stop(d: number) {
        const animatedSprite = this.getChildAt(d) as AnimatedSprite
        animatedSprite.stop()
        animatedSprite.visible = false
    }

    play(d: number) {
        const animatedSprite = this.getChildAt(d) as AnimatedSprite
        animatedSprite.gotoAndPlay(0)
        animatedSprite.visible = true
    }
}

export class StandState extends State {
    loop_count = 0
    loop_max = 3
    other = StateEnum.stand2
    onLoop() {
        if (this.loop_count >= this.loop_max) {
            this.loop_count = 0
            this.parentEntity!.call('switchState', this.other)
        }
        this.loop_count++
    }
}

export class Stand2State extends StandState {
    loop_max = 1
    loop_count = 0
    other = StateEnum.stand
}

export class AttackState extends State {
    duration = 80
}

export async function get_state(char_id: number, state: StateEnum, npc = false) {
    let _state
    if (state === StateEnum.stand)
        _state = new StandState(char_id, state)

    else if (state === StateEnum.stand2)
        _state = new Stand2State(char_id, state)

    else if (state === StateEnum.attack)
        _state = new AttackState(char_id, state)

    else
        _state = new State(char_id, state)

    await _state.setup(npc ? 1 : 0)

    if (npc)
        _state.onLoop = () => {}
    return _state
}
