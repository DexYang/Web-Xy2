function dist(q, r, g, b, a) { const d0 = r - q[0]; const d1 = g - q[1]; const d2 = b - q[2]; const d3 = a - q[3]; return d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3 }

export default dist
