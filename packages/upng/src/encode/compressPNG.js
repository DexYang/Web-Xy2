import filterZero from './filterZero.js'

function compressPNG(out, filter, levelZero) {
    for (let i = 0; i < out.frames.length; i++) {
        const frm = out.frames[i]
        const nw = frm.rect.width
        const nh = frm.rect.height
        const fdata = new Uint8Array(nh * frm.bpl + nh)
        frm.cimg = filterZero(frm.img, nh, frm.bpp, frm.bpl, fdata, filter, levelZero)
    }
}

export default compressPNG
