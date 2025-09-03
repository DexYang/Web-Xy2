import filterZero from './filterZero.js'
import getBPP from './getBPP.js'

function readInterlace(data, out) {
    const w = out.width; const h = out.height
    const bpp = getBPP(out); const cbpp = bpp >> 3; const bpl = Math.ceil(w * bpp / 8)
    const img = new Uint8Array(h * bpl)
    let di = 0

    const starting_row = [0, 0, 4, 0, 2, 0, 1]
    const starting_col = [0, 4, 0, 2, 0, 1, 0]
    const row_increment = [8, 8, 8, 4, 4, 2, 2]
    const col_increment = [8, 8, 4, 4, 2, 2, 1]

    let pass = 0
    while (pass < 7) {
        const ri = row_increment[pass]; const ci = col_increment[pass]
        let sw = 0; let sh = 0
        let cr = starting_row[pass]; while (cr < h) { cr += ri; sh++ }
        let cc = starting_col[pass]; while (cc < w) { cc += ci; sw++ }
        const bpll = Math.ceil(sw * bpp / 8)
        filterZero(data, out, di, sw, sh)

        let y = 0; let row = starting_row[pass]
        while (row < h) {
            let col = starting_col[pass]
            let cdi = (di + y * bpll) << 3

            while (col < w) {
                if (bpp == 1) {
                    var val = data[cdi >> 3]; val = (val >> (7 - (cdi & 7))) & 1
                    img[row * bpl + (col >> 3)] |= (val << (7 - ((col & 7) << 0)))
                }
                if (bpp == 2) {
                    var val = data[cdi >> 3]; val = (val >> (6 - (cdi & 7))) & 3
                    img[row * bpl + (col >> 2)] |= (val << (6 - ((col & 3) << 1)))
                }
                if (bpp == 4) {
                    var val = data[cdi >> 3]; val = (val >> (4 - (cdi & 7))) & 15
                    img[row * bpl + (col >> 1)] |= (val << (4 - ((col & 1) << 2)))
                }
                if (bpp >= 8) {
                    const ii = row * bpl + col * cbpp
                    for (let j = 0; j < cbpp; j++) img[ii + j] = data[(cdi >> 3) + j]
                }
                cdi += bpp; col += ci
            }
            y++; row += ri
        }
        if (sw * sh != 0)
            di += sh * (1 + bpll)
        pass = pass + 1
    }
    return img
}

export default readInterlace
