import { WAS } from '~/lib/WAS'
import { ResourceManager } from '../managers/ResourceManager'
import { WDFManager } from './WDFManager'
import { WorkerManager } from './WorkerManager'

interface FrameItem {
    w: number
    h: number
    x?: number
    y?: number
    url?: string
}

interface BlobItem extends FrameItem {
    pics: Array<FrameItem>
}

export class BlobManager {
    private static instance: BlobManager

    id: string

    wdm: WDFManager

    wm: WorkerManager

    requested: Map<string, boolean>

    pool: Map<string, any>

    resolvers: Map<string, any>

    pending: Map<string, Array<any>>

    loader: ResourceManager

    constructor() {
        this.id = Math.random().toString()
        this.wdm = WDFManager.getInstance()
        this.wm = WorkerManager.getInstance()
        this.loader = ResourceManager.getInstance()
        this.wm.bind(this)
        this.resolvers = new Map()
        this.pool = new Map()
        this.requested = new Map()
        this.pending = new Map()
    }

    async get(wdf: string, path_or_hash: string | number, animation = false): Promise<BlobItem | undefined> {
        const path = `${wdf}/${path_or_hash}`
        if (this.pool.has(path))
            return this.pool.get(path)
        if (this.requested.has(path) && this.requested.get(path)) { // 并发问题
            return await new Promise((resolve) => {
                if (!this.pending.has(path))
                    this.pending.set(path, [])
                this.pending.get(path)!.push(resolve)
            })
        }
        this.requested.set(path, true)

        const res: BlobItem = {
            w: 0,
            h: 0,
            pics: []
        }

        try {
            if (animation) {
                try {
                    const buf = await this.loader.read(`${this.loader.staticDir}/${path}.png`)
                    if (buf) {
                        const data = await buf.slice(0, 50)
                        const { width, height } = this.decode(data!)
                        res.w = width
                        res.h = height
                        const url = URL.createObjectURL(new Blob([buf]))
                        res.pics.push({ url, w: width, h: height })
                        this.resolve(path, res)
                        return res
                    }
                // eslint-disable-next-line unused-imports/no-unused-vars
                } catch (e) {
                    // console.log(e)
                }
            } else {
                let i = 0
                for (; ; i++) {
                    try {
                        const buf = await this.loader.read(`${this.loader.staticDir}/${path}/${i}.png`)
                        if (!buf)
                            break
                        const data = await buf.slice(0, 50)
                        const { width, height } = this.decode(data!)
                        res.w = width
                        res.h = height
                        const url = URL.createObjectURL(new Blob([buf]))
                        res.pics.push({ url, w: width, h: height })
                    // eslint-disable-next-line unused-imports/no-unused-vars
                    } catch (e: any) {
                        break
                    }
                }
                if (i > 0) {
                    this.resolve(path, res)
                    return res
                }
            }

            const item = await this.wdm.get(wdf, path_or_hash)
            if (!item)
                return
            if (item instanceof WAS) {
                item.readFrames(undefined, 1)
                this.wm.enPng({
                    id: this.id,
                    path,
                    data: {
                        frames: item.frames,
                        width: item.width,
                        height: item.height,
                        x: item.x,
                        y: item.y,
                        seq: item.seq
                    },
                    type: animation ? 'ani' : 'frames'
                })
                return await new Promise(resolve => this.resolvers.set(path, resolve))
            } else if ('image' in item) {
                this.wm.enPng({ id: this.id, path, data: item.image, type: 'tga' })
                return await new Promise(resolve => this.resolvers.set(path, resolve))
            } else if (item instanceof ArrayBuffer) {
                const mark = this.loader.decode(item, 0, 2)
                if (mark === '\xFF\xD8') {
                    const buf_blob: Blob | null = new Blob([item], { type: 'image/jpg' })
                    const url = URL.createObjectURL(buf_blob)
                    res.pics.push({ url, w: 0, h: 0 })
                    this.resolve(path, res)
                    return res
                } else if (mark === 'BM') {
                    const buf_blob: Blob | null = new Blob([item], { type: 'image/bmp' })
                    const url = URL.createObjectURL(buf_blob)
                    res.pics.push({ url, w: 0, h: 0 })
                    this.resolve(path, res)
                    return res
                }
            }
        } catch (e) {
            this.requested.set(path, false)
            throw e
        }
    }

    release(wdf: string, path_or_hash: string | number) {
        const path = `${wdf}/${path_or_hash}`
        if (this.pool.has(path)) {
            const url = this.pool.get(path)!
            URL.revokeObjectURL(url)
        }
        this.requested.delete(path)
        this.pool.delete(path)
        this.resolvers.delete(path)
        this.pending.delete(path)
    }

    receive(data: any) {
        const res: BlobItem = {
            w: 0,
            h: 0,
            pics: []
        }
        if (data.type === 'frames') {
            res.x = data.x
            res.y = data.y
            res.w = data.w
            res.h = data.h
            for (let i = 0; i < data.frames.length; i++) {
                const item = data.frames[i]
                const blob = new Blob([item.png], { type: 'image/png' })
                if (data.frames.length > 1)
                    this.loader.save(blob, `${data.path}/${i}.png`)
                else
                    this.loader.save(blob, `${data.path}.png`)

                const url = URL.createObjectURL(blob)
                res.pics.push({
                    url,
                    x: item.x,
                    y: item.y,
                    w: item.w,
                    h: item.h
                })
            }
        } else if (data.type === 'ani') {
            res.x = data.x
            res.y = data.y
            res.w = data.w
            res.h = data.h

            for (let i = 0; i < data.frames.length; i++) {
                const blob = new Blob([data.frames[i]], { type: 'image/png' })
                this.loader.save(blob, `${data.path}.png`)
                const url = URL.createObjectURL(blob)
                res.pics.push({ url, w: data.w, h: data.h })
            }
        } else if (data.type === 'tga') {
            res.w = data.w
            res.h = data.h
            const url = URL.createObjectURL(new Blob(data.frames, { type: 'image/png' }))
            res.pics.push({ url, w: data.w, h: data.h })
        }

        this.resolve(data.path, res)
    }

    resolve(path: string, res: any) {
        this.pool.set(path, res)
        if (this.resolvers.has(path) && this.resolvers.get(path))
            this.resolvers.get(path)(res)

        if (this.pending.has(path) && this.pending.get(path)) {
            const arr = this.pending.get(path)!
            arr.map(resolver => resolver(res))
        }
    }

    decode(data: ArrayBuffer) {
        const buff = new Uint8Array(data)
        let offset = 8
        const out = { width: 0, height: 0 }
        const magic = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]
        for (let i = 0; i < 8; i++) {
            if (buff[i] !== magic[i])
                return out
        }

        while (offset < buff.length) {
            const len = this.readUint(buff, offset)
            offset += 4
            const type = this.readASCII(buff, offset, 4)
            offset += 4

            if (type === 'IHDR') {
                out.width = this.readUint(buff, offset)
                offset += 4
                out.height = this.readUint(buff, offset)
                offset += 4
                break
            }
            offset += len
        }
        return out
    }

    readUint(buff: Uint8Array, p: number) {
        return (buff[p] * (256 * 256 * 256)) + ((buff[p + 1] << 16) | (buff[p + 2] << 8) | buff[p + 3])
    }

    readASCII(buff: Uint8Array, p: number, l: number) {
        let s = ''
        for (let i = 0; i < l; i++)
            s += String.fromCharCode(buff[p + i])
        return s
    }

    public static getInstance() {
        if (!BlobManager.instance)
            BlobManager.instance = new BlobManager()

        return BlobManager.instance
    }
}
