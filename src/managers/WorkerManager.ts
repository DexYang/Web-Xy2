import LoadWorker from './worker/mapxWorker?worker'
import PngWorker from './worker/pngWorker?worker'

export class WorkerManager {
    private static instance: WorkerManager

    loadWorker: Worker

    pngWorker: Worker

    listener: Map<string, any>

    constructor() {
        this.listener = new Map()

        this.loadWorker = new LoadWorker()
        this.loadWorker.onmessage = e => this.onmessage(e)

        this.pngWorker = new PngWorker()
        this.pngWorker.onmessage = e => this.onmessage(e)
    }

    destroy() {
        this.loadWorker.terminate()
        this.pngWorker.terminate()
    }

    bind(item: any) {
        if (item && item.id)
            this.listener.set(item.id, item)
    }

    remove(item: any) {
        if (item && item.id)
            this.listener.delete(item.id)
    }

    enPng(data: any) {
        this.pngWorker.postMessage(data)
    }

    deMapx(data: any) {
        this.loadWorker.postMessage(data)
    }

    onmessage(e: any) {
        const { data } = e
        if (data.id && this.listener.has(data.id))
            this.listener.get(data.id).receive(data)
    }

    public static getInstance() {
        if (!WorkerManager.instance)
            WorkerManager.instance = new WorkerManager()

        return WorkerManager.instance
    }
}
