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
import { bench, kitchen, refrigerator, kitchenWindow, sink } from './house.js'
import { mat4, pose, mix } from '../core/math.ts'
import { bay } from './bay.js'
import { facade, earth, brick, plank, sash, tar, canopy, aerial } from './town.js'

const sailor = M(2, 0x19605a, 0.676, 0.302, 0.172)
const baseCoat = M(12, 0xd1be7b, 1.447, 0.594)
const cinnamon = M(14, [1.256, 0.763, 0.51], 1.344, 0.364)
const darkTimber = M(14, [0.341, 0.218, 0.174], 1.114, 0.319)
const pineLight = M(15, [1.37, 1.129, 0.758], 1.569, 0.332)
const birch = M(15, 0xccac74, 1.087, 0.352)
const oil = M(2, 0x2b302d, 0.413, 0.226, 0.273)
const linseed = M(17, 0xd8cd9f, 0.621, 0.704)
const washed = M(1, 0xdbe4ce, 0.503, 0.153, 0.082)
const cupGreen = M(1, 0x1e453e, 0.397, 0.181, 0.438)
const bloodCandy = M(1, 0xc52f1b, 0.082, 0.124, 0.157)
const moonCandy = M(1, 0xead685, 0.096, 0.169, 0.261)
const fallCandy = M(1, 0xec712a, 0.126, 0.134, 0.192)
const shaved = M(1, 0xe6deb7, 0.141, 0.19, 0.56)
const blackCard = M(1, 0x1e181c, 0.111, 0.172, 0.378)
const dotRed = M(1, 0xfd9e36, 0.311, 0.329, 0.137, 0.81)
const gold = M(1, 0xcb8742, 0.241, 0.232, 0.627)
const bone = M(18, 0xe5d0a5, 0.319, 0.541)
const duckEgg = M(3, 0xb7cea9, 0.543, 0.249, 0.274)
const lacquer = M(2, 0xac180e, 0.216, 0.198, 0.114)
const vermilion = M(2, 0xde3c17, 0.314, 0.186, 0.22)
const rawMetal = M(1, 0x91846e, 0.267, 0.382, 0.713)
const sweetLight = M(1, 0xffeaa8, 0.332, 0.249, 0.02, 1.719)
const coralLight = M(1, 0xff6531, 0.216, 0.169, 0.11, 1.432)
const barrel = M(1, 0x256673, 0.266, 0.167, 0.433)
const tileSea = M(16, 0x63a197, 1.313, 0.211)
const oldPink = M(17, 0xa25750, 2.632, 0.373)
const linoleum = M(20, 0xf2e6ce, 2.21, 0.339, 0.05)
const oldWall = M(9, 0xa3917b, 2.03, 0.56)
const foil = M(1, 0x8b796e, 0.287, 0.091, 0.749)
const greyGlass = M(1, 0x344d57, 0.339, 0.12, 0.514)
const starch = M(12, 0xeae4c7, 0.39, 0.189)
function shopStep(g: Mesh) {
  // Worn through to the bare wood on the front lip. One flat roller.
  g.box(0, 0.262, 0, 0.438, 0.061, 0.282, cinnamon, 0.024)
  g.box(0, 0.266, 0, 0.431, 0.056, 0.286, lacquer, 0.016)
  g.box(0, 0.29, 0, 0.444, 0.038, 0.287, vermilion, 0.012)
  g.box(0, 0.209, 0, 0.424, 0.113, 0.254, lacquer, 0.018)
  g.box(0, 0.191, 0, 0.397, 0.012, 0.262, oldPink, 0.003)
  g.box(0, 0.224, 0.126, 0.194, 0.061, 0.009, linseed, 0.004)
  g.print(0, 0.223, 0.131, 0.188, 0.06, P.woodenHen)
  g.print(0, 0.311, 0, 0.219, 0.121, P.woodenHen, X, back, 0.084)
  for (let s of [-1, 1]) {
    g.box(s * 0.183, 0.165, 0, 0.042, 0.204, 0.242, lacquer, 0.013)
    g.box(s * 0.183, 0.093, 0, 0.052, 0.033, 0.247, cinnamon, 0.009)
    g.box(s * 0.214, 0.204, 0, 0.009, 0.034, 0.104, blackCard, 0.004)
    for (let j of [-1, 1]) {
      const x = s * 0.184,
        z = 0.089 * j
      g.push(x, 0.039, z, 0, 0, half)
      g.cyl(0, 0, 0, 0.039, 0.044, rubber, 29, 0.006)
      g.cyl(0, 0, 0, 0.026, 0.049, rawMetal, 27, 0.002)
      g.cyl(0, 0, 0, 0.011, 0.063, blackCard, 23, 0.002)
      g.ring(0, s * 0.022, 0, 0.021, 0.002, brass, 25, 7)
      g.pop()
      g.cyl(x, 0.309, 0.123 * j, 0.004, 0.003, gun, 13, 0.001)
    }
  }
  for (let i = 0; i < 13; i++) {
    g.push(0.046 + 0.012 * i, 0.291, 0.143, 0, 0.077, 0.482 * sin(i * 7))
    g.ball(0, 0, 0, 0.003 + 0.006 * abs(sin(i)), 0.0025, 0.0017, birch, 9, 6)
    g.pop()
  }
}
function bluelace(g: Mesh, x: number, y: number, z: number, w: number, d: number) {
  const sx = ceil(w / 0.318),
    sz = ceil(d / 0.318)
  for (let i = 0; i < sx; i++)
    for (let j = 0; j < sz; j++) {
      g.print(x + w * ((i + 0.5) / sx - 0.5), y, z + d * ((j + 0.5) / sz - 0.5), w / sx, d / sz, P.creamPeony, X, back)
    }
}
function homeMemo(g: Stage) {
  g.push(2.821, 1.906, 2.449, -half)
  // The envelope is invisible at six years old. As an adult the writer is tall enough.
  g.box(0, 0.245, 0, 1.084, 0.049, 0.344, walnut, 0.011)
  g.box(0, 0.274, -0.031, 1.04, 0.011, 0.386, wood, 0.004)
  bluelace(g, 0, 0.281, 0.026, 1.038, 0.283)
  for (let s of [-1, 1]) {
    g.beam([s * 0.441, -0.019, 0.062], [s * 0.441, 0.229, 0.146], 0.027, 0.03, darkTimber, 0.006)
    g.box(s * 0.441, 0.192, 0.056, 0.041, 0.206, 0.063, walnut, 0.007)
  }
  g.push(-0.182, -0.011, 0.103, -0.067, -0.153)
  g.box(0, 0, 0, 0.321, 0.231, 0.022, cinnamon, 0.013)
  g.box(0, 0, 0.013, 0.309, 0.219, 0.009, bone, 0.003)
  g.print(0, 0, 0.018, 0.292, 0.194, decal(P.lemonStep, 0.333, 0.12))
  g.item('beyond', 0, 0, 0.019, 0.173, 2.3)
  g.pop()
  g.push(0.246, -0.035, 0.119, 0, -0.071, 0.159)
  poster(g, 0, 0, 0, 0.256, 0.111, P.takaShelf)
  g.pop()
  g.light(-0.31, 0.017, 0.334, 0xffc476, 0.062, 0.137)
  for (let i = 0; i < 3; i++) {
    g.push(0.2 + i * 0.112, 0.284, 0.082, 0.31 * i)
    mug(g, 0, 0, 0, 0.043, i === 1 ? cupGreen : washed)
    g.pop()
  }
  g.pop()
  g.pin('tileSound', 0.139, 0.223, 1.303)
  g.pin('bellSound', 1.892, 0.276, 2.465)
  g.pin('tapView', 1.944, 1.272, 2.612)
}
export function eastHome(g: Stage) {
  kitchen(g)
  // Identical carpentry. Different phone cycle and a step mark in the adult's room.
  g.things = g.things.filter((p) => !['step', 'onstep'].includes(p.id))
  for (const f of g.actors) if (f.id === 'step') f.id = 'tinyStool'
  g.item('yellowCart', 0.151, 0.251, 1.296, 0.262, 2.263)
  g.item('bellCart', 1.923, 0.289, 2.41, 0.263, 2.531)
  g.push(-2.848, 1.509, 3.663, half)
  poster(g, 0, 0, 0, 0.335, 0.132, P.clockFrame, -0.033)
  g.pop()
  homeMemo(g)
  g.light(1.937, 0.784, 1.104, 0xffbd8a, 0.156, [0.133, 0.216, 0.148])
}

const labels = [P.kissGold, P.kissRose, P.kissSalt, P.kissBean, P.kissNight, P.kissCloud]
const vivid = [moonCandy, bloodCandy, cupGreen, sailor, oldPink, washed]
const packet = [
  M(18, 0xe6af56, 0.329, 0.441),
  M(18, 0xc92314, 0.322, 0.463),
  M(18, 0x023b4d, 0.176, 0.597),
  M(18, 0x5c8547, 0.197, 0.462),
  M(18, 0x69333d, 0.247, 0.452),
  M(18, 0xe5ddb3, 0.176, 0.571)
]
function boxes(g: Stage, x: number, y: number, z: number, kind: number, n: number, turn = 0.0) {
  g.push(x, y, z, turn).detail(19)
  const r = g.rng
  for (let j = 0; j < n; j++) {
    g.push(r(-0.003, 0.003), 0.034 + j * 0.068, r(-0.004, 0.004), r(-0.033, 0.033))
    g.box(0, 0, 0, 0.138, 0.067, 0.105, packet[kind], 0.004)
    g.box(0, 0.023, 0, 0.141, 0.017, 0.107, packet[kind], 0.002)
    g.print(0, 0, 0.054, 0.133, 0.067, labels[kind])
    if (j === n - 1) g.print(0, 0.03399, 0.001, 0.133, 0.084, labels[kind], X, back)
    g.pop()
  }
  g.pop()
}
function sweets(g: Stage, x: number, y: number, z: number, k: number, n = 5) {
  const a = k % 6
  g.push(x, y, z).detail(18)
  g.cyl(0, 0.014, 0, 0.118, 0.027, greyGlass, 31, 0.007)
  g.ring(0, 0.027, 0, 0.109, 0.008, foil, 31, 7)
  const r = g.rng
  for (let j = 0; j < n; j++)
    for (let i = 0; i < 10; i++) {
      const h = 0.041 + j * 0.035 + r(-0.004, 0.005),
        u = i * 2.3999 + j * 1.277,
        t = i < 7 ? 0.082 : i === 9 ? 0.009 : 0.041
      const color =
        a === 0 || r(0, 1) > 0.337
          ? [moonCandy, bloodCandy, oldRiceTone, sailor, fallCandy, cupGreen][a]
          : vivid[(a + 3) % 6]
      g.push(cos(u) * t, h, sin(u) * t, u, r(-1.3, 1.3), r(-1, 1))
      if (a === 2 || a === 4) g.box(0, 0, 0, 0.041, 0.029, 0.036, color, 0.006)
      else g.ball(0, 0, 0, 0.021, 0.022, 0.022, color, 12, 7)
      g.pop()
    }
  g.actor('glassSugar' + g.actors.length, 'sweetGlass', 0, 0, 0)
  g.cyl(0, 0.256, 0, 0.089, 0.042, greyGlass, 26, 0.009)
  g.cyl(0, 0.279, 0, 0.103, 0.032, k % 2 ? sailor : brass, 31, 0.006)
  g.cyl(0, 0.293, 0, 0.087, 0.022, chrome, 31, 0.005)
  g.cyl(0, 0.308, 0, 0.029, 0.041, oil, 24, 0.009)
  g.ring(0, 0.31, 0, 0.027, 0.003, gold, 22)
  g.push(0, 0.137, 0.119, 0, 0, 0.059 * sin(k * 2.991))
  g.box(0, 0, 0, 0.149, 0.079, 0.004, bone, 0.001)
  g.print(0, 0, 0.0026, 0.143, 0.072, labels[k])
  g.pop()
  g.pop()
}
const oldRiceTone = M(1, 0xbda98d, 0.118, 0.131, 0.144)
function sweetGlass(g: Mesh) {
  const m = M(1, 0x779c8a, 0.9, 0.106, 0.481, 0, 29)
  g.lathe(
    0,
    0,
    0,
    [
      [0.109, 0.022],
      [0.115, 0.03],
      [0.117, 0.05],
      [0.117, 0.186],
      [0.115, 0.205],
      [0.109, 0.218],
      [0.1, 0.225],
      [0.088, 0.235],
      [0.082, 0.244],
      [0.082, 0.269]
    ],
    m,
    39
  )
}
function candyShelf(g: Stage, x: number, z: number, angle: number, n = 11, r = 4, offset = 0) {
  const w = n * 0.161
  g.push(x, 0, z, angle).detail(22)
  g.block(0, 0, w + 0.096, 0.462, 1.981)
  g.box(0, 1, 0, w, 1.944, 0.147, darkTimber, 0.012)
  g.box(0, 0.303, 0, w, 0.593, 0.421, cinnamon, 0.019)
  g.box(0, 0.101, 0.019, w + 0.11, 0.129, 0.418, wood, 0.018)
  for (let j = 0; j < 3; j++) {
    const s = (j - 1) * w * 0.324
    g.box(s, 0.361, 0.213, w * 0.311, 0.397, 0.036, birch, 0.009)
    g.push(s, 0.526, 0.247, 0.0, half).cyl(0, 0, 0, 0.016, 0.051, brass, 15, 0.003).pop()
  }
  for (let s of [-1, 1]) g.box(s * (w / 2 + 0.029), 1.017, 0.019, 0.067, 1.931, 0.411, walnut, 0.012)
  for (let t = 0; t < r; t++) {
    let y = 0.649 + t * 0.321
    g.box(0, y - 0.016, 0.048, w, 0.031, 0.381, birch, 0.006)
    g.box(0, y - 0.019, 0.23, w, 0.062, 0.019, brass, 0.005)
    for (let i = 0; i < n; i++) {
      let c = (t * 2 + offset + Math.floor(i / 4)) % 6
      const loc = (i + 0.5 - n / 2) * 0.161
      if ((i * 7 + t * 19 + offset) % 13 === 0) continue
      boxes(g, loc, y, 0.146, c, 1 + Math.floor(g.rng(0, 3.986)), g.rng(-0.077, 0.077))
    }
  }
  g.box(0, 1.961, 0.023, w + 0.143, 0.069, 0.461, walnut, 0.017)
  if (n > 7) for (let k of [-1, 1]) g.rod([w * 0.467 * k, 0.89, 0.252], [w * 0.467 * k, 1.727, 0.252], 0.011, brass, 9)
  g.pop()
}
function receiptRoll(g: Mesh, x: number, y: number, z: number, n = 1) {
  g.push(x, y, z, 0.0, 0, half, n)
  g.cyl(0, 0, 0, 0.044, 0.079, oldRiceTone, 28, 0.005)
  for (let k of [-1, 1]) {
    g.cyl(0, k * 0.04, 0, 0.017, 0.006, darkTimber, 19, 0.002)
    g.ring(0, k * 0.042, 0, 0.019, 0.003, cinnamon, 24)
  }
  g.pop()
}
function till(g: Stage, x: number, y: number, z: number) {
  g.push(x, y, z, 0.058)
  g.box(0, 0.048, 0, 0.438, 0.092, 0.361, oil, 0.013)
  g.box(0, 0.061, 0.032, 0.453, 0.071, 0.379, starch, 0.011)
  g.box(0, 0.041, 0.123, 0.399, 0.06, 0.283, cinnamon, 0.011)
  g.box(0, 0.065, 0.103, 0.376, 0.013, 0.319, blackCard, 0.003)
  for (let i = -2; i < 3; i++) {
    g.box(0.079 * i, 0.073, 0.179, 0.005, 0.029, 0.139, walnut, 0.002)
    for (let j = 0; j < 1 + ((i + 2) % 3); j++)
      g.cyl(0.079 * i + 0.026, 0.079 + j * 0.0034, 0.228 - 0.011 * j, 0.017, 0.0034, j % 2 ? foil : gold, 22, 0.0012)
  }
  g.box(0, 0.173, -0.018, 0.407, 0.191, 0.294, starch, 0.029)
  g.box(0.044, 0.292, -0.113, 0.282, 0.119, 0.133, starch, 0.013)
  g.box(0.039, 0.292, -0.041, 0.258, 0.092, 0.013, blackCard, 0.004)
  for (let b = 0; b < 3; b++) {
    let i = 0.134 - 0.057 * b
    if (b === 2) {
      g.box(i + 0.014, 0.295, -0.033, 0.004, 0.052, 0.003, greenDigit, 0.001)
      continue
    }
    for (let k of [-1, 1]) {
      g.box(i, 0.295 + k * 0.024, -0.033, 0.027, 0.004, 0.003, greenDigit, 0.001)
      g.box(i - 0.014 * k, 0.295, -0.033, 0.004, 0.049, 0.003, greenDigit, 0.001)
    }
  }
  g.push(0, 0.213, 0.098, 0, 0.593)
  g.box(0, 0, 0, 0.414, 0.07, 0.219, starch, 0.017)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 9; i++) {
      let c = i < 3 || i > 6 ? sailor : oldRiceTone
      const mask = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111][Math.max(0, 7 - 3 * j + (i % 3))]
      const x = (i - 4) * 0.038,
        z = (j - 1.5) * 0.039
      g.push(x, 0.05321, z)
      if (j < 3 && i < 6) {
        const n = i < 3 ? bone : binderInk
        for (let k of [0, 1, 2, 3, 4, 5, 6]) {
          if (!(mask & (1 << k))) continue
          const vertical = k !== 0 && k !== 3 && k !== 6
          let h = vertical ? 0.008 : 0.00127,
            w = vertical ? 0.00147 : 0.0088
          g.box(
            vertical ? (k < 3 ? 0.0045 : -0.0045) : 0,
            0,
            [-0.0087, -0.0043, 0.0043, 0.0087, 0.0043, -0.0043, 0][k],
            w,
            0.00035,
            h,
            n
          )
        }
      } else {
        g.box(0, 0, -0.002, 0.013, 0.00034, 0.00129, bone)
        if (j % 2 === 0) g.box(0, 0, -0.002, 0.00142, 0.00034, 0.009, bone)
        if (j % 3 === 1) g.box(0, 0, 0.003, 0.013, 0.00034, 0.00129, bone)
      }
      g.pop()
      g.box((i - 4) * 0.038, 0.041, (j - 1.5) * 0.039, 0.033, 0.024, 0.033, i === 8 && j > 1 ? bloodCandy : c, 0.005)
    }
  g.pop()
  receiptRoll(g, -0.143, 0.29, -0.061)
  g.box(-0.142, 0.247, 0.011, 0.077, 0.006, 0.116, bone, 0.002)
  g.item('till', 0, 0.28, 0.096, 0.267, 2.143)
  g.pin('coins', 0.046, 0.118, 0.234)
  g.pop()
}
const binderInk = M(1, 0x362820, 0.043, 0.622)
const greenDigit = M(1, 0x8dd98a, 0.131, 0.182, 0.071, 1.441)

function ceilingLamp(g: Stage, x: number, y: number, z: number, s = 1) {
  g.push(x, y, z, 0, 0, 0, s)
  g.cyl(0, -0.294, 0, 0.008, 0.583, oil, 13)
  g.cyl(0, -0.038, 0, 0.093, 0.083, sailor, 24, 0.009)
  g.cyl(0, -0.568, 0, 0.063, 0.113, brass, 23, 0.012)
  g.lathe(
    0,
    0,
    0,
    [
      [0.301, -0.747],
      [0.313, -0.733],
      [0.307, -0.728],
      [0.167, -0.664],
      [0.118, -0.603],
      [0.069, -0.58],
      [0.053, -0.561],
      [0.048, -0.546]
    ],
    sailor,
    39
  )
  g.ring(0, -0.743, 0, 0.308, 0.008, bone, 34)
  g.disc(0, -0.73, 0, 0.299, washed, 38, -1)
  g.ball(0, -0.737, 0, 0.083, 0.076, 0.083, sweetLight, 29, 14)
  g.cyl(0.13, -0.904, 0.007, 0.0018, 0.388, bark, 8)
  g.lathe(
    0.13,
    -1.123,
    0.007,
    [
      [0, 0],
      [0.009, 0.003],
      [0.012, 0.018],
      [0.006, 0.041],
      [0, 0.051]
    ],
    birch,
    16
  )
  g.light(0, -0.888, 0, 0xffc97e, 1.042 * s, 0.179)
  g.glow(0, -0.798, 0, 0xffcf83, 0.376, 0.154)
  g.pop()
}
function westPhone(g: Stage) {
  g.push(-2.984, 0, 2.346, half)
  g.block(0, 0, 1.603, 0.631, 0.913)
  g.box(0, 0.442, 0.003, 1.566, 0.866, 0.551, cinnamon, 0.022)
  g.box(0, 0.841, 0.011, 1.598, 0.089, 0.566, darkTimber, 0.019)
  g.box(0, 0.897, 0.022, 1.631, 0.037, 0.637, wood, 0.006)
  for (let k = 0; k < 3; k++) {
    let x = (k - 1) * 0.513
    g.box(x, 0.379, 0.293, 0.501, 0.559, 0.046, birch, 0.011)
    g.box(x, 0.721, 0.293, 0.501, 0.117, 0.047, cinnamon, 0.006)
    g.rod([x - 0.063, 0.738, 0.323], [x + 0.063, 0.738, 0.323], 0.012, brass, 12)
    g.push(x + 0.193, 0.467, 0.338, 0.0, half)
    g.cyl(0, 0, 0, 0.032, 0.045, oil, 24, 0.006)
    g.pop()
    for (let i = 0; i < 5; i++) g.box(x, 0.175 + 0.032 * i, 0.318, 0.238, 0.006, 0.009, rawMetal, 0.003)
  }
  g.print(0, 0.916, 0.05, 1.567, 0.451, P.summerDot, X, back)
  g.push(0.021, 0.919, 0.134, -0.055)
  phone(g, true, false)
  g.item('kphone', -0.014, 0.169, 0.042, 0.235, 2.293)
  g.pin('underVoice', 0, 0.161, 0.072)
  g.pop()
  g.push(-0.423, 0.923, 0.11, 0.256)
  g.box(0, 0.026, 0, 0.278, 0.048, 0.201, sailor, 0.006)
  g.box(0, 0.031, 0.0, 0.283, 0.031, 0.205, bone, 0.003)
  g.print(0, 0.052, 0, 0.244, 0.143, P.kissCloud, X, back)
  g.pop()
  g.push(0.544, 1.075, -0.094, 0.137, -0.277)
  g.box(0, 0, 0, 0.293, 0.243, 0.023, walnut, 0.012)
  g.box(0, 0, 0.013, 0.284, 0.216, 0.011, bone, 0.004)
  g.print(0, 0, 0.02, 0.273, 0.182, P.counterPhoto)
  g.item('stepPhoto', 0, 0, 0.034, 0.164, 2.34)
  g.pop()
  mug(g, 0.389, 0.92, 0.151, 0.047, washed)
  g.push(0, 1.641, -0.245)
  g.box(0, 0, 0, 0.807, 0.321, 0.044, darkTimber, 0.013)
  g.print(0, 0, 0.024, 0.766, 0.257, decal(P.westShop, 0.413, 0.076))
  g.pop()
  g.light(0.012, 1.456, 0.342, 0xffd19f, 0.241, 0.109)
  g.pop()
  g.pin('redNear', -2.383, 0.231, 2.341)
  g.pin('redFar', -0.279, 0.218, 1.216)
  g.item('redCart', -0.312, 0.219, 1.241, 0.269, 2.08)
  g.item('redStop', -2.318, 0.216, 2.352, 0.282, 2.362)
  g.actor('isobeStep', 'shopStep', -0.311, 0.017, 1.217, -0.236)
}
function breakfast(g: Stage) {
  g.push(3.371, 0, 2.181, -half)
  g.print(0.443, 1.212, 0.039, 2.499, 1.01, P.summerDot)
  g.plane(0.211, 1.091, 0.049, 2.962, 0.932, tileSea)
  bench(g, 0.327, 0, 0.046, 3.018, 7)
  sink(g, 0.73, 0.873, 0.401, 0.833)
  pot(g, -0.449, 0.933, 0.411, 0)
  g.box(-0.553, 0.898, 0.421, 0.716, 0.062, 0.438, sailor, 0.014)
  for (let i = 0; i < 4; i++) bowl(g, 0.045, 0.871 + i * 0.033, 0.482, 0.072, washed)
  mug(g, -0.943, 0.873, 0.459, 0.046, enamel)
  g.cyl(0.571, 0.925, 0.202, 0.038, 0.111, blue)
  g.push(-0.464, 1.317, 0.102)
  g.rod([-0.683, 0, 0], [0.728, 0, 0], 0.011, foil, 12)
  for (let i = 0; i < 6; i++) {
    g.push(-0.53 + 0.212 * i, 0, 0.044, 0.09 * sin(i), -0.071, 0.173 * cos(i * 2))
    g.rod([0, 0, 0], [0, -0.228, 0], 0.011, birch, 12)
    if (i % 2 === 0) {
      g.ball(0, -0.246, 0, 0.067, 0.077, 0.031, shaved, 19, 11)
    } else g.box(0, -0.226, 0.019, 0.091, 0.101, 0.023, birch, 0.011)
    g.push(0, 0, -0.044, 0, 0, half)
    g.ring(0, 0, 0, 0.031, 0.004, gun, 17)
    g.pop()
    g.pop()
  }
  g.pop()
  cupboard(g, -0.017, 1.67, 0.039, 1.924, 0.929, 0.434, walnut, 3)
  g.box(0.003, 1.644, 0.277, 1.793, 0.042, 0.068, cream, 0.008)
  g.box(0.003, 1.619, 0.277, 1.312, 0.016, 0.042, sweetLight, 0.004)
  g.light(0.141, 1.531, 0.377, 0xffe4bb, 0.332, [0.324, 0.037, 0.058])
  for (let n of [-1, 1]) plant(g, 1.491 + n * 0.12, 0.878, 0.278, 0.079, 12)
  g.item('dish', -0.463, 1.03, 0.416, 0.233)
  g.pop()
  refrigerator(g, 1.476, 0.398)
  g.push(2.602, 0, 0.321)
  cupboard(g, 0, 0, -0.26, 1.139, 2.119, 0.51, sailor, 2)
  g.block(0, 0, 1.143, 0.613, 2.187)
  g.pop()
  g.push(1.266, 0, 3.091, 0)
  desk(g, 0, 0.713, 0, 1.323, 0.814, walnut, 0)
  g.box(0, 0.724, 0, 1.317, 0.031, 0.808, linseed, 0.011)
  bluelace(g, 0, 0.7399, 0, 1.304, 0.793)
  for (let k of [-1, 1]) {
    g.push(k * 0.31, 0.742, k * 0.086, k * 1.53)
    bowl(g, 0, 0, 0.087, 0.081, washed, true)
    bowl(g, 0.16, 0.0, 0.031, 0.069, k === 1 ? bloodCandy : oil, true, false)
    mug(g, -0.04, 0, -0.116, 0.043, k === 1 ? cupGreen : blue)
    for (let j of [0, 1])
      g.rod([-0.046, 0.011, 0.219 + 0.016 * j], [0.19, 0.015, 0.219 + 0.016 * j], 0.004, k === 1 ? red : walnut, 7)
    g.pop()
  }
  for (let j of [-1, 1]) chair(g, j * 0.113, 0, j * 0.613, j === 1 ? PI + 0.107 : -0.263, sailor, oldPink)
  g.item('plates', 0.097, 0.813, 0.037, 0.281)
  g.pop()
  plant(g, -2.734, 0.021, 0.756, 0.198, 28)
  g.push(-1.976, 1.622, 0.1, 0.0)
  poster(g, 0.0, 0, 0, 0.439, 0.626, P.summerAd, -0.063)
  g.pop()
}
function openTill(g: Stage) {
  g.push(-1.663, 0, 5.986, 0.093)
  // Seen by a customer on one side, a little shopkeeper on the other.
  g.block(0, 0, 2.606, 0.864, 0.941)
  g.box(0, 0.487, 0, 2.598, 0.837, 0.834, birch, 0.029)
  g.box(0, 0.923, 0, 2.704, 0.074, 0.934, darkTimber, 0.016)
  for (let sign of [-1, 1]) {
    g.push(0, 0.439, sign * 0.411, sign === 1 ? 0 : PI)
    for (let k = -2; k <= 2; k++) {
      g.box(k * 0.512, 0.039, 0.029, 0.496, 0.667, 0.027, sailor, 0.006)
      g.box(k * 0.512, 0.073, 0.047, 0.427, 0.551, 0.018, cinnamon, 0.004)
    }
    g.pop()
    g.box(0, 0.872, sign * 0.446, 2.682, 0.033, 0.037, gold, 0.004)
  }
  g.push(0.543, 0.96, 0, PI)
  till(g, 0, 0, 0)
  g.pop()
  for (let i = 0; i < 4; i++) {
    sweets(g, -1.084 + i * 0.319, 0.962, 0.219, i, 3 + (i % 3))
    boxes(g, -1.074 + i * 0.301, 0.962, -0.169, i + 2, 2 + (i % 2), PI + sin(i) * 0.139)
  }
  g.push(1.051, 0.961, -0.127, -0.117)
  g.box(0, 0.097, 0, 0.275, 0.191, 0.224, oldPink, 0.024)
  g.box(0, 0.173, 0, 0.289, 0.058, 0.236, sailor, 0.011)
  g.box(0, 0.202, 0, 0.236, 0.006, 0.18, washed, 0.002)
  g.cyl(0, 0.214, 0, 0.068, 0.017, brass, 24, 0.005)
  g.cyl(0, 0.226, 0, 0.044, 0.014, darkTimber, 20, 0.004)
  g.print(0, 0.081, -0.113, 0.221, 0.101, P.fishTreat, left, Y)
  g.pop()
  g.item('stampBox', 1.044, 1.174, -0.137, 0.184)
  g.pin('customer', 0.331, 1.146, 0.92)
  g.pop()
}

const storePane = M(1, 0x887154, 0.55, 0.161, 0.416, 0, 11)
function windowGlass(g: Mesh) {
  g.plane(0, 0, 0, 1, 1, storePane)
}
function storeFront(g: Stage) {
  g.push(0, 0, 8.774, PI)
  g.block(0, 0, 7, 0.177)
  g.box(0, 2.742, 0, 6.78, 0.416, 0.219, walnut, 0.009)
  g.box(0, 2.622, 0.127, 6.79, 0.041, 0.056, brass, 0.004)
  g.box(0, 0.045, 0.015, 6.786, 0.09, 0.14, darkTimber, 0.003)
  for (let j = 0; j < 7; j++) {
    let x = (j - 3) * 1.028
    g.box(x, 1.326, 0.012, 0.069, 2.613, 0.126, sailor, 0.005)
    g.box(x, 1.326, 0.073, 0.047, 2.611, 0.061, walnut, 0.008)
    if (j === 6) continue
    x += 0.514
    g.box(x, 2.308, 0.019, 0.951, 0.404, 0.062, M(17, 0xffdc93, 0.971, 0.593, 0.017, 0.716), 0.007)
    for (let i = 1; i < 4; i++) g.box(x - 0.476 + i * 0.238, 2.312, 0.081, 0.022, 0.391, 0.03, birch, 0.003)
    g.box(x, 2.088, 0.037, 1.024, 0.074, 0.117, walnut, 0.006)
    let door = j === 2 || j === 3
    let h = door ? 0.251 : 0.565
    g.box(x, h * 0.5, 0.012, 0.972, h, 0.119, cinnamon, 0.007)
    g.box(x, h, 0.036, 1.024, 0.058, 0.121, walnut, 0.004)
    g.box(x, 1.113, 0.026, 1.018, 0.041, 0.096, walnut, 0.005)
    if (door) {
      let p = x + (j === 2 ? 0.413 : -0.413)
      g.box(p, 1.038, 0.081, 0.044, 0.316, 0.053, walnut, 0.004)
      g.box(p, 1.033, 0.111, 0.034, 0.276, 0.038, brass, 0.005)
      g.rod([p, 0.959, 0.167], [p, 1.111, 0.167], 0.011, rawMetal, 16)
      for (let j of [-1, 1]) g.rod([p, 1.035 + j * 0.076, 0.107], [p, 1.035 + j * 0.076, 0.167], 0.011, rawMetal, 16)
    } else {
      g.box(x, h * 0.486, 0.074, 0.832, h * 0.686, 0.036, darkTimber, 0.003)
      g.box(x, h * 0.486, 0.089, 0.797, h * 0.644, 0.031, birch, 0.006)
    }
    g.actor('glassFront' + j, 'windowGlass', x, (h + 2.064) * 0.5, 0.009, 0, 0, 0, [0.968, 2.068 - h, 1])
  }
  for (let i of [-1, 1]) {
    g.box(3.27 * i, 1.352, 0, 0.336, 2.717, 0.201, cinnamon, 0.009)
    g.box(3.161 * i, 1.352, 0.081, 0.071, 2.717, 0.094, walnut, 0.006)
  }
  // Both signs were made to be read from inside. The delivery card faces the street.
  for (let j of [-1, 1]) g.rod([0.507, 1.918, 0.104], [0.507 + 0.243 * j, 1.676, 0.156], 0.0026, blackCard, 9)
  g.box(0.507, 1.601, 0.156, 0.598, 0.216, 0.011, birch, 0.004)
  g.print(0.507, 1.603, 0.165, 0.579, 0.19, P.greenSpecial)
  poster(g, -2.551, 1.437, 0.111, 0.79, 0.311, P.iceHouse, 0.052)
  g.push(2.141, 0, 0.489, 0.033)
  g.block(0, 0, 1.619, 0.801, 0.921)
  g.box(0, 0.451, 0, 1.606, 0.88, 0.762, sailor, 0.041)
  g.box(0, 0.861, 0, 1.627, 0.109, 0.777, washed, 0.019)
  g.box(0, 0.438, 0.392, 1.473, 0.654, 0.031, baseCoat, 0.038)
  g.box(0, 0.415, 0.408, 1.458, 0.584, 0.023, cupGreen, 0.029)
  g.print(0, 0.419, 0.422, 1.393, 0.558, P.iceHouse)
  for (let k of [-1, 1]) {
    g.box(0.391 * k, 0.912, 0.013, 0.789, 0.029, 0.704, oil, 0.012)
    g.box(0.391 * k, 0.929, 0.008, 0.729, 0.011, 0.66, greyGlass, 0.004)
    g.box(0.051 * k, 0.938, -0.016, 0.04, 0.027, 0.148, rawMetal, 0.006)
  }
  g.item('sodaIce', -0.062, 0.937, 0.167, 0.361)
  g.pop()
  plant(g, -1.445, 0, 0.351, 0.136, 15)
  plant(g, -1.121, 0, 0.269, 0.088, 16)
  g.pop()
}
function lowerTown(g: Stage) {
  g.push(0, 0, 8.886)
  canopy(g, 0, 2.876, 0, 7.088, 1.39, 0, sailor, 14)
  g.box(0, -0.113, 0, 8.461, 0.221, 1.889, earth)
  g.plane(0, -0.209, 4.18, 40.36, 12.326, tar, X, back)
  for (let i of [-1, 1]) {
    g.push(i * 5.139, -0.206, 7.977, PI + i * 0.148)
    g.box(0, 2.818, -1.549, 6.473, 5.772, 3.117, i === 1 ? brick : baseCoat, 0.04)
    for (let k of [-1, 1])
      for (let j of [0, 1]) facade(g, k * 1.653, 1.537 + j * 2.564, 0.068, 2.643, 1.541, 0, j === 0 || k === 1, 3)
    g.box(0, 2.815, 0.124, 6.793, 0.189, 0.699, walnut)
    canopy(g, 0, 2.743, 0.036, 6.174, 1.29, 0, i === 1 ? vermilion : sailor, 16)
    g.box(0, 5.702, -0.284, 6.971, 0.174, 3.019, gun)
    aerial(g, i, 5.921, -0.119)
    g.pop()
    for (let k = 0; k < 5; k++) {
      let x = i * (2.23 + k * 1.096)
      plant(g, x, -0.208, 6.279 + sin(3 * k) * 0.411, 0.171 + 0.139 * abs(cos(k)), 11)
    }
  }
  for (let x = -22; x < 22; x += 1.12) {
    g.box(x, -0.056, 7.615, 1.111, 0.547, 0.679, earth, 0.021)
    g.cyl(x, 0.313, 7.611, 0.024, 0.616, sailor, 17)
    g.ball(x, 0.621, 7.611, 0.043, 0.031, 0.043, brass, 18, 9)
  }
  for (let y of [0.341, 0.558]) g.rod([-22, y, 7.611], [22, y, 7.611], 0.019, sailor, 12)
  for (let i = -2; i <= 2; i++) g.box(i * 4, -0.193, 4.481, 3.069, 0.011, 0.083, baseCoat)
  for (let i = 0; i < 3; i++) {
    let x = i === 0 ? -2.522 : 5.87,
      z = 3.554 + i * 8.91
    g.cyl(x, 3.706, z, 0.091, 7.941, sash, 17)
    g.cyl(x, 0.634, z, 0.101, 1.107, oil, 17)
    for (let k = 0; k < 7; k++) g.cyl(x, 0.196 + k * 0.143, z, 0.103, 0.066, gold, 19)
    g.box(x, 3.9, z, 2.34, 0.097, 0.109, gun)
    for (let k of [-1, 0, 1]) {
      let y = 3.788 - 0.181 * k
      g.tube(
        [
          [-16, y + 0.081, z],
          [-11, y - 0.437, z - 0.246],
          [-6, y - 0.296, z - 0.141],
          [x, y, z],
          [12, y - 0.318, z + 0.189]
        ],
        0.011,
        gun,
        7
      )
    }
  }
  g.light(0.016, 1.497, 1.181, 0xffbd83, 5.936, [1.78, 0.613, 0.331], 1.29)
  g.light(-3.081, 3.867, 2.882, 0xff9947, 10.583, [1.61, 0.889, 0.23], 1.181)
  g.light(0.093, 0.15, 1, 0xff9944, 2.072, 0.047, 0.211, 1)
  g.light(-0.034, 1, -0.095, 0x8aaaca, 0.713, 0.711, 0.193, 1)
  g.glow(0.284, 1.599, 5.23, 0xffb366, 2.41, 2.934, 1)
  g.pop()
}
function collectionBag(g: Stage) {
  // Wrapped parcels right beside the door for the first delivery run.
  g.push(2.433, 0.008, 7.992, PI + 0.124)
  g.block(0, 0, 1, 0.712, 0.613)
  g.box(0, 0.254, 0, 0.97, 0.492, 0.683, darkTimber, 0.013)
  for (let i = 0; i < 5; i++) {
    g.box(0, i * 0.091 + 0.076, 0.352, 0.961, 0.067, 0.023, cinnamon, 0.003)
  }
  g.box(0, 0.521, 0, 0.993, 0.066, 0.709, birch, 0.011)
  for (let i of [-1, 1]) {
    g.push(i * 0.217, 0.555, 0.088, i * 0.132)
    g.box(0, 0.187, 0, 0.342, 0.366, 0.26, i === 1 ? oldRiceTone : linseed, 0.018)
    for (let j of [-1, 1]) {
      g.push(0, 0.365, 0.059 * j, 0, 0.25 * j)
      g.box(0, 0, 0, 0.346, 0.029, 0.136, bone, 0.006)
      g.pop()
      g.tube(
        [
          [-0.086, 0.342, 0.047 * j],
          [-0.064, 0.47, 0.051 * j],
          [0, 0.477, 0.058 * j],
          [0.086, 0.469, 0.053 * j],
          [0.086, 0.341, 0.047 * j]
        ],
        0.004,
        walnut,
        8
      )
      for (let k of [-1, 1]) g.box(0.143 * j, 0.18, 0.134 * k, 0.015, 0.365, 0.009, bark, 0.003)
    }
    if (i === 1) {
      g.print(0, 0.231, 0.135, 0.268, 0.089, P.stockList)
      g.item('deliverySlip', 0, 0.223, 0.139, 0.195, 2.621)
    } else g.print(0, 0.257, 0.135, 0.249, 0.118, P.kissBean)
    g.pop()
  }
  g.pop()
}
export function western(g: Stage) {
  const w = 6.74,
    d = 8.836,
    h = 2.91
  g.floor(0, d * 0.5, w, d, 0, 'vinyl').tag('grocer', 0, d * 0.5, w, d)
  g.plane(0, 0, d * 0.5, w, d, pineLight, X, back)
  g.plane(0, h, d * 0.5, w, d, baseCoat, X, Z)
  g.box(0, -0.261, d * 0.5, w, 0.51, d, walnut)
  for (let i of [-1, 1]) {
    g.push(i * w * 0.5, 0, d * 0.5, -i * half)
    houseWall(g, d, h, 1)
    g.box(0, 2.47, 0.021, d, 0.696, 0.049, baseCoat)
    g.pop()
    g.box(i * 1.521, h - 0.026, d * 0.5, 0.116, 0.071, d, walnut, 0.006)
    g.box(i * 2.467, h - 0.016, d * 0.5, 0.045, 0.047, d, birch, 0.004)
    g.box(i * 3.235, h * 0.5, 3.863, 0.143, h, 0.173, darkTimber, 0.011)
    g.box(i * 3.235, h * 0.5, 6.101, 0.143, h, 0.173, darkTimber, 0.011)
  }
  for (let i = 0; i <= 6; i++) g.box(0, h - 0.073, 0.228 + 1.386 * i, w, 0.107, 0.138, cinnamon, 0.009)
  g.box(0, h - 0.156, 3.867, w, 0.192, 0.184, walnut, 0.008)
  g.box(0, h - 0.156, 6.103, w, 0.192, 0.184, walnut, 0.008)
  threshold(g, -3.37, 3.37, h, false, baseCoat, walnut)
  storeFront(g)
  lowerTown(g)
  g.actor('windClip', 'windClip', 0.412, 2.661, 6.07, 0.13)
  g.actor('windClip2', 'windClip', 1.367, 2.661, 6.067, 0.413, 0, 0, 0.821)
  hatBand(g)
  counterMarks(g)
  breakfast(g)
  westPhone(g)
  candyShelf(g, 3.073, 5.021, -half, 11, 4)
  candyShelf(g, 3.073, 7.058, -half, 10, 4, 3)
  candyShelf(g, -3.037, 4.198, half, 9, 4, 2)
  candyShelf(g, -3.016, 7.36, half, 7, 4, 5)
  collectionBag(g)
  openTill(g)
  for (let i of [-1, 1]) {
    g.push(i * 2.928, 2.474, 4.861, -i * half)
    g.box(0, 0, 0, 1.647, 0.519, 0.026, darkTimber, 0.011)
    g.print(0, 0, 0.014, 1.57, 0.494, i === 1 ? P.westShop : P.iceHouse)
    for (let j of [-1, 1]) g.rod([j * 0.651, 0.259, 0], [j * 0.651, 0.446, 0], 0.008, rawMetal, 9)
    g.pop()
  }
  ceilingLamp(g, 1.391, h, 3.028, 0.946)
  ceilingLamp(g, -1.042, h, 5.987, 0.881)
  ceilingLamp(g, 1.55, h, 7.74, 0.734)
  g.light(-0.791, 1.842, 1.01, 0xffb873, 0.477, [0.33, 0.127, 0.393], 0.435)
  g.light(0.531, 1.121, 5.106, 0xffdcaa, 0.52, [0.429, 0.136, 0.234], 0.317)
}
export const twilightParts = { shopStep, sweetGlass, windowGlass, windClip }

function windClip(g: Mesh) {
  g.cyl(0, -0.067, 0, 0.0021, 0.145, red, 10)
  g.lathe(
    0,
    -0.138,
    0,
    [
      [0.091, -0.086],
      [0.099, -0.072],
      [0.101, -0.051],
      [0.092, -0.024],
      [0.068, 0],
      [0.041, 0.018],
      [0.019, 0.024],
      [0.009, 0.027]
    ],
    washed,
    38
  )
  g.ring(0, -0.223, 0, 0.093, 0.003, bloodCandy, 31)
  for (let i = 0; i < 3; i++) {
    g.push(0, -0.193, 0, (TAU * i) / 3, 0.021)
    g.ball(0, 0.008, 0.1, 0.019, 0.012, 0.005, bloodCandy, 16, 8)
    g.ball(-0.017, 0.012, 0.1, 0.012, 0.019, 0.0045, vermilion, 15, 9)
    g.ball(0.011, 0.011, 0.104, 0.0031, 0.0031, 0.0021, oil, 10)
    for (let j = 0; j < 4; j++)
      g.ball(0.03 + 0.011 * j, 0.008 * sin(j * 1.56), 0.095 - 0.005 * j, 0.004, 0.004, 0.004, cupGreen, 9, 5)
    g.pop()
  }
  g.ball(0, -0.213, 0, 0.022, 0.018, 0.022, brass, 18, 10)
  g.cyl(0, -0.26, 0, 0.0014, 0.138, red, 9)
  g.push(0, -0.471, 0, 0.021, 0, 0.021)
  g.box(0, 0, 0, 0.081, 0.291, 0.0025, washed, 0.001)
  g.print(0, 0, -0.00167, 0.078, 0.289, P.summerDot, left, Y)
  g.print(0, 0, 0.00167, 0.078, 0.289, P.summerDot)
  g.pop()
}
function hatBand(g: Stage) {
  g.push(-2.934, 1.839, 5.347, half, 0.256)
  g.rod([0, 0, -0.391], [0, 0.09, 0.096], 0.017, walnut, 17)
  g.push(0, -0.076, 0, 0, half - 0.217, -0.019)
  g.lathe(
    0,
    0,
    0,
    [
      [0.246, -0.016],
      [0.267, 0.003],
      [0.26, 0.009],
      [0.244, 0.007],
      [0.155, 0.012],
      [0.142, 0.023],
      [0.133, 0.033],
      [0.123, 0.119],
      [0.119, 0.131],
      [0.098, 0.143],
      [0.041, 0.156],
      [0, 0.159]
    ],
    birch,
    51
  )
  for (let i = 0; i < 16; i++) g.ring(0, 0.007, 0, 0.152 + 0.007 * i, 0.0023, oldRiceTone, 41, 5)
  g.cyl(0, 0.053, 0, 0.134, 0.031, bloodCandy, 48, 0.004)
  g.ring(0, 0.037, 0, 0.134, 0.002, bloodCandy, 48)
  for (let k of [0, 1]) {
    g.push(-0.115, 0.052, 0.084, k === 1 ? 0.13 : 0.763, 0, 0.032)
    g.ball(k === 1 ? -0.028 : 0.021, 0, 0.009, 0.044, 0.019, 0.013, vermilion, 14, 9)
    g.pop()
  }
  g.pop()
  g.tube(
    [
      [0.089, -0.015, 0.049],
      [0.101, -0.215, 0],
      [0.025, -0.426, -0.014],
      [-0.061, -0.382, -0.023],
      [-0.112, -0.077, 0.027]
    ],
    0.003,
    linseed,
    9
  )
  g.pop()
}
function counterMarks(g: Stage) {
  g.push(-2.773, 0, 5.098, half)
  g.push(0.421, 1.337, -0.442, 0.023, 0, 0.102)
  poster(g, 0.0, 0, 0.039, 0.316, 0.473, P.tonic)
  g.pop()
  g.pop()
  g.push(-1.747, 0.964, 5.669, 0.126, 0, 0, 0.391)
  g.box(0.391, 0, -0.021, 0.348, 0.002, 0.271, walnut)
  g.box(0.391, 0.004, -0.021, 0.326, 0.007, 0.232, bone, 0.002)
  g.print(0.39, 0.008, 0, 0.271, 0.179, P.phonePair, X, back)
  g.pop()
  for (let n = 0; n < 3; n++) {
    let x = 1.188 + n * 0.064
    g.push(x, 0.744, 3.078, n * 0.017)
    g.cyl(0, 0, 0, 0.016, 0.006, copper, 24, 0.001)
    g.pop()
  }
}
