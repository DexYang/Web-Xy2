const components: { [key: string]: any } = {}

export async function initComponents() {
    const modules = import.meta.glob('./**Component.ts', { eager: true })

    for (const key in modules) {
        const nameMatch = key.match(/^\.\/(.+)Component\.ts/)
        if (!nameMatch)
            continue

        // const module: any = await modules[key]()

        components[nameMatch[1]] = (modules[key] as any)[`${nameMatch[1]}Component`]

        // console.log(modules[key][`${nameMatch[1]}Component`])
    }
}

initComponents()

export default components
