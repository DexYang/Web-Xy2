function paeth(a, b, c) {
    const p = a + b - c; const pa = (p - a); const pb = (p - b); const pc = (p - c)
    if (pa * pa <= pb * pb && pa * pa <= pc * pc)
        return a
    else if (pb * pb <= pc * pc)
        return b
    return c
}

export default paeth
