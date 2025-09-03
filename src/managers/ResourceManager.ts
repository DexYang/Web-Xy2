import type { Ref } from 'vue'
import { until } from '@vueuse/core'
import { get, set } from 'idb-keyval'
import { ref } from 'vue'
import fontData from '~/data/path/font'

const decoder = new TextDecoder('utf-8')

export class ResourceManager {
    private static instance: ResourceManager

    resources: Map<string, FileSystemFileHandle | undefined>

    saveHandler: FileSystemDirectoryHandle | undefined

    loaded: Ref<boolean>

    needToLoadAutomatically: Ref<boolean>

    configPath: string

    staticDir = 'static'

    exploreFiles = ['scene', 'newscene', 'font', this.staticDir]

    constructor() {
        this.resources = new Map()
        this.saveHandler = undefined
        this.loaded = ref<boolean>(false)
        this.needToLoadAutomatically = ref<boolean>(false)
        this.configPath = ''
    }

    static getInstance() {
        if (!ResourceManager.instance) {
            ResourceManager.instance = new ResourceManager()
            ResourceManager.instance.load()
        }

        return ResourceManager.instance
    }

    async load() {
        const directoryHandle = await get('directory')
        if (!directoryHandle) { // get Handler failed
            this.needToLoadAutomatically.value = true
            return
        }
        await this.loadResource(directoryHandle)
    }

    async loadManually() {
        // @ts-expect-error any
        const directoryHandle = await window.showDirectoryPicker({ mode: 'readwrite' })
        await set('directory', directoryHandle)
        this.loadResource(directoryHandle)
    }

    async loadResource(directoryHandle: any) {
        try {
            for await (const handle of this.getFilesRecursively(directoryHandle))
                this.resources.set(`${handle.path}`, handle)
            this.saveHandler = await directoryHandle.getDirectoryHandle(this.staticDir, { create: true })
            this.loaded.value = true
            await this.loadFont()
        } catch (e) {
            this.loaded.value = false
            this.needToLoadAutomatically.value = true
            console.error(`加载资源失败${e}`)
        }
    }

    async* getFilesRecursively(entry: any, prePath = '', level = -1): any {
        if (entry.kind === 'file') {
            entry.path = level > 0 ? `${prePath}/${entry.name}` : `${entry.name}`
            yield entry
        } else if (entry.kind === 'directory' && (level === -1 || level >= 1 || this.exploreFiles.includes(entry.name))) {
            for await (const handle of entry.values())
                yield* this.getFilesRecursively(handle, level > 0 ? `${prePath}/${entry.name}` : level === 0 ? `${entry.name}` : '', level + 1)
        }
    }

    async getFileHandle(file: string) {
        if (this.loaded.value !== true)
            await until(this.loaded).toBe(true)
        const _file = this.resources.get(file)
        if (_file instanceof FileSystemHandle)
            return await _file.getFile()
    }

    async read(file: string | File, start?: number, end?: number) {
        let fileHandle: any = file
        if (typeof (fileHandle) === 'string')
            fileHandle = await this.getFileHandle(fileHandle)

        if (start === undefined)
            start = 0

        if (fileHandle instanceof File) {
            if (end === undefined)
                end = fileHandle.size
            return await fileHandle.slice(start, end).arrayBuffer()
        }
    }

    decode(buf: ArrayBuffer, start: number, end: number): string {
        return decoder.decode(buf.slice(start, end))
    }

    async save(blob: Blob, fileName: string) {
        const fileNames = fileName.split('/')
        let directoryHandle = this.saveHandler
        let fileHandle
        for (let i = 0; i < fileNames.length; i++) {
            const _fileName = fileNames[i]
            if (i < fileNames.length - 1)
                directoryHandle = await directoryHandle!.getDirectoryHandle(_fileName, { create: true })
            else
                fileHandle = await directoryHandle!.getFileHandle(_fileName, { create: true })
        }
        const writeStream = await fileHandle!.createWritable()
        await writeStream?.write(blob)
        writeStream?.close()
    }

    async loadFont() {
        for (const font_name in fontData) {
            const font_path = fontData[font_name]
            try {
                const font_buf = await this.read(font_path)
                // const font_buf = await this.read(font_path)
                if (font_buf) {
                    const font_face = new FontFace(font_name, font_buf)
                    const loaded_font_face = await font_face.load()
                    document.fonts.add(loaded_font_face)
                    // eslint-disable-next-line no-console
                    console.debug(`字体加载成功 - ${font_name} - ${font_path}`)
                }
            } catch (e) {
                console.error(`字体加载失败 - ${font_name} - ${font_path}`)
                console.error(e)
            }
        }
    }

    isLoaded() { return this.loaded }
}

export function getResourceManager() {
    return ResourceManager.getInstance()
}
