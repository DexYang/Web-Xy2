const ITEMS: { [key: string]: any } = {}

async function init() {
    const modules = import.meta.glob('./药品/**.ts')

    for (const key in modules) {
        const nameMatch = key.match(/^\.\/药品\/(.+)\.ts/)
        if (!nameMatch)
            continue

        const module: any = await modules[key]()

        ITEMS[nameMatch[1]] = module.default
    }
}

init()

export default ITEMS
