import stats from './stats.js'
import estats from './estats.js'
import splitPixels from './splitPixels.js'

function getKDtree(nimg, ps, err) {
    if (err == null)
        err = 0.0001
    const nimg32 = new Uint32Array(nimg.buffer)

    const root = { i0: 0, i1: nimg.length, bst: null, est: null, tdst: 0, left: null, right: null } // basic statistic, extra statistic
    root.bst = stats(nimg, root.i0, root.i1); root.est = estats(root.bst)
    const leafs = [root]

    while (leafs.length < ps) {
        let maxL = 0; let mi = 0
        for (var i = 0; i < leafs.length; i++) {
            if (leafs[i].est.L > maxL) { maxL = leafs[i].est.L; mi = i }
        }
        if (maxL < err)
            break
        const node = leafs[mi]

        const s0 = splitPixels(nimg, nimg32, node.i0, node.i1, node.est.e, node.est.eMq255)
        const s0wrong = (node.i0 >= s0 || node.i1 <= s0)
        // console.log(maxL, leafs.length, mi);
        if (s0wrong) { node.est.L = 0; continue }

        const ln = { i0: node.i0, i1: s0, bst: null, est: null, tdst: 0, left: null, right: null }; ln.bst = stats(nimg, ln.i0, ln.i1)
        ln.est = estats(ln.bst)
        const rn = { i0: s0, i1: node.i1, bst: null, est: null, tdst: 0, left: null, right: null }; rn.bst = { R: [], m: [], N: node.bst.N - ln.bst.N }
        for (var i = 0; i < 16; i++) rn.bst.R[i] = node.bst.R[i] - ln.bst.R[i]
        for (var i = 0; i < 4; i++) rn.bst.m[i] = node.bst.m[i] - ln.bst.m[i]
        rn.est = estats(rn.bst)

        node.left = ln; node.right = rn
        leafs[mi] = ln; leafs.push(rn)
    }
    leafs.sort((a, b) => { return b.bst.N - a.bst.N })
    for (var i = 0; i < leafs.length; i++) leafs[i].ind = i
    return [root, leafs]
}

export default getKDtree
