import * as M4 from './M4.js'

function estats(stats) {
    const R = stats.R; const m = stats.m; const N = stats.N

    // when all samples are equal, but N is large (millions), the Rj can be non-zero ( 0.0003.... - precission error)
    const m0 = m[0]; const m1 = m[1]; const m2 = m[2]; const m3 = m[3]; const iN = (N == 0 ? 0 : 1 / N)
    const Rj = [
        R[0] - m0 * m0 * iN,
        R[1] - m0 * m1 * iN,
        R[2] - m0 * m2 * iN,
        R[3] - m0 * m3 * iN,
        R[4] - m1 * m0 * iN,
        R[5] - m1 * m1 * iN,
        R[6] - m1 * m2 * iN,
        R[7] - m1 * m3 * iN,
        R[8] - m2 * m0 * iN,
        R[9] - m2 * m1 * iN,
        R[10] - m2 * m2 * iN,
        R[11] - m2 * m3 * iN,
        R[12] - m3 * m0 * iN,
        R[13] - m3 * m1 * iN,
        R[14] - m3 * m2 * iN,
        R[15] - m3 * m3 * iN
    ]

    const A = Rj; const M = M4
    // @fisker This commit
    // https://github.com/photopea/UPNG.js/commit/76bbcd080b198a1423f0e40e00936574ac4d4cb5
    // Use `Math.random()` makes output random
    // We don't want that
    // var b = [Math.random(),Math.random(),Math.random(),Math.random()], mi = 0, tmi = 0;
    let b = [0.5, 0.5, 0.5, 0.5]; let mi = 0; let tmi = 0

    if (N != 0) {
        for (let i = 0; i < 16; i++) {
            b = M.multVec(A, b); tmi = Math.sqrt(M.dot(b, b)); b = M.sml(1 / tmi, b)
            if (i != 0 && Math.abs(tmi - mi) < 1e-9)
                break; mi = tmi
        }
    }
    // b = [0,0,1,0];  mi=N;
    const q = [m0 * iN, m1 * iN, m2 * iN, m3 * iN]
    const eMq255 = M.dot(M.sml(255, q), b)

    return { Cov: Rj, q, e: b, L: mi, eMq255, eMq: M.dot(b, q), rgba: (((Math.round(255 * q[3]) << 24) | (Math.round(255 * q[2]) << 16) | (Math.round(255 * q[1]) << 8) | (Math.round(255 * q[0]) << 0)) >>> 0) }
}

export default estats
