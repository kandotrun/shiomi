import { type Stage, brass, copper, ink, paper, chrome, walnut, wood, rubber, red, gun, enamel, ivory } from './stage.ts'
import { M, type Mesh, lamp, decal, tint } from '../graphics/mesh.ts'
import { pose, type mat4, X, type V3, half, PI, TAU, cos, sin, rand, smooth, clamp } from '../core/math.ts'
import { P } from './type.ts'
const back: V3 = [0, 0, -1],
  negY: V3 = [0, -1, 0]
const inkstone = M(11, 0x342c37, 0.471, 0.753)
const varnish = M(13, [1.3, 1.076, 0.961], 0.614, 0.253, 0.014)
const enamelGreen = M(2, 0x26463b, 0.332, 0.436, 0.163)
const polished = M(1, [0.87, 0.62, 0.37], 0.089, 0.24, 0.493)
const shellac = M(17, 0x765745, 0.217, 0.753)
const guide = lamp(0xffcb6e, 1.75)
const receipt = [P.report780, P.report781, P.report782, P.report783, P.report784, P.report785]
const blue = [P.trace780, P.trace781, P.trace782, P.trace783, P.trace784, P.trace785]
const bright = [P.read780, P.read781, P.read782, P.read783, P.read784, P.read785]
export const slot = (x: number) => 1.028 + (x - 2.5) * 0.051
export function questionDesk(g: Stage) {
  g.push().detail(77).box(0, -0.051, 1, 1.932, 0.091, 0.921, varnish, 0.023)
  for (let t of [-1, 1]) {
    g.box(0.418 * t, -0.003, 1, 0.197, 0.008, 0.874, wood, 0.002)
    for (let i = 0; i < 9; i++) {
      g.push(0.411 * t, 0.0006, 1.041, 0, 0, 0)
      g.box((i - 4) * 0.021, 0.0, 0.0, 0.001, 0.002, 0.76, walnut)
      g.pop()
    }
  }
  g.pop()
  g.box(0, 0.011, 1, 0.612, 0.036, 0.468, shellac, 0.011, 4)
  g.box(0, 0.029, 1, 0.048, 0.011, 0.454, walnut, 0.005)
  for (let n of [-1, 1]) {
    const x = 0.149 * n
    g.push(x, 0, 1)
    g.box(0, 0.031, 0, 0.283, 0.011, 0.446, enamelGreen, 0.005)
    for (let q of [-1, 1])
      for (let s of [-1, 1]) {
        g.cyl(q * 0.133, 0.038, s * 0.214, 0.0043, 0.0037, copper, 19, 0.0006)
        g.push(q * 0.133, 0.03991, s * 0.214, 0.45 * q)
          .box(0, 0, 0, 0.006, 0.0002, 0.0009, ink)
          .pop()
      }
    g.box(0, 0.041, 0.007, 0.271, 0.011, 0.403, n > 0 ? inkstone : paper, 0.0014)
    for (let j = 0; j < 3; j++) g.box(0.001 * j, 0.037 + 0.0018 * j, 0.007, 0.271, 0.0011, 0.405, paper, 0.0005)
    g.box(0, 0.047, -0.163, 0.268, 0.005, 0.064, brass, 0.002)
    g.print(0, 0.0496, -0.163, 0.256, 0.05517, n > 0 ? P.carbonProof : P.townProof, X, back, 0.231)
    for (let k of [-1, 1]) {
      g.box(k * 0.136, 0.05, 0.033, 0.004, 0.005, 0.352, polished, 0.001)
      for (let i = 0; i < 39; i++) {
        g.rod(
          [k * 0.133, 0.052, 0.034 + (i - 19) * 0.0086],
          [k * 0.139, 0.052, 0.034 + (i - 19) * 0.0086],
          0.00044,
          copper,
          5
        )
      }
      g.cyl(k * 0.079, 0.053, -0.195, 0.006, 0.011, chrome, 24, 0.001)
    }
    g.rod([-0.113, 0.059, -0.194], [0.113, 0.059, -0.194], 0.0042, polished, 19)
    for (let i = 0; i < 6; i++)
      g.print(0, 0.0467, slot(i) - 1, 0.25908, 0.051, n > 0 ? blue[i] : receipt[i], X, back, n > 0 ? 0.039 : 0.39)
    g.pop()
  }
  for (let i = 0; i < 7; i++) {
    const z = 0.834 + i * 0.056
    g.box(0, 0.04, z, 0.016, 0.017, 0.024, polished, 0.002)
    g.push(0, 0.04, z, 0, half)
    g.cyl(0, 0, 0, 0.005, 0.052, chrome, 12)
    g.pop()
  }
  // A carpenter's red pencil, down to the exposed cedar and the flat tip.
  g.push(-0.216, 0.054, 1.211, -0.041, 0, half)
  g.cyl(0, 0, 0, 0.0064, 0.144, red, 6, 0.001)
  g.lathe(
    0,
    0.0717,
    0,
    [
      [0.006, 0.0],
      [0.0053, 0.002],
      [0.00178, 0.015],
      [0.00161, 0.016]
    ],
    wood,
    19
  )
  g.lathe(
    0,
    0.087,
    0,
    [
      [0.0016, 0],
      [0.00141, 0.002],
      [0.00036, 0.006],
      [0, 0.006]
    ],
    red,
    18
  )
  g.cyl(0, -0.067, 0, 0.0066, 0.005, brass, 16)
  g.pop()
  g.box(0.149, 0.047, 1.204, 0.243, 0.001, 0.003, polished)
  g.light(-0.187, 0.43, 0.819, 0xffddb5, 0.171, 0.142)
  g.light(0.246, 0.29, 1.083, 0xfff2c4, 0.092, 0.155)
}
function lightRail(g: Mesh) {
  for (let n of [-1, 1]) {
    g.box(0, 0.004, n * 0.0265, 0.27, 0.01, 0.0034, polished, 0.0015)
    g.box(0.0, 0.005, n * 0.0247, 0.263, 0.004, 0.0011, guide, 0.0003)
    g.box(n * 0.134, 0.002, 0.0, 0.012, 0.016, 0.059, enamelGreen, 0.003)
    g.box(n * 0.132, 0.007, 0.0, 0.013, 0.013, 0.043, polished, 0.002)
    g.cyl(n * 0.132, 0.015, 0.0, 0.0042, 0.003, chrome, 24, 0.0006)
  }
  g.box(0.148, 0.004, 0.0, 0.021, 0.008, 0.022, gun, 0.002)
  g.cyl(0.159, 0.006, 0, 0.0138, 0.011, polished, 42, 0.002)
  for (let n = 0; n < 33; n++)
    g.cyl(0.159 + 0.0133 * sin((TAU * n) / 33), 0.006, 0.0133 * cos((TAU * n) / 33), 0.00071, 0.009, gun, 5)
  g.cyl(0.159, 0.011, 0, 0.011, 0.005, enamelGreen, 36, 0.001)
  g.cyl(0.159, 0.014, 0, 0.005, 0.002, guide, 29)
}
const lit = (j: number) => (g: Mesh) => g.print(0, 0, 0, 0.25908, 0.051, decal(bright[j], 0.533, 1.17), X, back)
export const copyingParts = {
  lightRail,
  markedLine: (g: Mesh) => g.print(0, 0, 0, 0.0328, 0.0328, decal(P.pencil78, 0.649, 0.336), X, back),
  lineA: lit(0),
  lineB: lit(1),
  lineC: lit(2),
  lineD: lit(3),
  lineE: lit(4),
  lineF: lit(5)
}
export function lightMotion(
  g: Stage,
  obj: (id: string, m: mat4) => void,
  opt: { macro?: { values?: number[]; real?: number[] } }
) {
  if (g.id !== 'questionDesk') return
  const v = opt.macro?.values || [0, 0, 0],
    r = opt.macro?.real || v
  obj('lightRail', pose([0.149, 0.053, slot(v[0])]))
  const line = Math.round(v[0])
  if (Math.abs(v[0] - line) < 0.162) obj('line' + 'ABCDEF'[line], pose([0.149, 0.0475, slot(line)]))
  for (let i = 0; i < 6; i++) if (r[2] & (1 << i)) obj('markedLine', pose([-0.262, 0.0478, slot(i)], 0.31 * i))
}
