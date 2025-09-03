import compressPNG from './compressPNG.js'
import main from './main.js'

function encodeAPNG(arr, w, h, cc, ac, depth, dels, tabs) {
    const nimg = {
        ctype: 0 + (cc === 1 ? 0 : 2) + (ac === 0 ? 0 : 4),
        depth,
        frames: []
    }

    const bipp = (cc + ac) * depth // 4 * 8 = 32 每个像素有多少bit
    const bipl = bipp * w // 32 * 35 = 1120  每行有多少bit
    for (let i = 0; i < arr.length; i++) {
        nimg.frames.push({
            rect: { x: 0, y: 0, width: w, height: h },
            img: new Uint8Array(arr[i].data),
            blend: 0,
            dispose: 1,
            bpp: Math.ceil(bipp / 8), // 4 每个像素多少字节
            bpl: Math.ceil(bipl / 8) // 140 每行多少字节
        })
    }
    compressPNG(nimg, 0, true)

    const out = main(nimg, w, h, dels, tabs)
    return out
}

export default encodeAPNG
