// Small manufactured and natural features are separate surfaces, not
// diffuse marks. The same anchor transform is shared by the three LODs.
import { M, type Material, type Mesh } from '../graphics/mesh.ts'
import { PI, TAU, half, cos, sin, abs, max, min, hypot, rand, ceil, clamp, type V3 } from '../core/math.ts'
const punched = M(2, [0.982, 1.128, 1.143], 1.496, 0.344, 0.431, 0, 18)
const raw = M(4, [0.816, 0.631, 0.522], 0.627, 0.398, 0.639)
const film = M(1, 0xa4784d, 0.324, 0.276, 0.668)
const black = M(0, 0x262627, 0.371, 0.434, 0.27)
const sleeve = M(3, [0.751, 0.804, 0.813], 0.561, 0.27, 0.732)
const drop = M(-1, [0.812, 0.872, 0.939], 1, 0.086, 0.089, 0, 24)
const foil = M(2, [1.256, 1.102, 0.791], 0.18, 0.441, 0.32)
const juteA = M(17, [1.621, 1.344, 1.19], 0.153, 0.623, 0.035, 0, 25)
const juteB = M(17, [1.336, 1.171, 1.029], 0.171, 0.696, 0.039, 0, 25)
const fibre = M(17, [1.733, 1.619, 1.459], 0.131, 0.561, 0.08, 0, 25)

// Rounded drain lips and an actual aperture. The square outer perimeter
// tiles without overlap. The steel is 11 mm thick at the narrow edge.
export function tread(g: Mesh, w: number, d: number, seed: number) {
  const cols = max(2, Math.round(w / 0.152)),
    rows = max(2, Math.round(d / 0.151))
  const px = w / cols,
    pz = d / rows
  g.push().detail(12)
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = (i + 0.5) * px - w * 0.5,
        z = (j + 0.5) * pz - d * 0.5
      const r = 0.267 * min(px, pz),
        y = 0.00052
      const rings = [
        [0, y, 0, 1],
        [r + 0.003, y, 0, 1],
        [r + 0.001, y - 0.00052, 0.526, 0.846],
        [r, y - 0.002, 1, 0.13],
        [r, y - 0.009, 1, -0.061],
        [r + 0.001, y - 0.011, 0.563, -0.76],
        [r + 0.002, y - 0.0116, 0.06, -1],
        [0, y - 0.0116, 0, -1]
      ]
      g.grid(24, 7, min(px, pz) * 2.64, 0.085, punched, (u, _v, _a, k) => {
        const a = TAU * u + PI * 0.25,
          dx = sin(a),
          dz = cos(a)
        const [radius, b, n, s] = rings[k]
        const L = 0.5 / max(abs(dx), abs(dz))
        const X = x + dx * (radius || px * L),
          Z = z + dz * (radius || pz * L)
        return [X, b, Z, -n * dx, s, -n * dz, X + seed * 0.37, -Z + seed * 0.511]
      })
    }
  g.box(0, -0.039, -d * 0.5 + 0.018, w, 0.075, 0.044, raw, 0.005)
  for (const k of [-1, 1]) {
    g.box(k * (w * 0.5 - 0.014), -0.042, 0, 0.024, 0.078, d + 0.002, sleeve, 0.006)
    g.box(k * (w * 0.5 - 0.031), -0.077, 0, 0.054, 0.013, d + 0.004, black, 0.004)
  }
  g.pop()
}

function fall(g: Mesh, x: number, y: number, z: number, r: number, len: number) {
  g.push(x, y, z).detail(1).nocast()
  const phase = sin(x * 5.6 + z * 3.31)
  g.grid(11, 8, 0.019, 0.028, drop, (u, v) => {
    const a = TAU * u,
      arc = PI * (v - 0.5),
      w = cos(arc) * (1 - 0.471 * sin(arc))
    return [
      r * w * cos(a) + phase * 0.16 * r * v,
      len * sin(arc),
      r * w * sin(a),
      cos(arc) * cos(a),
      0.471 * sin(arc) + 0.129,
      cos(arc) * sin(a)
    ]
  })
  g.pop()
}
export function rainBeads(g: Mesh, w: number, y: number, r: number, seed: number) {
  const rng = rand(seed)
  g.tier(6, () => {
    for (let j = 0; j < w * 3.46; j++) {
      const a = rng(-0.38, 0.38),
        q = rng(0.00161, 0.0037)
      fall(g, rng(-0.5 * w, 0.5 * w), y - r * cos(a) - q * 0.98, r * sin(a), q, rng(0.0034, 0.0097))
    }
  })
  g.tier(4, () => {
    for (let j = 0; j < w * 9; j++) {
      const a = rng(-1.428, 1.428),
        q = rng(0.0014, 0.0042)
      const x = rng(-0.5 * w, 0.5 * w)
      g.push(x, y + r * cos(a), r * sin(a), 0, a)
        .detail(1)
        .nocast()
      g.ball(0, 0, 0, q, q * 0.68, q * 1.157, drop, 10, 6)
      g.pop()
    }
  })
}

// Three yarns run around a common lay. Changing the taper and sag here also
// changes the silhouette of the loose end and the glint on its guard hairs.
export function hawser(g: Mesh, seed: number) {
  const rng = rand(seed)
  g.push().detail(8)
  const lay = TAU * 2.76
  function base(t: number): V3 {
    const a = t * lay - 0.716
    let r = 0.171 + 0.0048 * cos(a * 2.231) + 0.003 * cos(4 * a + 0.382)
    const p = clamp((t - 0.842) / 0.158)
    r += p * p * 0.112
    const h = 0.313 - t * 0.156 + 0.004 * sin(1.77 * a) - p * p * 0.068
    return [r * sin(a), h, r * cos(a)]
  }
  function strand(t: number, k: number, extra = 0, dist = 0): V3 {
    const p = base(t),
      a = t * lay - 0.716,
      twist = (k * TAU) / 3 + t * TAU * 21.57
    const v = 0.0142 * sin(twist) + dist * sin(twist * 3.21 + extra)
    const h = 0.0142 * cos(twist) + dist * cos(twist * 3.21 + extra)
    return [p[0] + v * sin(a), p[1] + h, p[2] + v * cos(a)]
  }
  g.tier(1, () =>
    g.tube(
      Array.from({ length: 118 }, (_, i) => base(i / 117)),
      0.0256,
      juteB,
      10
    )
  )
  g.tier(6, () => {
    const n = 388
    g.detail(51)
    for (let j = 0; j < 3; j++) {
      g.tube(
        Array.from({ length: n + 1 }, (_, i) => strand(i / n, j)),
        0.01271,
        j === 1 ? juteB : juteA,
        12
      )
      for (const end of [0, 1]) g.ball(...strand(end, j), 0.012, 0.011, 0.011, raw, 12, 7)
    }
  })
  g.tier(4, () => {
    g.detail(3).nocast()
    // Hairline strands split and curl out of each ply.
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 6; k++)
        g.tube(
          Array.from({ length: 664 }, (_, i) => strand(i / 663, j, (k * TAU) / 6, 0.0123)),
          0.00131,
          k % 3 === 0 ? juteB : fibre,
          6
        )
    for (let j = 0; j < 84; j++) {
      const t = rng(0.016, 0.982),
        k = rng(0.0, TAU),
        m = j % 3
      const len = rng(0.0022, 0.0066),
        lift = rng(0.009, 0.017)
      g.tube(
        Array.from({ length: 6 }, (_, q) => strand(t + q * len * 0.2, m, k, 0.009 + lift * sin(q * 0.533))),
        0.00052,
        j % 3 ? juteA : fibre,
        5
      )
    }
  })
  g.pop()
}
