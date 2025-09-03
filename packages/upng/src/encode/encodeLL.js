import compressPNG from './compressPNG.js'
import main from './main.js'

function encodeLL(bufs, w, h, cc, ac, depth, dels, tabs) {
    const nimg = { ctype: 0 + (cc === 1 ? 0 : 2) + (ac === 0 ? 0 : 4), depth, frames: [] }

    const time = Date.now()
    const bipp = (cc + ac) * depth
    const bipl = bipp * w
    for (let i = 0; i < bufs.length; i++)
        nimg.frames.push({ rect: { x: 0, y: 0, width: w, height: h }, img: new Uint8Array(bufs[i]), blend: 0, dispose: 1, bpp: Math.ceil(bipp / 8), bpl: Math.ceil(bipl / 8) })

    compressPNG(nimg, 0, true)

    const out = main(nimg, w, h, dels, tabs)
    return out
}

export default encodeLL
