import planeDst from './planeDst.js'
import getKDtree from './getKDtree.js'
import getNearest from './getNearest.js'

function quantize(abuf, ps) {
    const sb = new Uint8Array(abuf); const tb = sb.slice(0); const tb32 = new Uint32Array(tb.buffer)

    const KD = getKDtree(tb, ps)
    const root = KD[0]; const leafs = KD[1]

    const len = sb.length

    const inds = new Uint8Array(len >> 2); let nd
    if (sb.length < 20e6) { // precise, but slow :(
        for (var i = 0; i < len; i += 4) {
            var r = sb[i] * (1 / 255); var g = sb[i + 1] * (1 / 255); var b = sb[i + 2] * (1 / 255); var a = sb[i + 3] * (1 / 255)

            nd = getNearest(root, r, g, b, a)
            inds[i >> 2] = nd.ind; tb32[i >> 2] = nd.est.rgba
        }
    } else {
        for (var i = 0; i < len; i += 4) {
            var r = sb[i] * (1 / 255); var g = sb[i + 1] * (1 / 255); var b = sb[i + 2] * (1 / 255); var a = sb[i + 3] * (1 / 255)

            nd = root; while (nd.left) nd = (planeDst(nd.est, r, g, b, a) <= 0) ? nd.left : nd.right
            inds[i >> 2] = nd.ind; tb32[i >> 2] = nd.est.rgba
        }
    }
    return { abuf: tb.buffer, inds, plte: leafs }
}

export default quantize
