const table = (function () {
    const tab = new Uint32Array(256)
    for (let n = 0; n < 256; n++) {
        let c = n
        for (let k = 0; k < 8; k++) {
            if (c & 1)
                c = 0xEDB88320 ^ (c >>> 1)
            else c = c >>> 1
        }
        tab[n] = c
    }
    return tab
})()
function update(c, buf, off, len) {
    for (let i = 0; i < len; i++) c = table[(c ^ buf[off + i]) & 0xFF] ^ (c >>> 8)
    return c
}
function crc(b, o, l) { return update(0xFFFFFFFF, b, o, l) ^ 0xFFFFFFFF }

export default crc
