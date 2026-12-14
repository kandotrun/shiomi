// The loaded gantry races the runner above the eastern pressure line.
// Along either edge there is just under a hand's breadth to the uprights
// carrying the original high walkway. The two routes never share a floor.
import {
  type Stage,
  gun,
  fuse,
  chrome,
  ink,
  green,
  rubber,
  coal,
  zinc,
  brass,
  red,
  copper,
  marine,
  rail,
  hull,
  ivory,
  rust,
  cloth,
  paper
} from './stage.ts'
import { type Mesh, M, lamp } from '../graphics/mesh.ts'
import { PI, TAU, half, sin, cos, max, min, mix, clamp, smooth, X, Y, Z, type V3 } from '../core/math.ts'
import { valve, strip, marking, pipe, bulb, dial, bolt, panel } from './fittings.js'
import { deck, edge, rails, shutter, yellow, arrow, warn } from './routes.js'
import { panelFloor } from './surfaces.ts'
import { gantry14 } from '../play/gantry14.ts'
import { firstBoot } from './tower.ts'
import { P } from './type.ts'
const lampBlue = 0x9be8ff
const cherry = M(2, [1.583, 0.261, 0.132], 0.703, 0.362, 0.303)
const dark = M(2, [0.324, 0.561, 0.632], 0.711, 0.552, 0.382)
const cream = M(3, [1.29, 1.283, 1.131], 0.486, 0.411, 0.222)
const carbon = M(1, [0.222, 0.188, 0.157], 1.513, 0.644, 0.059)
const bottom = -0.762,
  stroke = -0.439
export const liftDeck14 = { x: 2.851, z: 17.823, y: -0.477, w: 1.519, d: 4.132 } as const

function passScreen(g: Mesh) {
  g.box(0, 0.907, 0, 1.908, 1.805, 0.083, marine, 0.021)
  for (let i = 0; i < 12; i++) {
    const h = 0.145 * i + 0.077
    g.box(0, h, 0, 1.856, 0.109, 0.135, dark, 0.017)
    g.box(0, h - 0.025, 0.046, 1.852, 0.038, 0.059, hull, 0.012)
  }
  for (let i of [-1, 1]) {
    g.box(0, 0.064, 0.097, 1.879, 0.11, 0.026, ink, 0.01)
    g.rod([0.839 * i, 0.043, 0.114], [0.839 * i, 1.749, 0.114], 0.012, fuse, 17)
  }
  g.push(0, 1.309, 0.089)
  marking(g, 0.914, 0.268, P.gateDown14)
  g.pop()
  g.push(0, 0.657, 0.108)
  warn(g, 0, 0, 0, 1.77)
  g.pop()
}
function tray(g: Mesh) {
  const { w, d } = liftDeck14
  panelFloor(g, w, d, dark)
  g.box(0, -0.174, 0, w, 0.293, d, fuse, 0.019)
  for (let i of [-1, 1]) {
    const x = i * (w / 2 - 0.057)
    g.box(x, -0.031, 0, 0.102, 0.133, d + 0.022, gun, 0.017)
    g.box(x, 0.033, 0, 0.066, 0.011, d - 0.033, yellow, 0.003)
    for (let j = 0; j < 11; j++) {
      const z = (j - 5) * 0.362
      g.cyl(x, 0.043, z, 0.013, 0.012, chrome, 8, 0.002)
      g.box(x, -0.151, z, 0.135, 0.067, 0.276, dark, 0.018)
    }
    g.box(0, -0.131, i * d * 0.5, w - 0.021, 0.288, 0.061, marine, 0.021)
    g.box(0, -0.012, i * d * 0.5, w - 0.021, 0.079, 0.079, yellow, 0.014)
    for (let k of [-1, 1]) {
      const z = k * (d / 2 - 0.29)
      g.rod([x, -0.144, z], [x, 0.281, z], 0.044, gun, 27)
      g.ring(x, 0.257, z, 0.047, 0.01, brass, 19, 9)
      g.rod([x, 0.212, z], [x, -2.915, z], 0.086, chrome, 27)
      g.push(x, 0.293, z)
      g.cyl(0, 0.068, 0, 0.037, 0.141, lamp(lampBlue, 3.562), 29, 0.02)
      for (let n = 0; n < 5; n++) {
        const a = (TAU / 5) * n
        g.cyl(0.048 * sin(a), 0.068, 0.048 * cos(a), 0.0024, 0.146, chrome, 8)
      }
      g.cyl(0, 0.142, 0, 0.05, 0.029, hull, 26, 0.008)
      g.pop()
    }
  }
  g.print(0, 0.019, 0.236, 0.673, 0.673, P.towards, X, [0, 0, -1], 0.224)
}
export const eastParts14 = { tram14, shackle14, chain14, passScreen14: passScreen, tray14: tray }
function slit(g: Stage) {
  // The opening and the diagonal brace of the upper floor pass close,
  // so the middle bay is unobstructed all the way to eye height.
  deck(g, 1.657, bottom, 26.239, 0.907, 2.094, { surface: 'plate' })
  g.floor(1.196, 26.24, 0.104, 2.093, bottom, 'rim')
  for (const k of [-1, 1]) {
    const z = 26.239 + k * 1.016
    rails(g, 1.479, bottom, z, 1.511, 0, 0.928)
    g.cyl(1.106, 0.215, z, 0.064, 1.982, gun, 30, 0.007)
    g.cyl(1.106, 0.371, z, 0.089, 0.104, brass, 28, 0.009)
    g.cyl(1.106, 0.498, z, 0.046, 0.225, lamp(0xff9d55, 2.308), 26, 0.036)
    g.box(1.133, 0.229, z, 0.102, 2.007, 0.088, green, 0.008)
  }
  g.phase('!stopAbove14', 'passScreen14', [1.088, bottom + 0.004, 26.239], -half, (a) => a.block(0, 0, 1.987, 0.186, 1.879))
  g.light(1.615, 0.812, 26.219, lampBlue, 1.137, 0.319)
  deck(g, 2.976, bottom, 24.669, 1.726, 5.129, { surface: 'plate', edgePaint: 3, support: 1.696 })
  rails(g, 3.749, bottom, 24.758, 4.946, half, 0.922)
  rails(g, 2.946, bottom, 27.144, 1.629, 0, 0.833)
  rails(g, 2.196, bottom, 23.623, 2.999, half, 0.731)
  arrow(g, 2.884, bottom, 22.807, 0, 0.601)
  g.safe(2.704, bottom, 25.29, 2.984, 0.347, 22.664, 1.185, '東側搬送路')
  g.pin('eastChute14', 2.923, 0.116, 26.096)
  g.pin('bridge14', 2.844, 0.314, 17.883)
  g.pin('eastSign14', 3.225, 0.534, 23.844)
}
function hurdles(g: Stage) {
  const h = liftDeck14
  g.phase('dash14 linked', 'tray14', [h.x, h.y, h.z], 0, (a) => a.floor(0, 0, h.w, h.d, 0, 'rim'), [0, -2.619, 0])
  deck(g, 2.971, stroke, 10.513, 1.381, 5.886, { support: 1.808, surface: 'plate', edgePaint: 3 })
  for (let k of [-1, 1]) {
    const x = 2.971 + k * 0.648
    g.box(x, stroke + 0.037, 10.499, 0.084, 0.106, 5.874, gun, 0.009)
    g.box(x, stroke + 0.091, 10.499, 0.064, 0.011, 5.861, yellow, 0.003)
  }
  shutter(g, 2.952, stroke, 10.683, 1.438, 2.132, 1.135)
  arrow(g, 2.794, stroke, 8.138, 0, 0.489)
  g.safe(2.721, 0, 5.101, 0.783, 1.26, 2.953, 1.371, '水密扉')
  g.pin('lastJump14', 2.664, 0.47, 7.786)
  g.light(2.94, 0.687, 11.451, 0xff9c48, 0.763, 0.236)
  g.light(2.97, 1.129, 8.727, 0x82d5ff, 0.917, 0.227)
  g.light(2.935, 0.677, 17.448, lampBlue, 0.957, 0.307)
  g.lesson(2.874, 23.423, 2.05, 3.76, '<kbd>Q</kbd> 町内放送室を呼び直す', 'dash14 !linked !farEnd14', bottom)
  g.lesson(
    2.916,
    22.789,
    2.37,
    3.121,
    '<kbd>Shift</kbd> 走る　<kbd>Space</kbd> ２回跳ぶ',
    'dash14 linked !farEnd14',
    bottom
  )
  g.lesson(2.831, 13.965, 2.321, 5.21, '着いたら <kbd>C</kbd> 滑り込む', 'dash14 !farEnd14', stroke)
  g.lesson(2.931, 9.053, 2.086, 2.444, '<kbd>Space</kbd> 踏み切る', 'dash14 !farEnd14', stroke)
}
export function east14(g: Stage) {
  slit(g)
  hurdles(g)
  beam14(g)
  footSwitch14(g)
}

// A pair of beams and four bogie axles, with the chain suspended between
// them. The diver shares the two lugs on the underside of the yoke.
function beam14(g: Stage) {
  const { x, top: y, load, end, length } = gantry14
  const span = length + 1.788,
    z = end + length * 0.5
  for (const sign of [-1, 1]) {
    const ax = x + sign * 0.364
    g.box(ax, y + 0.241, z, 0.08, 0.359, span, gun, 0.008)
    g.box(ax, y + 0.442, z, 0.204, 0.071, span, fuse, 0.011)
    g.box(ax, y + 0.093, z, 0.208, 0.063, span, dark, 0.012)
    g.box(ax, y + 0.131, z, 0.144, 0.017, span, brass, 0.005)
    for (let n = 0; n < 8; n++) {
      const az = end - 0.416 + n * 2.162
      g.rod([ax, y + 0.421, az], [ax, 7.848, az], 0.034, chrome, 18)
      g.box(ax, y + 0.467, az, 0.266, 0.077, 0.329, dark, 0.011)
      g.box(ax, 7.828, az, 0.162, 0.166, 0.432, fuse, 0.016)
      g.cyl(ax, y + 0.59, az, 0.054, 0.192, gun, 22, 0.013)
      for (const k of [-1, 1]) bolt(g, ax + 0.106 * k, y + 0.387, az + 0.133, 0.022)
    }
  }
  for (let n = 0; n < 8; n++) {
    const az = end - 0.416 + n * 2.162
    g.box(x, 7.812, az, 1.284, 0.138, 0.188, hull, 0.008)
    if (n % 2 === 0) strip(g, x + 0.684, y + 0.117, az, 0.715, half, n % 4 ? 0xff6f42 : 0xffca76, 1.456)
  }
  for (let a of [-1, 1]) {
    g.box(x, y + 0.123, z + a * (span * 0.5 - 0.091), 0.968, 0.482, 0.176, cherry, 0.017)
    g.box(x, y + 0.123, z + a * (span * 0.5 - 0.189), 0.618, 0.18, 0.075, rubber, 0.039)
  }
  // The lower meter controls this empty rail even when the sling is parked.
  g.pin('railEye14', x, 4.507, load)
  g.pin('frontEye14', x, 4.357, end)
}
function tram14(g: Mesh) {
  g.box(0, -0.081, 0, 1.069, 0.214, 0.921, marine, 0.037)
  for (let j of [-1, 1]) {
    g.box(0.539 * j, 0.096, 0, 0.061, 0.494, 0.841, dark, 0.015)
    g.box(0.539 * j, 0.266, 0, 0.096, 0.118, 0.921, brass, 0.021)
    g.box(0, -0.129, 0.459 * j, 1.021, 0.127, 0.04, cherry, 0.008)
    for (let side of [-1, 1]) {
      g.push(j * 0.416, 0.237, side * 0.286, 0, 0, half)
      g.cyl(0, 0, 0, 0.091, 0.117, chrome, 38, 0.022)
      g.cyl(0, -0.041, 0, 0.109, 0.031, fuse, 44, 0.011)
      g.cyl(0, -j * 0.058, 0, 0.051, 0.319, rust, 20, 0.004)
      g.cyl(0, j * 0.119, 0, 0.072, 0.026, brass, 11, 0.007)
      g.pop()
    }
  }
  g.box(0, -0.234, 0, 0.772, 0.142, 0.693, hull, 0.026)
  g.push(0, -0.252, 0, 0, 0, half)
  g.cyl(0, 0, 0, 0.135, 0.547, gun, 48, 0.023)
  for (let n = 0; n < 16; n++) {
    g.ring(0, (n - 7.5) * 0.022, 0, 0.131, 0.017, copper, 26, 10)
  }
  for (let k of [-1, 1]) g.cyl(0, k * 0.238, 0, 0.161, 0.071, brass, 48, 0.012)
  g.pop()
  for (let k of [-1, 1]) {
    g.cyl(k * 0.479, -0.214, 0.348, 0.059, 0.163, chrome, 22, 0.012)
    g.cyl(k * 0.479, -0.327, 0.348, 0.049, 0.153, lamp(0xff663d, 2.153), 25, 0.029)
  }
}
function shackle14(g: Mesh) {
  g.cyl(0, -0.138, 0, 0.114, 0.284, hull, 32, 0.013)
  g.cyl(0, -0.081, 0, 0.131, 0.101, chrome, 31, 0.015)
  g.box(0, -0.291, 0, 0.783, 0.121, 0.106, cherry, 0.018)
  for (let i of [-1, 1]) {
    g.rod([i * 0.295, -0.325, 0], [i * 0.071, -0.116, 0], 0.033, gun, 17)
    g.push(0.303 * i, -0.39, 0, 0, half)
    g.ring(0, 0, 0, 0.079, 0.018, brass, 34, 10)
    g.cyl(0, 0, 0, 0.037, 0.139, gun, 22, 0.014)
    g.pop()
  }
}
function chain14(g: Mesh) {
  g.cyl(0, -0.499, 0, 0.029, 1.011, gun, 23)
  for (let j = 0; j < 9; j++) g.cyl(0, -0.061 - 0.113 * j, 0, 0.033, 0.047, zinc, 12, 0.007)
}

// The wet tread is built from a sole, an instep and five toe contacts.
// Use four rivets and a soft gasket to recess the pickup in the grating.
function footSwitch14(g: Stage) {
  g.push(2.75, bottom, 24.73, 0.109)
  const plate = M(3, [1.317, 0.992, 0.622], 0.382, 0.379, 0.681)
  g.box(0, 0.019, 0, 0.714, 0.046, 0.899, gun, 0.017)
  g.box(0, 0.045, 0, 0.679, 0.022, 0.864, rubber, 0.007)
  g.box(0, 0.062, 0, 0.61, 0.026, 0.77, plate, 0.011)
  for (let k of [-1, 1]) {
    for (let j of [-1, 1]) {
      g.cyl(k * 0.259, 0.079, j * 0.337, 0.017, 0.008, chrome, 7, 0.002)
      g.cyl(k * 0.259, 0.084, j * 0.337, 0.009, 0.004, gun, 9, 0.001)
    }
    g.box(k * 0.237, 0.076, 0, 0.028, 0.007, 0.591, ink, 0.003)
    for (let j = 0; j < 8; j++)
      g.box(k * 0.237, 0.081, (j - 3.53) * 0.072, 0.015, 0.005, 0.042, lamp(0xffb35f, 1.892), 0.002)
  }
  g.print(0, 0.079, 0, 0.338, 0.489, P.bare, X, [0, 0, -1])
  for (let n = 0; n < 28; n++) {
    const a = (n * TAU) / 28
    g.cyl(0.199 * sin(a), 0.078, 0.273 * cos(a), 0.0067, 0.009, rust, 15, 0.001)
  }
  g.pin('heel14', 0, 0.083, -0.027)
  g.item('disc14', 0, 0.137, 0, 0.338, 2.147)
  g.pop()
  // The rail is already part of the collision boundary.
  g.push(3.672, bottom, 24.485, -half)
  for (let i of [-1, 1]) g.cyl(0.378 * i, 0.941, 0, 0.036, 1.887, gun, 28, 0.003)
  g.box(0, 0.927, 0.054, 0.913, 0.055, 0.35, hull, 0.009)
  g.box(0, 0.968, 0.207, 0.907, 0.092, 0.044, gun, 0.007)
  g.box(0, 1.136, 0.012, 0.883, 0.415, 0.124, dark, 0.023)
  g.push(-0.124, 0.956, 0.097, 0.431, 0, 0, 0.999)
  firstBoot(g)
  g.item('heelLift14', 0, 0.171, 0.029, 0.21, 1.798)
  g.pop()
  g.push(0, 1.653, 0.017)
  marking(g, 0.904, 0.274, P.barefoot14)
  g.pop()
  strip(g, 0, 1.862, 0.083, 0.766, 0, 0xffba77, 1.264)
  g.light(-0.187, 0.944, 0.277, lampBlue, 0.419, 0.228)
  g.pin('bootLid14', -0.151, 1.136, 0.143)
  g.block(0, 0.085, 0.928, 0.262, 1.817)
  g.pop()
  g.push(2.113, bottom, 24.263, half)
  panel(g, 0, 0.728, 0.013, 0.429, 1.376, 0.231, cream, 0.054)
  for (const k of [-1, 1]) g.cyl(k * 0.325, 0.932, -0.036, 0.029, 1.93, hull, 29, 0.009)
  g.push(0, 1.759, -0.033)
  marking(g, 0.881, 0.271, P.trip14, green)
  g.pop()
  g.push(0, 1.433, 0.117)
  marking(g, 0.547, 0.163, P.speaker14)
  g.pop()
  g.box(0, 1.089, 0.168, 0.492, 0.424, 0.142, gun, 0.027)
  g.box(0, 1.094, 0.238, 0.451, 0.377, 0.032, cherry, 0.019)
  for (const k of [-1, 1]) for (const j of [-1, 1]) bolt(g, 0.184 * k, 1.095 + 0.15 * j, 0.257, 0.015)
  g.push(0, 1.118, 0.241, 0, half)
  g.cyl(0, 0.057, 0, 0.114, 0.132, brass, 38, 0.014)
  g.cyl(0, 0.121, 0, 0.087, 0.08, ink, 34, 0.014)
  g.ring(0, 0.139, 0, 0.089, 0.01, hull, 38, 8)
  g.pop()
  for (const k of [-1, 1]) {
    pipe(g, 0.213 * k, 0.531, 0.14, 0.757, 0.024, copper, 3)
    bulb(g, 0.145 * k, 1.103, 0.284, 0.024, k < 0 ? lampBlue : 0xff7043, 2.321)
  }
  g.item('black14', 0, 1.134, 0.418, 0.25, 2.016)
  g.print(0, 0.785, 0.135, 0.338, 0.106, P.releaseBrake14)
  g.block(0.027, 0.138, 0.692, 0.431, 1.774)
  g.light(-0.09, 1.25, 0.487, 0xffbe7a, 0.226, 0.118)
  g.pop()
}
