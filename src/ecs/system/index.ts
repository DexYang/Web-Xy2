import type { System } from './System'

const componentTagIndexSystem: { [key: string]: Array<System> } = {}

export const SYSTEMS: { [key: string]: System } = {}

export async function initSystems() {
    const modules = import.meta.glob('./**System.ts', { eager: true })

    for (const key in modules) {
        const nameMatch = key.match(/^\.\/(.+)System\.ts/)
        if (!nameMatch)
            continue

        // const module: any = await modules[key]()
        // eslint-disable-next-line new-cap
        const instance = new (modules[key] as any).default()

        SYSTEMS[nameMatch[1]] = instance

        for (const compTag of instance.requirements) {
            if (!(compTag in componentTagIndexSystem))
                componentTagIndexSystem[compTag] = []
            componentTagIndexSystem[compTag].push(instance)
        }
    }
}

initSystems()

export function getSystem(name: string) {
    return SYSTEMS[name]
}

export default componentTagIndexSystem
