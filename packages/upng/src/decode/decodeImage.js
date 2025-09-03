import * as bin from '../shared/bin.js'
import getBPP from './getBPP.js'

function decodeImage(data, w, h, out) {
    const area = w * h; const bpp = getBPP(out)
    const bpl = Math.ceil(w * bpp / 8)	// bytes per line

    const bf = new Uint8Array(area * 4); const bf32 = new Uint32Array(bf.buffer)
    const ctype = out.ctype; const depth = out.depth
    const rs = bin.readUshort

    // console.log(ctype, depth);
    const time = Date.now()

    if (ctype == 6) { // RGB + alpha
        const qarea = area << 2
        if (depth == 8) {
            for (var i = 0; i < qarea; i += 4) { bf[i] = data[i]; bf[i + 1] = data[i + 1]; bf[i + 2] = data[i + 2]; bf[i + 3] = data[i + 3] }
        }
        if (depth == 16) {
            for (var i = 0; i < qarea; i++) { bf[i] = data[i << 1] }
        }
    } else if (ctype == 2) {	// RGB
        const ts = out.tabs.tRNS
        if (ts == null) {
            if (depth == 8) {
                for (var i = 0; i < area; i++) { var ti = i * 3; bf32[i] = (255 << 24) | (data[ti + 2] << 16) | (data[ti + 1] << 8) | data[ti] }
            }
            if (depth == 16) {
                for (var i = 0; i < area; i++) { var ti = i * 6; bf32[i] = (255 << 24) | (data[ti + 4] << 16) | (data[ti + 2] << 8) | data[ti] }
            }
        } else {
            var tr = ts[0]; const tg = ts[1]; const tb = ts[2]
            if (depth == 8) {
                for (var i = 0; i < area; i++) {
                    var qi = i << 2; var ti = i * 3; bf32[i] = (255 << 24) | (data[ti + 2] << 16) | (data[ti + 1] << 8) | data[ti]
                    if (data[ti] == tr && data[ti + 1] == tg && data[ti + 2] == tb)
                        bf[qi + 3] = 0
                }
            }
            if (depth == 16) {
                for (var i = 0; i < area; i++) {
                    var qi = i << 2; var ti = i * 6; bf32[i] = (255 << 24) | (data[ti + 4] << 16) | (data[ti + 2] << 8) | data[ti]
                    if (rs(data, ti) == tr && rs(data, ti + 2) == tg && rs(data, ti + 4) == tb)
                        bf[qi + 3] = 0
                }
            }
        }
    } else if (ctype == 3) {	// palette
        const p = out.tabs.PLTE; const ap = out.tabs.tRNS; const tl = ap ? ap.length : 0
        // console.log(p, ap);
        if (depth == 1) {
            for (var y = 0; y < h; y++) {
                var s0 = y * bpl; var t0 = y * w
                for (var i = 0; i < w; i++) { var qi = (t0 + i) << 2; var j = ((data[s0 + (i >> 3)] >> (7 - ((i & 7) << 0))) & 1); var cj = 3 * j; bf[qi] = p[cj]; bf[qi + 1] = p[cj + 1]; bf[qi + 2] = p[cj + 2]; bf[qi + 3] = (j < tl) ? ap[j] : 255 }
            }
        }
        if (depth == 2) {
            for (var y = 0; y < h; y++) {
                var s0 = y * bpl; var t0 = y * w
                for (var i = 0; i < w; i++) { var qi = (t0 + i) << 2; var j = ((data[s0 + (i >> 2)] >> (6 - ((i & 3) << 1))) & 3); var cj = 3 * j; bf[qi] = p[cj]; bf[qi + 1] = p[cj + 1]; bf[qi + 2] = p[cj + 2]; bf[qi + 3] = (j < tl) ? ap[j] : 255 }
            }
        }
        if (depth == 4) {
            for (var y = 0; y < h; y++) {
                var s0 = y * bpl; var t0 = y * w
                for (var i = 0; i < w; i++) { var qi = (t0 + i) << 2; var j = ((data[s0 + (i >> 1)] >> (4 - ((i & 1) << 2))) & 15); var cj = 3 * j; bf[qi] = p[cj]; bf[qi + 1] = p[cj + 1]; bf[qi + 2] = p[cj + 2]; bf[qi + 3] = (j < tl) ? ap[j] : 255 }
            }
        }
        if (depth == 8) {
            for (var i = 0; i < area; i++) { var qi = i << 2; var j = data[i]; var cj = 3 * j; bf[qi] = p[cj]; bf[qi + 1] = p[cj + 1]; bf[qi + 2] = p[cj + 2]; bf[qi + 3] = (j < tl) ? ap[j] : 255 }
        }
    } else if (ctype == 4) {	// gray + alpha
        if (depth == 8) {
            for (var i = 0; i < area; i++) { var qi = i << 2; var di = i << 1; var gr = data[di]; bf[qi] = gr; bf[qi + 1] = gr; bf[qi + 2] = gr; bf[qi + 3] = data[di + 1] }
        }
        if (depth == 16) {
            for (var i = 0; i < area; i++) { var qi = i << 2; var di = i << 2; var gr = data[di]; bf[qi] = gr; bf[qi + 1] = gr; bf[qi + 2] = gr; bf[qi + 3] = data[di + 2] }
        }
    } else if (ctype == 0) {	// gray
        var tr = out.tabs.tRNS ? out.tabs.tRNS : -1
        for (var y = 0; y < h; y++) {
            const off = y * bpl; const to = y * w
            if (depth == 1) {
                for (var x = 0; x < w; x++) { var gr = 255 * ((data[off + (x >>> 3)] >>> (7 - ((x & 7)))) & 1); var al = (gr == tr * 255) ? 0 : 255; bf32[to + x] = (al << 24) | (gr << 16) | (gr << 8) | gr }
            } else if (depth == 2) {
                for (var x = 0; x < w; x++) { var gr = 85 * ((data[off + (x >>> 2)] >>> (6 - ((x & 3) << 1))) & 3); var al = (gr == tr * 85) ? 0 : 255; bf32[to + x] = (al << 24) | (gr << 16) | (gr << 8) | gr }
            } else if (depth == 4) {
                for (var x = 0; x < w; x++) { var gr = 17 * ((data[off + (x >>> 1)] >>> (4 - ((x & 1) << 2))) & 15); var al = (gr == tr * 17) ? 0 : 255; bf32[to + x] = (al << 24) | (gr << 16) | (gr << 8) | gr }
            } else if (depth == 8) {
                for (var x = 0; x < w; x++) { var gr = data[off + x]; var al = (gr == tr) ? 0 : 255; bf32[to + x] = (al << 24) | (gr << 16) | (gr << 8) | gr }
            } else if (depth == 16) {
                for (var x = 0; x < w; x++) { var gr = data[off + (x << 1)]; var al = (rs(data, off + (x << 1)) == tr) ? 0 : 255; bf32[to + x] = (al << 24) | (gr << 16) | (gr << 8) | gr }
            }
        }
    }
    // console.log(Date.now()-time);
    return bf
}

export default decodeImage
