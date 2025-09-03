import quantize from '../quantize/quantize.js'
import concatRGBA from './concatRGBA.js'
import framize from './framize.js'

function compress(bufs, w, h, ps, prms) { // prms:  onlyBlend, minBits, forbidPlte
    // let time = Date.now();
    const onlyBlend = prms[0]
    const evenCrd = prms[1]
    const forbidPrev = prms[2]
    const minBits = prms[3]
    const forbidPlte = prms[4]
    const dither = prms[5]

    let ctype = 6
    let depth = 8
    let alphaAnd = 255

    for (let j = 0; j < bufs.length; j++) { // when not quantized, other frames can contain colors, that are not in an initial frame
        const img = new Uint8Array(bufs[j].data)
        const ilen = img.length
        for (let i = 0; i < ilen; i += 4) alphaAnd &= img[i + 3]
    }
    const gotAlpha = (alphaAnd !== 255)

    // console.log("alpha check", Date.now()-time);  time = Date.now();

    // let brute = gotAlpha && forGIF;
    // brute : frames can only be copied, not "blended"
    const frms = framize(bufs, w, h, onlyBlend, evenCrd, forbidPrev)
    // console.log("framize", Date.now()-time);  time = Date.now();

    const cmap = {}
    const plte = []
    const inds = []

    if (ps !== 0) {
        const nbufs = []
        for (let i = 0; i < frms.length; i++)
            nbufs.push(frms[i].img.buffer)

        const abuf = concatRGBA(nbufs)
        const qres = quantize(abuf, ps)

        for (let i = 0; i < qres.plte.length; i++) plte.push(qres.plte[i].est.rgba)

        let cof = 0
        for (let i = 0; i < frms.length; i++) {
            const frm = frms[i]
            const bln = frm.img.length
            const ind = new Uint8Array(qres.inds.buffer, cof >> 2, bln >> 2)
            inds.push(ind)
            const bb = new Uint8Array(qres.abuf, cof, bln)

            // console.log(frm.img, frm.width, frm.height);
            // let time = Date.now();
            if (dither)
                dither(frm.img, frm.rect.width, frm.rect.height, plte, bb, ind)
            // console.log(Date.now()-time);
            frm.img.set(bb)
            cof += bln
        }

        // console.log("quantize", Date.now()-time);  time = Date.now();
    } else {
        // what if ps==0, but there are <=256 colors?  we still need to detect, if the palette could be used
        for (let j = 0; j < frms.length; j++) { // when not quantized, other frames can contain colors, that are not in an initial frame
            const frm = frms[j]
            const img32 = new Uint32Array(frm.img.buffer)
            const nw = frm.rect.width
            const ilen = img32.length
            const ind = new Uint8Array(ilen)
            inds.push(ind)
            for (let i = 0; i < ilen; i++) {
                const c = img32[i]
                if (i !== 0 && c === img32[i - 1]) {
                    ind[i] = ind[i - 1]
                } else if (i > nw && c === img32[i - nw]) {
                    ind[i] = ind[i - nw]
                } else {
                    let cmc = cmap[c]
                    if (cmc == null) {
                        cmap[c] = cmc = plte.length
                        plte.push(c)
                        if (plte.length >= 300)
                            break
                    }
                    ind[i] = cmc
                }
            }
        }
        // console.log("make palette", Date.now()-time);  time = Date.now();
    }

    const cc = plte.length // console.log("colors:",cc);
    if (cc <= 256 && forbidPlte === false) {
        if (cc <= 2)
            depth = 1
        else if (cc <= 4)
            depth = 2
        else if (cc <= 16)
            depth = 4
        else depth = 8
        depth = Math.max(depth, minBits)
    }

    for (let j = 0; j < frms.length; j++) {
        const frm = frms[j]
        const nx = frm.rect.x
        const ny = frm.rect.y
        const nw = frm.rect.width
        const nh = frm.rect.height
        let cimg = frm.img
        const cimg32 = new Uint32Array(cimg.buffer)
        let bpl = 4 * nw
        let bpp = 4
        if (cc <= 256 && forbidPlte === false) {
            bpl = Math.ceil(depth * nw / 8)
            const nimg = new Uint8Array(bpl * nh)
            const inj = inds[j]
            for (let y = 0; y < nh; y++) {
                const i = y * bpl
                const ii = y * nw
                if (depth === 8) {
                    for (let x = 0; x < nw; x++) nimg[i + (x)] = (inj[ii + x])
                } else if (depth === 4) {
                    for (let x = 0; x < nw; x++) nimg[i + (x >> 1)] |= (inj[ii + x] << (4 - (x & 1) * 4))
                } else if (depth === 2) {
                    for (let x = 0; x < nw; x++) nimg[i + (x >> 2)] |= (inj[ii + x] << (6 - (x & 3) * 2))
                } else if (depth === 1) {
                    for (let x = 0; x < nw; x++) nimg[i + (x >> 3)] |= (inj[ii + x] << (7 - (x & 7) * 1))
                }
            }
            cimg = nimg
            ctype = 3
            bpp = 1
        } else if (gotAlpha === false && frms.length === 1) { // some next "reduced" frames may contain alpha for blending
            const nimg = new Uint8Array(nw * nh * 3)
            const area = nw * nh
            for (let i = 0; i < area; i++) {
                const ti = i * 3
                const qi = i * 4
                nimg[ti] = cimg[qi]
                nimg[ti + 1] = cimg[qi + 1]
                nimg[ti + 2] = cimg[qi + 2]
            }
            cimg = nimg
            ctype = 2
            bpp = 3
            bpl = 3 * nw
        }
        frm.img = cimg
        frm.bpl = bpl
        frm.bpp = bpp
    }
    // console.log("colors => palette indices", Date.now()-time);  time = Date.now();

    return { ctype, depth, plte, frames: frms }
}

export default compress
