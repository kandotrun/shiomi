import { school, catches } from '../play/fishing.ts'
import { pose, mat4, mix } from '../core/math.ts'
import { M, type Mesh, type Material, trace, decal, solid, lamp, tint } from '../graphics/mesh.ts'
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
  earth,
  stucco,
  mortar,
  ash,
  wet,
  tar,
  plank,
  post,
  brick,
  bone,
  skyline,
  sash,
  tile,
  sod,
  navy,
  salmon,
  skyLights,
  facade,
  canopy,
  rooftop,
  ac,
  aerial,
  shopfront,
  power,
  drops,
  stack,
  scooter
} from './town.js'
import { bay, point } from './bay.js'

const scarlet = M(2, 0xd1411b, 0.523, 0.383, 0.183)
const burnt = M(1, 0x33180c, 0.246, 0.271, 0.18)
const shrineRed = M(2, 0xa8371d, 0.819, 0.511, 0.133)
const shade = M(1, 0x192327, 0.191, 0.298, 0.299)
const chocolate = M(14, [0.959, 0.77, 0.56], 0.681, 0.336)
const eaves = M(0, 0x2d3433, 0.491, 0.347, 0.392)
const twine = M(17, 0xa6753b, 0.073, 0.717)
const tassel = M(17, 0xe4b869, 0.121, 0.781)
const oldRice = M(18, 0xffefd5, 0.381, 0.612)
const redCord = M(17, 0xb82d17, 0.034, 0.82)
const slate = M(0, 0x455963, 0.86, 0.363, 0.336)
const moss = M(9, 0x848467, 1.661, 0.64)
const stone = M(11, 0xb7b1a8, 1.42, 0.525)
const silk = M(17, 0xffeab3, 0.633, 0.737)
const navyCotton = M(17, 0x273f47, 0.481, 0.771)
const redCotton = M(17, 0xaf2319, 0.494, 0.711)
const orangeCotton = M(17, 0xd48238, 0.428, 0.719)
const greenCotton = M(17, 0x1b5146, 0.531, 0.798)
const shinyRed = M(1, 0xce100e, 0.189, 0.104, 0.032)
const glacier = M(1, 0x438e8b, 0.211, 0.113, 0.563)
const brassOld = M(1, 0xcb8d3a, 0.138, 0.32, 0.497)
const greenLit = M(1, 0x56a679, 0.261, 0.133, 0.261, 0.113)
const amberLit = M(1, 0xff9738, 0.116, 0.221, 0.077, 1.283)
const washi = M(18, 0xffe79a, 0.413, 0.597, 0.012, 1.815)
const plankWall = M(15, 0xb07b55, 1.498, 0.376, 0.078)
const dull = M(0, 0x1f302b, 0.234, 0.329, 0.41)
const iron = M(4, 0xbb8e7e, 0.429, 0.441, 0.423)
const lightGold = 0xffb760
const redGlow = 0xff4627
const blueGlow = 0x8dcee8
const paperSkins = [P.paperCream, P.paperRed, P.paperGift]
const oldFeet = M(9, 0x484941, 1.213, 0.617)
const dryFloor = M(20, 0x918d94, 2.711, 0.424, 0.111, 0, 1)
const walkStone = M(21, 0xb5aea1, 0.927, 0.493, 0.171)
const ropeMark = M(18, 0xddd395, 0.721, 0.684)
const fountain = M(1, 0x214a52, 0.573, 0.146, 0.328)
const clearLamp = M(1, 0xffe497, 0.287, 0.23, 0.071, 3.27)
const blackTea = M(1, 0x613114, 0.134, 0.18, 0.217)
const qr = rand
export function chochin(g: Stage, x: number, y: number, z: number, size: number, style = 0, yaw = 0, power = 1) {
  g.push(x, y, z, yaw, 0, 0, size).detail(8)
  const c = style === 1 ? redGlow : lightGold
  const m = M(
    32 + paperSkins[style],
    style === 1 ? [1, 0.95, 0.778] : [1, 0.924, 0.781],
    1,
    0.562,
    0.039,
    power * (style === 1 ? 1.953 : 1.618),
    28
  )
  // The fold is explicit along the silhouette. Narrow ribs are in the texture.
  g.grid(27, 14, 1.527, 0.617, m, (u, v) => {
    const a = u * TAU - 0.5 * PI,
      t = (v - 0.5) * 2.203
    const r = 0.244 * (0.796 + 0.204 * cos(t)) * cos(t * 0.81),
      y = 0.309 * sin(t)
    return [sin(a) * r, y, cos(a) * r, sin(a) * cos(t), sin(t) * 0.732, cos(a) * cos(t), u, v]
  })
  for (const n of [-1, 1]) {
    g.cyl(0, n * 0.279, 0, 0.131, 0.066, shade, 24, 0.0063)
    g.cyl(0, n * 0.298, 0, 0.135, 0.009, chocolate, 21, 0.0015)
  }
  if (power > 1.113) g.glow(0, -0.074, -0.191, c, 0.669 * size, 0.31 * power)
  g.pop()
}
export function wire(g: Stage, from: V3, to: V3, h: number, n: number, scale = 1, style = 0) {
  const pos = (f: number): V3 => {
    const p = blend(from, to, f)
    p[1] -= f * (1 - f) * 4 * h
    return p
  }
  const points = Array.from({ length: 28 }, (_, k) => pos(k / 27))
  g.tube(points, 0.009, ink, 7)
  const angle = atan2(from[2] - to[2], to[0] - from[0])
  for (let k = 0; k < n; k++) {
    const [x, y, z] = pos((k + 0.5) / n)
    const l = (0.142 + sin(k * 2.46 + z * 1.83) * 0.046) * scale
    g.cyl(x, y - l * 0.5, z, 0.009, l, ink, 8, 0)
    let color = style === 2 ? 2 : (k + style) % 2
    chochin(g, x, y - l - 0.29 * scale, z, scale, color, angle + 0.341 * sin(k * 3.03), k % 3 !== 0 ? 0.846 : 1.161)
  }
}
export function shimenawa(g: Stage, w: number, h = 0.263) {
  const p = (t: number, j: number, r: number): V3 => {
    const a = TAU * (t * 9.116 + j * 0.3333)
    let f = 4 * t * (1 - t)
    return [(t - 0.5) * w, -h * f + cos(a) * r, 0.006 + sin(a) * r]
  }
  for (let j = 0; j < 3; j++)
    g.tube(
      Array.from({ length: 103 }, (_, n) => p(n / 102, j, 0.022)),
      0.027,
      j % 2 ? tassel : twine,
      9
    )
  for (let i = 0; i < 9; i++) {
    const k = (i + 0.66) / 9.31
    let v = p(k, 0, 0)
    g.push(...v)
    if (i % 2) {
      g.cyl(0, -0.071, 0, 0.031, 0.127, twine)
      g.lathe(
        0,
        0,
        0,
        [
          [0.058, -0.34],
          [0.049, -0.29],
          [0.026, -0.111],
          [0.012, -0.098]
        ],
        tassel,
        18
      )
      for (let n = 0; n < 10; n++) {
        let a = (n * TAU) / 10
        g.rod(
          [0.019 * sin(a), -0.119, 0.019 * cos(a)],
          [0.068 * sin(a), -0.318 - 0.043 * sin(a * 3), 0.069 * cos(a)],
          0.007,
          twine,
          6
        )
      }
    } else {
      for (let n = 0; n < 5; n++) {
        const dir = n % 2 === 0 ? 1 : -1
        g.push(0.047, -0.091 * n, 0.032 * n, 0, 0.171 * dir, -0.652 * dir)
        g.box(0, -0.071, 0, 0.107, 0.164, 0.004, oldRice, 0.0016)
        g.pop()
      }
    }
    g.pop()
  }
}
export function torii(g: Stage, x: number, y: number, z: number, s = 1) {
  g.push(x, y, z, 0, 0, 0, s)
  for (let n of [-1, 1]) {
    let r = 2.839 * n
    g.push(r, 0, 0, 0, 0, n * 0.051)
    g.cyl(0, 2.787, 0, 0.267, 5.681, shrineRed, 45)
    g.cyl(0, 0.097, 0, 0.468, 0.199, moss, 20, 0.018)
    g.cyl(0, 0.284, 0, 0.394, 0.17, stone, 16, 0.016)
    g.cyl(0, 0.906, 0, 0.289, 1.187, burnt, 42)
    g.cyl(0, 1.463, 0, 0.309, 0.113, shade, 32)
    g.cyl(0, 1.514, 0, 0.303, 0.029, iron, 31)
    g.cyl(0, 5.449, 0, 0.363, 0.186, scarlet, 38)
    g.cyl(0, 5.464, 0, 0.383, 0.043, chocolate, 41)
    g.pop()
    g.block(r - 0.146 * n, 0, 0.69, 0.674, 5.94)
    g.box(n * 0.538, 4.994, 0, 0.114, 0.788, 0.21, scarlet)
    g.box(n * 2.243, 4.743, 0, 0.105, 0.237, 0.247, chocolate)
  }
  g.box(0, 4.561, 0, 7.635, 0.349, 0.376, shrineRed, 0.043)
  g.box(0, 5.606, 0, 7.912, 0.259, 0.411, scarlet, 0.038)
  g.box(0, 5.823, 0, 7.997, 0.144, 0.654, shrineRed, 0.027)
  for (let j = 0; j < 36; j++) {
    let a = 9.548 * (j / 36 - 0.5),
      b = 9.548 * ((j + 1) / 36 - 0.5)
    const roof = (x: number) => 5.977 + 0.509 * (x / 4.774) ** 4
    g.beam([a, roof(a), 0], [b, roof(b), 0], 0.737, 0.284, eaves, 0.018)
    g.beam([a, roof(a) - 0.134, 0], [b, roof(b) - 0.134, 0], 0.62, 0.094, shrineRed, 0.009)
  }
  for (let n of [-1, 1]) {
    g.push(0, 5.097, n * 0.226, n < 0 ? PI : 0)
    g.box(0, 0, 0, 1.623, 0.843, 0.119, mahoganyTrim, 0.035)
    g.print(0, 0, 0.061, 1.519, 0.719, decal(P.ancientGate, 0.363, 0.136))
    g.light(0, -0.519, 0.317, 0xffc078, 0.378, 0.266)
    g.pop()
  }
  g.push(0, 4.259, 0, PI)
  shimenawa(g, 5.339, 0.353)
  g.pop()
  g.pop()
}
const mahoganyTrim = M(14, [1.137, 0.81, 0.56], 0.932, 0.411)
export function stoneLight(g: Stage, x: number, y: number, z: number, off = false, s = 1) {
  g.push(x, y, z, 0, 0, 0, s)
  g.block(0, 0, 0.816, 0.816, 2.204)
  g.box(0, 0.107, 0, 0.686, 0.214, 0.686, stone, 0.038)
  g.cyl(0, 0.233, 0, 0.34, 0.169, moss, 8, 0.019)
  g.lathe(
    0,
    0,
    0,
    [
      [0.298, 0.298],
      [0.277, 0.334],
      [0.219, 0.387],
      [0.184, 0.467],
      [0.16, 0.51],
      [0.157, 1.08],
      [0.196, 1.179],
      [0.216, 1.233]
    ],
    stone,
    21
  )
  g.box(0, 1.23, 0, 0.662, 0.167, 0.662, stone, 0.057)
  g.box(0, 1.478, 0, 0.376, 0.446, 0.376, off ? shade : washi, 0.016)
  for (let i of [-1, 1]) for (let j of [-1, 1]) g.box(0.219 * i, 1.481, 0.219 * j, 0.129, 0.434, 0.129, moss, 0.016)
  g.box(0, 1.695, 0, 0.794, 0.122, 0.794, moss, 0.021)
  g.box(0, 1.794, 0, 0.614, 0.156, 0.614, stone, 0.046)
  g.lathe(
    0,
    0,
    0,
    [
      [0.25, 1.85],
      [0.213, 1.88],
      [0.127, 1.937],
      [0.111, 1.963],
      [0.16, 2.012],
      [0.158, 2.074],
      [0.12, 2.1],
      [0.066, 2.183],
      [0, 2.227]
    ],
    moss,
    25
  )
  if (!off) {
    g.light(0, 1.49, -0.344, 0xffbf6a, 0.624, [0.174, 0.243, 0.107])
    g.light(0, 1.478, 0.376, lightGold, 0.357, 0.149)
    g.glow(0, 1.427, -0.251, lightGold, 0.463, 0.491)
  }
  g.pop()
}

const soda = M(1, 0x389e80, 0.103, 0.087, 0.419)
const creamWax = M(1, 0xffd0a0, 0.214, 0.223, 0.027)
const phos = M(2, 0xe2be49, 0.113, 0.276, 0.023, 0.074)
const treats = [shinyRed, phos, glacier, redCotton, creamWax]
function candy(g: Mesh, x: number, z: number, n: number) {
  g.push(x, 0.876, z)
  g.box(0, 0.079, 0, 0.821, 0.148, 0.367, walnut, 0.015)
  g.box(0, 0.121, 0, 0.844, 0.039, 0.396, ochre, 0.006)
  for (let k = 0; k < 2; k++) {
    for (let j = 0; j < 5; j++) {
      if ((n * 7 + j * 3 + 11 * k) % 9 === 0) continue
      const c = 0.28 + 0.058 * k + 0.049 * sin(j * 9 + n * 7)
      g.push((j - 2) * 0.155 - 0.018 * k, 0.107, 0.081 - k * 0.168, 0, cos(j * 1.3) * 0.09, 0.055 * sin(n * 11 + j) * 1.9)
      g.cyl(0, c * 0.5, 0, 0.0061, c, twine, 7, 0.0012)
      if (n === 5) {
        g.ball(0, c + 0.069, 0, 0.068, 0.126, 0.071, silk, 11, 7)
        g.ball(-0.028, c + 0.129, 0, 0.064, 0.072, 0.064, silk, 9, 7)
      } else {
        g.ball(0, c + 0.023, 0, 0.066, 0.058, 0.066, n === 2 ? glacier : shinyRed, 18, 11)
        g.cyl(0, c - 0.017, 0, 0.047, 0.042, n === 2 ? glacier : shinyRed, 19, 0.008)
        g.cyl(0, c + 0.079, 0, 0.007, 0.029, bark, 6)
      }
      g.pop()
    }
  }
  g.pop()
}
function calpis(g: Mesh, x: number, y: number, z: number, n = 2) {
  g.push(x, y, z).detail(6)
  // The hourglass throat of a marble soda bottle.
  const color = n === 0 ? blackTea : n === 2 ? soda : glacier
  g.lathe(
    0,
    0,
    0,
    [
      [0, 0],
      [0.026, 0],
      [0.031, 0.005],
      [0.033, 0.017],
      [0.032, 0.123],
      [0.027, 0.135],
      [0.018, 0.14],
      [0.019, 0.153],
      [0.029, 0.161],
      [0.029, 0.18],
      [0.021, 0.199],
      [0.018, 0.209],
      [0.018, 0.24],
      [0, 0.241]
    ],
    color,
    17
  )
  g.cyl(0, 0.082, 0, 0.0332, 0.068, n === 2 ? washi : n === 1 ? oldRice : ochre, 17, 0.002)
  g.cyl(0, 0.116, 0, 0.034, 0.008, n ? phos : shinyRed, 17, 0.002)
  g.cyl(0, 0.046, 0, 0.034, 0.008, n ? phos : shinyRed, 17, 0.002)
  g.cyl(0, 0.239, 0, 0.022, 0.031, n ? cream : shinyRed, 17, 0.003)
  g.pop()
}
function sodaCase(g: Mesh, x: number, y: number, z: number, n: number, empty = false) {
  g.push(x, y, z).detail(6)
  const c = n === 0 ? red : n === 1 ? phos : green
  g.box(0, 0.053, 0, 0.699, 0.103, 0.441, c, 0.009)
  for (const k of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      g.box(0, 0.089 + 0.046 * i, k * 0.216, 0.697, 0.024, 0.016, c, 0.003)
      g.box(k * 0.346, 0.089 + 0.046 * i, 0, 0.017, 0.025, 0.444, c, 0.003)
    }
    for (let l = -3; l <= 3; l++) g.box(l * 0.111, 0.134, k * 0.216, 0.017, 0.114, 0.017, c, 0.003)
    for (let l = -2; l <= 2; l++) g.box(k * 0.344, 0.134, l * 0.102, 0.019, 0.115, 0.021, c, 0.003)
  }
  if (!empty)
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 6; i++) if (i + j !== 4 || n !== 1) calpis(g, (i - 2.5) * 0.109, 0.049, (j - 1) * 0.111, n)
  g.pop()
}
function appleStand(g: Stage) {
  for (let i = 0; i < 3; i++) candy(g, (i - 1) * 0.927, 0.736, i)
  g.push(-0.457, 0.057, -0.79, 0, 0.0, -0.049)
  for (let n = 0; n < 3; n++) sodaCase(g, -0.32, 0.29 * n, 0.026 * n, 2, n === 1)
  g.pop()
  for (let n = 0; n < 2; n++) sodaCase(g, 0.724, 0.22 * n, -0.729, 0, true)
  g.item('appleFair', -0.05, 1.265, 0.79, 0.497, 2.044)
}
function placard(g: Mesh, x: number, y: number, z: number, w: number, h: number, id: number, angle = 0, em = 0.162) {
  g.push(x, y, z, angle)
  g.box(0, 0, 0, w + 0.061, h + 0.052, 0.043, wood, 0.011)
  g.print(0, 0, 0.023, w, h, decal(id, 0.396, em))
  for (let k of [-1, 1]) {
    g.box(0.502 * k * w, 0, 0.016, 0.022, h + 0.05, 0.032, brassOld, 0.004)
    g.cyl(0.427 * k * w, h * 0.5 + 0.122, 0, 0.004, 0.251, twine, 7, 0.001)
    for (let s of [-1, 1]) bolt(g, 0.469 * k * w, h * 0.401 * s, 0.023, 0.006, shade)
  }
  g.pop()
}
function souvenir(g: Mesh, x: number, y: number, z: number, id: number, scale = 1, pose = 0) {
  g.push(x, y, z, pose, 0, 0, scale)
  g.box(0, 0.009, 0, 0.264, 0.017, 0.186, oldRice, 0.003)
  g.print(0, 0.018, 0, 0.251, 0.165, id, X, back, 0.09)
  g.pop()
}
function shopWoman(g: Stage) {
  placard(g, -0.186, 1.361, -0.716, 1.316, 0.503, P.boxFair)
  for (let k = 0; k < 2; k++) {
    sodaCase(g, 0.971, 0.873 + 0.298 * k, 0.671, k)
    sodaCase(g, 0.982, 0.299 * k, -0.628, 2, k === 0)
    sodaCase(g, -1.126, 0.289 * k, -0.579, 0, k === 1)
  }
  for (let j = 0; j < 5; j++) calpis(g, 0.17 + j * 0.073, 0.87, 0.593, 1)
  for (let j = 0; j < 2; j++) calpis(g, -0.537 - j * 0.123, 0.873, 0.774 - 0.087 * j, 0)
  g.push(-0.971, 0.875, 0.811, 0.09)
  g.cyl(0, 0.151, 0, 0.239, 0.306, blue, 49, 0.024)
  g.cyl(0, 0.312, 0, 0.248, 0.051, cream, 46, 0.017)
  g.cyl(0, 0.347, 0, 0.167, 0.031, shade, 43, 0.014)
  g.cyl(0, 0.367, 0, 0.146, 0.026, marine, 44, 0.009)
  g.box(0, 0.122, 0.252, 0.082, 0.056, 0.114, cream, 0.016)
  g.cyl(0, 0.12, 0.277, 0.023, 0.126, gun, 18, 0.005)
  g.box(0, 0.182, 0.314, 0.029, 0.014, 0.112, red, 0.004)
  g.print(0, 0.234, 0.239, 0.136, 0.071, P.tonic)
  g.pop()
  g.box(-0.02, 0.886, 0.772, 0.586, 0.035, 0.34, burnt, 0.021)
  g.box(-0.02, 0.904, 0.772, 0.544, 0.006, 0.303, oldRice, 0.002)
  g.print(-0.021, 0.908, 0.764, 0.388, 0.149, P.tender, X, back)
  g.item('photoBasket', -0.03, 0.982, 0.83, 0.386, 2.667)
  // The moment of delivery persists on the counter and on the shop wall.
  for (const [flag, obj] of [
    ['portraitHand', 'fairLip'],
    ['portraitRabbit', 'fairCart'],
    ['portraitBoth', 'fairPairPhotos']
  ]) {
    g.phase('handedPhoto ' + flag, obj, g.at(-0.013, 0.911, 0.803), -half, null, [0, -4.01, 0])
  }
  g.pin('shopFair', -0.19, 1.36, -0.196)
  g.pin('basketEye', -0.144, 1.388, 1.373)
  g.pin('basketLook', -0.03, 0.954, 0.737)
  g.light(-0.1, 1.475, 1.061, 0xffbe7f, 0.621, [0.246, 0.123, 0.122])
  g.push(1.35, 0.875, 0.956, -0.383)
  g.box(0, 0.126, 0, 0.257, 0.253, 0.111, brassOld, 0.018)
  g.print(0, 0.132, 0.058, 0.227, 0.204, P.fairStamp)
  g.pop()
}
function toy(g: Mesh, x: number, y: number, z: number, a: number, m: Material, scale = 1) {
  g.push(x, y, z, a, 0, 0, scale)
  g.ball(-0.019, 0.025, 0, 0.092, 0.046, 0.053, m, 20, 10)
  for (let s of [-1, 1]) {
    g.push(0.077, 0.027, s * 0.027, -s * 0.46)
    g.ball(0.005, 0, 0, 0.05, 0.016, 0.023, m, 14, 9)
    g.pop()
    g.ball(-0.071, 0.053, 0.028 * s, 0.016, 0.013, 0.016, oldRice, 11, 8)
    g.ball(-0.075, 0.061, 0.031 * s, 0.0087, 0.0079, 0.009, shade, 11, 8)
  }
  g.box(-0.015, 0.065, 0, 0.044, 0.008, 0.021, chrome, 0.0024)
  g.push(-0.013, 0.08, 0.0, 0, 0, half)
  g.ring(0, 0, 0, 0.016, 0.0038, chrome, 19, 7)
  g.pop()
  g.pop()
}
function carnivalPond(g: Stage) {
  placard(g, 0.109, 1.477, -0.742, 1.408, 0.424, P.prizeGame)
  for (let n of [-1, 1]) {
    placard(g, 1.24 * n, 1.25, -0.713, 0.572, 0.223, n === 1 ? P.freeRing : P.ticketFish, -n * 0.137)
    g.cyl(n * 1.393, 1.024, 0.291, 0.048, 0.327, burnt, 20)
    for (let j = 0; j < 5; j++)
      g.rod([1.393 * n, 0.985, 0.29], [n * 1.393 + cos(j * 4) * 0.092, 1.773, 0.279 + sin(j * 4) * 0.126], 0.0076, twine, 9)
  }
  g.push(0, 0.878, 0.621)
  const r = rand(45)
  for (let s of [-1, 1]) {
    g.box(0, 0.084, s * 0.41, 2.453, 0.16, 0.046, brassOld, 0.014)
    g.box(s * 1.206, 0.084, 0, 0.05, 0.16, 0.834, brassOld, 0.014)
  }
  g.box(0, 0.047, 0, 2.383, 0.091, 0.798, fountain, 0.014)
  for (let i = -5; i <= 5; i++)
    for (let k = -1; k <= 1; k++) {
      let x = i * 0.207 + r(-0.014, 0.014),
        z = k * 0.253 + r(-0.03, 0.03)
      toy(g, x, 0.089, z, r(-PI, PI), i === -2 && k === 1 ? phos : [shinyRed, glacier, oldRice][abs(i + 2 * k) % 3], 0.811)
    }
  g.rod([0.709, 0.189, 0.466], [-0.013, 0.184, 0.439], 0.011, twine, 13)
  g.rod([0.725, 0.189, 0.466], [0.572, 0.188, 0.463], 0.016, burnt, 13)
  g.tube(
    [
      [-0.013, 0.184, 0.439],
      [-0.128, 0.162, 0.466],
      [-0.25, 0.161, 0.452],
      [-0.273, 0.146, 0.387],
      [-0.208, 0.144, 0.328]
    ],
    0.0027,
    cream,
    8
  )
  g.cyl(-0.208, 0.133, 0.328, 0.023, 0.034, shinyRed, 20, 0.004)
  g.pop()
  g.item('tryFish', 0, 1.059, 0.772, 0.542, 2.394)
  g.pin('pondCam', 0.012, 1.707, 1.574)
  g.pin('pondFish', 0, 1.105, 0.621)
  g.push(1.33, 0.873, 0.966, 0.17)
  g.box(0, 0.078, 0, 0.217, 0.151, 0.085, walnut, 0.013)
  g.print(0, 0.083, 0.044, 0.21, 0.112, P.ticketFish)
  g.pop()
  g.light(-0.073, 1.497, 0.965, 0xfcb87f, 0.371, 0.24)
}

function noren(g: Mesh, id: number, y: number, width: number, depth: number) {
  // Stitch the printed fabric in separate leaves, keeping the same print space.
  const cotton = M(32 + id, 0xfff9e9, 1, 0.734, 0.011, 0.379, 16)
  const h = width / 4.77
  for (let j = 0; j < 6; j++) {
    const phi = j * 4.31 + id
    g.grid(12, 6, width / 6, h, cotton, (u, v) => {
      let U = (j + 0.015 + 0.97 * u) / 6,
        t = 1 - v,
        a = t * 0.71 + u * 5.78 + phi
      let s = 0.025 * t * sin(a * 1.62) + 0.027 * t * t * cos(a) + 0.034 * t * t
      let x = (U - 0.5) * width + t * t * sin(phi) * 0.013
      return [
        x,
        y - t * h + 0.015 * t * cos(a) + 0.011 * sin(phi) * t,
        depth + s,
        -0.402 * cos(a * 1.62) * t,
        0.048 + 0.09 * cos(a),
        0.983,
        U,
        v
      ]
    })
  }
}
function yatai(g: Stage, x: number, y: number, z: number, n: number, id: number, roof = false) {
  g.push(x, y, z, n > 0 ? -half : half)
  const dark = id === P.fishPool || id === P.citrusIce
  const canvas = dark
    ? navyCotton
    : id === P.watermelon
      ? greenCotton
      : id === P.tuft
        ? silk
        : id === P.luckyCard
          ? orangeCotton
          : redCotton
  const boards = M(2, 0x936136, 0.483, 0.471)
  for (let i of [-1, 1]) {
    for (let k of [-1, 1]) {
      g.cyl(1.531 * i, 1.162, k * 0.911, 0.038, 2.366, boards, 15, 0.007)
      for (let h of [0.572, 1.973, 2.219]) g.cyl(1.531 * i, h, k * 0.911, 0.047, 0.049, twine, 17, 0.008)
      g.rod([1.531 * i, 1.884, 0.918 * k], [1.528 * i, 2.31, 0.228 * k], 0.026, chocolate, 10)
    }
    g.box(0, 2.284, i * 0.911, 3.187, 0.084, 0.072, walnut, 0.013)
    g.box(i * 1.531, 2.284, 0, 0.077, 0.078, 2.32, walnut, 0.012)
    g.box(i * 1.512, 1.038, -0.39, 0.026, 2.066, 1.068, canvas, 0.008)
    g.box(i * 1.537, 1.994, 0.351, 0.031, 0.477, 1.289, canvas, 0.008)
    g.box(1.54 * i, 0.394, 0.63, 0.039, 0.747, 0.73, canvas, 0.009)
    chochin(g, i * 1.531, 1.472, 1.113, 0.601, dark ? 1 : 0, -i * 0.467, 0.926)
    g.cyl(i * 1.53, 1.998, 1.113, 0.011, 0.689, gun, 9)
    g.light(1.419 * i, 1.511, 1.295, dark ? 0xff6140 : lightGold, 0.531, [0.117, 0.191, 0.114])
    g.glow(1.503 * i, 1.533, 1.124, dark ? redGlow : lightGold, 0.473, 0.36)
    g.cyl(i * 0.921, 2.082, 0.018, 0.006, 0.438, ink)
    g.cyl(i * 0.921, 1.963, 0.018, 0.045, 0.11, brass, 20)
    g.ball(i * 0.921, 1.842, 0.018, 0.071, 0.097, 0.071, clearLamp, 22, 10)
    g.lathe(
      i * 0.921,
      1.893,
      0.018,
      [
        [0.211, 0],
        [0.211, 0.021],
        [0.069, 0.058],
        [0.043, 0.101]
      ],
      green,
      22
    )
    g.glow(i * 0.921, 1.835, 0.089, lightGold, 0.47, 0.431)
    g.light(i * 0.921, 1.753, 0.108, 0xffc783, 0.967, 0.098)
  }
  g.box(0, 0.419, 0.721, 3.021, 0.743, 0.556, canvas, 0.016)
  g.box(0, 0.122, 0.718, 3.027, 0.037, 0.56, silk, 0.006)
  g.box(0, 0.797, 0.72, 3.107, 0.082, 0.648, boards, 0.012)
  g.box(0, 0.851, 0.72, 3.132, 0.042, 0.668, plankWall, 0.011)
  g.box(0, 0.856, 1.041, 3.154, 0.035, 0.021, mahoganyTrim, 0.008)
  for (let i = 0; i < 5; i++) g.box((i - 2) * 0.591, 1.115, -0.93, 0.588, 2.214, 0.038, navyCotton, 0.006)
  const roofY = 2.394
  g.box(0, 2.321, 0, 3.301, 0.124, 2.358, canvas, 0.028)
  for (let n = 0; n < 7; n++) {
    g.box((n - 3) * 0.466, 2.381, 0, 0.464, 0.026, 2.346, canvas, 0.009)
    g.box((n - 3.49) * 0.466, 2.39, 0, 0.01, 0.013, 2.346, twine, 0.003)
  }
  g.box(0, 2.37, 1.194, 3.29, 0.034, 0.073, brassOld, 0.007)
  noren(g, id, 2.352, 3.271, 1.168)
  if (!roof) {
    g.block(0, 0.049, 3.17, 2.044, 2.411)
    if (id === P.fishPool) carnivalPond(g)
    if (id === P.strawberry) appleStand(g)
    if (id === P.tuft) for (let i = 0; i < 3; i++) candy(g, (i - 1) * 0.931, 0.718, 5)
    if (id === P.watermelon) shopWoman(g)
  } else {
    g.block(0, 0, 3.271, 2.347, roofY, -0.01, 'climb')
    g.floor(0, 0, 3.298, 2.352, roofY, 'wood')
    for (let i = 0; i < 3; i++) sodaCase(g, (i - 1) * 0.971, 0, -0.257, 1, true)
    if (id === P.faceMask) {
      for (let i = -3; i <= 3; i++)
        for (let j of [0, 1]) {
          g.actor(
            'stall' + (i + 3 + 7 * j),
            i % 3 === 0 ? 'foxRed' : 'foxCream',
            0.336 * i,
            1.077 + 0.344 * j,
            -0.427,
            i * 0.09,
            0.056 * sin(i * 4),
            0.162 * cos(i)
          )
        }
    }
  }
  g.light(0, 2.074, 1.925, 0xffce8f, 0.773, [0.474, 0.277, 0.253])
  g.pop()
}
function causeway(g: Stage, x: number, y: number, z: number, w: number, d: number) {
  g.push(x, y, z)
  g.floor(0, 0, w, d, 0, 'wet')
  g.box(0, -1.329, 0, w - 0.119, 2.491, d - 0.074, mortar, 0.039)
  g.box(0, -0.122, 0, w - 0.033, 0.14, d - 0.012, shade, 0.027)
  const nx = ceil((w - 0.667) / 1.071),
    ny = ceil(d / 1.283)
  const r = rand(7311),
    dx = (w - 0.666) / nx,
    dy = d / ny
  const a = [dryFloor, M(20, 0x978d94, 2.716, 0.376, 0.217, 0, 1), M(20, 0x999191, 2.73, 0.311, 0.173, 0, 1)]
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const xx = (i + 0.5 - nx / 2) * dx,
        zz = (j + 0.5 - ny / 2) * dy
      g.box(xx, -0.045 + r(-0.002, 0.002), zz, dx - 0.006, 0.091, dy - 0.008, a[(j + i * i) % 3], 0.0097, 3)
    }
  for (let k of [-1, 1]) {
    for (let i = 0; i < ny; i++)
      g.box(k * (w / 2 - 0.166), -0.042, (i + 0.5 - ny / 2) * dy, 0.323, 0.143, dy - 0.006, stone, 0.016)
    if (d > 4) for (let i = 0; i < 9; i++) g.box((i - 4) * w * 0.105, -0.267, d * 0.5, 0.798, 0.246, 0.101, moss, 0.036)
  }
  g.pop()
}

function paperRaft(g: Mesh) {
  for (let n of [-1, 1]) {
    g.box(n * 1.231, -0.191, 0, 0.143, 0.271, 4.047, mahoganyTrim, 0.021)
    g.box(n * 1.327, -0.176, 0, 0.088, 0.342, 4.089, scarlet, 0.011)
    g.box(n * 1.327, -0.027, 0, 0.101, 0.046, 4.094, phos, 0.006)
    for (let j of [-1, 1]) {
      g.cyl(n * 1.257, -0.366, 1.916 * j, 0.077, 1.094, wood, 17, 0.014)
      g.cyl(n * 1.257, 0.193, 1.916 * j, 0.101, 0.071, brass, 17, 0.012)
    }
  }
  for (let i = 0; i < 17; i++)
    g.box(0, -0.048, (i - 8) * 0.241, 2.597, 0.091, 0.234, i % 3 === 0 ? chocolate : plankWall, 0.009)
  for (let n of [-1, 1]) {
    g.box(0, -0.007, n * 1.979, 2.492, 0.026, 0.103, phos, 0.005)
    g.box(0, -0.619, n * 1.051, 2.356, 0.781, 0.743, navyCotton, 0.034)
    g.box(0, -0.732, n * 1.051, 2.368, 0.168, 0.752, silk, 0.009)
  }
}
export function fox(g: Mesh, redFace: boolean) {
  const m = redFace ? scarlet : creamWax
  const accent = redFace ? oldRice : shinyRed
  g.ball(0, 0, 0, 0.111, 0.132, 0.069, m, 27, 17)
  g.ball(0, -0.056, 0.034, 0.069, 0.075, 0.062, m, 24, 14)
  g.ball(0, -0.071, 0.088, 0.027, 0.017, 0.018, ink, 16, 10)
  g.rod([0, -0.077, 0.093], [0, -0.097, 0.079], 0.0031, walnut, 9)
  for (let s of [-1, 1]) {
    g.push(0.049 * s, 0.021, 0.061, 0.17 * s, 0, 0.261 * s)
    g.ball(0, 0, 0, 0.031, 0.011, 0.008, ink, 21, 10)
    g.ball(0.001, 0.029, -0.001, 0.013, 0.008, 0.004, accent)
    g.tube(
      [
        [-0.019 * s, -0.017, 0.0],
        [0, -0.027, 0.006],
        [0.021 * s, -0.021, 0.002],
        [0.032 * s, -0.012, -0.007]
      ],
      0.005,
      accent
    )
    g.pop()
    g.push(0.069 * s, 0.084, -0.011, 0, 0, -s * 0.351)
    g.lathe(
      0,
      0,
      0,
      [
        [0.034, 0.0],
        [0.042, 0.037],
        [0.029, 0.078],
        [0.013, 0.106],
        [0, 0.121]
      ],
      m,
      16
    )
    g.ball(0, 0.054, 0.028, 0.019, 0.039, 0.009, accent, 16, 10)
    g.pop()
    g.tube(
      [
        [0, -0.097, 0.079],
        [0.013 * s, -0.101, 0.072],
        [0.029 * s, -0.097, 0.069],
        [0.034 * s, -0.091, 0.063]
      ],
      0.003,
      ink
    )
    g.rod([0.087 * s, 0.008, -0.032], [0.127 * s, 0.004, -0.068], 0.0047, redCord)
  }
}
export const festivalParts = {
  foxRed(g: Mesh) {
    fox(g, true)
  },
  foxCream(g: Mesh) {
    fox(g, false)
  },
  paperRaft,
  fairLip(g: Mesh) {
    souvenir(g, 0, 0, 0, P.lipstick, 1.17, -0.13)
  },
  fairCart(g: Mesh) {
    souvenir(g, 0, 0, 0, P.redCart, 1.17, -0.13)
  },
  fairPairPhotos(g: Mesh) {
    souvenir(g, -0.089, 0, -0.036, P.redCart, 0.949, -0.204)
    souvenir(g, 0.049, 0.02, 0.016, P.lipstick, 1.038, 0.101)
  }
}
const mx = 4.78,
  roofTop = 2.394
function crossing(g: Stage) {
  const x = mx
  for (let n of [-1, 1]) {
    const end = n < 0
    const z = end ? 16.166 : 16.66
    g.phase(
      end ? '!linked' : 'linked',
      'paperRaft',
      [n * x, 0.073, z],
      0,
      (h) => {
        h.floor(0, 0, 2.636, 4.093, 0, 'wood')
        h.block(0, 0, 2.641, 4.09, 0.206, -0.211, 'climb')
      },
      [0, -3.53, 0]
    )
    const step = end ? 21.947 : 20.23
    const w = end ? 3.898 : 3.071
    g.push(n * x, 0, step)
    for (let v of [-1, 1]) {
      g.cyl(v * 1.242, -0.719, 0.227, 0.142, 3.496, bark, 23)
      g.box(0, 0.619, v * (w * 0.5 - 0.064), 2.489, 0.928, 0.105, plankWall, 0.026)
      g.box(0, 1.064, v * (w * 0.5 - 0.043), 2.537, 0.137, 0.137, phos, 0.014)
      g.box(1.232 * v, 0.623, 0, 0.119, 0.941, w - 0.09, chocolate, 0.021)
    }
    for (let i = 0; i < 11; i++) g.box((i - 5) * 0.229, 1.074, 0, 0.222, 0.113, w, mahoganyTrim, 0.012)
    g.floor(0, 0, 2.519, w, 1.133, 'wood')
    g.block(0, 0, 2.539, w, 2.213, -1.08, 'climb')
    arrow(g, 0, 1.133, n * 0.611, end ? 0 : PI, 0.627)
    g.pop()
    yatai(g, n * x, 0, end ? 25.553 : 24.727, n, end ? P.faceMask : P.citrusIce, true)
    yatai(g, n * x, 0, end ? 28.861 : 28.031, n, end ? P.senbei : P.luckyCard, true)
    for (let v of [-1, 1]) {
      let p = n * x + v * 1.066
      g.box(p, -0.165, 26.867, 0.182, 0.286, 7.247, bark, 0.022)
      for (let j of [24.331, 27.174, 29.193]) g.cyl(p, -1.497, j, 0.136, 3.159, bark, 19, 0.019)
    }
    g.box(n * x, -0.043, 26.664, 2.346, 0.084, 6.943, walnut, 0.016)
    g.box(n * x, roofTop - 0.021, 26.33, 2.331, 0.056, 0.191, navyCotton, 0.013)
    g.box(n * x, roofTop - 0.021, 27.183, 2.331, 0.056, 0.191, navyCotton, 0.013)
    // A frame which used to carry the great paper fish.
    g.cyl(6.471 * n, 3.751, 26.32, 0.141, 13.637, shrineRed, 34, 0.021)
    g.cyl(6.471 * n, 10.14, 26.32, 0.202, 0.592, brassOld, 31, 0.017)
    g.beam([n * 6.473, 7.719, 26.32], [n * 3.937, 10.394, 26.32], 0.169, 0.22, scarlet, 0.021)
    g.box(6.475 * n, 9.939, 26.321, 0.347, 0.088, 0.54, walnut, 0.018)
    chochin(g, 6.471 * n, 8.174, 26.103, 1.531, 1, 0, 1.441)
    g.light(6.031 * n, 8.237, 25.854, redGlow, 2.371, 0.381)
    g.light(x * n, 4.618, 26.389, lightGold, 1.624, [0.341, 0.141, 0.409])
    g.light(x * n, 2.983, 22.981, lightGold, 0.943, 0.437)
    g.box(n * x, roofTop - 0.016, end ? 30.453 : 23.128, 2.344, 0.087, 0.094, phos, 0.011)
  }
  g.light(-4.057, 4.644, 30.306, lightGold, 1.306, 0.136)
  g.light(4.156, 2.216, 22.431, 0xff8b37, 1.424, 0.199)
  g.push(mx, 0, 23.053, PI)
  placard(g, -0.207, 1.422, 0.012, 1.201, 0.466, P.leftPier, 0, 0.273)
  for (let k of [-1, 1]) g.cyl(-0.208 + k * 0.516, 1.744, 0, 0.007, 1.146, twine, 7)
  g.pop()
  for (let j = 0; j < 3; j++)
    for (let k = 0; k < 2; k++) calpis(g, mx - 0.879 + 0.086 * k, 0.874, 23.311 + 0.129 * j, k === 0 ? 1 : 0)
  const h = 10.298
  g.box(0, h + 0.166, 26.32, 14.583, 0.37, 0.411, shrineRed, 0.031)
  g.box(0, h + 0.333, 26.32, 14.713, 0.152, 0.603, eaves, 0.027)
  for (let n of [-1, 1]) {
    g.box(n * 6.05, h - 0.134, 26.32, 1.652, 0.133, 0.344, scarlet, 0.022)
    g.rod([0, h, 26.321], [0, h, 26.32 + n * 0.843], 0.074, brassOld, 21)
    g.box(n * 3.671, roofTop, 26.321, 0.092, 0.043, 1.737, phos, 0.007)
  }
  wire(g, [6.472, 9.641, 26.075], [1.249, 10.161, 26.147], 0.519, 7, 0.612)
  wire(g, [-1.249, 10.161, 26.147], [-6.472, 9.641, 26.075], 0.519, 7, 0.612)
  g.lineset('bannerLine', [0, h, 26.32], -1, 5.48, -0.351, 0.417, 0.73, true)
  arrow(g, x - 0.428, roofTop + 0.024, 26.32, half, 0.583)
  arrow(g, -x, roofTop + 0.024, 27.249, PI, 0.586)
  g.safe(x, 0, 11.322, x, 1.74, 20.96, 1.391, '左岸の橋')
  g.safe(x, 1.133, 20.323, x, 2.911, 25.361, 1.669, '船着き場')
  g.safe(x, roofTop, 25.701, -x, 5.16, 26.321, 1.883, 'みかん氷の屋根')
  g.safe(-x, roofTop, 26.269, -x, 3.597, 31.245, 1.62, 'お面の屋根')
  g.lesson(x, 11.321, 3.24, 2.17, '<kbd>Q</kbd> 写真館を呼んで、橋を戻す', '!linked')
  g.lesson(x, 11.321, 3.24, 2.17, '<kbd>Shift</kbd> 走って <kbd>Space</kbd> 跳ぶ', 'linked')
  g.lesson(x, 18.231, 3.24, 2.74, '<kbd>Space</kbd> よじ登る')
  g.lesson(x, 21.269, 2.79, 2.39, '<kbd>Space</kbd> 長押し　屋根につかまる')
  g.lesson(x, 26.337, 3.15, 2.966, '向かいのお面へ　走って <kbd>Space</kbd> 長押し')
  g.lesson(-x, 26.457, 3.227, 3.337, '<kbd>Shift</kbd> 走りながら <kbd>Ctrl</kbd> くぐる', '!lanternSent')
  g.lesson(-x, 24.75, 3.211, 5.25, '<kbd>Q</kbd> 切って、石段の反対の橋へ', 'lanternSent linked')
  g.lesson(-x, 24.75, 3.211, 5.25, 'お面の先から　黄色い桟橋へ', 'lanternSent !linked')
  g.push(-x, roofTop, 28.562, PI)
  g.block(0, 0, 2.475, 0.19, 1.473, 1.146, 'traverse')
  g.box(0, 1.227, 0, 2.468, 0.147, 0.17, brassOld, 0.016)
  g.box(0, 1.99, 0, 2.389, 1.467, 0.115, redCotton, 0.025)
  for (let s of [-1, 1]) {
    g.box(1.167 * s, 1.325, 0, 0.101, 2.673, 0.128, walnut, 0.011)
    g.block(1.167 * s, 0, 0.097, 0.124, 2.676)
    g.print(0, 1.979, 0.061 * s, 2.215, 0.949, P.yakata, s > 0 ? X : left, Y, 0.241)
    g.print(0, 1.409, 0.06 * s, 0.211, 0.211, P.drop, s > 0 ? X : left, Y, 0.379)
    g.light(0, 2.113, 0.597 * s, lightGold, 0.57, 0.212)
  }
  g.pop()
}

function ablution(g: Stage, x: number, y: number, z: number) {
  g.push(x, y, z, PI)
  g.block(0, 0, 2.963, 1.377, 1.141)
  for (let k of [-1, 1]) {
    g.box(k * 1.023, 0.233, 0, 0.348, 0.49, 1.022, moss, 0.022)
    g.box(0, 0.73, k * 0.549, 2.901, 0.583, 0.187, stone, 0.035)
    g.box(k * 1.363, 0.711, 0, 0.188, 0.623, 1.106, stone, 0.032)
    g.box(k * 1.724, 1.71, -0.683, 0.171, 3.424, 0.18, shrineRed, 0.021)
    g.block(k * 1.724, -0.683, 0.179, 0.191, 3.47)
    g.box(0, 3.41 + 0.066 * k, -0.213, 3.824 + 0.25 * k, 0.181, 2.085 + 0.133 * k, k === 1 ? shade : scarlet, 0.034)
    for (let i = 0; i < 3; i++) g.box(0, 3.589, -0.806 + i * 0.638, 4.182, 0.081, 0.072, shade, 0.016)
    g.rod([1.714 * k, 2.781, -0.689], [1.714 * k, 3.348, 0.576], 0.057, burnt)
    g.rod([1.714 * k, 2.571, -0.689], [0.83 * k, 3.348, -0.679], 0.057, burnt)
    g.rod([1.871 * k, 3.401, -0.103], [1.871 * k, 2.77, -0.103], 0.012, ink)
    chochin(g, 1.871 * k, 2.397, -0.103, 1.24, 2, 0, 1.27)
    g.light(k * 1.667, 2.346, 0.079, lightGold, 1.221, 0.196)
  }
  g.box(0, 0.584, 0, 2.787, 0.286, 1.173, moss, 0.033)
  g.box(0, 0.803, 0, 2.586, 0.228, 0.949, fountain, 0.034)
  g.push(0, 3.19, 0.686)
  shimenawa(g, 3.792, 0.18)
  g.pop()
  placard(g, 0, 2.539, -0.652, 1.574, 0.579, P.starNight, 0, 0.43)
  g.light(0.274, 1.953, -0.279, 0xffdbac, 0.861, 0.177)
  g.item('boatBasin', 0, 1.074, 0.249, 0.475, 2.33)
  for (let i = 0; i < 7; i++) {
    let u = (i - 3) * 0.32
    g.cyl(u, 0.919, -0.247, 0.054, 0.033, shinyRed, 19, 0.007)
    g.cyl(u, 0.942, -0.247, 0.039, 0.026, oldRice, 22, 0.008)
    g.ball(u, 0.968, -0.247, 0.007, 0.017, 0.007, clearLamp, 13, 7)
    if (i % 3 === 0) g.light(u, 1.023, -0.247, lightGold, 0.037, 0.026)
  }
  g.pin('boatClose', -0.487, 1.702, 1.214)
  g.actor('votive', 'boat', 0.019, 0.919, 0.081, -0.14, 0, 0, 1.659)
  g.pin('boatLook', -0.113, 0.924, 0.009)
  g.pin('skyHere', 0.323, 1.413, 1.78)
  g.pin('skyThere', 9.381, 6.313, 5.975)
  g.pop()
}
function pilgrim(g: Stage) {
  const h = roofTop,
    q = h + 1.512
  causeway(g, 0, h, 35.091, 12.344, 3.967)
  g.block(0, 35.091, 12.354, 3.964, 4.342, h - 4.35, 'climb')
  for (let i = 0; i < 8; i++) {
    // Paper faces on what looked like an ordinary red rail on the way in.
    g.actor(
      'crossMask' + i,
      i % 3 === 0 ? 'foxRed' : 'foxCream',
      -2.71 + 1.129 * i,
      h + 0.824,
      33.232,
      PI,
      0,
      0.103 * sin(i * 2),
      1.249
    )
  }
  g.safe(-mx, h, 34.382, 0, 4.741, 39.982, 1.762, '神社の石段')
  for (let k of [-1, 1]) {
    g.box(k * 4.758, h + 0.739, 38.632, 3.128, 1.571, 3.516, moss, 0.082)
    g.block(k * 4.749, 38.642, 3.27, 3.681, 2.32, h - 0.08)
    stoneLight(g, k * 2.841, h, 36.58)
    rails(g, k * 6.039, h, 35.046, 3.86, half, 1.066, 'rail', scarlet)
    rails(g, k * 2.977, h, 33.245, k < 0 ? 1.188 : 5.937, 0, 1.066, 'rail', scarlet)
    stoneLight(g, k * 3.435, q, 41.009)
    rails(g, k * 6.039, q, 43.839, 7.691, half, 1.066, 'rail', scarlet)
    for (let i = 0; i < 5; i++) g.cyl(k * 5.499, q + 1.5, 40.617 + 1.641 * i, 0.082, 3.31, shrineRed, 14)
    wire(g, [k * 5.499, q + 3.106, 40.617], [k * 5.499, q + 3.106, 47.181], 0.311, 10, 0.933, 2)
    g.light(k * 5.379, q + 2.103, 44.103, lightGold, 3.46, [0.292, 0.173, 0.963])
    stoneLight(g, k * 3.567, q, 45.47, false, 1.167)
    g.push(k * 4.683, q + 1.427, 46.047, PI)
    placard(g, 0, 0, 0, 1.243, 0.423, P.seaWall)
    g.box(0, -0.59, -0.083, 0.111, 1.756, 0.126, walnut, 0.012)
    g.block(0, -0.083, 0.151, 0.16, 1.719, -1.37)
    g.item(k < 0 ? 'bellStone' : 'floodStone', 0, 0, 0, 0.357)
    g.pop()
  }
  for (let i = 1; i <= 8; i++) {
    const z = 36.862 + i * 0.393,
      y = h + i * 0.189
    g.box(0, y - 0.168, z, 6.303, 0.336, 0.393, stone, 0.019)
    g.box(0, y - 0.397, z, 6.312, 0.434, 0.395, moss, 0.018)
    g.box(0, y - 0.021, z - 0.158, 6.222, 0.046, 0.038, chocolate, 0.006)
    g.floor(0, z, 6.22, 0.409, y)
    g.block(0, z, 6.22, 0.391, 3.17, y - 3.184, 'climb')
  }
  torii(g, 0, q, 41.692, 1.103)
  causeway(g, 0, q, 43.993, 12.362, 7.617)
  g.block(0, 43.993, 12.342, 7.577, 4.333, q - 4.337, 'climb')
  g.safe(0, q, 42.71, 0, q + 1.389, 45.666, 1.741, '手水舎')
  g.block(0, 47.89, 24.18, 0.27, 12, -2)
  rails(g, 0, q, 47.643, 12.182, 0, 1.108, 'rail', shrineRed)
  ablution(g, 0, q, 45.562)
  g.push(-mx, h, 33.186)
  edge(g, 0, 0, 0, 2.38, 0)
  g.pop()
  arrow(g, -mx, h + 0.019, 33.583, 0, 0.678)
}
export function evening(g: Stage) {
  skyLights(g, -0.48, 0.314, 0.57, 0.353, 0xc4dfff)
  threshold(g, -2.253, 2.261, 3.33, false, plankWall, walnut)
  g.box(0, 3.389, 0.168, 4.911, 0.189, 1.011, shade, 0.031)
  toll(g, -2.24, 0, 1.173, half, P.festivalPhone)
  causeway(g, 0, 0, 6.008, 12.318, 12.044)
  g.safe(0, 0, 1.193, 0, 2.357, 13.048, 1.544, '神社前公衆電話')
  g.pin('gateEye', -0.362, 1.477, 2.331)
  g.pin('fairLook', 0.276, 2.212, 9.461)
  torii(g, 0, 0, 2.569, 0.851)
  for (let k of [-1, 1]) {
    g.block(k * 4.41, 0.056, 4.673, 0.27, 6.673, -1)
    g.box(k * 4.186, 0.518, 0.109, 3.876, 1.096, 0.212, plankWall, 0.021)
    g.box(k * 4.186, 1.111, 0.109, 3.919, 0.112, 0.337, shade, 0.017)
    stoneLight(g, k * 3.407, 0, 1.294, false, 0.874)
    stoneLight(g, k * 1.612, 0, 10.564, false, 0.979)
    rails(g, k * 6.049, 0, 6.031, 11.995, half, 1.033, 'rail', scarlet)
    yatai(g, 3.617 * k, 0, 5.089, k, k > 0 ? P.strawberry : P.tuft)
    yatai(g, 3.619 * k, 0, 8.503, k, k > 0 ? P.watermelon : P.fishPool)
    for (let z of [3.691, 9.667]) {
      g.cyl(4.981 * k, 2.237, z, 0.067, 4.477, walnut, 17)
      g.rod([4.981 * k, 2.897, z], [4.981 * k, 4.381, z], 0.075, blue)
    }
    g.light(2.363 * k, 3.346, 3.69, lightGold, 1.193, 0.311)
    g.light(2.363 * k, 3.301, 9.671, redGlow, 1.439, 0.32)
    g.light(k * 2.014, 2.617, 1.914, redGlow, 1.214, 0.446)
    edge(g, k * mx, 0.015, 11.94, 2.51, PI)
  }
  wire(g, [-4.981, 4.356, 3.691], [4.981, 4.356, 3.691], 0.479, 14, 0.784)
  wire(g, [-4.981, 4.356, 9.667], [4.981, 4.356, 9.667], 0.63, 13, 0.855, 1)
  g.light(0, 3.365, 3.691, lightGold, 1.917, [0.441, 0.159, 0.174])
  g.light(0, 3.039, 9.667, lightGold, 2.244, [0.631, 0.159, 0.174])
  rails(g, 0, 0, 11.928, 6.745, 0, 1.009, 'rail', shrineRed)
  placard(g, 0, 1.141, 11.912, 1.864, 0.686, P.roadClosed, PI)
  arrow(g, 2.354, 0.014, 10.996, -half, 0.609)
  arrow(g, mx, 0.018, 11.393, PI, 0.614)
  g.item('brokenPier', 0, 1.077, 11.877, 0.459, 2.296)
  g.item('fareGames', -3.617 + 1.11, 1.043, 5.22, 0.34, 2.181)
  g.light(0, 1.392, 11.159, lightGold, 0.42, 0.201)
  crossing(g)
  pilgrim(g)
  g.push().detail(1)
  g.grid(288, 309, 64, 59, trace(pool, 12), (u, v) => [(u - 0.5) * 62, -1.987, 54 - 59 * v, 0, 1, 0])
  g.pop()
  bay(g)
  point(g, -16.493, -1.946, 39.261, 11.383, 0.16)
}

const enamelSky = M(1, 0x1ea2c1, 0.336, 0.274, 0.204)
const blueWater = M(1, 0x116478, 0.461, 0.236, 0.474)
const rayYellow = M(1, 0xffcd3c, 0.104, 0.267, 0.113, 0.217)
const hookRing = M(1, 0xfffaad, 0.29, 0.137, 0.22, 0.934)
const chalkMark = M(1, 0xffede4, 0.057, 0.276, 0.092, 0.227)
const fishMetal = M(1, 0xecc175, 0.177, 0.113, 0.794, 0.172)
function modelFish(g: Mesh, index: number) {
  const [kind, mark] = school[index],
    c = [shinyRed, enamelSky, rayYellow][kind]
  toy(g, 0, 0, 0, 0, c, 0.423)
  if (mark === 0) g.ring(-0.011, 0.033, 0.0, 0.011, 0.0033, chalkMark, 27, 9)
  if (mark === 1 || mark === 2) {
    for (let i = 0; i < mark; i++) {
      g.push((i - (mark - 1) * 0.5) * 0.013 - 0.009, 0.011, 0.0, 0, 0, half)
      g.ring(0, 0, 0, 0.021, 0.0036, chalkMark, 24, 9)
      g.pop()
    }
  }
  if (mark === 3) {
    g.ring(-0.011, 0.036, 0.0, 0.017, 0.0034, fishMetal, 33, 12)
    g.ring(-0.011, 0.039, 0.0, 0.017, 0.0014, hookRing, 33, 8)
    g.ball(-0.018, 0.039, 0.017, 0.0038, 0.003, 0.0038, oldRice)
  }
}
export function fishPond(g: Stage) {
  g.push().detail(199)
  g.box(0, -0.062, 1, 2.699, 0.118, 1.789, plankWall, 0.036)
  g.pop()
  g.box(0, 0.013, 0.973, 0.69, 0.039, 0.424, blueWater, 0.024)
  for (let k of [-1, 1]) {
    g.box(0, 0.037, 0.974 + 0.207 * k, 0.734, 0.083, 0.046, mahoganyTrim, 0.011)
    g.box(0.344 * k, 0.033, 0.973, 0.046, 0.082, 0.411, mahoganyTrim, 0.011)
    g.box(0, 0.079, 0.974 + 0.206 * k, 0.721, 0.003, 0.003, brassOld, 0.001)
    g.box(0.346 * k, 0.074, 0.973, 0.005, 0.004, 0.369, brassOld, 0.001)
    g.box(0.248 * k, 0.015, 1.262, 0.078, 0.051, 0.081, chocolate, 0.013)
    g.cyl(0.248 * k, 0.039, 1.261, 0.035, 0.061, shrineRed, 24, 0.009)
    g.cyl(0.248 * k, 0.077, 1.261, 0.026, 0.021, brassOld, 23, 0.007)
    g.cyl(0.248 * k, 0.089, 1.261, 0.019, 0.006, amberLit, 20, 0.0017)
    for (let j = 0; j < 16; j++)
      g.cyl((j - 7.5) * 0.038, 0.079, 0.965 + 0.216 * k, 0.0047, 0.0043, j % 2 ? phos : scarlet, 12)
  }
  // Drifting scales, varnished edges and the three little catch trays.
  const r = rand(16)
  g.push().detail(106)
  for (let i = 0; i < 92; i++) {
    let x = r(-0.331, 0.331),
      z = r(0.78, 1.177)
    g.ring(x, 0.0327, z, r(0.0015, 0.0061), 0.0006, glacier, 11, 5)
  }
  g.pop()
  for (let n = -1; n <= 1; n++) {
    g.box(n * 0.127, 0.028, 1.258, 0.126, 0.056, 0.093, shade, 0.008)
    g.box(n * 0.127, 0.055, 1.258, 0.119, 0.008, 0.087, redCotton, 0.003)
    g.cyl(n * 0.127, 0.061, 1.258, 0.029, 0.004, navyCotton, 32, 0.001)
    g.ring(n * 0.127, 0.064, 1.258, 0.032, 0.0013, brassOld, 37, 7)
  }
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 0.127,
        z = 0.971 + (j - 1) * 0.125
      g.cyl(x, 0.032, z, 0.042, 0.002, glacier, 23)
      g.ring(x, 0.034, z, 0.048, 0.001, brassOld, 32)
    }
  g.push(0.302, 0, 0.568, 0.149)
  g.box(0, 0.009, 0, 0.232, 0.037, 0.136, oldRice, 0.006)
  g.print(0, 0.029, 0, 0.219, 0.111, P.ticketFish, X, back)
  g.pop()
  g.light(-0.432, 0.373, 0.941, 0xffd382, 0.211, 0.15, 0.218)
  g.light(0.359, 0.328, 1.013, 0xf89059, 0.146, 0.104)
  g.light(0, 0.587, 1.306, 0x8accec, 0.161, [0.216, 0.121, 0.107])
}
export const pondParts = {
  ...Object.fromEntries(school.map((_, i) => ['fishModel' + i, (g: Mesh) => modelFish(g, i)])),
  fishPick(g: Mesh) {
    g.ring(0, 0, 0, 0.056, 0.0029, hookRing, 53, 10)
    for (let s of [-1, 1])
      for (let i of [-1, 1]) {
        g.ball(0.04 * s, 0, 0.04 * i, 0.004, 0.002, 0.004, phos, 14, 7)
      }
  },
  magnet(g: Mesh) {
    g.cyl(0, 0, 0, 0.013, 0.018, shinyRed, 26, 0.005)
    g.cyl(0, -0.009, 0, 0.012, 0.004, chrome, 25, 0.001)
    g.cyl(0, 0.009, 0, 0.006, 0.009, brassOld, 24, 0.002)
    g.rod([0, 0.009, 0], [0.124, 0.284, 0.326], 0.00093, twine, 8)
    g.rod([0.116, 0.272, 0.306], [0.651, 0.159, 0.713], 0.0047, walnut, 14)
    g.ball(0.116, 0.276, 0.309, 0.009, 0.01, 0.008, phos)
  }
}
type FishingView = {
  macro?: { values?: number[]; cursor?: number[]; bite?: { ok: boolean; index: number; catch: number }; strike?: number }
  time?: number
}
export function pondMotion(g: Stage, obj: (id: string, m: mat4) => void, opt: FishingView) {
  if (g.id !== 'fishPond') return
  const m = opt.macro || {},
    t = opt.time || 0,
    b = m.bite,
    s = m.strike ?? 1
  const [col, row, count] = m.values || [2, 1, 0]
  const [px, py] = m.cursor || [col, row]
  const dip = smooth(0, 0.213, s) * (1 - smooth(0.24, 0.333, s))
  const lift = smooth(0.218, 0.519, s) * (1 - smooth(0.552, 0.937, s))
  const drag = b?.ok ? smooth(0.449, 0.943, s) : 0
  const sx = (px - 2) * 0.127,
    sz = 0.971 + (py - 1) * 0.125
  if (count < 3) obj('fishPick', pose([sx, 0.042, sz]))
  for (let [id] of school.entries()) {
    const caught = catches.indexOf(id)
    let x = ((id % 5) - 2) * 0.127,
      z = 0.971 + (Math.floor(id / 5) - 1) * 0.125
    let y = 0.039 + 0.002 * sin(t * 3.1 + id * 1.43),
      a = 0.432 * sin(id * 18.27) + 0.162 * sin(id + t)
    const active = b?.index === id && s < 1
    if (caught >= 0 && caught < count) {
      const k = active ? drag : 1
      x = mix(x, (caught - 1) * 0.127, k)
      z = mix(z, 1.258, k)
      y = mix(y, 0.066, k)
      a *= 1 - k
    }
    if (active) {
      y += lift * 0.093
      a += 0.273 * lift
    }
    obj('fishModel' + id, pose([x, y, z], a))
  }
  if (count < 3 || s < 0.98) {
    const x = mix(sx, ((b?.catch || 0) - 1) * 0.127, drag),
      z = mix(sz, 1.258, drag)
    obj('magnet', pose([x, 0.111 - 0.023 * dip + 0.084 * lift + 0.024 * drag, z + 0.003], 0.013 * sin(t * 6.14)))
  }
}
