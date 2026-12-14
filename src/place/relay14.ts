// Telephone winding seen through the louvres in the exchange. A leaf spring,
// two contacts and a lamp share the precise instant the caller hangs up.
// Each exposed turn is round wire, so the silhouette still resolves at 4K.
import { type Stage, gun, brass, copper, ink, rubber, chrome, zinc, green, red } from './stage.ts'
import { M, tint, lamp, type Mesh } from '../graphics/mesh.ts'
import { pose, type V3, type mat4, half, PI, TAU, sin, cos, smooth, rand, clamp, X, Y, Z } from '../core/math.ts'
import { bolt } from './fittings.js'
import { P } from './type.ts'
const enamel = M(3, 0x243737, 2.74, 0.393, 0.512)
const ivory = M(10, 0xe4d9b1, 3.146, 0.319, 0.173)
const fibre = M(0, 0x643b24, 3.142, 0.411, 0.144)
const coil = M(4, 0xb8592f, 4.631, 0.277, 0.731)
const bakelite = M(1, 0x160f12, 2.414, 0.293, 0.243)
const water = M(1, 0xb1cdd3, 0.238, 0.131, 0.592)
const hot = lamp(0xff9a40, 6.72)
const left = -0.0353
function spool(g: Stage, x: number, y: number, index: number) {
  g.push(x, y, 0.1026)
  for (let s of [-1, 1]) {
    g.cyl(0, s * 0.075, 0, 0.057, 0.014, bakelite, 102, 0.0034)
    g.cyl(0, s * 0.065, 0, 0.048, 0.0048, fibre, 89, 0.0016)
    g.ring(0, s * 0.0792, 0, 0.053, 0.0012, brass, 120, 13)
    g.ring(0, s * 0.062, 0, 0.0397, 0.002, rubber, 91, 12)
  }
  g.cyl(0, 0.003, 0, 0.0417, 0.144, fibre, 106, 0.001)
  // A contiguous winding has a single irradiance chart. Avoid quantising
  // each of 62 turns to a different strip of the baked light map.
  g.grid(124, 62 * 10, 0.271, 0.124, M(-1, 0x9e5028, 1, 0.42, 0.574, 0.017, 64), (u, v) => {
    const theta = TAU * u
    const f = u + v * 62
    const r = 0.04244 + 0.000833 * Math.sqrt(Math.max(0, 1 - (2 * (f - Math.floor(f)) - 1) ** 2))
    return [sin(theta) * r, -0.06188 + 0.12376 * v, cos(theta) * r, sin(theta), 0, cos(theta), u, f]
  })
  // A short section of overwind is exposed near the soldered eye.
  for (let k = 0; k < 2; k++) {
    g.tube(
      Array.from({ length: 93 }, (_, p): V3 => {
        const u = p / 92,
          t = u * 3.599 - 1.745
        const rr = 0.0437 + sin(u * PI) * 0.00067
        return [rr * sin(t), -0.061 + 0.122 * u + 0.00242 * k, rr * cos(t)]
      }),
      0.000913,
      tint(coil, 0xffb761, 0.34),
      11
    )
  }
  g.cyl(0, 0.0748, 0, 0.028, 0.051, zinc, 91, 0.002)
  g.ring(0, 0.0991, 0, 0.023, 0.00163, chrome, 81, 13)
  g.box(0, -0.087, 0, 0.108, 0.018, 0.134, gun, 0.0043)
  for (let s of [-1, 1]) {
    g.cyl(s * 0.032, -0.087, 0.042, 0.011, 0.019, brass, 36, 0.002)
    bolt(g, s * 0.032, -0.087, 0.067, 0.0091, zinc, 19)
  }
  g.pop()
}
export function switch14(g: Stage) {
  const r = rand(86411)
  g.box(0, 0.01, -0.038, 1.19, 0.842, 0.081, enamel, 0.023)
  g.box(0, 0.007, 0.006, 0.591, 0.492, 0.012, gun, 0.0063)
  for (let s of [-1, 1]) {
    g.box(0, 0.234 * s, 0.033, 0.729, 0.031, 0.058, enamel, 0.0049)
    g.box(0.333 * s, 0, 0.023, 0.048, 0.546, 0.049, green, 0.0064)
    for (let j = -3; j <= 3; j++) bolt(g, j * 0.099, 0.234 * s, 0.065, 0.0072, zinc, 14)
  }
  for (let i = 0; i < 4; i++) {
    let x = (i - 1.5) * 0.111
    g.push(x, -0.122, 0.081, 0, half)
    g.cyl(0, 0, 0, 0.027, 0.102, ivory, 81, 0.004)
    g.ring(0, 0.045, 0, 0.024, 0.003, brass, 91, 11)
    g.cyl(0, 0.0699, 0, 0.011, 0.054, gun, 31, 0.003)
    bolt(g, 0, 0.061, 0.002, 0.0093, brass, 23)
    g.pop()
    let a: V3[] = [
      [x, -0.122, 0.174],
      [x - 0.015, -0.142, 0.183],
      [x - 0.011, -0.168, 0.198],
      [x + 0.022, -0.194, 0.211],
      [x + 0.081, -0.204, 0.201],
      [x + 0.29, -0.209, 0.126],
      [x + 0.64, -0.213, 0.144]
    ]
    g.tube(a, 0.0062, [rubber, red, ink, green][i], 17)
    for (let j = 0; j < 5; j++) g.ring(x - 0.008, -0.147 - j * 0.0022, 0.185 + j * 0.0011, 0.00685, 0.0013, fibre, 26, 9)
  }
  spool(g, left, -0.019, 1)
  spool(g, 0.092, -0.019, 2)
  g.push(-0.169, 0.041, 0.093)
  g.box(0, 0, 0, 0.079, 0.188, 0.081, bakelite, 0.0094)
  for (let i = 0; i < 3; i++) {
    const y = 0.054 - i * 0.046
    g.box(-0.018, y, 0.019, 0.113, 0.024, 0.036, brass, 0.004)
    g.tube(
      [
        [-0.057, y, 0.027],
        [-0.089, y, 0.028],
        [-0.147, y - 0.011, 0.031],
        [-0.188, y - 0.084, 0.052],
        [-0.368, y - 0.182, 0.198]
      ],
      0.005,
      [red, rubber, ink][i],
      13
    )
    bolt(g, -0.009, y, 0.041, 0.01, zinc, 28)
  }
  g.pop()
  // The fixed silver pad is just under the leaf.
  g.box(-0.087, 0.093, 0.1026, 0.172, 0.007, 0.044, brass, 0.00173)
  g.cyl(-0.016, 0.099, 0.1026, 0.0123, 0.005, chrome, 73, 0.0012)
  g.box(-0.11, 0.123, 0.109, 0.06, 0.05, 0.046, bakelite, 0.005)
  g.box(0.129, 0.142, 0.109, 0.052, 0.019, 0.054, bakelite, 0.0036)
  g.box(0.14, 0.103, 0.112, 0.028, 0.108, 0.032, zinc, 0.004)
  for (let i = 0; i < 4; i++) g.box(-0.132, 0.099 + 0.0058 * i, 0.107, 0.064, 0.0033, 0.044, i % 2 ? brass : fibre, 0.0011)
  // Stamped outlet, spider holes for the two miniature screws.
  g.push(0.008, 0.185, 0.115)
  g.box(0, 0, 0, 0.234, 0.069, 0.007, zinc, 0.0023)
  g.print(0, 0, 0.004, 0.223, 0.06175, P.clapper14, X, Y, 0.081)
  for (let s of [-1, 1]) bolt(g, 0.107 * s, 0.023 * s, 0.0047, 0.00382, chrome, 19)
  g.pop()
  g.push(0.223, 0.096, 0.08, 0, half)
  g.cyl(0, 0, 0, 0.061, 0.154, gun, 112, 0.007)
  for (let j = 0; j < 4; j++) g.ring(0, 0.051 + 0.0064 * j, 0, 0.059, 0.00194, bakelite, 111, 12)
  g.ring(0, 0.081, 0, 0.0483, 0.0057, brass, 133, 16)
  g.cyl(0, 0.084, 0, 0.044, 0.009, ink, 91, 0.003)
  g.pop()
  for (let i = 0; i < 109; i++) {
    const x = r(-0.287, 0.288),
      h = r(-0.231, 0.214)
    if (x < 0.166 && x > -0.116 && h > -0.128) continue
    let q = r(0.0005, 0.0028)
    g.ball(x, h, 0.012, q, q * r(0.8, 1.41), q * 0.68, water, 18, 11)
  }
  g.light(0.096, 0.351, 0.173, 0xffd296, 0.146, [0.113, 0.031, 0.041], 0.811)
  g.light(-0.118, 0.03, 0.374, 0x9ecaff, 0.127, [0.029, 0.124, 0.114], 1.1)
  g.light(-0.049, -0.02, 0.071, 0xfb4817, 0.012, [0.021, 0.026, 0.015])
}
function leaf14(g: Mesh) {
  g.box(0.114, 0, 0, 0.252, 0.0067, 0.053, brass, 0.0016)
  g.box(0.108, 0.005, 0, 0.208, 0.0037, 0.041, chrome, 0.001)
  g.box(0.152, -0.0071, 0, 0.105, 0.008, 0.066, gun, 0.0031)
  g.cyl(0.081, -0.007, 0, 0.0117, 0.0091, chrome, 63, 0.003)
  for (let x of [0.009, 0.021, 0.055, 0.081, 0.188]) {
    g.cyl(x, 0.008, 0, 0.0058, 0.0069, zinc, 53, 0.0011)
    g.box(x, 0.01183, 0, 0.0087, 0.00091, 0.00137, ink, 0.00023)
  }
  for (let i = 0; i < 4; i++) g.box(0.051, 0.004 * i, 0, 0.039, 0.0021, 0.035, i % 2 ? fibre : brass, 0.0006)
}
function ruby14(g: Mesh, on = false) {
  const ruby = on ? lamp(0xf73e1e, 2.44) : M(1, 0x9c2412, 0.029, 0.133, 0.23, 0.091)
  g.ball(0, 0, 0.006, 0.044, 0.044, 0.018, ruby, 128, 53)
  for (let n = 0; n < 12; n++) {
    g.push(0, 0, 0.006, 0, half)
    const r = 0.0077 + 0.0031 * n
    g.ring(0, 0.0184 * Math.sqrt(Math.max(0, 1 - (r / 0.044) ** 2)), 0, r, 0.000773, ruby, 119, 8)
    g.pop()
  }
  if (on) g.ball(0, 0.0003, 0.0231, 0.012, 0.0081, 0.00194, hot, 76, 18)
}
export const post14Parts = {
  clearBead14(g: Mesh) {
    g.ball(0, 0, 0, 1, 1, 1, M(-1, 0xc4fbff, 1, 0.069, 0.493, 0, 63), 22, 14)
  },
  relayLeaf14: leaf14,
  rubyHot14: (g: Mesh) => ruby14(g, true),
  rubyDark14: (g: Mesh) => ruby14(g)
}
export function armAngle14(t: number) {
  if (t <= 0) return 0.041
  return (
    0.041 +
    0.107 * smooth(0.001, 0.046, t) -
    0.0221 * Math.exp(-19.74 * Math.max(0, t - 0.041)) * sin(188 * Math.max(0, t - 0.041))
  )
}
export function contacts14(put: (mesh: string, m: mat4) => void, t: number) {
  put('relayLeaf14', pose([-0.097, 0.10965, 0.1026], 0, 0, armAngle14(t)))
  put(t < 0.043 ? 'rubyHot14' : 'rubyDark14', pose([0.223, 0.096, 0.163]))
}
