import type { FrameObject } from 'pixi.js'
import { Texture } from 'pixi.js'
import { ResourceManager } from '~/managers/ResourceManager'
import { UnFile } from './UnFile'
import Module from './wasm'

export class TextureFrame implements FrameObject {
    texture!: Texture
    time!: number
}

export class Frame {
    data!: ArrayBuffer
    w!: number
    h!: number
    x!: number
    y!: number
}

export class WAS extends UnFile {
    buf: ArrayBuffer

    flag: string
    head_size: number

    direction_num: number
    frame_num: number

    pic_num: number

    width: number
    height: number

    x: number
    y: number

    pal: ArrayBuffer
    pic_offsets: Array<number>
    frames!: Array<Array<Frame> | any>
    seq!: Array<number>

    constructor(buf: ArrayBuffer) {
        super()

        this.buf = buf
        this.flag = this.decode(buf, 0, 2)
        this.head_size = this.readU16(buf, 2)

        this.direction_num = this.readU16(buf, 4)
        this.frame_num = this.readU16(buf, 6)
        this.pic_num = this.direction_num * this.frame_num

        this.width = this.readU16(buf, 8)
        this.height = this.readU16(buf, 10)
        this.x = this.read16(buf, 12)
        this.y = this.read16(buf, 14)

        let offset = 16
        if (this.head_size > 12) {
            this.seq = []
            for (let i = 0; i < this.head_size - 12; i++)
                this.seq.push(this.readU8(buf, offset + i))
        }

        offset += this.head_size - 12

        this.pal = buf.slice(offset, offset + 512)
        offset += 512
        this.pal = this.convertPal()

        this.pic_offsets = []
        for (let i = 0; i < this.pic_num; i++) {
            const _offset = this.readU32(buf, offset + i * 4)
            if (_offset)
                this.pic_offsets.push(_offset + 4 + this.head_size)
            else
                this.pic_offsets.push(_offset)
        }
    }

    getPal() {
        return this.pal
    }

    readFrames(pal = this.pal, _direction_num = 0, texture = false, duration = 100) {
        this.frames = []
        const palBuffer = Module._malloc(256 * 4)
        Module.HEAPU8.set(pal, palBuffer)

        for (let i = 0; i < this.direction_num; i++) {
            if (_direction_num > 0 && i >= _direction_num) // _direction_num在大于0时，意味着只选取_direction_num个方向的动画
                break

            this.frames.push([])

            for (let j = 0; j < this.frame_num; j++) {
                const index = i * this.frame_num + j
                const frame_offset = this.pic_offsets[index]
                if (frame_offset === 0) {
                    this.frames[i].push(this.frames[i][this.frames[i].length - 1])
                    continue
                }
                const frame = new Frame()
                frame.x = this.read32(this.buf, frame_offset)
                frame.y = this.read32(this.buf, frame_offset + 4)
                frame.w = this.readU32(this.buf, frame_offset + 8)
                frame.h = this.readU32(this.buf, frame_offset + 12)

                let frame_size
                if (index < this.pic_num - 1)
                    frame_size = this.pic_offsets[index + 1] - this.pic_offsets[index]
                else
                    frame_size = this.buf.byteLength - this.pic_offsets[index]

                if (frame_size <= 0)
                    frame_size = this.buf.byteLength - this.pic_offsets[index]

                const frame_buf = this.buf.slice(frame_offset, frame_offset + 16 + frame_size)

                frame.data = this.readFrame(frame_buf, palBuffer, frame.w, frame.h)

                if (texture) {
                    const tf = new TextureFrame()
                    tf.texture = Texture.from({
                        resource: frame.data,
                        width: frame.w,
                        height: frame.h,
                        alphaMode: 'no-premultiply-alpha'
                    })
                    // @ts-expect-error any
                    tf.texture.defaultAnchor = { x: frame.x / frame.w, y: frame.y / frame.h }
                    tf.time = this.seq && this.seq.length > 0 ? duration * this.seq[j] : duration

                    this.frames[i].push(tf)
                } else {
                    this.frames[i].push(frame)
                }
            }
        }
        Module._free(palBuffer)
        return this.frames
    }

    readFrame(buf: ArrayBuffer, palBuffer: number, w: number, h: number) {
        let uint8Array: Uint8Array | null = new Uint8Array(buf)
        const inBuffer = Module._malloc(buf.byteLength)
        Module.HEAP8.set(uint8Array, inBuffer)
        const outSize = w * h * 4
        const outBuffer = Module._malloc(outSize)

        Module.ccall('read_frame', null, [Number, Number, Number], [inBuffer, palBuffer, outBuffer])

        const res = Module.HEAPU8.slice(outBuffer, outBuffer + outSize)

        Module._free(inBuffer)
        Module._free(outBuffer)
        uint8Array = null
        return res
    }

    convertPal() {
        const uint8Array = new Uint8Array(this.pal)
        const inBuffer = Module._malloc(uint8Array.length)
        Module.HEAPU8.set(uint8Array, inBuffer)
        const outSize = 256 * 4
        const outBuffer = Module._malloc(outSize)

        Module.ccall('read_color_pal', null, [Number, Number], [inBuffer, outBuffer])

        const res = Module.HEAPU8.slice(outBuffer, outBuffer + outSize)

        Module._free(inBuffer)
        Module._free(outBuffer)

        return res
    }
}

export async function getWAS(path: string): Promise<WAS> {
    const loader = ResourceManager.getInstance()
    const buf = await loader.read(path)
    return new WAS(buf!)
}
