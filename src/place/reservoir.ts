import { type Mesh, type Material, M, decal, solid, lamp, trace, tint } from '../graphics/mesh.ts'
import {
  PI,
  TAU,
  sin,
  cos,
  half,
  max,
  min,
  ceil,
  abs,
  atan2,
  hypot,
  rand,
  add,
  mul,
  mad,
  cross,
  norm,
  sub,
  blend,
  X,
  Y,
  Z
} from '../core/math.ts'
import {
  type Stage,
  ink,
  rubber,
  gun,
  brass,
  chrome,
  fuse,
  rust,
  zinc,
  copper,
  coal,
  red,
  cream,
  ivory,
  fire,
  chalk,
  enamel,
  wood,
  bark,
  walnut,
  green,
  marine,
  hull,
  rail,
  paper,
  cloth,
  blue,
  bakelite,
  ochre,
  tide,
  glass
} from './stage.ts'
import {
  bolt,
  archPath,
  panel,
  bulb,
  dial,
  threshold,
  porthole,
  pipe,
  valve,
  bundle,
  electricBox,
  strip,
  marking,
  poster
} from './fittings.js'
import { phone, desk, deskLamp, book, cassette, mug, rack, chair, photo } from './objects.js'
import { P } from './type.ts'
import {
  cement,
  pool,
  yellow,
  faded,
  pedal,
  cat,
  edge,
  warn,
  arrow,
  rails,
  deck,
  shutter,
  toll,
  drum,
  ropeDrop,
  festoon,
  routeSign
} from './routes.js'
import {
  aqua,
  bare,
  oxide,
  chalky,
  contact,
  creamCord,
  tin,
  jar,
  vinyl,
  cementGreen,
  rind,
  signed,
  cage,
  coil,
  chain,
  wallSeam,
  handwheel,
  switches,
  breaker,
  snare,
  toolbox,
  boots,
  glassBottle,
  gasBottle,
  shipLocker
} from './deepsea.js'
import { abyss, basin } from './littoral.js'
import { receiver } from './objects.js'
import { pose, mat4, pt, smooth, mix, clamp, type V3, type Color, type V4 } from '../core/math.ts'
import { panelFloor } from './surfaces.ts'
import { flareCup } from './pumping.js'
const back: V3 = [0, 0, -1]
const wall = M(10, [0.658, 0.706, 0.664], 2.27, 0.395, 0.04)
const slate = M(11, [0.313, 0.468, 0.511], 2.059, 0.453, 0.13)
const zincBlue = M(4, [0.583, 0.672, 0.689], 1.806, 0.345, 0.562)
const pillar = M(16, [0.343, 0.485, 0.471], 1.796, 0.312, 0.222)
const peel = M(2, [0.931, 0.528, 0.189], 1.264, 0.341, 0.317)
const jade = M(5, [0.491, 0.937, 0.861], 1.552, 0.278, 0.531)
const glaze = M(1, 0x173845, 0.293, 0.197, 0.686)
const amber = 0xffa344,
  daylight = 0x85dcf7,
  redLight = 0xff371a
const line = 5.647
const outer = 8.807
function platforms(g: Stage) {
  const x = line
  const span = (x: number, y: number, z: number, w: number, d: number, mark = 0, m = pedal) => {
    deck(g, x, y, z, w, d, { surface: 'plate', edgePaint: mark, m, support: y + 3.253, curb: false })
  }
  const berth = (condition: string, x: number, y: number, z: number) =>
    g.phase(
      condition,
      'intakeFloat',
      [x, y, z],
      0,
      (part) => part.floor(0, 0, 2.898, 3.766, 0, 'wet').block(0, 0, 2.898, 3.766, 0.272, -0.272, 'climb'),
      [0, -4.67, 0]
    )
  const anchor = (X: number, y: number, z: number, Z: number, name: string, r = 1.731) =>
    g.safe(X, y, z, X, y + 1.492, Z, r, name)
  span(0, 0, 3.391, 16.956, 6.802, 1, bare)
  g.safe(0, 0, 2.392, 0.0, 2.075, 17, 1.489, '取水口')
  anchor(x, 0, 5.62, 17, '上流', 1.691)
  berth('ringLevel linked', x, 0.519, 11.037)
  span(x, 1.081, 17.66, 3.556, 4.374, 3, tin)
  anchor(x, 1.081, 17.446, 25, '水位標')
  span(x, 0.132, 23.853, 2.793, 3.453, 3)
  span(x, 0.275, 30.381, 3.352, 4.238, 3)
  anchor(x, 0.275, 30.201, 37, '巻き上げ索')
  rails(g, x, 0.275, 30.59, 3.391, 0, 0.883, 'vault')
  g.lineset('gaugeLine', [x, 8.061, 36.424], 1)
  span(x, 0.461, 42.257, 3.061, 3.752, 2)
  anchor(x, 0.461, 42.083, 47, '時計室の下')
  span(4.267, 2.141, 47.018, 7.999, 5.816, 10, bare)
  g.safe(x, 2.141, 46.189, x, 3.41, 49.714, 1.746, '時計室')
  span(-5.919, 2.141, 47.046, 4.834, 5.819, 6, bare)
  g.phase(
    'readLevel !linked',
    'intakeBalance',
    [-1.613, 2.141, 46.822],
    0,
    (p) => p.floor(0, 0, 3.781, 2.899, 0, 'wet').block(0, 0, 3.781, 2.899, 0.247, -0.247, 'climb'),
    [0, -6.317, 0]
  )
  g.safe(-x, 2.141, 46.122, -x, 3.692, 48.613, 1.866, '西水門')
  span(-x, 1.899, 39.012, 3.283, 5.046, 3, tin)
  shutter(g, -x, 1.899, 38.976, 3.246, 3.194, 1.116)
  span(-x, 1.267, 31.112, 3.216, 4.361, 3)
  anchor(-x, 1.267, 31.224, 23, '手動排水')
  berth('releasedWater linked', -x, 0.615, 24.194)
  span(-x, 1.498, 17.73, 3.535, 4.368, 3, tin)
  anchor(-x, 1.498, 17.7, 9, '取水ゲート')
  berth('releasedWater !linked', -x, 0.618, 10.965)
  anchor(-x, 0, 4.96, 1, '非常電話', 1.873)
  for (let k of [-1, 1]) {
    const a = k * x
    rails(g, k * 2.187, 0, 6.704, 4.142, 0, 0.981, 'rail', jade)
    rails(g, k * 7.971, 0, 6.704, 1.097, 0, 0.981, 'rail', jade)
    rails(g, k * 8.397, 0, 3.316, 6.616, half, 0.997, 'rail', jade)
    rails(g, k * 8.182, 2.141, 47, 5.634, half, 1, 'rail', jade)
    arrow(g, a, k > 0 ? 0.0 : 1.498, k > 0 ? 5.512 : 16.942, k > 0 ? PI : 0, 0.603)
    for (let j of [-1, 1]) {
      rails(g, a + j * 1.687, k > 0 ? 1.081 : 1.498, 17.692, 4.248, half, 0.986, 'rail', jade)
    }
  }
  arrow(g, x, 0.136, 23.493, PI, 0.491)
  arrow(g, x, 0.465, 42.02, PI, 0.527)
  arrow(g, 1.272, 2.141, 46.811, half, 0.737)
  arrow(g, -x, 2.141, 44.891, 0, 0.657)
  arrow(g, -x, 1.267, 30.176, 0, 0.572)
  g.pin('gateApproach', x, 1.356, 18.324)
  g.pin('brackish', x, 0.053, 23.846)
  g.lesson(x, 5.389, 3.16, 3.14, '<kbd>Q</kbd> 電話をつないで、浮桟橋を上げる', 'ringLevel !linked')
  g.lesson(x, 5.39, 3.6, 3.42, '<kbd>Shift</kbd> 走る　<kbd>Space</kbd> 跳ぶ', 'ringLevel linked')
  g.lesson(x, 17.62, 3.5, 4.4, '<kbd>Q</kbd> 受話器を戻して、先の通路から水を引かせる', 'linked')
  g.lesson(x, 30.226, 3.545, 4.621, '<kbd>Space</kbd> 柵を越え、もう一度長押しで黄の棒へ')
  g.lesson(x, 42.224, 3.48, 3.912, '<kbd>Space</kbd> 長押しで時計室へ')
  g.lesson(-x, 45.217, 4, 5.3, '<kbd>Shift</kbd> で走って跳び、着地したら <kbd>Ctrl</kbd> で滑る', 'releasedWater')
  g.lesson(-x, 30.86, 3.6, 4.38, '<kbd>Q</kbd> 通話中だけ浮桟橋がせり上がる', 'releasedWater !linked')
  g.lesson(-x, 17.72, 3.6, 4.36, '<kbd>Q</kbd> 切ってから、下流の橋を渡る', 'releasedWater linked')
}
function intakeFloat(g: Mesh) {
  panelFloor(g, 2.898, 3.766, pedal)
  g.box(0, -0.132, 0, 2.886, 0.225, 3.764, peel, 0.033)
  for (let j of [-1, 1]) {
    edge(g, 0, 0, 1.881 * j, 2.886)
    for (let i of [-1, 1]) g.box(1.361 * i, -0.051, 1.38 * j, 0.121, 0.15, 0.239, zincBlue, 0.017)
    g.push(0.956 * j, -0.411, 0, 0, half)
    g.cyl(0, 0, 0, 0.298, 3.602, peel, 37, 0.031)
    for (let i = 0; i < 8; i++) g.ring(0, i * 0.485 - 1.697, 0, 0.293, 0.017, gun, 41, 7)
    g.pop()
  }
  g.print(0, 0.012, 0, 0.651, 0.651, P.stripe, X, back)
}
function intakeBalance(g: Mesh) {
  g.push(0, 0, 0, half, 0, 0, [0.77, 1, 1.004])
  intakeFloat(g)
  g.pop()
}
export function floodRoom(g: Stage) {
  hall(g)
  platforms(g)
  floodDesk(g)
  timeKiln(g)
  rigging(g)
  for (let [i, z] of [12.497, 25.646, 39.277].entries()) turbine(g, 0, z, 1, i + 1)
  threshold(g, -outer, outer, 12.07, true, slate)
}
function pressureSheet(g: Mesh) {
  const ocean = M(0, 0x214455, 1.286, 0.226, 0.359, 0, 32)
  g.grid(137, 321, 17.616, 43.45, ocean, (u, v) => [(u - 0.5) * 17.616, 0, 49.965 - v * 43.45, 0, 1, 0])
}
function dialMarker(g: Mesh) {
  g.cyl(0, 0, 0, 0.249, 0.176, peel, 31, 0.084)
  g.cyl(0, 0.014, 0, 0.254, 0.047, lamp(0xff731f, 2.089), 29, 0.019)
  for (let k of [-1, 1]) g.ring(0, 0.065 * k, 0, 0.201, 0.023, contact, 31, 8)
}
type Place = (id: string, m: mat4, settings?: { noMirror?: boolean; noShadow?: boolean }) => void
export function pressureMotion(g: Stage, obj: Place, t: number, y: number) {
  if (g.id !== 'intake') return
  obj('pressureSheet', pose([0, y, 0]), { noMirror: true, noShadow: true })
  for (let z of [8.221, 17.68, 29.521, 41.894])
    for (let k of [-1, 1])
      obj('dialMarker', pose([7.583 * k, y + 0.049 + 0.047 * cos(t * 2.5 + k + z), z], 0, 0.058 * sin(t * 3 + k)))
}
export const reservoirParts = { intakeFloat, intakeBalance, pressureSheet, dialMarker }
// Wide inspection hall. A double shell separates the flood chamber from the sea.
// The circular bell mouths are stacked from the same rolled lip section as the pumps.
const cyan = 0x56cbe9
const section = 0xeac093
function hall(g: Stage) {
  const R = rand(581402)
  const length = 50.781
  g.push().detail(8)
  g.box(0.0, -3.671, 25.21, 18.223, 0.44, 50.71, slate, 0.12)
  g.box(0.0, -1.711, 0.17, 17.812, 3.595, 0.353, pillar, 0.059)
  g.box(0.0, 4.43, 50.26, 17.811, 16.277, 0.714, wall, 0.046)
  g.block(0, 50.29, 18, 0.71, 15)
  g.box(0.0, 12.317, 25.213, 17.824, 0.341, 50.61, slate)
  for (let k of [-1, 1]) {
    g.box(9.123 * k, 4.296, 25.121, 0.689, 16.681, length, wall, 0.058)
    g.block(9.132 * k, 25.121, 0.691, length, 16, -3.55)
    g.box(k * 8.746, 0.05, 25, 0.091, 6.774, 49.808, pillar, 0.036)
    g.box(k * 8.65, 3.306, 25, 0.187, 0.137, 49.731, jade, 0.023)
    g.box(k * 8.713, 3.666, 25, 0.151, 0.052, 49.917, chalky)
    // Compressor galleries above the upper high-water mark.
    g.box(k * 8.327, 7.067, 25.272, 1.753, 0.281, 50.352, zincBlue, 0.045)
    for (let j = 0; j < 5; j++) rails(g, k * 7.537, 7.222, 5 + 10 * j, 9.937, half, 0.94, '', jade)
    for (let j = 0; j < 3; j++) {
      let w = 8.437 - 0.228 * j,
        y = 6.364 - j * 0.244
      g.rod([k * w, y, 0.243], [k * w, y, 50.07], j === 2 ? 0.171 : 0.096, j === 1 ? peel : zincBlue, 17)
      for (let n = 0; n < 13; n++)
        g.push(k * w, y, 2.1 + n * 3.86, 0, half)
          .cyl(0, 0, 0, j === 2 ? 0.21 : 0.134, 0.146, gun, 19, 0.012)
          .pop()
    }
    for (let i = 0; i < 8; i++) {
      const z = 3.152 + i * 6.224
      g.push(8.297 * k, 0, z, -half * k)
      g.box(0, 1.416, 0.117, 0.427, 9.978, 0.563, slate, 0.071)
      g.box(0, 1.162, 0.334, 0.481, 10.079, 0.159, zincBlue, 0.033)
      for (let y of [-1.434, 0.29, 3.49, 6.03]) {
        g.box(0, y, 0.411, 0.598, 0.283, 0.146, tin, 0.024)
        for (let d of [-1, 1]) bolt(g, d * 0.193, y, 0.499, 0.031, contact)
      }
      g.box(0, 9.649, -0.116, 0.81, 4.615, 0.963, pillar, 0.091)
      g.beam([0, 7.863, 0.053], [0, 11.798, 4.514], 0.547, 0.551, slate)
      // Inlaid glass stripes, leakage and salt deposits.
      if (i < 7) {
        let X = 3.134 * k
        g.box(X, 9.521, -0.357, 5.111, 2.858, 0.367, zincBlue, 0.049)
        g.box(X, 9.661, -0.155, 4.93, 2.179, 0.189, lamp(i % 3 === 2 ? 0x36322c : 0x3f837f, i % 3 === 2 ? 0.198 : 1.463))
        for (let u = -4; u <= 4; u++) g.box(X + u * 0.523, 9.576, -0.045, 0.057, 2.312, 0.154, gun)
        for (let q = 0; q < 5; q++) g.box(X, 8.542 + q * 0.546, -0.059, 5, 0.066, 0.154, gun)
        for (let j = 0; j < 4; j++) {
          const h = R(0.461, 2.337)
          g.print(R(0.66, 5.78) * k, 4.786 - h * 0.253, -0.453, R(0.412, 1.82), h, decal(j % 3 ? P.damp : P.rust, 0.37))
        }
        const p = i % 3 !== 2
        if (p) {
          g.light(X, 9.517, 0.419, daylight, 6.321, [1.781, 0.849, 0.387])
          if (i % 3 !== 1) g.shaft([X, 9.166, 0.0], [X + 1.1 * k, -1.42, 11.793], 0.941, 2.507, daylight, 0.026, 0.286)
          g.shaft([X + 0.997 * k, 9.737, 0.0], [X + 1.917 * k, 0.034, 11.791], 0.135, 0.899, 0xa4ffff, 0.035, 0.241)
        }
        g.push(X, 4.389, -0.17)
        for (let j = 0; j < 7; j++) g.box(0.0, 0.131 * j, 0.001, 3.936, 0.093, 0.463, i % 2 ? zincBlue : gun, 0.017)
        g.pop()
      }
      g.pop()
    }
  }
  for (let n = 0; n < 8; n++) {
    let z = 3.152 + n * 6.224
    g.box(0.0, 11.796, z, 16.31, 1.121, 0.723, pillar, 0.084)
    g.box(0.0, 11.191, z, 16.438, 0.141, 0.856, zincBlue, 0.033)
    g.box(0, 9.961, z, 14.617, 0.179, 0.237, gun, 0.012)
    for (let i = -5; i <= 5; i++) {
      let x = i * 1.239
      g.beam([x, 9.908, z], [x + 1.181, 11.357, z], 0.092, 0.11, zincBlue)
      g.beam([x, 9.908, z], [x, 11.31, z], 0.084, 0.109, gun)
    }
    for (let j of [-1, 1]) {
      const x = j * 4.798
      g.rod([x, 10, z], [x, 8.838, z], 0.027, ink, 10)
      cage(g, x, 8.897, z, n % 3 ? daylight : amber, n % 2 ? 1.8 : 2.46, 1.46)
    }
  }
  g.pop()
  for (const z of [8.221, 17.68, 29.521, 41.894])
    for (let side of [-1, 1]) {
      const h = z < 13 ? 3.831 : z < 27 ? 5.254 : 5.463
      const x = side * 7.583
      g.push(x, 0, z, side > 0 ? PI - 0.352 : -0.153)
      g.box(0, (h - 3.519) / 2, 0, 0.315, h + 3.519, 0.336, gun, 0.044)
      for (let y of [0.081, h - 0.111]) g.box(0, y, 0, 0.367, 0.216, 0.37, zincBlue, 0.021)
      if (z < 20) {
        for (let k of [0, PI]) {
          g.push(0, 0, 0, k)
          g.box(0, 0.417, 0.176, 0.278, 4.09, 0.024, cream, 0.009)
          g.print(0, 0.417, 0.19, 0.268, 4.081, P.waterStaff)
          g.pop()
        }
      }
      cage(g, 0, h + 0.171, 0, z < 19 ? amber : daylight, 2.684, 1.16)
      g.light(0, 2.597, 0.447, z < 19 ? amber : daylight, 3.691, [0.115, 0.314, 0.129])
      g.shaft([0, h + 0.051, 0.227], [0, -1.101, 2.165], 0.207, 1.452, z < 19 ? amber : daylight, 0.041)
      g.pop()
    }
}
function turbine(g: Stage, x: number, z: number, scale: number, serial: number) {
  g.push(x, 0.047, z, 0, 0, 0, scale).detail(14)
  g.cyl(0, -1.401, 0, 2.336, 4.759, pillar, 95, 0.063)
  const cup = M(19, 0x183735, 0.869, 0.274, 0.352)
  g.lathe(
    0,
    0.0,
    0,
    [
      [2.311, -0.872],
      [2.368, -0.09],
      [2.446, 0.287],
      [2.61, 0.628],
      [2.864, 0.828],
      [2.994, 0.859],
      [3.041, 0.928],
      [3.069, 1.05],
      [3.028, 1.164],
      [2.889, 1.212],
      [2.653, 1.181],
      [2.572, 1.004],
      [2.44, 0.865],
      [2.323, 0.418],
      [2.18, 0.163]
    ],
    cup,
    107
  )
  for (let y of [-0.381, 0.066, 0.74, 1.129])
    g.ring(0, y, 0, y < 0.2 ? 2.395 : y < 1 ? 2.862 : 2.997, 0.037, contact, 103, 9)
  g.cyl(0, 0.327, 0, 2.521, 0.281, slate, 81, 0.034)
  for (let n = 0; n < 28; n++) {
    let a = (n * TAU) / 28
    g.push(0, 0, 0, a)
    g.beam([0, -1.117, 2.335], [0, 0.937, 2.994], 0.119, 0.244, zincBlue)
    g.box(0, 0.978, 3.051, 0.194, 0.221, 0.147, jade, 0.026)
    bolt(g, 0, 1.019, 3.132, 0.037, brass)
    if (n % 2 === 0) {
      g.rod([0, 0.57, 0.427], [0, 0.598, 2.643], 0.071, gun, 13)
      g.rod([0, 0.584, 0.741], [0, 1.078, 2.536], 0.054, oxide, 11)
    }
    if (n % 7 === 0) g.box(0, 0.472, 2.603, 0.497, 0.834, 0.304, peel, 0.076)
    g.pop()
  }
  g.cyl(0, 1.064, 0, 0.754, 1.892, glaze, 47, 0.131)
  g.cyl(0, 2.618, 0, 0.63, 2.196, zincBlue, 49, 0.089)
  for (let j = 0; j < 12; j++) g.ring(0, 1.787 + 0.145 * j, 0, 0.661, 0.043, j % 3 ? gun : contact, 49, 10)
  g.lathe(
    0,
    0,
    0,
    [
      [0.753, 3.576],
      [0.948, 3.667],
      [1.326, 3.789],
      [1.381, 4.01],
      [1.37, 4.742],
      [1.238, 4.979],
      [0.938, 5.116],
      [0, 5.139]
    ],
    jade,
    71
  )
  for (let k of [3.842, 4.728, 4.872]) g.ring(0, k, 0, 1.347, 0.061, contact, 65, 12)
  for (let j = 0; j < 36; j++) {
    let a = (j * TAU) / 36
    g.push(0, 0, 0, a)
    g.box(0, 4.312, 1.406, 0.079, 0.604, 0.178, gun, 0.031)
    if (j % 3 === 1) g.box(0, 4.283, 1.388, 0.116, 0.441, 0.041, lamp(0xff7130, 2.327), 0.018)
    g.pop()
  }
  for (let k of [-1, 1]) {
    const dir = k * 1.273
    g.push(dir, 0.0, 0)
    g.cyl(0, 6.427, 0, 0.116, 9.411, oxide, 22, 0.009)
    for (let j of [1.066, 3.537, 5.273]) g.cyl(0, j, 0, 0.153, 0.131, contact, 20, 0.013)
    g.pop()
  }
  g.cyl(0, 8.731, 0, 0.421, 7.746, zincBlue, 37, 0.033)
  for (let j of [5.239, 5.576, 5.943, 7.911, 8.066, 9.134]) g.ring(0, j, 0, 0.447, 0.059, gun, 41, 10)
  for (let i of [0, PI]) {
    g.push(0, 0, 0, i)
    g.box(0.0, 2.574, 1.531, 1.483, 1.299, 0.15, slate, 0.026)
    g.rod([-0.652, 2.052, 1.487], [-0.26, 3.726, 0.817], 0.048, oxide, 16)
    g.rod([0.652, 2.052, 1.487], [0.26, 3.726, 0.817], 0.048, oxide, 16)
    const plate = serial === 1 ? P.floodStop : serial === 2 ? P.intakeClock : P.sluiceWest
    signed(g, 0, 2.57, 1.639, 1.836, 0.681, plate)
    strip(g, 0.0, 3.066, 1.886, 1.127, 0, section, 1.59)
    g.light(0.0, 4.21, 1.493, amber, 2.012, 0.596)
    g.glow(0, 4.347, 1.531, amber, 1.698, 0.173)
    g.pop()
  }
  g.pop()
}
function houseClock(g: Stage, x: number, y: number, z: number, angle: number, id: string, seconds = 58) {
  g.push(x, y, z, angle).detail(72)
  g.box(0, -0.115, -0.103, 1.111, 1.615, 0.237, zincBlue, 0.083)
  g.box(0, -0.085, 0.017, 1.032, 1.531, 0.056, glaze, 0.037)
  dial(g, 0, 0, 0.119, 0.461, gun, P.auxFace, 81)
  for (const [length, w, t, v] of [
    [0.231, 0.029, (2 * TAU) / 12 + (16 * TAU) / 720, 0.204],
    [0.371, 0.019, ((16 + seconds / 60) * TAU) / 60, 0.208],
    [0.402, 0.009, (seconds * TAU) / 60, 0.214]
  ]) {
    g.push(0, 0, v, 0, 0, -t)
    g.box(0, length * 0.418, 0, w, length, 0.006, length > 0.39 ? red : ink, w * 0.198)
    g.pop()
  }
  g.ball(0, 0, 0.228, 0.029, 0.029, 0.016, brass, 29, 16)
  g.print(0, -0.651, 0.057, 0.75, 0.236, P.referenceTime)
  for (let k of [-1, 1]) {
    g.box(0.355 * k, -1.245, -0.101, 0.081, 1.31, 0.148, gun, 0.011)
    bolt(g, k * 0.419, 0.553, 0.046, 0.027)
  }
  strip(g, 0, 0.827, 0.201, 0.954, 0, section, 0.796)
  g.item(id, 0, 0, 0.202, 0.48, 2.789)
  g.block(0, 0, 1.08, 0.393, 2.513, -1.864)
  g.pop()
}
function timeKiln(g: Stage) {
  g.push(3.411, 2.141, 49.184, PI)
  g.box(0.0, 0.962, 0, 2.796, 1.911, 0.682, pillar, 0.065).block(0, 0, 2.784, 0.667, 1.905)
  g.box(0, 2.183, 0, 2.754, 0.646, 0.628, jade, 0.038)
  signed(g, 0, 2.146, 0.354, 1.434, 0.511, P.tideHeight)
  for (let k of [-1, 1]) {
    panel(g, k * 0.917, 1.227, 0.362, 0.791, 1.264, 0.059, slate)
    dial(g, k * 0.913, 1.465, 0.439, 0.276, gun, P.meter, 42)
    for (let j of [0, 1, 2]) {
      let x = k * 0.921 + (j - 1) * 0.219
      g.push(x, 1.034, 0.444, 0, half)
      g.cyl(0, 0, 0, 0.079, 0.111, gun, 22, 0.01)
      g.cyl(0, 0.046, 0, 0.061, 0.047, j === 1 ? lamp(amber, 2.011) : glaze, 22, 0.008)
      g.pop()
    }
    g.print(k * 0.938, 0.747, 0.411, 0.451, 0.123, P.stripe)
  }
  g.box(0, 1.281, 0.379, 0.874, 1.236, 0.087, gun, 0.018)
  g.box(0, 1.217, 0.391, 0.703, 1.061, 0.067, coal, 0.019)
  g.print(0.0, 1.218, 0.443, 0.557, 1.032, P.recorder)
  g.push(0, 1.205, 0.478, 0, 0, half)
  for (let y of [-0.513, 0.514]) {
    g.cyl(y, 0, 0.0, 0.061, 0.697, ivory, 36, 0.01)
    g.cyl(y, 0.0, 0, 0.029, 0.866, oxide, 28, 0.006)
  }
  g.cyl(0, 0.297, 0.038, 0.017, 0.603, contact, 21, 0.005)
  g.pop()
  g.rod([-0.336, 1.333, 0.501], [0.076, 1.251, 0.463], 0.013, red, 12)
  g.item('strip', 0, 1.263, 0.475, 0.427, 2.546)
  strip(g, 0.0, 2.673, 0.386, 1.547, 0, 0xffe5ae, 2.942)
  g.glow(0, 2.681, 0.394, section, 1.89, 0.31)
  g.push(0, 0.64, 0.542)
  g.box(0, 0, 0, 2.817, 0.097, 0.757, zincBlue, 0.032)
  g.box(0.826, 0.061, 0.021, 0.381, 0.049, 0.344, vinyl, 0.011)
  g.print(0.824, 0.087, 0.019, 0.32, 0.281, P.ledger, X, back)
  g.item('radioLog', 0.854, 0.133, 0.036, 0.284, 2.138)
  mug(g, -0.613, 0.04, 0.0, 0.067, cream)
  g.pop()
  g.pop()
  houseClock(g, 6.02, 3.997, 49.418, PI - 0.152, 'reference')
  g.push(6.997, 2.141, 49.451, PI)
  for (let j = 0; j < 4; j++) pipe(g, -0.28 * j, 2.547, 0, 6.962, j % 2 ? 0.059 : 0.093, j === 0 ? oxide : zincBlue, 6)
  g.pop()
}
function floodDesk(g: Stage) {
  toll(g, -5.841, 0, 0.631, 0.097, P.phoneIntake)
  g.push(-3.377, 0, 0.737, -0.102)
  g.box(0.0, 0.486, 0, 2.941, 0.97, 0.678, slate, 0.047)
  g.box(0, 0.952, 0.0, 3.074, 0.105, 0.77, zincBlue, 0.023)
  g.block(0, 0, 3.013, 0.713, 0.989)
  g.push(0.377, 1.009, 0.038, -0.192)
  book(g, 0, 0.012, 0, 0.261, 0.04, 0.354, bark)
  g.print(0, 0.055, 0, 0.239, 0.319, P.ledger, X, back)
  g.item('hydroMap', 0, 0.091, 0.014, 0.28, 2.43)
  g.pop()
  toolbox(g, -0.963, 1.016, 0.013, 0.136)
  mug(g, -0.25, 1.002, 0.118, 0.053, ivory)
  deskLamp(g, 0.996, 1.005, -0.172, -0.289)
  g.print(-0.2, 0.697, 0.345, 0.891, 0.338, P.callingBoat)
  g.pop()
  g.push(0, 0, 5.558, PI)
  g.box(0, 0.574, 0, 3.055, 1.134, 1.146, jade, 0.059)
  g.box(0.0, 1.113, 0.0, 3.116, 0.122, 1.244, zincBlue, 0.042)
  g.block(0, 0, 3.031, 1.067, 1.486)
  g.push(0, 1.173, 0.0, 0.0, 0.336)
  g.box(0, 0.069, 0, 2.881, 0.212, 0.83, glaze, 0.038)
  g.print(-0.716, 0.185, 0.079, 1.256, 0.411, P.floatGate, X, back)
  g.print(0.704, 0.185, 0.079, 1.242, 0.382, P.waterFall, X, back)
  for (let k of [-1, 1])
    for (let j = 0; j < 7; j++)
      g.cyl(k * (0.177 + 0.171 * j), 0.19, -0.241, 0.037, 0.031, j === 2 ? lamp(amber, 1.98) : ceramic, 21, 0.006)
  g.item('floodRule', -0.749, 0.242, 0.201, 0.447, 2.276)
  g.pop()
  for (let k of [-1, 1]) {
    g.cyl(k * 1.777, 1.615, -0.11, 0.044, 3.23, gun, 16)
    g.rod([k * 1.763, 2.961, -0.115], [k * 1.777, 2.179, 0.671], 0.031, zincBlue, 12)
  }
  signed(g, 0.0, 2.63, -0.094, 3.493, 0.69, P.intakeName)
  strip(g, 0, 2.212, 0.527, 1.972, 0, section, 2.26)
  g.item('oldGlass', 0, 2.651, 0.041, 0.653, 3.157)
  g.pop()
  breaker(g, 4.88, 1.218, 0.592, -0.117, P.power, 'releaseCatch', zincBlue)
  g.block(4.854, 0.39, 1.256, 0.767, 2.091)
  g.box(4.863, 0.78, 0.37, 1.136, 1.513, 0.478, pillar, 0.059)
  signed(g, 4.873, 2.466, 0.327, 1.961, 0.638, P.floatGate)
  strip(g, 4.927, 2.897, 0.831, 1.362, 0, 0xefe2b9, 2.317)
  for (let j = 0; j < 5; j++)
    pipe(g, 6.273 + j * 0.416, 3.022, 0.343, 6.193, j === 0 ? 0.218 : 0.122, j % 2 ? oxide : zincBlue, j + 2)
  g.block(7, 0.391, 2.503, 0.671, 6.2)
  for (let x of [-1, 1]) {
    g.light(x * 1.296, 2.651, 0.39, 0x86caee, 1.35, 0.198)
    g.box(x * 1.247, 2.179, 0.161, 0.034, 0.426, 0.095, lamp(0x68fff3, 2.472))
  }
  g.push(-6.147, 2.141, 49.23, -PI + 0.17)
  g.box(0, 0.911, -0.391, 2.537, 1.829, 0.638, slate, 0.031)
  g.block(0.0, -0.369, 2.529, 0.586, 1.822)
  for (let k of [-1, 1]) {
    pipe(g, k * 0.95, 1.778, -0.031, 4.797, 0.121, peel, 6)
    dial(g, k * 0.673, 1.464, -0.008, 0.165, gun, P.meter, 43)
  }
  handwheel(g, 0, 0.014, 0.112, 0, 0.381, red, zincBlue, 1.153)
  g.item('spillway', 0, 1.207, 0.251, 0.48, 2.464)
  signed(g, 0, 2.161, -0.176, 2.074, 0.637, P.sluiceWest)
  strip(g, 0, 2.668, 0.141, 1.811, 0, amber, 2.787)
  g.pop()
  g.push(-4.782, 2.141, 48.216, PI)
  toolbox(g, 0.026, 0, 0.0, -0.231, red)
  g.item('pliers', 0.034, 0.286, 0.0, 0.184, 2.282)
  g.pop()
  g.push(line - 1.592, 1.081, 18.438, half)
  signed(g, 0, 0.691, -0.091, 1.349, 0.39, P.waterFall)
  g.item('greenRim', 0, 0.704, 0.018, 0.251, 2.67)
  g.pop()
}
const ceramic = M(2, 0xb7af88, 0.146, 0.371, 0.21)
function rigging(g: Stage) {
  for (const [x, z, d] of [
    [line, 11.037, 1],
    [-line, 24.194, -1],
    [-line, 10.965, -1]
  ]) {
    for (let i of [-1, 1]) {
      const p = x + 1.679 * i
      g.cyl(p, 0.797, z, 0.093, 8.96, zincBlue, 21, 0.018)
      for (let k of [-1, 1]) g.box(p + 0.05 * k, 0.541, z, 0.079, 8.731, 0.171, oxide, 0.014)
      g.box(p, 1.794, z, 0.191, 0.972, 0.208, peel, 0.034)
      for (let j = 0; j < 6; j++) g.box(p, 1.367 + j * 0.144, z, 0.194, 0.046, 0.213, gun, 0.011)
      g.cyl(p, 3.591, z, 0.167, 0.367, tin, 29, 0.027)
      g.cyl(p, 4.473, z, 0.126, 0.116, lamp(amber, 2.136), 28, 0.012)
      g.light(p, 3.271, z - d * 0.191, amber, 1.042, 0.233)
      g.glow(p, 4.474, z, amber, 0.636, 0.37)
      g.rod([p, 5.291, z], [p, 9.843, z], 0.035, gun, 11)
    }
    g.box(x, 4.751, z, 3.697, 0.182, 0.331, jade, 0.017)
    const label = x > 0 || z > 22 ? P.floatGate : P.waterFall
    signed(g, x, 4.126, z - d * 0.182, 2.307, 0.683, label, d === 1 ? PI : 0)
    signed(g, x, 4.126, z + d * 0.191, 2.211, 0.642, P.floodStop, d === 1 ? 0 : PI)
    g.rod([x - 0.912, 4.167, z], [x - 0.912, 4.776, z], 0.026, contact, 13)
    g.rod([x + 0.912, 4.167, z], [x + 0.912, 4.776, z], 0.026, contact, 13)
  }
  const near = 36.424
  g.push(line, 8.061, near).detail(13)
  g.rod([-1.869, 0, 0], [1.869, 0, 0], 0.168, peel, 19)
  for (let k of [-1, 1]) {
    g.push(0.696 * k, 0, 0)
    g.rod([0, 0.0, 0], [0, 1.989, 0], 0.094, peel, 18)
    g.box(0, 1.771, 0, 0.45, 0.471, 0.75, zincBlue, 0.031)
    g.push(0, 0, 0, 0, 0, half)
    g.cyl(0, 0, 0, 0.197, 0.216, tin, 23, 0.012)
    for (let j of [-1, 1]) g.cyl(0, 0.11 * j, 0, 0.218, 0.068, peel, 28, 0.007)
    g.pop().pop()
  }
  g.pop()
  for (let k of [-1, 1]) {
    g.box(line + 1.701 * k, 3.227, near, 0.124, 13.713, 0.247, gun, 0.019)
    for (let j = 0; j < 4; j++) g.box(line + 1.701 * k, 1.443 + j * 1.94, near, 0.217, 0.186, 0.32, contact, 0.02)
  }
  g.light(line, 5.723, near - 0.346, amber, 9.17, [0.723, 0.196, 0.286])
  g.shaft([line, 7.9, near], [line, 1.367, near - 0.616], 0.337, 1.812, amber, 0.068)
  g.push(line, 0, 30.381, PI)
  for (let s of [-1, 1]) {
    g.cyl(1.613 * s, 1.878, 0, 0.051, 3.349, zincBlue, 19, 0.009)
    cage(g, 1.613 * s, 3.59, 0, amber, 1.521, 1.109)
  }
  g.box(0, 3.471, 0, 3.312, 0.063, 0.13, gun, 0.013)
  signed(g, 0, 3.167, 0, 1.66, 0.539, P.swing)
  g.pop()
  // Conduit bundles break the silhouette of the repeated windows.
  for (let k of [-1, 1])
    for (let j = 0; j < 5; j++) {
      let z = 4.92 + 9.721 * j,
        a = 8.423 * k
      let y = 6.09 - 0.412 * sin(j)
      bundle(
        g,
        [
          [a, y + 0.616, z - 3.87],
          [a, y - 0.019, z - 1.683],
          [a - 0.107 * k, y - 0.533, z],
          [a, y - 0.467, z + 1.733],
          [a, y + 0.391, z + 3.871]
        ],
        5,
        0.019,
        ink,
        8
      )
    }
  for (let side of [1, -1]) {
    let x = side * line
    for (let z of [16.871, 28.89, 42.395]) {
      const y = z < 20 ? 4.91 : z > 39 ? 5.619 : 4.597
      const code = z < 20 ? P.waterFall : z > 39 ? P.intakeClock : P.floodStop
      g.push(x, 0, z, side > 0 ? PI : 0)
      for (let u of [-1, 1]) g.cyl(0.697 * u, (9.972 + y) / 2, 0, 0.025, 10.031 - y, gun, 13)
      signed(g, 0, y, 0, 1.757, 0.551, code)
      strip(g, 0.0, y + 0.347, 0.183, 1.112, 0, daylight, 0.971)
      g.pop()
    }
  }
}
