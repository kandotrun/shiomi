import { type Stage, ink, cream, brass, chrome, bark, copper, walnut, wood, green, paper, gun, rubber } from './stage.ts'
import { M, type Mesh } from '../graphics/mesh.ts'
import { pose, type mat4, X, type V3, half, PI, TAU, cos, sin, rand, smooth, clamp } from '../core/math.ts'
import { P } from './type.ts'

const back: V3 = [0, 0, -1]
const edge = M(1, 0x93c3ac, 0.151, 0.183, 0.261)
const basin = M(2, [0.491, 0.853, 0.752], 0.373, 0.336, 0.32)
const weather = M(4, [0.884, 0.917, 0.843], 0.262, 0.284, 0.629)
const metal = M(1, [1.53, 0.975, 0.336], 0.189, 0.269, 0.701)
const tin = M(1, [0.622, 0.74, 0.881], 0.359, 0.268, 0.686)
const lining = M(17, [0.544, 0.712, 0.647], 0.153, 0.662, 0, 0, 17)
const porcelain = M(1, 0xffecd8, 0.67, 0.19, 0.177)
const enamelBlue = M(1, 0x0b3a38, 0.779, 0.24, 0.221)
const vinyl = M(1, 0xe3ddbc, 0.48, 0.32, 0.158)
const positions = (a: number) => 1 + (a - 1.5) * 0.117 + 0.033
const nos = [P.bed40, P.bed41, P.bed42, P.bed43]
const short = [P.names810, P.names811, P.names812, P.names813]
const long = [P.listen810, P.listen811, P.listen812, P.listen813]

export function registerTray(g: Stage) {
  const rng = rand(73613)
  g.push().detail(69).box(0, -0.076, 1, 1.751, 0.151, 1.541, bark, 0.031).pop()
  g.box(0.0, 0.009, 1, 0.738, 0.021, 0.649, rubber, 0.008)
  g.box(0.0, 0.021, 1, 0.731, 0.024, 0.646, basin, 0.012)
  g.box(0.0, 0.032, 1, 0.713, 0.021, 0.624, weather, 0.009)
  g.box(0.0, 0.039, 1, 0.696, 0.012, 0.604, basin, 0.004)
  g.box(0.0, 0.045, 1.033, 0.668, 0.009, 0.472, lining, 0.004)
  g.box(-0.0, 0.049, 0.738, 0.459, 0.026, 0.088, metal, 0.007)
  g.box(-0.0, 0.051, 0.738, 0.451, 0.026, 0.08, green, 0.006)
  g.print(0, 0.0644, 0.738, 0.436, 0.0705, P.pairs81, X, back, 0.291)
  for (let s of [-1, 1]) {
    g.box(0, 0.044, 1 + 0.313 * s, 0.713, 0.053, 0.018, basin, 0.004)
    g.box(0, 0.064, 1 + 0.316 * s, 0.707, 0.011, 0.021, edge, 0.004)
    g.box(0.358 * s, 0.044, 1, 0.018, 0.053, 0.621, basin, 0.004)
    g.box(0.359 * s, 0.064, 1, 0.019, 0.011, 0.629, edge, 0.004)
    for (let side of [-1, 1]) {
      const x = s * 0.347,
        z = 1 + 0.305 * side
      g.cyl(x, 0.057, z, 0.016, 0.027, weather, 32, 0.003)
      g.cyl(x, 0.072, z, 0.011, 0.006, tin, 34, 0.001)
      g.push(x, 0.075, z, rng(-2, 3)).box(0, 0.00006, 0, 0.018, 0.00026, 0.0021, ink, 0.0001).pop()
      g.cyl(0.247 * s, 0.051, 0.738 + 0.023 * side, 0.0053, 0.013, porcelain, 23, 0.0008)
    }
    g.rod([s * 0.278, 0.039, 0.737], [s * 0.328, 0.039, 0.737], 0.012, gun, 33)
    for (let j = 0; j < 22; j++)
      g.rod([s * (0.276 + 0.00245 * j), 0.051, 0.724], [s * (0.276 + 0.00245 * j), 0.051, 0.75], 0.00062, metal, 9)
  }
  for (let i = 0; i < 4; i++) {
    const z = positions(i)
    g.box(-0.266, 0.058, z, 0.122, 0.024, 0.092, copper, 0.008)
    g.box(-0.266, 0.066, z, 0.12, 0.016, 0.088, metal, 0.007)
    g.box(-0.266, 0.071, z, 0.113, 0.011, 0.077, paper, 0.005)
    g.print(-0.266, 0.0767, z, 0.109, 0.067, nos[i], X, back, 0.373)
    for (let j of [-1, 1]) {
      g.cyl(-0.266 + 0.054 * j, 0.078, z, 0.0031, 0.0035, gun, 24, 0.00061)
      g.cyl(-0.266 + 0.054 * j, 0.0796, z, 0.0026, 0.0017, chrome, 21, 0.0003)
    }
    g.box(0.069, 0.05, z, 0.506, 0.002, 0.089, enamelBlue, 0.001)
    for (let j = 0; j < 6; j++) {
      let x = rng(-0.12, 0.302)
      g.rod([x, 0.051, z - 0.046], [x + rng(-0.022, 0.022), 0.051, z + 0.042], 0.00042, ink, 7)
    }
    for (let j of [-1, 1]) g.rod([-0.187, 0.052, z + 0.051 * j], [0.326, 0.052, z + 0.051 * j], 0.0019, chrome, 16)
  }
  g.light(-0.25, 0.349, 0.81, 0xffe4be, 0.156, 0.178)
  g.light(0.16, 0.341, 1.19, 0xc0d4dc, 0.092, 0.106)
}
const tapes = [
  M(17, [0.511, 0.823, 0.741], 0.121, 0.431, 0.01, 0, 17),
  M(17, [1.181, 0.471, 0.381], 0.121, 0.411, 0.01, 0, 17)
]
function wristlet(g: Mesh, n: number) {
  const fabric = tapes[n === 0 || n === 3 ? 0 : 1]
  // With the clips reversed, the seals still line up. The typed line on
  // the reverse is upright following a half-turn around the long axis.
  g.push().detail(53)
  g.box(0.0, 0.0, 0.0, 0.48, 0.0057, 0.052, fabric, 0.0028, 4)
  g.box(-0.013, 0, 0, 0.338, 0.011, 0.083, weather, 0.0054, 4)
  for (let face of [0, 1]) {
    g.push(0, 0, 0, 0, PI * face)
    g.box(-0.013, 0.0051, 0, 0.329, 0.003, 0.078, vinyl, 0.0014, 3)
    g.print(-0.013, 0.0068, 0, 0.317, 0.0672, face ? long[n] : short[n], X, back, 0.638)
    for (let k of [-1, 1]) {
      const x = k < 0 ? -0.21 : 0.221
      g.cyl(x, 0.004, 0.0, 0.017, 0.009, k < 0 ? metal : tin, 48, 0.0028)
      g.ring(x, 0.009, 0.0, 0.0121, 0.0011, weather, 39, 8)
      g.cyl(x, 0.009, 0.0, 0.009, 0.004, face ? ink : metal, 41, 0.0011)
      g.box(x, 0.0111, 0.0, 0.011, 0.0003, 0.0017, ink)
      const s = k < 0 ? -0.174 : 0.148
      for (let i of [-1, 1]) g.cyl(s, 0.007, i * 0.033, 0.0029, 0.0021, metal, 23, 0.00061)
      g.box(k > 0 ? 0.167 : -0.184, 0.004, 0, 0.006, 0.003, 0.059, porcelain, 0.001)
    }
    for (let j = 0; j < 3; j++) {
      const x = 0.179 + 0.009 * j
      g.cyl(x, 0.0034, 0.0, 0.0031, 0.002, metal, 19, 0.0006)
      g.cyl(x, 0.004, 0.0, 0.0021, 0.0011, ink, 15, 0.0003)
    }
    g.pop()
  }
  g.pop()
}

export const wristParts = {
  wristPatient: (g: Mesh) => wristlet(g, 0),
  wristDoctor: (g: Mesh) => wristlet(g, 1),
  wristMother: (g: Mesh) => wristlet(g, 2),
  wristMio: (g: Mesh) => wristlet(g, 3)
}
const items = Object.keys(wristParts)
export function wristMotion(
  g: Stage,
  obj: (n: string, m: mat4) => void,
  opt: { macro?: { values?: number[]; real?: number[]; lift?: number[] } }
) {
  if (g.id !== 'tagtray') return
  const m = opt.macro || {},
    v = m.values || [],
    r = m.real || v
  for (let i = 0; i < 4; i++) {
    const gap = Math.abs(r[i] - v[i]),
      w = Math.min(1, gap * 4)
    const raised = m.lift?.[i] ?? 0,
      angle = PI * v[i + 4]
    const clearance = Math.abs(sin(angle)) * 0.0435
    const dir = v[i] > r[i] ? 1 : -1
    const h = raised * 0.028 + w * (0.057 + 0.037 * dir) + clearance
    obj(
      items[i],
      pose([0.066 - 0.012 * w * dir, 0.067 + h, positions(v[i])], 0.012 * dir * w, angle, 0.034 * raised - 0.044 * w * dir)
    )
  }
}
