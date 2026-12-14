// The tin figure at the bottom is the very same pressing as the one in
// mother's hands. Only the two service panels have become large enough to
// operate. Screw, thread and bobbin use actual world space, including for
// the picking volumes and the camera marks in the conversation.
import { type Stage, gun, ivory, brass, chrome, ink, rubber, cream, paper } from './stage.ts'
import { M, type Mesh, lamp, tint } from '../graphics/mesh.ts'
import { mat4, PI, half, TAU, cos, sin, rand, pose, mix, smooth, X, Y, Z } from '../core/math.ts'
import { bolt } from './fittings.js'
import { refill41, bottom41, inside41, toyRest41, mark41 } from '../play/lid.ts'
import { P } from './type.ts'
const deep = M(1, 0x130f0e, 0.516, 0.619, 0.751)
const rust = M(2, 0x842419, 0.551, 0.224, 0.671)
const creamTin = M(1, 0xeaca91, 0.373, 0.238, 0.717)
const summer = M(17, 0x1672a8, 0.274, 0.456, 0.128, 0.111)
const starch = M(0, 0xebc8a0, 0.674, 0.637, 0.051)
const pebble = M(1, 0xd1a860, 0.418, 0.681, 0.056, 0.037, 58)
const green = M(1, 0x305050, 0.647, 0.347, 0.792)
const night = M(2, 0x163c68, 0.414, 0.199, 0.543)
function blueCup(g: Stage) {
  const c = M(1, 0x194586, 0.374, 0.216, 0.314)
  g.cyl(0, 0.026, 0, 0.265, 0.048, c, 65, 0.014)
  // A fractured plastic lip; expose the lighter cross-section.
  const h = 0.654,
    w = 0.381
  g.lathe(
    0,
    0,
    0,
    [
      [0.241, 0.0],
      [0.267, 0.0],
      [0.277, 0.027],
      [0.351, h - 0.14],
      [0.329, h - 0.14],
      [0.261, 0.036],
      [0.248, 0.028]
    ],
    c,
    83
  )
  const lift = (u: number) => h - 0.111 * Math.exp(-((u - 0.55) ** 2) * 216) + 0.001 * sin(u * 134)
  for (const s of [-1, 1]) {
    g.grid(138, 11, 2.18, 0.21, s === 1 ? c : night, (u, v) => {
      let a = TAU * u,
        F = lift(u),
        r = 0.34 + s * 0.011 + v * 0.021
      return [r * sin(a), mix(h - 0.14, F, s === 1 ? v : 1 - v), r * cos(a), s * sin(a), -0.108, s * cos(a)]
    })
  }
  for (let j = 0; j < 72; j++) {
    const a = j / 72
    const point = (u: number) => [0.362 * sin(u * TAU), lift(u), 0.362 * cos(u * TAU)] as [number, number, number]
    g.rod(point(a), point(a + 1 / 72), 0.0138, j < 37 || j > 43 ? c : cream, 18)
  }
  for (let n = 0; n < 11; n++) {
    const t = n * 2.991,
      r = 0.054 + 0.016 * n
    g.ball(r * sin(t), 0.057 + r * 0.052, r * cos(t), 0.043, 0.024, 0.047, n % 3 ? pebble : paper, 18, 12)
  }
  g.push(0, 0.473, -0.34, 0, 0, half)
  g.ring(0, 0, -0.081, 0.151, 0.038, c, 68, 16)
  g.pop()
  g.cyl(0, 0.046, 0, 0.176, 0.016, ivory, 57, 0.0048)
}
function scallop(g: Mesh) {
  g.push(0.0023, -0.021, 0.129, 0, -0.026, -0.439)
  const r = rand(717)
  for (let j = 0; j <= 55; j++) {
    const s = j * 0.1215,
      R = 0.0482 * (1 - j / 65),
      n = 0.0183 + 0.009 * (r() - 0.5)
    g.ball(
      R * cos(s),
      R * sin(s),
      j * 0.00081,
      n,
      n * 0.971,
      n * 0.812,
      tint(creamTin, 0xf8f5ce, sin(j * 0.51) * 0.2 + 0.46),
      17,
      11
    )
  }
  g.pop()
}
function sand(g: Mesh) {
  const r = rand(8327)
  g.ball(0, 0.021, 0, 0.291, 0.057, 0.274, pebble, 39, 19)
  for (let i = 0; i < 122; i++) {
    const t = i * 2.392,
      rho = 0.038 + Math.sqrt(r()) * 0.416,
      x = rho * sin(t),
      z = rho * cos(t)
    const h = 0.0037 + 0.0084 * r(),
      y = 0.076 * Math.max(0, 1 - rho * rho * 10)
    g.ball(x, y + h * 0.7, z, h * 1.36, h, h * 0.781, tint(pebble, 0xe9d7af, r() * 0.667), 11, 7)
  }
}
function toeCap(g: Mesh) {
  g.push(0, 0.0, 0, 0, half)
  g.cyl(0, -0.009, 0, 0.193, 0.033, green, 77, 0.0117)
  g.ring(0, 0.001, 0, 0.181, 0.0117, chrome, 79, 12)
  g.cyl(0, 0.003, 0, 0.138, 0.024, rust, 74, 0.007)
  g.ring(0, 0.011, 0, 0.107, 0.0063, creamTin, 59, 11)
  g.ring(0, 0.008, 0, 0.051, 0.007, brass, 43, 11)
  g.pop()
  g.box(0.016, 0.016, 0.012, 0.102, 0.013, 0.018, chrome, 0.004)
  bolt(g, 0.001, 0.015, 0.022, 0.0224, gun, 23)
}
function ferrules(g: Mesh, s: number) {
  g.push(s * 0.3976, 0, 0, s * 0.124)
  g.push(0, 0.313, 0.691, 0, -0.16)
  // Recessed compartment inside a brass ferrule.
  g.push(0, 0, 0, 0, half)
  g.cyl(0, 0.01, 0, 0.214, 0.136, rust, 83, 0.0183)
  g.cyl(0, 0.073, 0, 0.198, 0.029, creamTin, 74, 0.007)
  g.cyl(0, 0.088, 0, 0.167, 0.018, deep, 78, 0.008)
  g.ring(0, 0.101, 0, 0.185, 0.0167, brass, 71, 13)
  g.ring(0, 0.097, 0, 0.146, 0.0068, gun, 66)
  g.pop()
  for (let n = 0; n < 13; n++) {
    const t = (TAU * n) / 13,
      x = sin(t) * 0.184,
      y = cos(t) * 0.184
    bolt(g, x, y, 0.114, 0.0083, chrome, 16)
  }
  if (s === 1) {
    const r = rand(8714)
    g.ball(0, 0, 0.092, 0.141, 0.135, 0.018, pebble, 41, 19)
    for (let i = 0; i < 47; i++) {
      const a = r() * TAU,
        k = 0.129 * Math.sqrt(r())
      g.ball(sin(a) * k, cos(a) * k, 0.109, 0.0057, 0.0051, 0.00573, tint(pebble, 0xf8e6d9, r() * 0.593), 13, 9)
    }
    scallop(g)
    for (let i = 0; i < 5; i++) {
      let x = (i - 2) * 0.041
      g.rod([x - 0.027, 0.071, 0.116], [x + 0.017, 0.098, 0.127], 0.0034, summer, 13)
    }
  } else {
    g.push(0, 0, 0, 0, half)
    g.ring(0, 0.097, 0, 0.082, 0.0081, chrome, 49, 10)
    g.cyl(0, 0.102, 0, 0.074, 0.01, ink, 54)
    g.pop()
  }
  g.pop()
  g.pop()
}
function shoebox(g: Stage, s: number) {
  g.push(s * 0.3976, 0, 0, s * 0.124)
  g.push(0, 0.313, 0.691, 0, -0.16)
  if (s === 1) {
    g.item('flap41', 0.004, 0.016, 0.207, 0.164, 2.165)
    g.pin('drainToe41', 0.021, -0.008, 0.137)
    g.light(-0.072, 0.169, 0.304, 0xffdfab, 0.039, 0.046)
    g.actor('openBoot41', 'toeLid41', 0, 0, 0.137)
    g.actor('sand41', 'wetSand41', 0, -0.381, 0.357)
  } else {
    g.item('rightBoot41', -0.01, 0.022, 0.237, 0.162, 2.237)
    g.actor('hole41', 'weight41', 0, 0, 0.112, 0, -half, 0, 28)
  }
  g.pop()
  g.pop()
}
export function twoShoes(g: Stage) {
  const pos = inside41(toyRest41)
  g.push(...pos, PI + 0.178, -0.019, -0.017)
  g.actor('trim41', 'ferrules41', 0, 0, 0)
  g.block(0, 0.111, 1.467, 1.221, 4.239)
  g.pin('eyes41', 0, 3.54, 1.065)
  g.pin('returnEye41', 0, 2.833, 0.219)
  g.pin('leftToe41', 0.37, 0.366, 0.882)
  for (let s of [-1, 1]) shoebox(g, s)
  g.pop()
  // Skin and fabric are dark after the pedestal lamps go out.
  g.light(4.023, bottom41 + 2.837, 9.264, 0xffb071, 2.273, [0.451, 0.343, 0.384])
  g.light(2.87, bottom41 + 0.763, 10.824, 0xffd99b, 0.362, [0.184, 0.173, 0.186])
  g.light(2.84, bottom41 + 4.311, 14.861, 0x7cdbff, 2.117, 0.231)
  g.push(-8.779, bottom41, 14.129, -0.223)
  g.box(0, 1.211, 0, 0.932, 0.689, 0.112, green, 0.049)
  g.print(0, 1.383, 0.059, 0.759, 0.251, P.grate41, X, Y, 0.094)
  g.box(0, 1.031, 0.059, 0.332, 0.281, 0.021, starch, 0.008)
  g.print(0, 1.061, 0.071, 0.319, 0.108, P.boot41)
  for (let i = 0; i < 5; i++) g.box(-0.006, 0.988 - i * 0.014, 0.071, 0.213 + 0.052 * sin(i * 3.84), 0.004, 0.004, ink)
  g.box(0, 1.174, 0.083, 0.387, 0.045, 0.024, redCord, 0.01)
  g.block(0, 0, 0.931, 0.115, 1.673)
  g.item('gaugeNote41', 0, 1.06, 0.11, 0.317, 2.357)
  g.pin('hospital41', 0.002, 1.103, 0.11)
  g.light(0, 1.658, 0.326, 0xffbe7d, 0.233, 0.177)
  g.pop()
  g.push(-2.741, bottom41, 11.796, 0.133, 0, 0.045)
  blueCup(g)
  g.block(0, 0, 0.596, 0.587, 0.668)
  g.item('cup41', 0, 0.508, 0, 0.264, 2.314)
  g.light(-0.215, 1.421, -0.393, 0x99b7ff, 0.184, 0.216)
  g.pop()
}
const redCord = M(17, 0x8c2d18, 0.74, 0.698)
type Draw = (mesh: string, m: mat4) => void
type Move = (m: mat4, a: [number, number, number], yaw?: number, pitch?: number, roll?: number, size?: number) => mat4
export const wear41 = {
  toeLid41: toeCap,
  wetSand41: sand,
  ferrules41(g: Mesh) {
    ferrules(g, -1)
    ferrules(g, 1)
  }
}
// A sealed toy displaces water before it breaks free of the mud. Transform
// every fitting around its pressure centre, including the hinged toe panel.
// The spilled sand remains on the floor.
export function buoyancy41(back: number, float: boolean) {
  if (!float || back <= 3.42) return null
  const [x, y, z] = inside41(toyRest41)
  const shore = smooth(3.42, 7.326, back)
  const w = back - 3.42
  const rise = Math.max(0, refill41(back) - 0.374)
  const yRoll = 0.094 * sin(w * 1.867) + 0.34 * smooth(3, 18, w)
  const pitch = 0.038 * cos(1.694 * w) - 0.047 * smooth(2, 7, w)
  const roll = 0.113 * sin(w * 1.179) - 0.103
  const delta = pose(
    [
      x + 0.127 * shore * sin(0.72 * w),
      y + rise + shore * (0.113 * sin(1.932 * w) + 0.078),
      z + 0.112 * shore * cos(0.76 * w)
    ],
    yRoll * shore,
    pitch * shore,
    roll * shore
  )
  return mat4.translate(delta, delta, [-x, -y, -z])
}
export function flap41(id: string, m: mat4, put: Draw, move: Move, h: number, s: number) {
  if (id === 'hole41') {
    if (s <= 0) return true
    let r = smooth(0, 0.668, s)
    put('weight41', move(m, [0, (1 - r) * -0.0216, 0], (1 - r) * PI * 5.513))
    return true
  }
  if (id === 'sand41') {
    const a = smooth(0.217, 1.387, h)
    if (a > 0.016) put('wetSand41', move(m, [0.033, -0.019, 0], 0, 0.16, 0, a))
    return true
  }
  if (id !== 'openBoot41') return false
  const k = smooth(0, 1.032, h)
  const roll = 2.187 * k + 0.221 * sin(k * PI * 3) * sin(k * PI)
  put('toeLid41', move(m, [0.195 * (cos(roll) - 1), 0, 0.195 * sin(roll)], -roll, 0, 0))
  return true
}
