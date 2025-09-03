import type { Component } from '../component/Component'
import type { System } from '../system/System'
import systems from '../system/index'

export class Entity {
    tag: string = ''

    init: Array<string> = []

    key?: string

    id: string

    components: Record<string, Component<any>>

    systems: Record<string, System>

    updateSystems: Record<string, System>

    constructor() {
        this.id = crypto.randomUUID()
        this.components = {}
        this.systems = {}
        this.updateSystems = {}
    }

    async addComponent(c: Component<any>, mount = false) {
        this.components[c.tag] = c
        mount && this.mountSystem()
    }

    async removeComponent(c: string, mount = false) {
        delete this.components[c]
        mount && this.mountSystem()
    }

    destroy() {
        for (const sysTag in this.systems) {
            const systemInstance = this.systems[sysTag]
            systemInstance.unmount(this)
            delete systemInstance.entityIds[this.id]
        }
        this.systems = {}
        this.updateSystems = {}
        this.components = {}
    }

    c(c: string, key?: string) {
        if (key === void 0)
            return this.components[c]

        if (c in this.components) {
            return this.components[c].properties.value[key]
        }
        return void 0
    }

    update() {
        for (const sysTag in this.updateSystems) {
            const systemInstance = this.updateSystems[sysTag]
            systemInstance.update(this)
        }
    }

    async mountSystem() {
        const needToUnmountSystems = { ...this.systems }
        const needToMountSystems: { [key: number ]: Array<System> } = {}
        for (const componentTag in this.components) {
            if (systems[componentTag]) {
                for (const systemInstance of systems[componentTag]) {
                    let ok = true
                    for (const requireComp of systemInstance.requirements) {
                        if (!(requireComp in this.components)) {
                            ok = false
                            break
                        }
                    }
                    if (ok) {
                        const order = systemInstance.order
                        if (!needToMountSystems[order]) {
                            needToMountSystems[order] = []
                        }
                        needToMountSystems[order].push(systemInstance)
                    }
                }
            }
        }

        const needToMountSystemsKeys = Object.keys(needToMountSystems).sort()

        for await (const order of needToMountSystemsKeys) {
            for await (const systemInstance of needToMountSystems[Number.parseInt(order)]) {
                if (!(systemInstance.tag in this.systems)) {
                    await systemInstance.mount(this)
                    systemInstance.entityIds[this.id] = this
                    this.systems[systemInstance.tag] = systemInstance
                    if (!systemInstance.noUpdate)
                        this.updateSystems[systemInstance.tag] = systemInstance
                } else { // 这个system已存在
                    delete needToUnmountSystems[systemInstance.tag]
                }
            }
        }

        for (const sysTag in needToUnmountSystems) {
            const systemInstance = needToUnmountSystems[sysTag]
            await systemInstance.unmount(this)
            delete systemInstance.entityIds[this.id]
            delete this.systems[sysTag]
            delete this.updateSystems[sysTag]
        }
    }

    call(func: any, ...args: any): any {
        if (Reflect.has(this, func)) {
            // @ts-expect-error any
            return Reflect.apply(this[func], this, args)
        }
    }
}
