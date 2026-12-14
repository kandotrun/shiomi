// The slots in the face and the allowed path share their data. With a
// stationary camera even a 2 mm drift is visible at the end of a groove.
import { type Stage, ink, rubber, gun, brass, chrome, red, coal, ivory } from './stage.ts'
import { type Mesh, type Material, M, lamp, tint } from '../graphics/mesh.ts'
import { type mat4, half, cos, sin, PI, TAU, pose, mix, clamp, rand } from '../core/math.ts'
import { bolt } from './fittings.js'
import { gates41, bars41, groove41, gateWidth41 } from '../play/release.ts'
import { P } from './type.ts'
export const lockEye41 = 1.131
export const lockDistance41 = 0.884
export const lockField41 = 0.734
const shell = M(2, 0x246367, 0.454, 0.253, 0.511)
const deep = M(1, 0x150f0c, 0.34, 0.347, 0.314)
const warm = M(1, 0xbe873e, 0.483, 0.246, 0.669)
const glint = M(1, 0xfcd98e, 0.416, 0.284, 0.693)
const dim = M(1, 0x765037, 0.59, 0.334, 0.547)
const vermilion = M(2, 0xd73221, 0.399, 0.228, 0.58)
const painted = M(2, 0xf9d697, 0.517, 0.392, 0.325)
const wedge = M(1, 0xf7c059, 0.67, 0.453, 0.524, 0.32)
const sector = TAU / 12
const gap = gateWidth41
function grooveEdge(g: Mesh, r: number, gates: number[], m: Material) {
  let R = 0.00816
  for (let [a, end] of gates.entries()) {
    const w = Math.asin((gap + R * 0.77) / r)
    const high = (gates[a + 1] ?? gates[0] + 12) * sector - w,
      low = end * sector + w
    const arc = high - low
    const edges = Math.max(18, Math.ceil(arc * r * 226))
    g.push(0, 0, 0.018, 0, half)
    g.ring(0, -0.008, 0, r, R * 0.987, dim, edges, 18, arc, PI - high)
    g.ring(0, 0, 0, r, R, m, edges, 16, arc, PI - high)
    for (let t of [low, high]) {
      const x = sin(t) * r,
        z = -cos(t) * r
      g.cyl(x, -0.0023, z, R, 0.0207, m, 28, 0.006)
    }
    g.pop()
  }
}
export function casting41(g: Mesh, large = false) {
  const edge = large ? 184 : 95
  g.push(0, 0, 0, 0, half)
  g.cyl(0, -0.084, 0, 0.267, 0.148, ink, edge, 0.019)
  g.cyl(0, -0.027, 0, 0.252, 0.04, warm, edge, 0.0093)
  g.cyl(0, -0.005, 0, 0.239, 0.018, shell, edge, 0.0046)
  g.ring(0, 0.003, 0, 0.238, 0.0039, glint, edge, 13)
  g.ring(0, 0.003, 0, 0.218, 0.0043, dim, edge, 12)
  g.ring(0, 0.009, 0, 0.218, 0.0038, glint, edge, 12)
  g.cyl(0, 0.001, 0, 0.213, 0.013, ink, edge, 0.0034)
  for (const r of groove41) {
    g.ring(0, -0.0067, 0, r, 0.017, deep, edge, 18)
    for (let s of [-1, 1]) g.ring(0, 0.0074, 0, r + s * 0.017, 0.00095, warm, edge, 8)
  }
  g.cyl(0, 0.013, 0, 0.0362, 0.013, brass, 64, 0.004)
  g.cyl(0, 0.021, 0, 0.027, 0.006, shell, 59, 0.002)
  g.ring(0, 0.0231, 0, 0.0201, 0.00161, glint, 54, 12)
  g.pop()
  for (let n = 0; n < 12; n++) {
    let theta = n * sector
    const a = sin(theta),
      b = cos(theta)
    g.push(0, 0, 0, 0, 0, -theta)
    if (n % 3 === 0) {
      g.box(0, 0.229, 0.0058, 0.009, 0.011, 0.003, painted, 0.001)
    } else {
      bolt(g, 0, 0.228, 0.004, 0.0052, chrome, 21)
    }
    for (let r of groove41) {
      g.ball(0, r, 0.01, 0.00344, 0.00344, 0.00177, dim, 16, 8)
    }
    g.pop()
    if (n === 6 || n === 0) continue
    if (large) {
      g.rod([a * 0.24, b * 0.24, -0.003], [a * 0.245, b * 0.245, -0.0035], 0.0013, ink)
    }
  }
  for (let [level, blocks] of bars41.entries()) {
    for (let stop of blocks) {
      g.push(0, 0, 0, 0, 0, -sector * (stop + 0.5))
      let r = groove41[level]
      g.box(0, r, 0.013, 0.0112, 0.057, 0.023, warm, 0.0035)
      g.box(0, r, 0.025, 0.0091, 0.052, 0.0039, glint, 0.0014)
      for (let s of [-1, 1]) bolt(g, 0, r + 0.0173 * s, 0.0263, 0.00316, gun, 14)
      g.pop()
    }
  }
  for (let [i, holes] of gates41.entries()) {
    let r = (groove41[i] + groove41[i + 1]) * 0.5
    grooveEdge(g, r, holes, i ? shell : glint)
    for (const n of holes) {
      g.push(0, 0, 0, 0, 0, -sector * n)
      g.box(0, r, 0.0104, 0.024, 0.041, 0.0017, deep, 0.0008)
      for (let s of [-1, 1]) {
        g.box(0.0116 * s, r, 0.0115, 0.00136, 0.04, 0.0016, painted, 0.0006)
        g.ball(0.0246 * s, r, 0.025, 0.00241, 0.00241, 0.00174, wedge, 15, 9)
      }
      g.pop()
    }
  }
  bolt(g, 0, 0, 0.0221, 0.0112, chrome, 32)
  for (let s of [-1, 1]) {
    g.rod([0.019 * s, -0.212, 0.018], [0, -0.237, 0.017], 0.00443, painted, 22)
  }
  g.rod([-0.018, -0.212, 0.018], [0.018, -0.212, 0.018], 0.00438, painted, 22)
  for (let i = 0; i < 6; i++) g.box(0, -0.213 - i * 0.0033, 0.017, 0.032 - 0.0056 * i, 0.0035, 0.003, wedge)
}
export function catch41(g: Stage) {
  g.push(0, lockEye41, 1).detail(34)
  g.box(0, 0, -0.186, 2.782, 2.094, 0.128, ink, 0.013)
  for (let s of [-1, 1]) {
    g.box(0.357 * s, -0.092, -0.138, 0.287, 1.644, 0.081, shell, 0.027)
    g.box(0.333 * s, 0, -0.092, 0.071, 0.834, 0.041, brass, 0.014)
    g.box(0.331 * s, -0.066, -0.067, 0.041, 0.537, 0.013, gun, 0.004)
    g.box(0.331 * s, -0.056, -0.058, 0.009, 0.267, 0.013, warm, 0.004)
    for (let i of [-1, 0, 1]) bolt(g, 0.332 * s, i * 0.297, -0.051, 0.0121, chrome, 29)
    g.rod([0.443 * s, 0.594, -0.006], [0.443 * s, -0.435, -0.006], 0.022, chrome, 38)
    g.box(0, 0.414 * s, -0.082, 1.471, 0.251, 0.105, shell, 0.028)
  }
  let random = rand(1308)
  for (let i = 0; i < 213; i++) {
    let x = (random() - 0.5) * 1.063,
      y = 0.431 - random() * 0.858
    if (Math.hypot(x, y) < 0.243) continue
    const z = Math.abs(x) > 0.225 ? -0.094 : -0.117
    g.ball(x, y, z, 0.001 + random() * 0.007, random() * 0.004 + 0.0021, 0.00216, tint(dim, 0x6b381d, 0.624), 11, 7)
  }
  g.print(0, 0.308, -0.027, 0.203, 0.0774, P.keyway41)
  g.print(-0.461, 0.128, -0.092, 0.173, 0.0746, P.two41)
  casting41(g, true)
  g.light(-0.205, 0.268, 0.28, 0xffcf8e, 0.576, [0.172, 0.21, 0.214])
  g.light(0.212, -0.176, 0.181, 0x89bdcc, 0.319, 0.124)
  g.light(0.097, 0.102, 0.631, 0xffebc8, 0.174, 0.128)
  g.pop()
}
function stud(g: Mesh) {
  g.push(0, 0, 0, 0, half)
  g.cyl(0, 0.023, 0, 0.0105, 0.032, chrome, 42, 0.003)
  g.cyl(0, 0.0328, 0, 0.024, 0.009, warm, 54, 0.0022)
  g.cyl(0, 0.046, 0, 0.0219, 0.024, vermilion, 54, 0.0041)
  g.ring(0, 0.047, 0, 0.0218, 0.0014, brass, 51, 9)
  g.cyl(0, 0.057, 0, 0.0172, 0.0047, vermilion, 53, 0.002)
  g.ring(0, 0.058, 0, 0.0136, 0.0016, ivory, 43, 11)
  g.pop()
  g.ring(0, 0, 0.066, 0.0074, 0.00243, glint, 31, 10)
  g.push(0, -0.00741, 0.0731, 0, half)
  g.ring(0, 0, 0, 0.0069, 0.00213, chrome, 31, 9)
  g.pop()
  for (let i = 0; i <= 6; i++) {
    let z = 0.073 + 0.0033 * i,
      y = -0.018 - 0.00681 * i
    if (i > 0) g.rod([0, y + 0.0068, z - 0.0033], [0, y, z], 0.00127, gun, 11)
    g.ball(0, y, z, 0.00328, 0.00328, 0.00328, chrome, 22, 15)
  }
  g.box(0, -0.061, 0.097, 0.013, 0.007, 0.007, warm, 0.0027)
}
export const eyeletParts = { ringStud41: stud }
type Put41 = (id: string, m: mat4) => void
export function hand41(g: Stage, put: Put41, opt: { macro?: { values: number[] } }) {
  if (g.id !== 'padlock41' || !opt.macro) return
  const [n, l] = opt.macro.values
  const r = l <= 1 ? mix(groove41[0], groove41[1], l) : mix(groove41[1], groove41[2], l - 1)
  put('ringStud41', pose([r * sin(n * sector), lockEye41 + r * cos(n * sector), 1]))
}
