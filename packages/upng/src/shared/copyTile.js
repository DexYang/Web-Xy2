function copyTile(sb, sw, sh, tb, tw, th, xoff, yoff, mode) {
    const w = Math.min(sw, tw); const h = Math.min(sh, th)
    let si = 0; let ti = 0
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            if (xoff >= 0 && yoff >= 0) { si = (y * sw + x) << 2; ti = ((yoff + y) * tw + xoff + x) << 2 } else { si = ((-yoff + y) * sw - xoff + x) << 2; ti = (y * tw + x) << 2 }

            if (mode == 0) { tb[ti] = sb[si]; tb[ti + 1] = sb[si + 1]; tb[ti + 2] = sb[si + 2]; tb[ti + 3] = sb[si + 3] } else if (mode == 1) {
                var fa = sb[si + 3] * (1 / 255); var fr = sb[si] * fa; var fg = sb[si + 1] * fa; var fb = sb[si + 2] * fa
                var ba = tb[ti + 3] * (1 / 255); var br = tb[ti] * ba; var bg = tb[ti + 1] * ba; var bb = tb[ti + 2] * ba

                const ifa = 1 - fa; const oa = fa + ba * ifa; const ioa = (oa == 0 ? 0 : 1 / oa)
                tb[ti + 3] = 255 * oa
                tb[ti + 0] = (fr + br * ifa) * ioa
                tb[ti + 1] = (fg + bg * ifa) * ioa
                tb[ti + 2] = (fb + bb * ifa) * ioa
            } else if (mode == 2) {	// copy only differences, otherwise zero
                var fa = sb[si + 3]; var fr = sb[si]; var fg = sb[si + 1]; var fb = sb[si + 2]
                var ba = tb[ti + 3]; var br = tb[ti]; var bg = tb[ti + 1]; var bb = tb[ti + 2]
                if (fa == ba && fr == br && fg == bg && fb == bb) { tb[ti] = 0; tb[ti + 1] = 0; tb[ti + 2] = 0; tb[ti + 3] = 0 } else { tb[ti] = fr; tb[ti + 1] = fg; tb[ti + 2] = fb; tb[ti + 3] = fa }
            } else if (mode == 3) {	// check if can be blended
                var fa = sb[si + 3]; var fr = sb[si]; var fg = sb[si + 1]; var fb = sb[si + 2]
                var ba = tb[ti + 3]; var br = tb[ti]; var bg = tb[ti + 1]; var bb = tb[ti + 2]
                if (fa == ba && fr == br && fg == bg && fb == bb)
                    continue
                // if(fa!=255 && ba!=0) return false;
                if (fa < 220 && ba > 20)
                    return false
            }
        }
    }
    return true
}

export default copyTile
