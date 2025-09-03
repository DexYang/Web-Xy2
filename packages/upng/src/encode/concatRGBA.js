function concatRGBA(bufs) {
    let tlen = 0
    for (var i = 0; i < bufs.length; i++) tlen += bufs[i].byteLength
    const nimg = new Uint8Array(tlen); let noff = 0
    for (var i = 0; i < bufs.length; i++) {
        const img = new Uint8Array(bufs[i]); const il = img.length
        for (let j = 0; j < il; j += 4) {
            let r = img[j]; let g = img[j + 1]; let b = img[j + 2]; const a = img[j + 3]
            if (a == 0)
                r = g = b = 0
            nimg[noff + j] = r; nimg[noff + j + 1] = g; nimg[noff + j + 2] = b; nimg[noff + j + 3] = a
        }
        noff += il
    }
    return nimg.buffer
}

export default concatRGBA
