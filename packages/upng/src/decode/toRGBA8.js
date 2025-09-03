import copyTile from '../shared/copyTile.js'
import decodeImage from './decodeImage.js'

function toRGBA8(out) {
    const w = out.width; const h = out.height
    if (out.tabs.acTL == null)
        return [decodeImage(out.data, w, h, out).buffer]

    const frms = []
    if (out.frames[0].data == null)
        out.frames[0].data = out.data

    const len = w * h * 4; const img = new Uint8Array(len); const empty = new Uint8Array(len); const prev = new Uint8Array(len)
    for (let i = 0; i < out.frames.length; i++) {
        const frm = out.frames[i]
        const fx = frm.rect.x; const fy = frm.rect.y; const fw = frm.rect.width; const fh = frm.rect.height
        const fdata = decodeImage(frm.data, fw, fh, out)

        if (i != 0) {
            for (var j = 0; j < len; j++) prev[j] = img[j]
        }

        if (frm.blend == 0)
            copyTile(fdata, fw, fh, img, w, h, fx, fy, 0)
        else if (frm.blend == 1)
            copyTile(fdata, fw, fh, img, w, h, fx, fy, 1)

        frms.push(img.buffer.slice(0))

        if (frm.dispose == 0) {} else if (frm.dispose == 1) {
            copyTile(empty, fw, fh, img, w, h, fx, fy, 0)
        } else if (frm.dispose == 2) {
            for (var j = 0; j < len; j++) img[j] = prev[j]
        }
    }
    return frms
}

export default toRGBA8
