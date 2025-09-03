function dither(sb, w, h, plte, tb, oind) {
    function addErr(er, tg, ti, f) {
        tg[ti] += (er[0] * f) >> 4; tg[ti + 1] += (er[1] * f) >> 4; tg[ti + 2] += (er[2] * f) >> 4; tg[ti + 3] += (er[3] * f) >> 4
    }
    function N(x) { return Math.max(0, Math.min(255, x)) }
    function D(a, b) { const dr = a[0] - b[0]; const dg = a[1] - b[1]; const db = a[2] - b[2]; const da = a[3] - b[3]; return (dr * dr + dg * dg + db * db + da * da) }

    const pc = plte.length; const nplt = []; const rads = []
    for (var i = 0; i < pc; i++) {
        const c = plte[i]
        nplt.push([((c >>> 0) & 255), ((c >>> 8) & 255), ((c >>> 16) & 255), ((c >>> 24) & 255)])
    }
    for (var i = 0; i < pc; i++) {
        let ne = 0xFFFFFFFF; var ni = 0
        for (var j = 0; j < pc; j++) { const ce = D(nplt[i], nplt[j]); if (j != i && ce < ne) { ne = ce; ni = j } }
        const hd = Math.sqrt(ne) / 2
        rads[i] = ~~(hd * hd)
    }

    const tb32 = new Uint32Array(tb.buffer)
    const err = new Int16Array(w * h * 4)

    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            var i = (y * w + x) * 4

            const cc = [N(sb[i] + err[i]), N(sb[i + 1] + err[i + 1]), N(sb[i + 2] + err[i + 2]), N(sb[i + 3] + err[i + 3])]

            var ni = 0; let nd = 0xFFFFFF
            for (var j = 0; j < pc; j++) {
                const cd = D(cc, nplt[j])
                if (cd < nd) { nd = cd; ni = j }
            }

            // ni = oind[i>>2];
            const nc = nplt[ni]
            const er = [cc[0] - nc[0], cc[1] - nc[1], cc[2] - nc[2], cc[3] - nc[3]]

            // addErr(er, err, i+4, 16);

            //*
            if (x != w - 1)
                addErr(er, err, i + 4, 7)
            if (y != h - 1) {
                if (x != 0)
                    addErr(er, err, i + 4 * w - 4, 3)
                addErr(er, err, i + 4 * w, 5)
                if (x != w - 1)
                    addErr(er, err, i + 4 * w + 4, 1) //*/
            }

            oind[i >> 2] = ni; tb32[i >> 2] = plte[ni]
        }
    }
}

export default dither
