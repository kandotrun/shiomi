// The left column holds the three callers; right sockets never double-book.
import { M, lamp, type Mesh, type Material, type Path } from '../graphics/mesh.ts'
import {
  type Stage,
  ink,
  gun,
  brass,
  bark,
  wood,
  ivory,
  rubber,
  marine,
  zinc,
  copper,
  chrome,
  enamel,
  ochre,
  cloth
} from './stage.ts'
import { PI, TAU, half, pose, mix, sin, cos, smooth, type mat4, type V3 } from '../core/math.ts'
import { P } from './type.ts'
import { bolt } from './fittings.js'

const cocoa = M(13, 0x795e41, 0.42, 0.327, 0.16),
  black = M(11, 0x191f23, 0.263, 0.193, 0.213),
  jade = M(11, 0x275555, 0.276, 0.316, 0.253)
const print = M(11, 0xf7deab, 0.137, 0.313),
  edge = M(1, 0xbe9150, 0.234, 0.25, 0.61)
const wires = [
  M(17, [1.14, 0.084, 0.037], 0.046, 0.487, 0.173),
  M(17, [0.96, 0.69, 0.28], 0.046, 0.437, 0.123),
  M(17, [0.156, 0.688, 0.852], 0.046, 0.443, 0.18)
]
const x1 = -0.136,
  x2 = 0.108
const from = (n: number) => (1 - n) * 0.145 - 0.011
const to = (n: number) => (1.5 - n) * 0.111 - 0.011
export function parentRack(g: Stage) {
  g.push().detail(191).box(0, 0, -0.154, 1.836, 1.341, 0.164, cocoa, 0.041).pop()
  g.box(0, 0, -0.064, 0.814, 0.631, 0.107, wood, 0.018)
  g.box(0.0, 0.0, -0.007, 0.761, 0.592, 0.016, brass, 0.0054)
  g.box(0.0, 0.0, 0.001, 0.742, 0.573, 0.007, black, 0.0031)
  g.box(0.0, 0.0, 0.004, 0.721, 0.553, 0.006, jade, 0.0027)
  for (let k of [-1, 1]) {
    g.box(0, k * 0.236, 0.008, 0.695, 0.0017, 0.001, edge)
    for (let j of [-1, 1]) {
      bolt(g, 0.349 * k, 0.257 * j, 0.008, 0.0069, brass, 18)
      bolt(g, 0.349 * k, 0.222 * j, 0.008, 0.0042, copper, 17)
    }
    for (let j = 0; j < 3; j++) {
      let y = (j - 1) * 0.16
      g.box(k * 0.391, y, -0.002, 0.036, 0.119, 0.027, brass, 0.004)
      for (let i of [-1, 1]) bolt(g, k * 0.391, y + i * 0.042, 0.012, 0.0061, gun, 18)
    }
    // Tapered bakelite bezels and a strip of polished oxide.
    const x = k === 1 ? x2 : x1
    g.box(x, -0.011, 0.009, 0.081, 0.438, 0.006, black, 0.0024)
    for (let v of [-1, 1]) g.rod([x + v * 0.036, -0.225, 0.012], [x + v * 0.036, 0.202, 0.012], 0.00096, edge, 12)
    for (let i = 0; i < (k === 1 ? 4 : 3); i++) {
      const y = k === 1 ? to(i) : from(i)
      const w = k === 1 ? 0.153 : 0.065,
        center = k === 1 ? 0.238 : -0.244
      const plate = k === 1 ? P.telephoneRow3 + i : P.telephoneRow0 + i
      g.box(center, y, 0.011, w + 0.014, 0.061, 0.009, black, 0.002)
      g.box(center, y, 0.016, w + 0.009, 0.056, 0.0041, brass, 0.001)
      g.print(center, y, 0.01838, w, 0.049, plate)
      g.push(x, y, 0.011, 0, half)
      g.cyl(0, 0.003, 0, 0.028, 0.0061, copper, 54, 0.0019)
      g.cyl(0, 0.006, 0, 0.025, 0.003, black, 44, 0.0007)
      g.cyl(0, 0.009, 0, 0.019, 0.007, chrome, 43, 0.00137)
      g.cyl(0, 0.011, 0, 0.0167, 0.0074, ink, 49, 0.0011)
      g.ring(0, 0.015, 0, 0.0151, 0.0016, edge, 51, 9)
      g.pop()
      g.push(k === 1 ? 0.329 : -0.301, y, 0.015, 0, half)
      g.cyl(0, 0, 0, 0.0124, 0.012, edge, 33, 0.001)
      g.ball(0, 0.0074, 0, 0.0098, 0.0047, 0.0098, M(11, 0x921e0d, 0.02, 0.184, 0.441), 36, 17)
      g.pop()
      if (k === -1) {
        g.push(-0.327, y, 0.009, 0, half)
        g.cyl(0, 0, 0, 0.012, 0.015, gun, 19, 0.002)
        g.cyl(0, 0.009, 0, 0.008, 0.01, wires[i], 18, 0.0017)
        g.pop()
      }
    }
  }
  g.box(0, 0.233, 0.011, 0.184, 0.042, 0.006, brass, 0.002)
  g.print(0, 0.233, 0.01436, 0.177, 0.038, P.children02)
  for (let j = 0; j < 33; j++) {
    let x = (j - 16) * 0.014
    g.box(x, -0.259, 0.009, 0.003, 0.014, 0.0015, black, 0.0007)
  }
  g.light(-0.271, 0.431, 0.489, 0xffb361, 0.181, [0.381, 0.071, 0.193])
  g.light(0.279, -0.231, 0.334, 0x8dcdff, 0.078, [0.11, 0.187, 0.031])
  g.light(-0.132, -0.078, 0.483, 0xffd9bc, 0.051, [0.383, 0.197, 0.081])
}
function eye(g: Mesh) {
  g.push(0, 0, 0, 0, half)
  g.cyl(0, 0, 0, 0.0099, 0.008, lamp(0xff4821, 4.371), 33, 0.0013)
  g.ball(0, 0.005, 0, 0.0089, 0.0043, 0.0089, lamp(0xff8936, 7.431), 36, 21)
  g.ring(0, 0, 0, 0.0113, 0.00127, lamp(0xff1a0d, 1.341), 36, 7)
  g.pop()
}
function sleeve(g: Mesh, m: Material, x: number, y: number) {
  g.push(x, y, 0.025, 0, half)
  g.cyl(0, 0.012, 0, 0.015, 0.034, black, 44, 0.0021)
  g.cyl(0, 0.012, 0, 0.0153, 0.014, m, 39, 0.0011)
  for (let j = 0; j < 4; j++)
    g.cyl(0, 0.025 + j * 0.0034, 0, 0.013 - j * 0.0008, 0.0024, j === 0 ? edge : rubber, 34, 0.001)
  g.pop()
}
function line(g: Mesh, a: number, b: number) {
  const m = wires[a],
    y = from(a),
    h = to(b)
  sleeve(g, m, x1, y)
  sleeve(g, m, x2, h)
  const path: Path = []
  for (let i = 0; i <= 123; i++) {
    let t = i / 123
    let s = t * t * (3 - 2 * t),
      r = sin(PI * t)
    path.push([mix(x1, x2, s), mix(y, h, s) - (0.059 + 0.025 * a) * r * r, 0.061 + (0.042 + 0.029 * a) * r])
  }
  g.tube(path, 0.0063, m, 16)
}
export const trunkParts: Record<string, (g: Mesh) => void> = { runningRed: eye }
for (let j = 0; j < 3; j++) for (let k = 0; k < 4; k++) trunkParts['jumper' + j + k] = (g: Mesh) => line(g, j, k)
export function trunkMotion(g: Stage, put: (id: string, m: mat4) => void, opt: { macro?: { values?: number[] } }) {
  if (g.id !== 'trunk') return
  const v = opt.macro?.values || [-1, -1, -1, -1]
  for (let i = 0; i < 3; i++) {
    if (v[i] >= 0) {
      put('jumper' + i + v[i], pose(null))
      put('runningRed', pose([0.329, to(v[i]), 0.024]))
    }
    if (v[3] === i) put('runningRed', pose([-0.301, from(i), 0.024]))
  }
}
