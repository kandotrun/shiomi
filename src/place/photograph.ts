import { M, type Mesh, type Material, decal, solid, lamp, tint } from '../graphics/mesh.ts'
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
  Z,
  smooth,
  type V3,
  type V4,
  type Color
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
import { phone, desk, deskLamp, book, cassette, mug, rack, chair, photo, stool } from './objects.js'
import { P } from './type.ts'
import { plant, bowl, cupboard, pot, shojiDoor, houseWall, curtain } from './house.js'
const back: V3 = [0, 0, -1],
  left: V3 = [-1, 0, 0]
import { pose, type mat4 } from '../core/math.ts'
const dead = M(1, 0x27241c, 0.153, 0.317, 0.439)
const glaze = M(1, 0xe8d7ae, 0.31, 0.221, 0.204)
const cherry = M(1, 0x90180b, 0.164, 0.252, 0.166)
const polished = M(1, 0xcb9d5e, 0.17, 0.211, 0.784)
const tin = M(1, 0x8a9695, 0.159, 0.269, 0.612)
const slate = M(1, 0x46504b, 0.381, 0.311, 0.28)
const felt = M(17, 0x301d22, 0.134, 0.74)
const redGlass = lamp(0xff360e, 2.783)
const redFilm = M(1, 0x873237, 0.397, 0.296, 0.18)
const edge = M(1, 0x15121a, 0.113, 0.331, 0.103)
const creamPaper = M(18, 0xfff0da, 0.36, 0.487)
const field: MPrints = [P.negative0, P.negative1, P.negative2, P.negative3]
type MPrints = [number, number, number, number]

function grainWheel(g: Mesh) {
  g.cyl(0, 0.001, 0, 0.037, 0.008, polished, 69, 0.0015)
  g.cyl(0, 0.012, 0, 0.033, 0.022, bakelite, 78, 0.0025)
  for (let i = 0; i < 46; i++) {
    g.push(0, 0, 0, (i * TAU) / 46)
    g.box(0, 0.011, 0.0325, 0.002, 0.015, 0.0032, dead, 0.00081, 3)
    g.pop()
  }
  g.cyl(0, 0.022, 0, 0.029, 0.006, dead, 84, 0.0022)
  g.cyl(0, 0.025, 0, 0.021, 0.003, edge, 74, 0.0012)
  g.ring(0, 0.026, 0, 0.018, 0.00054, polished, 69)
  g.box(0, 0.0261, -0.015, 0.0026, 0.001, 0.0292, glaze, 0.00045)
  g.cyl(0, 0.027, 0, 0.004, 0.003, polished)
}
export function lightbox(g: Stage) {
  g.detail(267).box(0, -0.052, 1, 1.92, 0.064, 1.513, walnut, 0.013)
  g.detail(596).box(0, -0.013, 1, 0.524, 0.029, 0.531, ink, 0.008)
  g.box(0, -0.007, 1, 0.504, 0.034, 0.515, slate, 0.012)
  g.box(0, 0.009, 1, 0.497, 0.017, 0.501, dead, 0.01)
  g.detail(1105).box(0, 0.014, 0.807, 0.465, 0.019, 0.113, tin, 0.004)
  g.box(0, 0.019, 0.807, 0.452, 0.014, 0.103, lamp(0xffcd79, 1.17), 0.003)
  g.box(0, 0.0264, 0.807, 0.46, 0.002, 0.097, edge, 0.0003)
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.11
    g.print(x, 0.0278, 0.807, 0.104, 0.06856, decal(field[i], 0.36, 0.869), X, back)
    for (let j = 0; j < 8; j++)
      for (const n of [-1, 1]) {
        g.box(x + 0.01375 * (j - 3.5), 0.0278, 0.807 + n * 0.041, 0.006, 0.00073, 0.007, lamp(0xffc688, 1.19), 0.00021)
      }
  }
  for (let n of [-1, 1]) {
    g.box(0, 0.022, 0.807 + n * 0.055, 0.474, 0.01, 0.007, tin, 0.002)
    g.box(n * 0.216, 0.018, 1, 0.015, 0.013, 0.237, tin, 0.002)
    g.cyl(n * 0.218, 0.021, 0.993, 0.008, 0.026, dead)
    g.box(n * 0.212, 0.029, 0.993, 0.023, 0.013, 0.013, zinc, 0.003)
    g.box(n * 0.201, 0.019, 1, 0.006, 0.004, 0.197, edge)
    for (let i = 0; i < 47; i++)
      g.box(
        n * (0.2 + (i % 5 === 3 ? 0.002 : 0)),
        0.022,
        1 + (i - 23) * 0.004,
        0.005 + (i % 5 === 3 ? 0.005 : 0),
        0.001,
        0.00068,
        glaze,
        0
      )
    for (const k of [-1, 1]) {
      g.cyl(n * 0.231, 0.023, 0.995 + k * 0.115, 0.006, 0.006, polished, 12, 0.001)
      g.push(n * 0.231, 0.026, 0.995 + k * 0.115, n * 0.73)
      g.box(0, 0, 0, 0.002, 0.0007, 0.01, ink)
      g.pop()
    }
  }
  g.box(0, 0.018, 1, 0.378, 0.008, 0.26, edge, 0.002)
  g.box(0, 0.0225, 1, 0.351, 0.004, 0.24, creamPaper, 0.0012)
  g.print(0, 0.02472, 1, 0.325, 0.216, M(32 + P.redCart, [1, 1, 1], 1, 0.51, 0, 0.237, 26), X, back)
  for (let n of [-1, 1]) {
    g.box(0, 0.028, 1 + n * 0.12, 0.389, 0.006, 0.008, tin, 0.002)
    g.box(n * 0.175, 0.027, 1, 0.006, 0.005, 0.231, tin, 0.002)
  }
  g.box(0.0, 0.014, 1.194, 0.475, 0.031, 0.128, slate, 0.009)
  g.box(0.0, 0.028, 1.194, 0.471, 0.006, 0.116, dead, 0.003)
  for (let n of [-1, 1]) {
    g.cyl(n * 0.116, 0.028, 1.19, 0.057, 0.009, polished, 84, 0.0026)
    g.cyl(n * 0.116, 0.0296, 1.19, 0.0545, 0.008, edge, 87, 0.0024)
    g.cyl(n * 0.201, 0.029, 1.212, 0.013, 0.013, bakelite, 24, 0.003)
    g.cyl(n * 0.201, 0.034, 1.212, 0.0097, 0.008, n < 0 ? glaze : redGlass, 26, 0.0015)
    g.cyl(n * 0.216, 0.034, 1.157, 0.0059, 0.0054, tin, 10)
  }
  g.print(0.116, 0.034, 1.19, 0.106, 0.106, decal(P.timeSeven, 0.331, 0.116), X, back)
  g.print(0, 0.032, 1.175, 0.083, 0.02, P.fLimit, X, back)
  for (let j = 0; j <= 30; j++) {
    let a = (j - 15) * 0.149
    g.push(-0.116, 0.034, 1.19, a)
    g.box(0, 0, -0.046, 0.001, 0.001, j % 6 === 0 ? 0.01 : 0.005, j % 6 === 0 ? redGlass : glaze)
    g.pop()
  }
  for (let n of [-1, 1]) {
    g.tube(
      [
        [0.195 * n, -0.003, 0.75],
        [0.221 * n, -0.003, 0.722],
        [0.263 * n, -0.008, 0.694],
        [0.329 * n, -0.012, 0.704],
        [0.343 * n, -0.012, 0.746],
        [0.307 * n, -0.012, 0.8],
        [0.318 * n, -0.012, 0.869],
        [0.417 * n, -0.012, 0.875],
        [0.481 * n, -0.018, 0.838],
        [0.556 * n, -0.022, 0.78],
        [0.922 * n, -0.022, 0.736]
      ],
      0.006,
      ink,
      21
    )
    g.cyl(0.223 * n, -0.003, 0.731, 0.009, 0.016, brass)
  }
  g.light(-0.156, 0.351, 1.212, 0xffc989, 0.103, [0.179, 0.038, 0.194])
  g.light(0.226, 0.294, 0.718, 0xff9965, 0.037, [0.117, 0.102, 0.066])
  g.light(-0.351, 0.061, 0.94, 0xff300a, 0.072, 0.094)
  g.light(0.445, 0.103, 1.42, 0xff1d04, 0.133, 0.116)
}
export const darkroomParts = {
  proofBar(g: Mesh) {
    for (let n of [-1, 1]) {
      g.box(n * 0.054, 0, 0, 0.003, 0.004, 0.103, cherry)
      g.box(0, 0, n * 0.047, 0.11, 0.004, 0.003, cherry)
      g.box(0, 0.0025, n * 0.048, 0.108, 0.0019, 0.0017, redGlass)
    }
  },
  timerNeedle(g: Mesh) {
    g.box(0, 0, -0.016, 0.0027, 0.0012, 0.051, redGlass, 0.0006)
    g.cyl(0, 0.001, 0, 0.0078, 0.006, polished, 27, 0.0017)
    g.cyl(0, 0.003, 0, 0.0048, 0.004, dead)
  },
  grainWheel
}
type Prop = (tag: string, m: mat4) => void
export function developMotion(g: Stage, obj: Prop, o: { macro?: { values?: number[] } }) {
  if (g.id !== 'lightbox') return
  const [frame, focus, exposure] = o.macro?.values || [0, 3, 6]
  obj('proofBar', pose([(frame - 1.5) * 0.11, 0.031, 0.807]))
  obj('grainWheel', pose([-0.116, 0.034, 1.19], -(focus - 3.5) * 0.894))
  obj('timerNeedle', pose([0.116, 0.036, 1.19], -(exposure - 6) * PI * 0.125))
}

const teaGlass = M(1, 0x552211, 0.313, 0.148, 0.264),
  grnGlass = M(1, 0x215a45, 0.332, 0.124, 0.376)
const foundry = M(3, 0x5e6567, 0.446, 0.373, 0.482)
const claret = M(17, 0x6d171e, 0.58, 0.616),
  velour = M(17, 0x771521, 0.254, 0.512)
const satin = M(17, 0x213438, 0.6, 0.572)
const milkPaint = M(12, 0xfed9a9, 1.491, 0.636)
const turquoise = M(12, 0x61969f, 1.541, 0.456)
const jade = M(1, 0x2b7067, 0.486, 0.274, 0.211)
const steam = M(1, 0xc4c7b7, 0.396, 0.208, 0.172)
const mahogany = M(14, [0.971, 0.83, 0.733], 0.927, 0.375)
const carbon = M(1, 0x151820, 0.258, 0.214, 0.443)
const safelight = 0xff2813
const lowGlobe = M(1, 0xff2e16, 0.163, 0.224, 0.114, 3.615)
const rubin = M(1, 0x91270e, 0.112, 0.253, 0.231, 0.39)
const blueGlass = M(1, 0x122439, 0.113, 0.101, 0.604)
const paint = M(1, 0x71878a, 0.446, 0.422, 0.153)
const slateFloor = M(6, 0x96837d, 1.027, 0.22, 0.167)
const sienna = M(2, 0xc65d2c, 0.39, 0.361)
const inkFilm = M(1, 0x17100d, 0.33, 0.148, 0.237)
const goldLetter = M(1, 0xf2cf9d, 0.312, 0.307, 0.429)
function chemical(g: Mesh, x: number, y: number, z: number, id: number, n = 0, s = 1) {
  g.push(x, y, z, 0.14 * sin(3 * x + 7 * z), 0, 0, s).detail(66)
  g.lathe(
    0,
    0,
    0,
    [
      [0, 0],
      [0.039, 0],
      [0.043, 0.002],
      [0.044, 0.009],
      [0.044, 0.15],
      [0.042, 0.165],
      [0.038, 0.172],
      [0.021, 0.182],
      [0.016, 0.191],
      [0.016, 0.205],
      [0.019, 0.209],
      [0.018, 0.213],
      [0, 0.213]
    ],
    n === 1 ? grnGlass : n === 2 ? glaze : teaGlass,
    31
  )
  g.cyl(0, 0.216, 0, 0.022, 0.02, n === 2 ? jade : bakelite, 32, 0.002)
  g.ring(0, 0.207, 0, 0.021, 0.0018, polished)
  g.ring(0, 0.201, 0, 0.018, 0.0015, n === 2 ? red : glaze)
  g.cyl(0, 0.092, 0, 0.04458, 0.089, creamPaper, 32, 0, 0)
  g.cyl(0, 0.067, 0, 0.045, 0.009, n === 1 ? green : cherry, 36, 0, 0)
  g.push(0, 0, 0, -0.741)
  g.lathe(
    0,
    0,
    0,
    [
      [0.045, 0.081],
      [0.045, 0.119]
    ],
    decal(id, 0.54),
    19,
    1.481
  )
  g.pop()
  g.pop()
}
function series(g: Stage, n: number) {
  const rows = [P.sink1, P.sink2, P.sink3, P.timerHat]
  for (let i = 0; i < n; i++)
    chemical(g, 0.125 * (i - n * 0.5), 0, 0.027 * cos(2.173 * i), rows[i % 4], i % 3, 0.787 + 0.21 * sin(i * 2.63))
}
function railLamp(g: Stage, x: number, y: number, z: number, power = 1) {
  g.push(x, y, z)
  const d = height - y
  g.cyl(0.0, d - 0.041, 0, 0.088, 0.082, bakelite)
  g.cyl(0, d * 0.5, 0, 0.009, d, ink)
  g.cyl(0, 0.28, 0, 0.031, 0.163, dead)
  g.lathe(
    0,
    0,
    0,
    [
      [0, 0.132],
      [0.178, 0.132],
      [0.179, 0.137],
      [0.172, 0.148],
      [0.109, 0.172],
      [0.067, 0.235],
      [0.02, 0.244]
    ],
    carbon,
    47
  )
  g.ring(0, 0.133, 0, 0.178, 0.006, copper, 49)
  g.cyl(0, 0, 0, 0.136, 0.267, lowGlobe, 54, 0.024)
  g.cyl(0, 0.114, 0, 0.146, 0.017, teaGlass, 55, 0.004)
  g.cyl(0, -0.114, 0, 0.146, 0.019, teaGlass, 51, 0.004)
  g.lathe(
    0,
    0,
    0,
    [
      [0.135, -0.133],
      [0.134, -0.146],
      [0.122, -0.157],
      [0.031, -0.169],
      [0, -0.169]
    ],
    dead,
    44
  )
  for (let j = 0; j < 8; j++) {
    g.push(0, 0, 0, (j * PI) / 4)
    g.cyl(0, 0, 0.14, 0.004, 0.24, teaGlass, 12)
    g.pop()
  }
  for (let j = -5; j <= 5; j++) g.ring(0, 0.019 * j, 0, 0.136, 0.002, rubin, 43)
  g.light(0, -0.25, 0.011, safelight, 1.976 * power, 0.223)
  g.light(0.241, -0.147, -0.233, 0xff2909, 0.681 * power, [0.164, 0.168, 0.083])
  g.glow(0, 0.0, -0.177, 0xff2b14, 0.347, 0.463)
  g.pop()
}

function easel(g: Stage) {
  g.box(0, 0.023, 0, 0.747, 0.046, 0.737, mahogany, 0.018)
  g.box(0, 0.038, 0, 0.718, 0.029, 0.708, slate, 0.013)
  g.box(0, 0.055, 0.091, 0.517, 0.017, 0.438, carbon, 0.007)
  g.box(0, 0.065, 0.091, 0.488, 0.012, 0.407, steam, 0.005)
  g.box(0, 0.074, 0.119, 0.38, 0.004, 0.266, creamPaper, 0.001)
  for (let i of [-1, 1]) {
    g.box(0.196 * i, 0.076, 0.119, 0.019, 0.005, 0.303, dead)
    g.box(0, 0.073, 0.119 + i * 0.147, 0.418, 0.007, 0.016, dead)
    g.box(0.259 * i, 0.059, 0.094, 0.01, 0.012, 0.397, polished)
    g.cyl(0.261 * i, 0.061, 0.093, 0.013, 0.018, bakelite)
  }
  g.box(0, 0.094, -0.279, 0.279, 0.091, 0.124, dead, 0.021)
  for (let i of [-1, 1]) {
    g.cyl(i * 0.067, 0.696, -0.28, 0.024, 1.243, tin, 37, 0.003)
    g.cyl(i * 0.067, 1.311, -0.28, 0.029, 0.029, dead, 31, 0.003)
  }
  g.box(0, 0.704, -0.28, 0.06, 1.206, 0.031, edge, 0.003)
  for (let i = 1; i <= 47; i++) g.box(0, 0.176 + i * 0.021, -0.258, 0.05, 0.006, 0.012, tin, 0.001)
  g.box(0, 0.836, -0.258, 0.232, 0.213, 0.116, carbon, 0.024, 5)
  for (let i of [-1, 1]) {
    g.push(0.148 * i, 0.827, -0.252, 0, 0, half)
    g.cyl(0, 0, 0, 0.069, 0.045, dead, 39, 0.008)
    g.cyl(0, -i * 0.018, 0, 0.051, 0.019, tin, 31)
    g.cyl(0, -i * 0.029, 0, 0.029, 0.011, edge)
    g.pop()
    g.beam([0.091 * i, 0.914, -0.216], [0.091 * i, 0.945, 0.098], 0.042, 0.067, carbon, 0.011)
  }
  g.lathe(
    0,
    0,
    0.094,
    [
      [0.113, 0.807],
      [0.157, 0.819],
      [0.156, 1.027],
      [0.154, 1.061],
      [0.131, 1.104],
      [0.076, 1.146],
      [0.046, 1.157],
      [0, 1.158]
    ],
    bakelite,
    62
  )
  g.ring(0, 0.837, 0.094, 0.154, 0.006, polished, 51)
  g.cyl(0, 1.075, 0.094, 0.153, 0.031, dead)
  for (let j = 0; j < 6; j++) g.cyl(0, 1.079 + 0.011 * j, 0.094, 0.147 - 0.0085 * j, 0.005, ink, 52, 0.002)
  g.cyl(0, 1.154, 0.094, 0.042, 0.072, dead)
  g.tube(
    [
      [0, 1.172, 0.094],
      [-0.074, 1.252, 0.034],
      [-0.203, 1.226, -0.147],
      [-0.212, 1.071, -0.278],
      [-0.153, 0.38, -0.292],
      [-0.178, 0.243, -0.291],
      [-0.334, 0.052, -0.441]
    ],
    0.009,
    ink,
    14
  )
  for (let j = 0; j < 10; j++) {
    const w = 0.166 + j * 0.0047
    g.box(0, 0.659 + j * 0.015, 0.094, w, 0.018, w, ink, 0.006)
  }
  g.box(0, 0.81, 0.094, 0.31, 0.027, 0.311, dead, 0.008)
  g.box(0, 0.637, 0.094, 0.184, 0.029, 0.184, dead, 0.012)
  g.cyl(0, 0.614, 0.094, 0.067, 0.056, tin, 41)
  g.cyl(0, 0.572, 0.094, 0.061, 0.044, bakelite, 49, 0.006)
  g.ring(0, 0.566, 0.094, 0.061, 0.004, chrome, 44)
  g.cyl(0, 0.548, 0.094, 0.041, 0.017, lamp(0xffab39, 2))
  g.cyl(0.078, 0.507, 0.097, 0.006, 0.132, dead)
  g.rod([0.078, 0.46, 0.097], [0, 0.46, 0.097], 0.006, dead)
  g.cyl(0, 0.474, 0.094, 0.053, 0.009, redGlass, 51)
  g.print(0.0, 0.987, 0.256, 0.189, 0.049, P.fLimit)
  g.light(0, 0.284, 0.093, 0xffd795, 0.119, 0.112)
  g.shaft([0, 0.477, 0.094], [0, 0.074, 0.1], 0.099, 0.376, 0xffd5ab, 0.081)
}
function clockFace(g: Mesh, x: number, y: number, z: number) {
  g.push(x, y, z, 0, half)
  g.cyl(0, 0, 0, 0.19, 0.096, dead, 52, 0.019)
  g.ring(0, 0.049, 0, 0.178, 0.009, polished, 50)
  g.disc(0, 0.053, 0, 0.169, decal(P.timeSeven, 0.232, 0.18), 52, 1, true)
  g.push(0, 0.061, 0, -1.174)
  g.box(0, 0, -0.057, 0.007, 0.004, 0.174, red)
  g.pop()
  g.cyl(0, 0.065, 0, 0.016, 0.013, glaze)
  g.pop()
}

function clampLeg(g: Mesh, h = 1.421, r = 0.559) {
  g.cyl(0, h * 0.796, 0, 0.034, h * 0.45, foundry, 19)
  for (let j = 0; j < 3; j++) {
    g.push(0, 0, 0, (j * TAU) / 3)
    g.beam([0, h * 0.779, 0.039], [0, 0.025, r], 0.071, 0.058, walnut, 0.007)
    g.beam([0, 0.586 * h, 0.053], [0, 0.373 * h, r * 0.526], 0.025, 0.032, tin, 0.006)
    g.beam([0, 0.152 * h, r * 0.835], [0, 0.033, r], 0.046, 0.059, tin, 0.006)
    g.ball(0, 0.031, r, 0.038, 0.031, 0.037, rubber)
    g.pop()
  }
  g.cyl(0, h * 0.64, 0, 0.053, 0.057, chrome)
  g.cyl(0, h - 0.03, 0, 0.105, 0.046, carbon, 38)
}
function viewCamera(g: Stage) {
  clampLeg(g)
  g.block(0, 0, 0.733, 0.761, 1.199)
  g.push(0, 1.429, 0, 0, -0.032)
  g.box(0, 0.021, 0, 0.39, 0.042, 0.594, tin, 0.011)
  g.box(0, 0.187, -0.218, 0.367, 0.301, 0.078, walnut, 0.011)
  g.box(0, 0.187, -0.26, 0.315, 0.26, 0.021, edge, 0.013)
  g.box(0, 0.187, -0.272, 0.236, 0.193, 0.011, blueGlass, 0.004)
  g.box(0, 0.187, 0.167, 0.311, 0.258, 0.052, walnut, 0.007)
  for (let j = 0; j < 20; j++) {
    g.box(0, 0.187, -0.168 + j * 0.016, 0.313 - j * 0.0021, 0.257 - j * 0.0017, 0.023, bakelite, 0.008)
  }
  for (const k of [-1, 1]) {
    g.push(k * 0.205, 0.133, 0.157, 0, 0, half)
    g.cyl(0, 0, 0, 0.046, 0.021, polished)
    g.cyl(0, -k * 0.019, 0, 0.034, 0.022, ink)
    g.pop()
    g.box(k * 0.192, 0.141, 0.153, 0.017, 0.21, 0.036, brass, 0.004)
    for (let j of [-1, 1]) g.box(k * 0.147, 0.187 + j * 0.103, 0.198, 0.011, 0.012, 0.011, tin)
  }
  g.push(0, 0.187, 0.24, 0, half)
  g.cyl(0, 0, 0, 0.091, 0.123, polished, 56, 0.008)
  g.cyl(0, 0.045, 0, 0.086, 0.063, dead, 53, 0.004)
  g.ring(0, 0.073, 0, 0.088, 0.005, brass, 48)
  g.ball(0, 0.065, 0, 0.066, 0.026, 0.066, blueGlass, 48, 14)
  g.pop()
  g.tube(
    [
      [-0.081, 0.245, 0.267],
      [-0.194, 0.216, 0.27],
      [-0.241, -0.082, 0.165],
      [-0.326, -0.479, 0.172],
      [-0.287, -0.634, 0.043],
      [-0.252, -0.241, -0.241],
      [-0.207, -0.047, -0.252]
    ],
    0.004,
    ink,
    9
  )
  g.cyl(-0.207, -0.014, -0.252, 0.017, 0.089, polished)
  g.cyl(-0.207, 0.031, -0.252, 0.019, 0.017, red)
  g.pop()
}
function reflector(g: Stage, x: number, z: number, a: number) {
  g.push(x, 0, z, a)
  clampLeg(g, 1.862, 0.398)
  g.block(0, 0, 0.62, 0.665, 1.658)
  g.push(0, 1.986, 0, 0, -0.51)
  g.cyl(0, 0, 0, 0.046, 0.346, foundry)
  g.rod([0, 0, -0.291], [0, 0, 0.531], 0.023, ink)
  g.cyl(0, 0, 0, 0.061, 0.102, dead)
  g.push(0, 0, 0, 0, half)
  for (let j = 0; j < 12; j++) {
    const a = (j * TAU) / 12,
      b = ((j + 1) * TAU) / 12
    const rim: V3 = [0.6 * sin(a), 0.191, 0.6 * cos(a)]
    g.rod([0, -0.137, 0], rim, 0.004, zinc)
    for (let n of [-1, 1]) {
      const m = n < 0 ? ink : M(1, 0xffe9c8, 0.299, 0.343, 0.082)
      g.grid(5, 11, 0.269, 0.617, m, (u, v) => {
        const t = a + (b - a) * (n > 0 ? u : 1 - u)
        const r = 0.014 + 0.581 * v
        const y0 = -0.288 + 0.498 * v * v + 0.211 * v * (1 - v) + 0.013 * sin(u * PI) * v
        return [r * sin(t), y0 + n * 0.002, r * cos(t), -0.976 * v * sin(t) * n, 0.928 * n, -0.976 * v * cos(t) * n, u, v]
      })
    }
  }
  g.cyl(0, 0.141, 0, 0.148, 0.101, ink, 48, 0.013)
  g.cyl(0, 0.201, 0, 0.132, 0.04, lamp(0xfff6cf, 1.78), 49, 0.014)
  g.pop()
  g.pop()
  g.pop()
}

const height = 3.91
const dry = 5.09
const end = 12.085
const wide = 4.17
function shell(g: Stage) {
  g.floor(0, dry * 0.5, wide * 2, dry + 0.02, 0, 'wood')
  g.floor(0, (dry + end) * 0.5, wide * 2, end - dry + 0.01, 0, 'wet')
  g.box(0, height + 0.061, end * 0.5, wide * 2 + 0.3, 0.128, end + 0.29, milkPaint)
  g.box(0, -0.076, dry * 0.5, wide * 2, 0.132, dry, mahogany)
  for (let i = 0; i < 36; i++) {
    g.box(-wide + 0.118 + i * 0.232, -0.0235, dry * 0.5, 0.231, 0.047, dry, walnut, 0.0012)
  }
  g.box(0, -0.081, (dry + end) * 0.5, wide * 2, 0.139, end - dry, slateFloor)
  const tile = M(6, 0xabafb1, 0.615, 0.241, 0.051)
  for (let i = 0; i < 17; i++)
    for (let j = 0; j < 14; j++) g.box((i - 8) * 0.491, -0.015, dry + 0.25 + 0.5 * j, 0.488, 0.031, 0.497, tile, 0.0021)
  g.box(0, 0.01, dry, 1.99, 0.036, 0.218, brass, 0.006)
  threshold(g, -wide, wide, height, false, milkPaint, walnut)
  for (let n of [-1, 1]) {
    g.box(n * (wide + 0.079), height / 2, end * 0.5, 0.16, height, end, milkPaint)
    g.box(n * (wide - 0.003), 0.56, end * 0.5, 0.082, 1.12, end, mahogany)
    g.box(n * (wide - 0.021), 1.151, end * 0.5, 0.107, 0.093, end + 0.031, walnut, 0.015)
    g.box(n * (wide - 0.01), 0.081, end * 0.5, 0.104, 0.159, end, dead)
    g.block(n * (wide + 0.055), end * 0.5, 0.287, end, height)
    g.box(n * (wide - 0.127), height - 0.097, end * 0.5, 0.276, 0.22, end, walnut)
    g.box(n * 2.516, height / 2, dry, 3.31, height, 0.182, turquoise)
    g.block(n * 2.516, dry, 3.31, 0.182, height)
    g.box(n * 0.902, 1.197, dry, 0.106, 2.398, 0.326, mahogany)
    g.box(n * 0.971, 1.222, dry, 0.033, 2.431, 0.238, walnut)
    g.push(0, 0, dry, PI)
    curtain(g, n * 0.81, 1.263, 0.162, 0.369, 2.451, false, satin, 0.962)
    g.pop()
    curtain(g, n * 0.81, 1.263, dry + 0.163, 0.374, 2.456, false, satin, 0.49)
    g.box(n * 2.39, 3.663, 7.16, 0.141, 0.162, 9.422, mahogany)
    for (let j = 0; j < 6; j++) {
      g.box(n * (wide - 0.11), 2.62, 5.168 + j * 1.344, 0.16, 2.82, 0.147, foundry)
    }
  }
  g.box(0, 3.116, dry, 1.763, 1.612, 0.179, turquoise)
  g.box(0, 2.349, dry, 2.072, 0.144, 0.371, walnut, 0.02)
  g.box(0, 2.638, dry - 0.087, 1.109, 0.379, 0.088, mahogany, 0.02)
  g.print(0, 2.638, dry - 0.135, 1.077, 0.335, decal(P.wetPrint, 0.33, 0.83), left, Y)
  g.light(0, 2.33, dry - 0.375, 0xff4421, 0.771, [0.516, 0.112, 0.064])
  g.box(0, height * 0.5, end + 0.073, wide * 2, height, 0.149, turquoise)
  g.block(0, end + 0.057, wide * 2, 0.146, height)
  for (let z of [1.414, 4.609, 5.416, 8.361, 11.706]) {
    g.box(0, height - 0.137, z, wide * 2, 0.251, 0.169, mahogany, 0.013)
    if (z > 5) g.rod([-wide, 3.34, z], [wide, 3.34, z], 0.027, foundry)
  }
}
function frameWall(g: Stage, x: number, y: number, z: number, w: number, id: number, m = walnut) {
  g.push(x, y, z)
  let h = w * 0.713
  g.box(0, 0, 0, w + 0.05, h + 0.05, 0.042, m, 0.006)
  g.box(0, 0, 0.02, w, h, 0.012, creamPaper, 0.004)
  g.print(0, 0, 0.0268, w * 0.918, w * 0.606, decal(id, 0.514, 0.027))
  for (let i of [-1, 1]) {
    g.box(i * w * 0.5, 0, 0.028, 0.009, h, 0.014, goldLetter)
    g.box(0, i * h * 0.5, 0.028, w, 0.01, 0.014, goldLetter)
  }
  g.pop()
}
function waiting(g: Stage) {
  // The dark oak camera is still set for a child. Same embroidered rug,
  // same chair as the session card (but the shadow won't sit for a portrait).
  g.push(2.714, 0, dry - 0.219, PI)
  g.print(0, 1.721, 0, 2.891, 2.378, P.mtFuji)
  g.box(0, 0.269, 0, 2.807, 0.554, 0.038, turquoise)
  g.rod([-1.451, 2.913, 0.187], [1.45, 2.913, 0.187], 0.039, polished, 25)
  for (let i of [-1, 1]) {
    for (let j = 0; j < 6; j++)
      g.push(i * (1.308 - 0.112 * j), 2.864, 0.173, half)
        .ring(0, 0, 0, 0.062, 0.008, brass)
        .pop()
    curtain(g, 1.104 * i, 1.421, 0.206, 0.579, 2.806, false, claret, 0.471)
    g.rod([i * 0.848, 0.63, 0.31], [i * 1.383, 0.692, 0.26], 0.017, brass)
    g.cyl(i * 0.866, 0.546, 0.281, 0.029, 0.152, goldLetter)
    g.ball(i * 0.871, 0.623, 0.28, 0.031, 0.059, 0.031, brass)
  }
  g.box(0, 0.006, 1.519, 2.239, 0.013, 2.684, felt, 0.004)
  g.print(0, 0.014, 1.519, 2.229, 2.677, P.tabriz, X, back)
  g.push(0, 0.016, 0.895)
  for (let i = 0; i < 4; i++) {
    g.push(0, 0, 0, i * half + 0.719)
    g.tube(
      [
        [0, 0, 0.214],
        [0, 0.073, 0.21],
        [0, 0.211, 0.196],
        [0, 0.347, 0.18],
        [0, 0.463, 0.153],
        [0, 0.525, 0.134],
        [0, 0.552, 0.089],
        [0, 0.552, -0.004]
      ],
      0.022,
      mahogany,
      17
    )
    g.cyl(0, 0.021, 0.21, 0.024, 0.042, polished)
    g.tube(
      [
        [0, 0.319, 0.178],
        [0, 0.424, 0.161],
        [0, 0.494, 0.098],
        [0, 0.511, 0.037]
      ],
      0.011,
      walnut,
      14
    )
    g.pop()
  }
  g.ring(0, 0.201, 0, 0.187, 0.013, mahogany, 39)
  g.cyl(0, 0.52, 0, 0.227, 0.061, mahogany, 56, 0.009)
  g.cyl(0, 0.564, 0, 0.219, 0.094, velour, 51, 0.043)
  g.ring(0, 0.569, 0, 0.219, 0.0019, goldLetter, 53)
  g.block(0, 0, 0.437, 0.437, 0.608)
  g.item('sit', 0, 0.611, 0, 0.264, 1.887)
  g.pin('velvet', 0, 0.871, 0)
  g.pop()
  g.pop()
  g.push(2.597, 0, 1.278, 0.071)
  viewCamera(g)
  g.item('bulb', -0.175, 1.432, -0.198, 0.212, 1.94)
  g.pop()
  reflector(g, 3.631, 2.551, -0.503)
  g.light(2.968, 2.474, 2.603, 0xffdcaa, 3.611, 0.66)
  g.light(1.207, 1.139, 1.809, 0xffc772, 0.393, 0.219)
  g.shaft([3.411, 2.527, 2.462], [2.419, 0.662, 3.924], 0.243, 1.326, 0xffedce, 0.081)
  g.push(-2.546, 0, 1.129, 0.04)
  desk(g, 0, 0.91, 0, 2.61, 0.858, mahogany, -1)
  g.push(0.886, 0.912, 0.119, 0.709)
  phone(g, true, true)
  g.pop()
  g.item('phone', 0.886, 1.059, 0.126, 0.251, 1.944)
  book(g, -0.471, 0.911, 0.026, 0.397, 0.039, 0.279, cloth, 0.261)
  photo(g, -0.428, 0.954, -0.037, P.lipstick, 0.22, 0.181)
  g.item('blush', -0.47, 0.985, 0.026, 0.202, 1.91)
  g.push(0.19, 0.915, 0.149, -0.057)
  g.box(0, 0.008, 0, 0.272, 0.015, 0.219, paper, 0.004)
  g.print(0, 0.0162, 0, 0.224, 0.109, P.printDay, X, back)
  g.box(0.0, 0.017, -0.066, 0.208, 0.003, 0.017, red)
  g.item('envelope', 0, 0.037, 0, 0.173, 2.083)
  g.pop()
  deskLamp(g, -1.033, 0.914, -0.139, 0.721)
  mug(g, -0.831, 0.912, 0.144, 0.054, jade)
  g.box(0, 0.537, 0.443, 1.341, 0.481, 0.033, walnut, 0.014)
  g.print(0, 0.537, 0.462, 1.291, 0.428, P.photoCo)
  g.pop()
  g.box(-2.831, 1.932, 0.211, 1.972, 0.747, 0.137, walnut)
  g.print(-2.831, 1.926, 0.283, 1.889, 0.667, P.bdays)
  g.light(-2.16, 2.797, 1.147, 0xffd695, 3.41, 0.311)
  g.light(-2.77, 1.917, 4.318, 0x9be0ff, 3.626, [0.716, 0.309, 0.174])
  g.push(-wide + 0.139, 0, 3.247, half)
  frameWall(g, -0.444, 1.99, 0, 1.037, P.palm)
  frameWall(g, 0.681, 1.81, 0, 0.718, P.fairPair)
  frameWall(g, 0.914, 1.216, 0, 0.617, P.cyclePath)
  for (let j = 0; j < 2; j++) {
    const y = 0.083 + j * 0.444
    g.box(0, y, 0.197, 2.616, 0.078, 0.451, walnut)
    for (let k = 0; k < 11; k++) {
      let w = (k - 5) * 0.203
      g.box(w, y + 0.187, 0.186, 0.199, 0.301, 0.363, k % 2 ? cream : mahogany, 0.008)
      g.box(w, y + 0.214, 0.383, 0.109, 0.068, 0.008, glaze)
      g.box(w, y + 0.163, 0.376, 0.06, 0.023, 0.01, polished)
    }
  }
  g.box(0, 0.951, 0.192, 2.646, 0.064, 0.482, walnut, 0.013)
  g.block(0, 0.198, 2.611, 0.447, 0.982)
  g.print(0, 0.688, 0.427, 0.834, 0.294, P.snapProm)
  g.pop()
  plant(g, -3.563, 0, 4.494, 0.171, 25)
  g.push(-2.486, 0, dry - 0.171, PI)
  g.box(0, 1.773, 0, 2.442, 1.629, 0.076, mahogany, 0.028)
  g.box(0, 1.771, 0.021, 2.316, 1.482, 0.059, lamp(0x9cd2dd, 0.711), 0.016)
  for (let i = 0; i <= 3; i++) g.box((i - 1.5) * 0.596, 1.776, 0.082, 0.038, 1.53, 0.072, walnut)
  for (let y of [1.016, 1.557, 2.119, 2.557]) g.box(0, y, 0.099, 2.373, 0.039, 0.061, mahogany)
  g.box(0, 0.976, 0.064, 2.56, 0.064, 0.274, mahogany)
  for (let k of [-1, 1]) curtain(g, k * 0.871, 1.826, 0.164, 0.782, 1.684, true)
  g.pop()
  g.shaft([-2.47, 1.735, dry - 0.393], [-1.283, 0.509, 2.154], 1.637, 2.478, 0x89c2df, 0.059)
  g.push(-1.498, 0, dry - 0.268, PI)
  g.box(0, 0.961, 0, 0.431, 0.133, 0.283, walnut)
  g.box(0, 0.431, 0, 0.161, 0.859, 0.186, walnut)
  g.block(0, 0.0, 0.43, 0.31, 1.026)
  g.box(0, 1.389, 0.093, 0.502, 0.382, 0.019, walnut)
  g.print(0, 1.389, 0.107, 0.468, 0.351, P.contact)
  g.item('sample', 0, 1.407, 0.139, 0.238, 2.129)
  g.pop()
}

export function photoShop(g: Stage) {
  shell(g)
  waiting(g)
  lightChem(g)
  g.safe(0.018, 0, 1.022, -1.676, 0.954, 2.378, 0.478, '受付')
  g.safe(0.007, 0.001, 5.773, 0, 1.346, 10.504, 0.672, '暗室')
  railLamp(g, -1.814, 2.901, 7.076, 0.717)
  railLamp(g, 0.836, 2.553, 9.961, 0.831)
  railLamp(g, 2.917, 2.79, 6.633, 0.531)
  g.push(0, 0, 10.958, PI)
  desk(g, 0, 0.83, 0, 2.73, 1.081, slate, 1)
  g.push(0, 0.831, 0)
  easel(g)
  g.pop()
  clockFace(g, -0.742, 1.049, 0.008)
  g.item('paperGate', 0, 1.296, 0.112, 0.641, 2.258)
  g.pin('gateGlow', 0.0, 0.964, 0.133)
  g.item('timerBadge', -0.699, 1.077, 0.041, 0.211, 1.819)
  g.item('inkChart', 0.889, 0.974, 0.151, 0.214, 1.898)
  g.box(0.889, 0.86, 0.058, 0.352, 0.046, 0.272, mahogany, 0.01)
  g.print(0.889, 0.885, 0.058, 0.313, 0.247, P.contact, X, back)
  g.push(0.583, 0.839, -0.235)
  series(g, 4)
  g.pop()
  g.safe(0, 0.001, -0.028 + 1.86, 0, 1.183, 0, 0.944, '引き伸ばし機')
  g.light(-1.187, 1.486, -0.416, 0xff9f37, 0.691, 0.239)
  g.light(0.811, 1.163, -0.149, 0xff300b, 0.491, 0.123)
  g.light(-0.184, 1.982, -0.812, 0x829aff, 1.016, [1.284, 0.072, 0.098])
  g.pop()
}

const photoTypes = [
  P.phonePair,
  P.stamps,
  P.lastPier,
  P.redCart,
  P.palm,
  P.lipstick,
  P.cyclePath,
  P.fairPair,
  P.father,
  P.child,
  P.sunset,
  P.emptyStool
]
const blank = M(18, 0xfef4d9, 0.271, 0.563)
const pins: Record<string, (g: Mesh) => void> = {}
for (let index = 0; index <= photoTypes.length; index++) {
  pins['pin' + index] = (g: Mesh) => {
    for (const n of [-1, 1]) {
      const base = index === photoTypes.length || n < 0
      const picture = base ? blank : decal(photoTypes[index], 0.326, 0.047)
      const w = base ? 0.356 : 0.331,
        h = base ? 0.24 : 0.217
      g.grid(14, 7, w, h, picture, (u, v) => {
        const x = (n > 0 ? u - 0.5 : 0.5 - u) * w
        const y = (v - 0.5) * h - 0.12
        const shade = (0.0043 + 0.019 * y * y) * cos(x * 17.414) + 0.044 * y * y
        return [x, y, shade + (base ? 0 : 0.0011) + 0.00043 * n, n * 0.089 * sin(x * 17.414), 0.009 * n, n, u, v]
      })
    }
  }
}
export const darkActors = {
  ...pins,
  strip35: (g: Mesh) => {
    for (let k = 0; k < 7; k++) {
      const y = -(k + 0.5) * 0.102
      g.box(0, y, 0, 0.091, 0.103, 0.002, inkFilm, 0)
      g.push(0, y, 0, 0, 0, -half).print(0, 0, 0.0013, 0.094, 0.063, field[k % 4])
      g.pop()
      g.push(0, y, 0, PI, 0, -half).print(0, 0, 0.0013, 0.094, 0.063, field[k % 4])
      g.pop()
      for (let i = 0; i < 7; i++)
        for (let n of [-1, 1]) {
          g.print(0.039 * n, y + (i - 3) * 0.014, 0.0014, 0.006, 0.006, glaze)
          g.print(0.039 * n, y + (i - 3) * 0.014, -0.0014, 0.006, 0.006, glaze, left, Y)
        }
    }
  },
  wetPhoto: (g: Mesh) => {
    g.box(0.0, 0, 0.0, 0.341, 0.0019, 0.229, creamPaper, 0.0007)
    g.print(0, 0.0012, 0, 0.321, 0.212, M(32 + P.redCart, 0xffeddc, 1, 0.254, 0, 0.087, 27), X, back)
  }
}
function pegged(g: Stage, x: number, z: number, h: number, w: number, angle: number, order: number, strips = false) {
  const dice = rand(317 + order)
  g.push(x, h, z, angle)
  const y = (u: number) => -0.188 * sin(PI * u)
  const head: V3[] = Array.from({ length: 26 }, (_, j) => [(j / 25 - 0.5) * w, y(j / 25), 0])
  g.tube(head, 0.0045, wood, 8)
  for (let n of [-1, 1]) {
    const cy = height - h
    g.cyl(w * n * 0.5, cy * 0.5, 0, 0.007, cy, ink)
    g.cyl(w * n * 0.5, cy - 0.027, 0, 0.039, 0.052, dead)
    g.push(w * n * 0.5, 0.021, 0, 0, half)
    g.ring(0, 0, 0, 0.031, 0.006, brass)
    g.pop()
  }
  const count = Math.floor(w / (strips ? 0.201 : 0.406))
  for (let k = 0; k < count; k++) {
    if (strips && dice() < 0.137) continue
    const frac = (k + 0.473 + dice(-0.033, 0.034)) / count
    const xx = (frac - 0.5) * w
    const y0 = y(frac)
    const rz = (-0.188 * PI * cos(frac * PI)) / w + dice(-0.081, 0.081)
    g.push(xx, y0, 0, 0, 0, rz)
    for (let n of [-1, 1])
      g.push(0, 0, n * 0.012, 0, n * 0.176)
        .box(0, 0.008, 0, 0.013, 0.066, 0.01, n > 0 ? ochre : wood, 0.003)
        .pop()
    g.push(0, 0, 0, 0, 0, half).cyl(0, 0, 0, 0.008, 0.021, zinc, 10).pop()
    g.actor(
      'airDry' + (order + k),
      strips ? 'strip35' : 'pin' + ((k + order) % photoTypes.length),
      0,
      0.002,
      0,
      dice(-0.167, 0.167),
      0,
      0,
      dice(0.878, 1.04)
    )
    g.pop()
  }
  g.pop()
}
function lightChem(g: Stage) {
  for (let i = 0; i < 2; i++) {
    pegged(g, 0, 6.391 + i * 1.174, 2.683 + i * 0.226, 7.795, PI + 0.092 * (i ? 1 : -1), i * 100 + 1)
  }
  for (let n of [-1, 1]) {
    pegged(g, 2.37 * n, 8.356, 2.163, 5.166, -n * half, 39 + n * 20)
    pegged(g, 2.079 * n, 10.191, 2.413, 2.617, PI + n * 0.21, 66 + n * 14, true)
    pegged(g, n * 1.541, 6.581, 1.821, 1.734, PI + 0.218 * n, 88 + n * 10)
  }
  pegged(g, 0, 11.452, 2.821, 6.834, PI, 361, true)
  g.actor('movingPrint', 'wetPhoto', -3.494, 0.943, 7.561, half)
  g.item('laundry', 2.356, 1.884, 8.284, 0.387, 2.673)
  g.light(2.173, 1.952, 8.031, 0xffd49d, 0.197, [0.108, 0.126, 0.096])
  g.pin('gateway', 0.12, 1.679, 5.113)
  g.pin('seated', 2.774, 1.582, 4.348)
  g.push(-wide + 0.623, 0, 8.763, half)
  const ids = [P.sink1, P.sink2, P.sink3],
    codes = ['firstBath', 'secondBath', 'thirdBath']
  desk(g, 0, 0.851, 0, 5.583, 0.949, dead, 0)
  g.box(0, 0.859, -0.332, 5.647, 0.413, 0.072, slate)
  g.rod([-2.717, 1.313, -0.343], [2.715, 1.313, -0.343], 0.032, chrome)
  g.rod([-2.717, 1.59, -0.343], [2.715, 1.59, -0.343], 0.017, foundry)
  g.rod([-2.733, 0, -0.343], [-2.733, 1.588, -0.343], 0.03, tin)
  g.rod([2.733, 0, -0.343], [2.733, 1.588, -0.343], 0.03, tin)
  for (let j = 0; j < 3; j++) {
    // Near the door is the developer. Away from the door is the fixer.
    g.push((1 - j) * 1.202, 0.853, 0.044)
    const style = [redFilm, slate, glaze][j]
    g.box(0, 0.021, 0.054, 0.82, 0.042, 0.583, style, 0.021)
    for (let n of [-1, 1]) {
      g.box(n * 0.386, 0.069, 0.054, 0.033, 0.113, 0.582, style, 0.012)
      g.box(0, 0.066, 0.042 + n * 0.276, 0.776, 0.119, 0.027, style, 0.012)
      g.box(0.387 * n, 0.127, 0.054, 0.056, 0.016, 0.602, style, 0.007)
      g.box(0.0, 0.127, 0.042 + n * 0.277, 0.753, 0.016, 0.044, style, 0.005)
    }
    g.box(
      0.0,
      0.064,
      0.044,
      0.737,
      0.049,
      0.51,
      M(1, j === 0 ? 0x4e3b32 : j === 1 ? 0x3a322e : 0x26454b, 0.614, 0.119, 0.394),
      0.02
    )
    g.print(0.0, 0.065, 0.341, 0.196, 0.086, decal(ids[j], 0.314, 0.172))
    g.push(-0.21, 0.159, 0.121, -0.576, 0.252)
    for (const k of [-1, 1]) {
      g.push(0, 0, 0, 0.085 * k)
      g.box(0.014 * k, 0, 0.061, 0.012, 0.017, 0.384, zinc, 0.004)
      g.box(0.014 * k, 0, -0.131, 0.023, 0.024, 0.045, dead, 0.004)
      g.pop()
    }
    g.pop()
    g.item(codes[j], 0, 0.177, 0.049, 0.382, 2.053)
    g.push(0.501, 0, -0.117, 0.17)
    chemical(g, 0, 0, 0, ids[j], j, 1.42)
    g.pop()
    g.tube(
      [
        [0, 0.427, -0.386],
        [0, 0.434, -0.246],
        [0, 0.489, -0.201],
        [0, 0.492, -0.04],
        [0, 0.476, 0.038],
        [0, 0.439, 0.051]
      ],
      0.017,
      chrome,
      17
    )
    g.cyl(0, 0.444, 0.051, 0.024, 0.055, tin, 24)
    g.push(0.021, 0.469, -0.263, 0, 0, half)
    g.cyl(0, 0, 0, 0.027, 0.111, zinc)
    g.pop()
    valve(g, 0.017, 0.53, -0.263, 0.069)
    g.box(0, 0.259, -0.331, 0.44, 0.224, 0.022, dead, 0.007)
    g.print(0, 0.259, -0.318, 0.427, 0.211, decal(ids[j], 0.38, 0.103))
    g.pop()
  }
  for (let i = 0; i < 3; i++) {
    g.box(0, 1.913 + 0.408 * i, -0.304, 5.429, 0.039, 0.341, dead, 0.006)
    for (let k of [-1, 0, 1]) (g.push(k * 1.743, 1.938 + 0.408 * i, -0.314).detail(26), series(g, 6 + i), g.pop())
    for (let n of [-1, 1]) {
      g.beam([n * 2.287, 1.918 + 0.408 * i, -0.189], [n * 2.287, 1.634 + 0.408 * i, -0.463], 0.046, 0.043, dead)
    }
  }
  g.light(0.146, 1.813, -0.192, 0xffb46c, 0.899, [1.376, 0.049, 0.081])
  g.light(-1.647, 1.602, -0.284, 0xff2808, 0.814, 0.179)
  g.light(1.483, 1.59, -0.267, 0xff3414, 0.617, 0.169)
  g.pop()
  g.push(3.694, 0, 8.29, -half)
  for (let j = 0; j < 4; j++) {
    g.push((j - 1.5) * 1.174, 0, 0)
    g.box(0, 1.029, 0, 1.146, 2.058, 0.587, slate, 0.012)
    g.box(0, 2.102, 0, 1.159, 0.074, 0.681, foundry, 0.012)
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 8; i++) {
        const x = (k - 0.5) * 0.548
        const y = 0.18 + i * 0.244
        g.box(x, y, 0.293, 0.536, 0.236, 0.078, paint, 0.011)
        g.box(x, y + 0.029, 0.339, 0.194, 0.071, 0.011, tin)
        g.box(x, y + 0.029, 0.349, 0.174, 0.059, 0.014, creamPaper)
        g.box(x, y + 0.028, 0.359, 0.084, 0.008, 0.002, walnut)
        g.box(x, y - 0.052, 0.348, 0.144, 0.026, 0.045, dead, 0.006)
      }
    }
    g.block(0, 0, 1.116, 0.687, 2.069)
    g.pop()
  }
  g.box(0.849, 2.408, -0.282, 1.54, 0.479, 0.078, slate)
  g.print(0.849, 2.408, -0.24, 1.416, 0.388, P.stairs)
  g.print(1.261, 1.381, 0.377, 0.53, 0.251, P.caseNo)
  g.item('keyFile', 1.28, 1.364, 0.388, 0.35, 1.958)
  g.pop()
}
