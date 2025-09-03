import type { Entity } from '../entity/Entity'

export interface SystemEventPayload {
    id: string
    [key: string]: any
}

export class SystemEvent extends CustomEvent<SystemEventPayload> {

}

export class System {
    order = 0

    tag: string = ''

    requirements: Array<string> = []

    noUpdate: boolean = false

    entityIds: {
        [key: string]: Entity
    }

    hookedMethod: { [key: string]: any } = {}

    constructor() {
        this.entityIds = {}
    }

    mount(_entity: Entity) {
        for (const key in this.hookedMethod) {
            Reflect.set(_entity, key, this.hookedMethod[key], _entity)
        }
    }

    update(_entity: Entity) {

    }

    unmount(_entity: Entity) {
        for (const key in this.hookedMethod) {
            Reflect.deleteProperty(_entity, key)
        }
    }

    addListener(type: string, f: (e: SystemEvent) => void) {
        window.addEventListener(type, (event: Event) => f(event as SystemEvent))
    }

    post(type: string, detail?: SystemEventPayload) {
        window.dispatchEvent(new SystemEvent(type, { detail }))
    }
}
