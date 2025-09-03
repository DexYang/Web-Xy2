import type { IDecodedTga } from '@lunapaint/tga-codec'
import { decodeTga } from '@lunapaint/tga-codec'
import { UnFile } from './UnFile'
import { WAS } from './WAS'

class Item {
    hash!: number
    offset!: number
    size!: number
    spaces!: number
}

export class WDF extends UnFile {
    n!: number

    map!: Map<number, Item>

    async setup() {
        let buf = await this.read(0, 12)
        const flag = this.decode(buf, 0, 4)
        if (flag !== 'PFDW') {
            // eslint-disable-next-line no-console
            console.log(`Incorrect WDF Format: ${this.path}`)
            return
        }
        this.n = this.readU32(buf, 4)
        const offset = this.readU32(buf, 8)

        buf = await this.read(offset, offset + this.n * 16)

        this.map = new Map<number, Item>()
        for (let i = 0; i < this.n; i++) {
            const item = new Item()
            item.hash = this.readU32(buf, i * 16)
            item.offset = this.readU32(buf, i * 16 + 4)
            item.size = this.readU32(buf, i * 16 + 8)
            item.spaces = this.readU32(buf, i * 16 + 12)
            this.map.set(item.hash, item)
        }

        buf = null
    }

    async get(hash: number) {
        const item = this.map.get(hash)
        if (item === undefined)
            return
        const buf = await this.read(item.offset, item.offset + item.size)

        const mark = this.decode(buf, 0, 2)

        if (mark === 'SP') { // TCP TCA WAS
            return new WAS(buf)
        } else if (mark === '\x00\x00') {
            const decoded: IDecodedTga | null = await decodeTga(new Uint8Array(buf))
            // decoded.image.data
            // decoded.image.width
            // decoded.image.height
            return decoded
        }
        return buf
    }
}

export async function getWDF(path: string): Promise<WDF> {
    const wdf = new WDF(path)
    await wdf.setup()
    return wdf
}
