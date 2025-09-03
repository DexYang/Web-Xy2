import { ResourceManager } from '~/managers/ResourceManager'

export class UnFile {
    id: string

    path?: string

    loader: ResourceManager

    fileHandle?: File

    read: any

    constructor(path?: string) {
        this.id = Math.random().toString()
        this.loader = ResourceManager.getInstance()
        this.path = path

        this.read = path
            ? async (start: number, end: number) => {
                if (this.fileHandle === undefined)
                    this.fileHandle = await this.loader.getFileHandle(this.path!)
                if (this.fileHandle)
                    return this.loader.read(this.fileHandle, start, end)
            }
            : undefined
    }

    decode(buf: ArrayBuffer, start: number, end: number): string {
        return this.loader.decode(buf, start, end)
    }

    readU32(buf: ArrayBuffer | Uint8Array, start: number): number {
        return new Uint32Array(buf.slice(start, start + 4))[0]
    }

    read32(buf: ArrayBuffer | Uint8Array, start: number): number {
        return new Int32Array(buf.slice(start, start + 4))[0]
    }

    readU16(buf: ArrayBuffer | Uint8Array, start: number): number {
        return new Uint16Array(buf.slice(start, start + 2))[0]
    }

    read16(buf: ArrayBuffer | Uint8Array, start: number): number {
        return new Int16Array(buf.slice(start, start + 2))[0]
    }

    readU8(buf: ArrayBuffer | Uint8Array, start: number): number {
        return new Uint8Array(buf.slice(start, start + 1))[0]
    }
}
