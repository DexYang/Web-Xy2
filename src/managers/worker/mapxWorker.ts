import Module from '~/lib/wasm'

globalThis.onmessage = function (event) {
    const method = event.data.method
    if (method === 'getMapx') {
        const data = decodeJpeg(event.data.data, 'read_map_x')
        this.postMessage({ data, method: 'jpeg', id: event.data.id, blockIndex: event.data.blockIndex })
    } else if (method === 'getJpeg') {
        const data = decodeJpeg(event.data.data, 'read_map_1')
        this.postMessage({ data, method: 'jpeg', id: event.data.id, blockIndex: event.data.blockIndex })
    } else if (method === 'getMask' || method === 'getMaskBlend') {
        const data = method === 'getMask' ? decodeMask(event.data) : decodeMaskBlend(event.data)
        this.postMessage({ data, method: 'mask', id: event.data.id, maskIndex: event.data.maskIndex })
    }
}

function decodeJpeg(data: any, method: string) {
    const inBuffer = Module._malloc(data.byteLength)
    Module.HEAPU8.set(data, inBuffer)
    const outSize = 320 * 240 * 3
    const outBuffer = Module._malloc(outSize)

    Module.ccall(method, Boolean, [Number, Number, Number], [inBuffer, data.length, outBuffer])

    let ret = Module.HEAPU8.slice(outBuffer, outBuffer + outSize)

    const rgba = new Uint8Array(320 * 240 * 4)
    for (let i = 0; i < 240; i++) {
        for (let j = 0; j < 320; j++) {
            const index = i * 320 + j
            const index3 = index * 3
            const index4 = index * 4
            rgba[index4] = ret[index3]
            rgba[index4 + 1] = ret[index3 + 1]
            rgba[index4 + 2] = ret[index3 + 2]
            rgba[index4 + 3] = 255
        }
    }

    ret = void 0
    Module._free(inBuffer)
    Module._free(outBuffer)
    return rgba
}

function decodeMask({ data, w, h, x, y, rgb }: any) {
    const rgbBuffer = Module._malloc(rgb.length)
    Module.HEAPU8.set(rgb, rgbBuffer)

    const inBuffer = Module._malloc(data.byteLength)
    Module.HEAPU8.set(data, inBuffer)

    const outSize = Math.floor(w * h * 4)
    const outBuffer = Module._malloc(outSize)

    Module.ccall('read_mask', null, [Number, Number, Number, Number, Number, Number, Number], [inBuffer, outBuffer, rgbBuffer, x, y, w, h])

    const ret = Module.HEAPU8.slice(outBuffer, outBuffer + outSize)

    Module._free(inBuffer)
    Module._free(outBuffer)
    Module._free(rgbBuffer)
    return ret
}

function decodeMaskBlend({ data, w, h }: any) {
    const inBuffer = Module._malloc(data.byteLength)
    Module.HEAPU8.set(data, inBuffer)

    const outSize = Math.floor(w * h * 4)
    const outBuffer = Module._malloc(outSize)

    Module.ccall('read_mask_blend', null, [Number, Number, Number, Number, Number, Number, Number], [inBuffer, outBuffer, w, h])

    const ret = Module.HEAPU8.slice(outBuffer, outBuffer + outSize)

    Module._free(inBuffer)
    Module._free(outBuffer)
    return ret
}
