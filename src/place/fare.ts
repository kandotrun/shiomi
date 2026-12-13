import { type Stage, brass, ivory, wood, coal, paper, cream, chrome } from './stage.ts'
import { M, type Mesh, type Material } from '../graphics/mesh.ts'
import { cos, sin, mix, clamp, PI, TAU, X, pose, type V3, type mat4 } from '../core/math.ts'
import { coins, plaster, pocketZ, dishZ, ticketX, fareHeight } from '../play/fare.ts'
import { P } from './type.ts'
import { punch } from './harbor.js'
const back: V3 = [0, 0, -1]
const old = M(3, [0.747, 0.409, 0.211], 0.036, 0.319, 0.526)
const bright = M(1, [1.311, 0.754, 0.362], 0.039, 0.24, 0.69)
const cold = M(5, [0.78, 0.417, 0.223], 0.066, 0.353, 0.572)
const tarnish = M(3, [0.676, 0.437, 0.267], 0.031, 0.382, 0.483)
const cotton = M(8, 0xed9887, 0.051, 0.73, 0.023)
const green = M(4, [0.276, 0.477, 0.381], 0.191, 0.332, 0.149)
const base = M(13, [0.821, 0.342, 0.185], 0.272, 0.325, 0.263)
const felt = M(8, 0x195347, 0.075, 0.917, 0.021)
const stitch = M(8, 0xb59f76, 0.061, 0.602, 0.065)
const burnt = M(10, [0.284, 0.133, 0.086], 0.076, 0.422, 0.143)
const acorns = [0.48, -0.21, -0.36, 0.069, 0.165, -0.16, 0.588]
function coin(g: Mesh, index: number) {
  const bronze = [old, cold, tarnish, cold, old, old, tarnish][index]
  g.push().detail(128)
  g.cyl(0, 0.0007, 0, 0.01175, 0.00141, bronze, 96, 0.00017)
  g.ring(0, 0.001418, 0, 0.011289, 0.000228, bright, 96, 9)
  g.ring(0, 0.001399, 0, 0.010928, 0.000091, bright, 96, 8)
  // Raised numerals, oak leaves, stems, and the ribbon on an old copper.
  const line = (x: number, z: number, a: number, b: number, r = 0.00049, m = bright) =>
    g.rod([x, 0.001481, z], [a, 0.001481, b], r, m, 11)
  if (index !== plaster) {
    line(-0.00591, -0.002, -0.00366, -0.003448, 0.00061)
    line(-0.00372, -0.00373, -0.00372, 0.00336, 0.001)
    line(-0.00556, 0.00348, -0.00187, 0.00348, 0.00044)
    g.push(0.002636, 0.001543, 0.0, 0, 0, 0, [0.737, 0.578, 1])
    g.ring(0, 0, 0, 0.003323, 0.00096, bright, 56, 12)
    g.pop()
    for (const side of [-1, 1]) {
      g.ring(0, 0.001423, 0, 0.00877, 0.000216, bright, 57, 8, 1.934, side === 1 ? 0.054 : -1.988)
      for (let i = 0; i < 9; i++) {
        const a = (0.308 + 0.202 * i) * side
        const x = sin(a),
          z = cos(a)
        g.push(x * 0.00881, 0.001512, z * 0.00881, a)
        for (const k of [-1, 1]) {
          g.push(0.00031 * side, 0, 0.000729 * k, 0.853 * side * k)
          g.ball(0, 0, 0, 0.000342, 0.000277, 0.000931, bright)
          g.pop()
        }
        g.pop()
      }
      line(0.00003, 0.00896, 0.00126 * side, 0.00983, 0.0003)
      g.ball(0.00075 * side, 0.00161, 0.008719, 0.000841, 0.000348, 0.000457, bright)
    }
    for (let i = 0; i < 5; i++) {
      g.push(0, 0, 0, (i - 2) * 0.299)
      g.box(0, 0.00152, -0.00788, 0.001234, 0.000271, 0.001382, old, 0.00007)
      line(-0.00042, -0.00849, -0.00042, -0.00751, 0.000128)
      line(-0.00056, -0.007887, 0.000582, -0.007887, 0.000104)
      if (i % 2) line(0.000471, -0.008448, 0.000392, -0.007422, 0.000126)
      g.pop()
    }
  } else {
    g.push(0, 0.00153, 0, -0.372)
    g.box(0.0, 0.00036, 0, 0.02517, 0.000615, 0.01041, cotton, 0.000292)
    for (let k of [-1, 1]) g.cyl(0.0117 * k, 0.000335, 0.0, 0.00513, 0.000629, cotton, 32, 0.000224)
    g.print(0, 0.000694, 0, 0.0251, 0.01032, P.pink40, X, back)
    for (let x of [-1, 1])
      for (let z = 0; z < 4; z++) g.cyl(0.01434 * x, 0.000669, (z - 1.5) * 0.001539, 0.000351, 0.000016, old, 12, 0)
    g.pop()
  }
  g.pop()
}
function pip(g: Mesh, x: number, z: number, r: number) {
  g.cyl(x, 0.0113, z, r, 0.0024, brass, 24, 0.00044)
  g.box(x, 0.01253, z, 0.00286, 0.000197, 0.00041, coal, 0.000079)
}
function apron(g: Mesh) {
  g.box(0.0, 0.006, 1.056, 0.307, 0.0119, 0.091, base, 0.00424)
  g.box(0.0, 0.012, 1.056, 0.289, 0.0034, 0.078, felt, 0.00134)
  for (let k of [-1, 1]) {
    for (let n = -32; n <= 32; n++)
      g.rod(
        [n * 0.00423 - 0.00139, 0.013689, 1.056 + 0.0347 * k],
        [n * 0.00423 + 0.001322, 0.013689, 1.056 + 0.0347 * k],
        0.000239,
        stitch,
        6
      )
    for (let h of [-1, 1]) pip(g, 0.1486 * k, 1.056 + h * 0.035, 0.0021)
  }
  for (let i of coins) g.ring(ticketX(i), 0.01369, pocketZ(i), 0.01353, 0.000412, stitch, 60, 6)
}
function dish(g: Mesh) {
  g.box(0, 0.008, dishZ, 0.288, 0.0156, 0.062, green, 0.0069)
  g.box(0, 0.017, dishZ, 0.284, 0.00938, 0.058, ivory, 0.00444)
  for (let k of [-1, 1]) {
    g.box(0.1396 * k, 0.0196, dishZ, 0.00863, 0.01532, 0.06, green, 0.004279)
    g.box(0.0, 0.0196, dishZ + 0.0267 * k, 0.278, 0.0153, 0.0085, green, 0.00416)
    g.rod([-0.138, 0.0268, dishZ + 0.0267 * k], [0.138, 0.0268, dishZ + 0.0267 * k], 0.001022, brass, 19)
  }
  for (let i of coins) {
    g.ring(ticketX(i), 0.021693, dishZ, 0.012141, 0.000386, old, 65, 8)
    if (i < 6) g.box(ticketX(i) + 0.0185, 0.021935, dishZ, 0.000954, 0.00249, 0.039, cream, 0.000451)
  }
}
export function fareCounter(g: Stage) {
  g.push().detail(173)
  g.box(0, -0.024, 1, 0.952, 0.04789, 0.777, wood, 0.0066)
  for (let i = -1; i <= 1; i += 2) {
    g.box(i * 0.167, 0.0015, 1, 0.008, 0.0045, 0.416, base, 0.0018)
    for (let j = 0; j < 14; j++) g.cyl(i * 0.167, 0.00353, 0.831 + j * 0.02624, 0.00153, 0.001252, old, 18, 0.00035)
  }
  apron(g)
  dish(g)
  g.push(0.0, 0.0014, 1.00385, 0.0)
  g.box(0.0, 0.0, 0.0, 0.102, 0.004, 0.016, bright, 0.0018)
  g.print(0, 0.00208, 0, 0.095, 0.01303, P.oneWay40, X, back)
  g.pop()
  for (let j = 0; j < 7; j++) {
    g.push(-0.05389 - j * 0.000853, 0.00062 + j * 0.001143, 0.897 + 0.00047 * j, 0.037 + j * 0.005)
    g.box(0, 0, 0, 0.119, 0.001114, 0.05836, paper, 0.000256)
    if (j === 6) g.print(0, 0.00059, 0, 0.11884, 0.05822, P.stub40, X, back)
    g.pop()
  }
  g.push(0.063, 0.00031, 0.873, -0.1)
  g.box(0, 0.00239, 0, 0.113, 0.00496, 0.0458, base, 0.00142)
  g.print(0, 0.004916, 0, 0.109, 0.0404, P.paySlip40, X, back)
  g.pop()
  g.push(0.129, 0.004, 0.9156, -0.121, 0, -0.035, 0.762)
  punch(g, 0.0, 0.0, 0, 0.0, 0.102)
  g.pop()
  g.push(0.127, 0.003, 1.145, 0.381)
  for (let k = 0; k < 3; k++) g.box(-0.135, 0.00063 + k * 0.0022, 0.021 - k * 0.0021, 0.33, 0.0019, 0.101, paper, 0.000717)
  g.box(-0.068, 0.011, 0.004, 0.193, 0.00723, 0.00857, burnt, 0.00344)
  g.pop()
  g.light(-0.139, 0.276, 0.874, 0xffd69a, 0.333, [0.101, 0.032, 0.169])
  g.light(0.112, 0.249, 1.218, 0xf1fcff, 0.219, [0.03, 0.033, 0.113])
  g.light(0.25, 0.086, 0.977, 0xff9253, 0.128, [0.064, 0.033, 0.068])
  g.pop()
}
export const tillParts: Record<string, (g: Mesh) => void> = {}
for (const i of coins) tillParts['yen40' + i] = (g: Mesh) => coin(g, i)
export function exchangeMoney(g: Stage, put: (name: string, m: mat4) => void, opt: { macro?: { values: number[] } }) {
  if (g.id !== 'fare40' || !opt.macro) return
  for (const k of coins) {
    const v = clamp(opt.macro.values[k] || 0),
      arch = 4 * v * (1 - v)
    const y = mix(0.0137, fareHeight, v)
    const z = mix(pocketZ(k), dishZ, v)
    put(
      'yen40' + k,
      pose([ticketX(k) + 0.002 * arch, y + 0.044 * arch, z], acorns[k] + 0.256 * v, 0.39 * arch, -0.25 * arch)
    )
  }
}
