import { type Mesh, M, lamp } from '../graphics/mesh.ts'
import { type Stage, brass, zinc, cream, rust, ink, rubber, chrome, ivory, copper, gun } from './stage.ts'
import { X, half, PI, TAU, sin, cos, type V3 } from '../core/math.ts'
import { deck, rails, edge, arrow, pedal } from './routes.js'
import { marineLight, floodTube, signal } from './lamps.ts'
import { wire } from './mast46.ts'
import { otherSide49, sash49, cup49 } from './kitchen49.ts'
import { P } from './type.ts'
import { plate } from './timeBell.ts'
import {
  carrier49,
  start49,
  z49,
  pickup49,
  lip49,
  wheelRadius49,
  centre49,
  teeth49,
  landing49,
  top49
} from '../play/hoist49.ts'

const hot = M(2, [1.862, 0.379, 0.177], 1.133, 0.371, 0.243)
const blue = M(2, [0.214, 0.612, 0.764], 0.979, 0.394, 0.327)
const yellow = M(2, [1.82, 1.213, 0.157], 0.783, 0.338, 0.194, 0.037)
const iron = M(3, [0.542, 0.623, 0.733], 0.464, 0.342, 0.58)
const tar = M(4, [0.298, 0.243, 0.217], 0.356, 0.423, 0.522)
const wax = M(8, 0x30292a, 0.336, 0.419, 0.083)
const white = M(2, [1.55, 1.681, 1.67], 1.234, 0.358, 0.211)
export const startMark49: V3 = [-20.317, start49, z49]
export const stopMark49: V3 = [-10.606, landing49, z49]
const B = 1.252
const R = wheelRadius49
const [a, l, b] = pickup49
const [c, h] = centre49

function controls(g: Stage) {
  g.push(-20.276, start49, 50.836, PI)
  g.item('rise49', 0, 1.197, 0.254, 0.31, 2.453)
  g.pin('test49', 0, 1.694, 0.131)
  g.pin('grip49', 0, 1.227, 0.204)
  g.pin('cap49', 0, 0.738, 0.164)
  g.block(0, 0.039, 1.206, 0.379, 2.041)
  if (g.layoutOnly) {
    g.pop()
    return
  }
  for (const s of [-1, 1]) {
    g.cyl(0.438 * s, 0.909, 0, 0.063, 1.874, blue, 32, 0.011)
    g.cyl(0.438 * s, 0.054, 0, 0.128, 0.096, tar, 24, 0.009)
    g.cyl(0.438 * s, 0.116, 0, 0.076, 0.062, gun, 19, 0.005)
    g.box(0.499 * s, 1.489, 0.103, 0.087, 1.026, 0.117, iron, 0.016)
    signal(g, s * 0.258, 1.221, 0.174, 0.063, s > 0 ? 0xeec269 : 0xff7843, 1.187)
  }
  g.box(0, 1.418, 0, 1.034, 1.047, 0.294, blue, 0.078, 5)
  g.box(0, 1.428, 0.142, 0.951, 0.921, 0.033, iron, 0.011)
  g.box(0, 1.441, 0.16, 0.928, 0.888, 0.023, blue, 0.01)
  plate(g, 0, 1.696, 0.193, 0.811, 0.253, P.up49)
  plate(g, 0, 0.713, 0.133, 0.96, 0.262, P.max49)
  g.push(0, 1.214, 0.173, 0, half)
  g.cyl(0, 0.028, 0, 0.159, 0.067, tar, 46, 0.014)
  g.cyl(0, 0.071, 0, 0.131, 0.041, brass, 55, 0.007)
  g.cyl(0, 0.091, 0, 0.104, 0.029, rubber, 53, 0.011)
  g.cyl(0, 0.116, 0, 0.088, 0.048, hot, 54, 0.014)
  g.pop()
  g.box(0, 2.018, 0.078, 1.334, 0.138, 0.517, blue, 0.038)
  floodTube(g, 0, 1.931, 0.206, 0.823, 0xffce8e, 1.114)
  g.light(0, 1.571, 0.366, 0xffcd88, 0.186, [0.451, 0.238, 0.157])
  g.pop()
}
function crossbar(g: Mesh) {
  g.push().detail(32)
  g.rod([0, 0, -0.706], [0, 0, 0.706], 0.035, yellow, 28)
  for (const s of [-1, 1]) {
    g.rod([0, 0, s * 0.591], [0, 0, s * B], 0.031, chrome, 24)
    g.rod([0, 0, s * 0.117], [0, 0, s * 0.382], 0.039, rubber, 25)
    for (let j = 0; j < 16; j++) {
      g.push(0, 0, s * (0.121 + 0.0167 * j), 0, half)
      g.ring(0, 0, 0, 0.039, 0.00171, tar, 22, 6)
      g.pop()
    }
    g.rod([0, 0, s * 0.423], [0, 0, s * 0.524], 0.053, hot, 26)
    g.rod([0, 0, s * 0.397], [0, 0, s * 0.412], 0.047, ivory, 28)
    g.rod([0, 0, s * 0.096], [0, 0, s * 0.111], 0.047, ivory, 28)
    g.push(0, 0, s * (B - 0.096), 0, half)
    g.cyl(0, 0, 0, 0.098, 0.282, iron, 26, 0.015)
    g.cyl(0, -s * 0.096, 0, 0.121, 0.039, brass, 36, 0.009)
    g.pop()
    g.rod([0, 0, s * 0.908], [0, 0, s * 1.047], 0.079, yellow, 21)
    g.rod([0.002, 0, s * 0.713], [0.002, 0, s * 0.81], 0.049, lamp(0xffbc49, 2.668), 21)
  }
  g.pop()
}
function cog(g: Mesh) {
  // The axis runs along Z. Paint one spoke white so speed and direction
  // are visible even when the pulley occupies the edge of the screen.
  g.push(0, 0, 0, 0, half).detail(5)
  for (let j = 0; j < 16; j++) {
    const t = (j * TAU) / 16
    g.push(0, 0, 0, t)
    g.box(0, 0, R * 0.524, 0.133, 0.139, R - 0.354, j ? hot : white, 0.024)
    for (const s of [-1, 1]) g.box(s * 0.049, 0, R * 0.524, 0.041, 0.172, R - 0.442, j ? hot : white, 0.006)
    g.box(0, 0, R - 0.235, 0.289, 0.241, 0.142, rust, 0.024)
    g.pop()
  }
  for (let j = 0; j < teeth49; j++) {
    g.push(0, 0, 0, (TAU * j) / teeth49)
    g.box(0, 0, R - 0.092, 0.114, 0.106, 0.234, iron, 0.022)
    g.pop()
  }
  for (let side of [-1, 1]) {
    g.ring(0, 0.094 * side, 0, R - 0.159, 0.072, iron, 158, 10)
    g.ring(0, 0.119 * side, 0, R - 0.148, 0.037, zinc, 158, 9)
    g.ring(0, 0.071 * side, 0, R - 0.238, 0.038, hot, 158, 8)
    g.cyl(0, 0.093 * side, 0, 0.382, 0.192, iron, 56, 0.018)
    g.cyl(0, 0.183 * side, 0, 0.302, 0.051, brass, 42, 0.008)
    for (let i = 0; i < 12; i++)
      g.cyl(0.322 * cos((i * TAU) / 12), 0.196 * side, 0.322 * sin((i * TAU) / 12), 0.024, 0.044, zinc, 7, 0.002)
  }
  g.cyl(0, 0, 0, 0.179, 0.756, blue, 43, 0.019)
  g.pop()
}
function liftMouth(g: Mesh) {
  g.box(0, 0.731, 0, 1.844, 1.403, 0.107, blue, 0.043)
  g.box(0, 0.713, 0.069, 1.774, 1.289, 0.043, tar, 0.014)
  for (let j = 0; j < 9; j++) {
    const k = 0.176 + j * 0.137
    g.push(0, k, 0.109, 0, -0.261)
    g.box(0, 0, 0, 1.728, 0.128, 0.053, iron, 0.011)
    g.pop()
  }
  for (const d of [-1, 1]) {
    g.rod([d * 0.821, 0.088, 0.138], [d * 0.821, 1.353, 0.138], 0.041, yellow, 22)
    g.push(0, 0.789, 0.148 * d, d > 0 ? 0 : PI)
    plate(g, 0, 0, 0.016, 1.345, 0.381, P.start49)
    g.pop()
  }
  g.box(0, 1.435, 0, 1.883, 0.071, 0.179, yellow, 0.016)
}

function structure(g: Stage) {
  // Optically separate the grips, the tower and the back wall of the
  // lift shaft. The carrier is in front of the hidden room at every height.
  for (const side of [-1, 1]) {
    const z = b + side * B
    for (const i of [-1, 1]) {
      const x = c + i * R
      g.push(x, 0, z)
      g.cyl(0, 5.733, 0.266 * side, 0.204, 17.411, blue, 34)
      for (let j = 0; j < 8; j++) {
        const y = -0.363 + j * 1.933
        g.cyl(0, y, 0.266 * side, 0.244, 0.114, iron, 36, 0.013)
        g.cyl(0, y + 0.046, 0.266 * side, 0.253, 0.036, gun, 33, 0.006)
      }
      for (let j = 0; j < 4; j++) {
        const y = j * 3.737 - 0.593
        g.beam([0, y, 0.214 * side], [-2 * i * R, y + 3.226, 0.214 * side], 0.107, 0.093, hot, 0.013)
        g.box(-i * R, y + 0.014, 0.214 * side, 2 * R, 0.13, 0.163, iron, 0.017)
      }
      g.rod([0, -0.768, 0], [0, h, 0], 0.037, tar, 14)
      g.rod([0.048, -0.768, side * 0.035], [0.048, h, side * 0.035], 0.013, gun, 14)
      g.pop()
    }
    g.rod([c, h, z - 0.291], [c, h, z + 0.291], 0.149, iron, 25)
    for (const x of [c - R, c + R])
      g.beam([x, h - 2.183, z + side * 0.312], [c, h, z + side * 0.312], 0.231, 0.163, blue, 0.017)
    g.box(c, h, z + side * 0.344, 0.714, 0.712, 0.169, blue, 0.076)
    g.push(c, h, z, 0, half)
    g.ring(0, 0, 0, R, 0.037, tar, 156, 7, PI, half)
    g.pop()
    g.push(c, h + 0.567, z + 0.326 * side)
    g.cyl(0, 0, 0, 0.146, 0.572, iron, 22)
    marineLight(g, 0.247, 0xff3322)
    g.pop()
  }
}
function departure(g: Stage) {
  const tip = lip49
  const x = (tip - 18.9) * 0.5
  const w = tip + 18.9
  deck(g, x, start49, b, w, 2.063, { surface: 'plate', thick: 0.266 })
  for (const s of [-1, 1]) {
    rails(g, x, start49, b + s * 0.934, w - 0.068, 0, 1.078, 'rail', blue)
    g.beam(
      [-18.91, start49 - 1.411, b + s * 0.864],
      [tip - 0.112, start49 - 0.158, b + s * 0.864],
      0.161,
      0.111,
      iron,
      0.024
    )
  }
  rails(g, -20.919, start49, 50.988, 3.858, 0, 0.974, 'rail', cream)
  arrow(g, -19.279, start49 + 0.007, b, -half, 0.677)
  edge(g, tip - 0.064, start49 + 0.012, b, 1.943, -half, yellow)
  g.pin('lip49', tip, start49 + 0.071, b)
  g.pin('handle49', ...pickup49)
  g.pin('chain49', a, top49 - 1.867, b)
  g.pin('sprocket49', c, h, b - B)
  g.safe(...startMark49, a, l, b, 1.528, '連絡索の乗り口')
  g.phase('!hoisting49', 'mouth49', [-18.761, start49, b], -half, (p) => p.block(0, 0, 1.862, 0.19, 1.458), [0, -1.843, 0])
  g.lesson(-18.896, b, 4.471, 2.116, 'Ｗで助走し、黄色い端から跳んでスペースを押し続ける。', 'hoisting49 !loft49', start49)
}
function landing(g: Stage) {
  deck(g, -10.366, landing49, b, 4.148, 2.153, { surface: 'plate', thick: 0.328, curb: false })
  for (const s of [-1, 1]) rails(g, -10.368, landing49, b + s * 0.998, 4.046, 0, 1.128, 'rail', hot)
  edge(g, -12.343, landing49 + 0.011, b, 2.076, half)
  g.safe(...stopMark49, -6.071, landing49 + 0.693, b, 2.162, '連絡索の降り口')
  g.pin('highBell49', -2.567, 15.727, 47.465)
  g.pin('arrival49', -8.961, landing49 + 0.096, b)
  arrow(g, -10.124, landing49 + 0.011, b, -half, 0.712)
}
export function liftStage49(g: Stage) {
  departure(g)
  controls(g)
  landing(g)
  otherSide49(g)
  g.lines.push(carrier49)
  if (!g.layoutOnly) structure(g)
}
export const rig49 = { cup49, sash49, ring49: cog, yoke49: crossbar, mouth49: liftMouth }
