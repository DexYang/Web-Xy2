import type { WDF } from '~/lib/WDF'
import str2gbk from 'str2gbk'
import Module from '~/lib/wasm'
import { getWDF } from '~/lib/WDF'

export class WDFManager {
    private static instance: WDFManager

    id: string

    map: Map<string, WDF>

    constructor() {
        this.id = Math.random().toString()
        this.map = new Map()
    }

    async getShape(id: number, action: string) {
        let wdf = 'shape.wdf'
        if (id < 40) {
            wdf = 'shape.wdf' // 0转角色
        } else if (id <= 45) {
            wdf = 'shape.wd1' // 1转角色
        } else if (id < 50) {
            wdf = 'shape.wd2' // 男孩女孩
        } else if (id < 60) {
            wdf = 'shape.wd7' // 3转角色
        } else if (id < 72) {
            wdf = 'shape.wda' // 鬼族
        } else if (id < 2095) {
            wdf = 'shape.wdf' // 普通召唤兽
        } else if (id < 2106) {
            wdf = 'shape.wd2' // 10-14称召唤兽
        } else if (id < 2111) {
            wdf = 'shape.wd5' // 天书召唤兽
        } else if (id < 2116) {
            wdf = id === 2111 || id === 2113 ? 'shape.wd7' : 'shape.wd8' // 五常神兽
        } else if (id <= 2150) {
            wdf = 'shape.wd8'
        }
        return await this.get(wdf, `char/${(`000${id}`).slice(-4)}/${action}.tcp`)
    }

    async get(wdf: string, path_or_hash: string | number) {
        let wdf_instance: WDF | undefined
        if (!this.map.has(wdf)) {
            wdf_instance = await getWDF(wdf)
            this.map.set(wdf, wdf_instance)
        } else {
            wdf_instance = this.map.get(wdf)
        }

        let hash
        if (typeof path_or_hash === 'string') {
            if (path_or_hash.startsWith('0x')) {
                hash = Number.parseInt(path_or_hash, 16)
            } else {
                const strBuffer = str2gbk(path_or_hash)
                const strPointer = Module._malloc(strBuffer.length + 1)
                Module.HEAP8.set(strBuffer, strPointer)
                Module.HEAP8[strPointer + strBuffer.length] = 0 // 以 0 结尾

                const outPointer = Module._malloc(4)
                // hash = Module._get_hash(strPointer)
                Module.ccall('get_hash', null, [Number, Number], [strPointer, outPointer])

                let buf = Module.HEAPU32.slice(outPointer / 4, outPointer / 4 + 1)

                hash = new Uint32Array(buf)[0]

                Module._free(strPointer)
                Module._free(outPointer)
                buf = null
            }
        } else {
            hash = path_or_hash
        }

        // eslint-disable-next-line no-console
        console.debug(`WDF资源读取[${wdf}:${path_or_hash}], hash: ${hash}`)

        return await wdf_instance?.get(hash)
    }

    public static getInstance() {
        if (!WDFManager.instance)
            WDFManager.instance = new WDFManager()

        return WDFManager.instance
    }
}

export function useWDFManager(): WDFManager {
    return WDFManager.getInstance()
}
