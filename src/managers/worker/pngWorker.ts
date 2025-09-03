import { UPNG } from '@xy2/upng-js'

globalThis.onmessage = function (event) {
    const { id, path, data, type } = event.data
    if (type === 'frames') {
        // console.time('was')
        const frames: Array<any> = []
        for (let j = 0; j < data.frames[0].length; j++) {
            const item = data.frames[0][j]
            frames.push({
                png: UPNG.encodeLL([item.data], item.w, item.h, 3, 1, 8),
                w: item.w,
                h: item.h,
                x: data.x - item.x,
                y: data.y - item.y
            })
        }
        this.postMessage({ id, type, path, frames, w: data.width, h: data.height, x: data.x, y: data.y })
        // console.timeEnd('was')
    } else if (type === 'ani') {
        // console.time('ani')
        const frames: Array<any> = []
        for (let i = 0; i < data.frames.length; i++) {
            const arr = []
            const dels = []
            let _w = 0
            let _h = 0
            let _min_x = 0
            let _min_y = 0
            for (let j = 0; j < data.frames[i].length; j++) {
                const item = data.frames[i][j]
                _w = Math.max(_w, item.w, item.w + data.x - item.x)
                _h = Math.max(_h, item.h, item.h + data.y - item.y)
                arr.push({
                    data: item.data,
                    w: item.w,
                    h: item.h,
                    x: data.x - item.x,
                    y: data.y - item.y
                })
                _min_x = Math.min(data.x - item.x, _min_x)
                _min_y = Math.min(data.y - item.y, _min_y)
                dels.push(120 * (data.seq ? data.seq[j] : 1))
            }
            _min_x = -_min_x
            _min_y = -_min_y
            _w += _min_x
            _h += _min_y
            for (let k = 0; k < arr.length; k++) {
                const item = arr[k]
                item.x += _min_x
                item.y += _min_y
                if (item.w === _w && item.h === _h)
                    continue
                const view = new Uint8Array(_w * _h * 4)
                view.fill(0)
                const offset = item.y * _w * 4 + item.x * 4
                if (item.w === _w) {
                    view.set(item.data, offset)
                } else {
                    for (let h = 0; h < item.h; h++) {
                        const start = h * item.w * 4
                        const end = (h + 1) * item.w * 4
                        view.set(item.data.subarray(start, end), offset + h * _w * 4)
                    }
                }
                item.data = view
            }
            const apng = UPNG.encodeAPNG(arr, _w, _h, 3, 1, 8, dels)
            frames.push(apng)
        }
        this.postMessage({ id, type, path, frames, w: data.width, h: data.height, x: data.x, y: data.y })
        // console.timeEnd('ani')
    } else if (type === 'tga') {
        this.postMessage({ id, type, path, w: data.width, h: data.height, frames: [UPNG.encodeLL([data.data], data.width, data.height, 3, 1, 8)] })
    }
}
