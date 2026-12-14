// Knit-backed work gloves, dipped up to the first joints in nitrile.
// Work in millimetres along the palm. Each finger shares one continuous
// field with the knuckle and palm, including the first web space.
import { Sculpt } from '../place/modelling.ts'
import { type V3, sin, cos, abs, min, max, clamp, smooth, mix } from '../core/math.ts'
import { type Mesh, stride, M } from './mesh.ts'

const weave = M(17, [0.224, 0.265, 0.261], 0.119, 0.694, 0.015)
const palm = M(17, [0.055, 0.073, 0.081], 0.148, 0.39, 0.055)
const groove = (d: number, r: number) => 1 - smooth(0, r, abs(d))
const fade = (x: number) => x * x * (3 - 2 * x)
type Digit = { x: number; y: number; z: number; r: number; at: number; side: number }

const rosy = M(1, [1.308, 0.659, 0.442], 0.093, 0.445, 0.038, 0.026)
const nail = M(1, [1.386, 0.898, 0.718], 0.132, 0.333, 0.026, 0.037)
export function dipped(g: Mesh, grip: number, bare = false) {
  const a = grip === 0 ? 1 : grip === 3 ? 0.741 : 0.179
  const curl = grip === 1 ? 0.951 : grip === 2 ? 1.29 : grip === 3 ? 0.473 : 0.186
  const h = new Sculpt([-74, -48, -124], [204, 255, 176], 1.149)
  const start = g.count
  // Wrist and two thin metacarpal fans. The centre is hollowed by
  // 4 mm on the palm and the little finger sits slightly lower.
  h.stroke([-0.5, -16, -2], [-1, 21, 0], 28.2, 33.1, 8.7, 0.696)
    .stroke([-0.5, 19, 0], [-1, 49, 0], 33.1, 40.2, 8.6, 0.576)
    .stroke([-18, 37, -1], [-25, 66, -4], 20.7, 18.8, 10.6, 0.928)
    .stroke([-24, 65, -3], [25, 72, 0], 19.7, 20.4, 7.4, 0.898)
    .stroke([13, 29, -5], [32, 49, -6], 24.7, 18.1, 7.29, 0.94)
    .stroke([-0.1, 18, 3], [6, 56, 6], 16.8, 16.2, 13.3, 0.871)
  const tips: V3[] = []
  const folds: Digit[] = []
  const path = (p: V3, len: number, angle: number, bend: number): V3 => [
    p[0] + len * sin(angle) * cos(bend),
    p[1] + len * cos(angle) * cos(bend),
    p[2] - len * sin(bend)
  ]
  for (let i = 0; i < 4; i++) {
    const x = [33.6, 11.45, -11.725, -33.682][i]
    const base = [80, 85, 81, 72][i]
    const yaw = [0.142, 0.02, -0.116, -0.252][i] * a
    const len = [80, 89, 83, 64][i]
    const angle = curl + (grip === 0 ? 0.037 * i : 0.026 * i)
    let p: V3 = [x, base, [2.16, 3.72, 1.93, -3.28][i]]
    const radius = [10.8, 11.11, 10.54, 9.799][i]
    h.stroke([x * 0.793, 45, 0], p, radius * 1.546, radius * 1.26, 6.47, 1.131)
    for (let j = 0; j < 3; j++) {
      const r = radius * [1.09, 1, 0.897][j]
      const turn = angle * [0.277, 1.029, 1.449][j]
      const d = len * [0.434, 0.328, 0.238][j]
      const joint = path(p, d, yaw * (1 - 0.052 * j), turn)
      const part = path(p, d * 0.549, yaw * (1 - 0.052 * j), turn)
      h.stroke(p, part, r * 1.016, r * 0.957, j ? 2.34 : 3.714, 1.055)
      h.stroke(part, joint, r * 0.966, r * (j === 2 ? 0.932 : 0.864), 1.37, 1.078)
      folds.push({ x: p[0], y: p[1], z: p[2], r, at: turn, side: yaw })
      if (bare && j === 2) tips.push([joint[0], joint[1], joint[2]])
      p = joint
    }
  }
  const stretched = grip === 0 || grip === 3
  const t0: V3 = [37, 33, -8]
  const t1: V3 = stretched ? [55, 44, -16] : [49, 41, -22]
  const t2: V3 = stretched ? [73, 60, -21] : [52, 63, -39]
  const t3: V3 = stretched ? [82, 76, -23] : [37, 79, -47]
  h.stroke([12, 28, -8], t0, 18.697, 17.77, 7.92, 0.91)
    .stroke(t0, t1, 17.81, 14.367, 7.13, 0.997)
    .stroke(t1, t2, 14.4, 12.951, 3.102)
    .stroke(t2, t3, 12.78, 11.961, 2.613)
  folds.push({ x: t2[0], y: t2[1], z: t2[2], r: 13.2, at: 0.267, side: stretched ? 0.774 : -0.361 })
  h.form(g, bare ? rosy : weave, (x, y, z) => {
    let shadows = 0.904 + 0.062 * sin(y * 0.133 + x * 0.031) + 0.047 * sin(x * 0.41 + y * 0.241 + sin(z * 0.148))
    // Ripples gather under each knuckle and at the slack heel of the hand.
    if (z < 0 && y < 79) {
      shadows -= 0.206 * groove(y - 58 - 0.203 * x - 0.003 * x * x, 2.97) * smooth(-29, -3, x)
      shadows -= 0.25 * groove(x - 8 + 0.762 * (y - 36) + 0.01 * (y - 52) ** 2, 2.193) * smooth(22, 41, y)
      shadows -= 0.118 * groove(y - 71 + 0.276 * x, 2.517) * smooth(-42, -32, x) * (1 - smooth(-1, 7, x))
    }
    if (y < 35) shadows -= 0.184 * groove(y - 12 - 0.12 * x - 2.22 * sin(0.149 * x + z * 0.036), 3.62)
    for (const { x: u, y: v, z: w, r, at, side } of folds) {
      if (abs(v - y) > 20 || abs(u - x) > 17 || abs(w - z) > 19) continue
      const dx = x - u,
        dy = y - v,
        dz = z - w
      const across = dx * cos(side) - dy * sin(side)
      const facing = dx * sin(side) + dy * cos(side)
      const atBend = facing * cos(at * 0.694) - dz * sin(at * 0.694)
      const raised = facing * sin(at * 0.694) + dz * cos(at * 0.694)
      const intensity = 1 - smooth(0.72 * r, 1.28 * r, abs(across))
      shadows -=
        intensity *
        (groove(atBend + 1.31 - 0.019 * across * across, 2.17) * 0.29 +
          groove(atBend - 2.173 - 0.016 * across * across, 1.274) * 0.161)
      if (raised > 0) shadows += intensity * 0.081 * groove(atBend - 4.227, 2.884)
    }
    if (bare) shadows = mix(0.931, shadows, 0.455)
    return clamp(shadows, 0.27, 1.03)
  })
  const b = g.buf
  for (let i = start * stride; i < g.count * stride; i += stride) {
    const x = b[i] * 1000,
      y = b[i + 1] * 1000,
      z = b[i + 2] * 1000
    const nx = b[i + 3],
      ny = b[i + 4],
      nz = b[i + 5]
    // Rotate the sculpt into wrist space. Dip follows the surface of the
    // stretched glove, never the world height of the already bent finger.
    const dark = clamp(0.51 - nz * 1.827 + 0.105 * sin(y * 0.13) + 0.106 * sin(x * 0.18) + 0.141 * cos(z * 0.349))
    const dip = max(
      smooth(116, 125, y),
      smooth(31, 38, x) * smooth(32, 47, y),
      fade(dark) * smooth(12, 26, y),
      smooth(13, 19, -z)
    )
    // Narrow dyed line as the compound dries at the edge.
    const wall = 0.87 + 0.11 * sin(x * 0.34 + y * 0.128) - 0.19 * groove(dip - 0.694, 0.166)
    const tr = clamp((1.06 - abs(nz)) * 0.146)
    const worn = 0.94 + 0.061 * sin(0.043 * y + 0.049 * x + 0.204 * sin(z * 0.208))
    const relief = (0.063 + 0.039 * sin(0.316 * x + 0.721 * y) + 0.046 * cos(0.613 * y + z * 0.518)) * dip
    b[i] += nx * relief * 0.001
    b[i + 1] = (z + nz * relief) * 0.001
    b[i + 2] = -(y + ny * relief) * 0.001
    b[i + 4] = nz
    b[i + 5] = -ny
    if (bare) {
      const blush = smooth(96, 174, y) + 0.33 * smooth(50, 83, x)
      const rim = 1 - abs(nz)
      b[i + 10] *= 1 + 0.04 * rim
      b[i + 11] *= 1 - 0.231 * blush
      b[i + 12] *= 1 - 0.196 * blush
      b[i + 6] = x * 0.005
      b[i + 7] = (y - z * 0.311) * 0.005
      continue
    }
    // Keep one UV chart through the coating. Changing array layers midway
    // through a triangle leaves a bright sawtooth in strong rim light.
    // An angled weave resists the long vertical stretch at the sides.
    b[i + 6] = ((x + 0.363 * y + 0.314 * z) * 0.001) / weave.tile
    b[i + 7] = ((y - 0.17 * x - 0.374 * z) * 0.001) / weave.tile
    for (let c = 0; c < 3; c++) b[i + 10 + c] *= mix(1, (palm.c[c] / weave.c[c]) * wall * worn, dip)
    b[i + 14] = mix(weave.r, palm.r + tr, dip)
    b[i + 15] = mix(weave.m, palm.m, dip)
  }
  for (let j = 0; j < tips.length; j++) {
    const [x, y, z] = tips[j]
    const turn = (curl + 0.037 * j) * 1.449
    g.push(x * 0.001, z * 0.001 + 0.0088, -y * 0.001, -[0.139, 0.019, -0.117, -0.248][j], -turn)
    g.ball(0, 0, 0.003, 0.00689, 0.00184, 0.00861, nail, 21, 12)
    g.pop()
  }
}
