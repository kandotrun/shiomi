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

import { notches, bumps, bellAt, cutGap, stride } from '../play/proof.ts'
const pine = M(14, [1.39, 0.915, 0.651], 0.35, 0.367)
const handle = M(15, 0xebbb76, 0.233, 0.391)
const polished = M(1, 0xb09355, 0.118, 0.138, 0.721)
const binder = M(2, 0x2e1c13, 0.137, 0.157, 0.536)
const pencil = M(1, 0x765d49, 0.331, 0.612)
const ticket = M(18, 0xffedcd, 0.213, 0.637)
const tinted = M(18, 0xe5e9c9, 0.19, 0.532)
const markInk = M(18, 0x0c674d, 0.19, 0.324)
const markRing = M(18, 0x839d65, 0.217, 0.454)
const blotter = M(11, 0x58170f, 0.184, 0.589)
const iron = M(3, 0x4a5657, 0.293, 0.382, 0.46)
const poolInk = M(2, 0x063029, 0.051, 0.101, 0.11)
const cardinal = M(18, 0x813b31, 0.189, 0.528)
function star(g: Mesh, id: number, m = markInk) {
  // A five-pointed stamp. The same missing corner can appear on opposite handed stars.
  let r = 0.053,
    rng = rand(2171)
  let pt = (t: number, d: number): V3 => [sin((TAU * t) / 5) * d, 0, -cos((TAU * t) / 5) * d]
  for (let j = 0; j < 5; j++) {
    const h = id !== 0 && j === 0 ? 0.571 : 1
    g.quad([0, 0, 0], pt(j + 0.5, r * 0.456), pt(j, r * h), pt(j - 0.5, r * 0.456), m)
  }
  if (id !== 0) {
    const d = notches[id][1]
    const p = pt(d, 1.179 * r)
    g.disc(...p, 0.00474, m, 21)
    g.disc(p[0] + 0.0052, 0.0001, p[2] + 0.001, 0.00181, m, 10)
  }
  // flecks from the pores of the sponge, never a flat printed icon
  for (let i = 0; i < 105; i++) {
    let j = i % 5
    let k = rng(-0.183, 0.183)
    let t = 1 - abs(k) / 0.52
    let p = pt(j + k, rng(0.006, 0.847 * r * t) * (j === 0 && id !== 0 ? 0.433 : 1))
    g.disc(p[0], 0.00015, p[2], rng(0.0003, 0.0009), markRing, 6)
  }
}
function handleStar(g: Mesh, i: number) {
  g.cyl(0, 0.009, 0, 0.056, 0.014, binder, 42, 0.005)
  g.cyl(0, 0.022, 0, 0.055, 0.018, pine, 45, 0.003)
  g.ring(0, 0.027, 0, 0.054, 0.00167, polished, 43)
  g.cyl(0, 0.032, 0, 0.052, 0.004, ticket, 42, 0.001)
  g.push(0, 0.0343, 0, 0, 0, 0, 0.737)
  star(g, i, poolInk)
  g.pop()
}
function imprint(g: Mesh, i: number) {
  g.push(0, 0, 0, 0, 0, 0, 0.879)
  star(g, i)
  g.pop()
}
function seal(g: Mesh) {
  g.cyl(0, 0.006, 0, 0.058, 0.013, poolInk, 44, 0.003)
  g.cyl(0, 0.021, 0, 0.062, 0.024, handle, 47, 0.004)
  g.lathe(
    0,
    0.032,
    0,
    [
      [0.062, 0],
      [0.057, 0.007],
      [0.029, 0.012],
      [0.024, 0.016],
      [0.022, 0.024],
      [0.021, 0.049],
      [0.026, 0.066],
      [0.033, 0.073],
      [0.0335, 0.081],
      [0.028, 0.087],
      [0.021, 0.09],
      [0, 0.091]
    ],
    pine,
    42
  )
  g.ring(0, 0.028, 0, 0.062, 0.002, polished, 45)
  g.cyl(0, 0.124, 0, 0.019, 0.004, polished, 36, 0.002)
  g.cyl(0, 0.126, 0, 0.014, 0.002, poolInk, 28)
}
export function inkTest(g: Stage) {
  const rng = g.rng
  g.push().detail(132).box(0, -0.051, 1, 2.63, 0.096, 2.502, pine, 0.022).pop()
  g.push(-0.333, 0.013, 0.971, 0.087)
  g.box(0, 0, 0, 0.38, 0.034, 0.538, binder, 0.013)
  g.box(0, 0.008, 0, 0.375, 0.033, 0.523, ticket, 0.007)
  g.print(0.01, 0.026, 0, 0.321, 0.481, P.ledger, X, back)
  g.pop()
  g.box(0, 0.009, 1, 0.571, 0.023, 0.464, blotter, 0.013)
  g.box(0.003, 0.022, 0.884, 0.477, 0.021, 0.157, binder, 0.011)
  g.box(0.003, 0.034, 0.884, 0.467, 0.007, 0.147, pine, 0.006)
  for (let i of [-1, 0, 1]) {
    g.disc(0.152 * i, 0.038, 0.881, 0.064, binder, 48)
    g.ring(0.152 * i, 0.039, 0.881, 0.063, 0.00151, polished, 40)
  }
  for (let j of [-1, 1]) {
    g.push(0.112 * j, 0.033, 1.092, j === 1 ? 0.023 : -0.03)
    g.box(0, 0, 0, 0.193, 0.022, 0.206, j < 0 ? tinted : ticket, 0.004)
    g.box(0, 0.013, 0, 0.19, 0.007, 0.209, j < 0 ? tinted : ticket, 0.002)
    for (let sign of [-1, 1]) {
      g.box(0.083 * sign, 0.01671, 0, 0.00097, 0.00033, 0.18, cardinal)
      g.box(0, 0.01671, 0.09 * sign, 0.167, 0.00033, 0.001, cardinal)
    }
    g.print(0, 0.0171, -0.063, 0.123, 0.04, j < 0 ? P.westShop : P.fishTreat, X, back)
    g.ring(0, 0.0171, 0.02, 0.063, 0.00091, pencil, 61, 5)
    if (j < 0) {
      g.push(0, 0.01761, 0.02, (-3 * TAU) / 5, 0, 0, 0.879)
      star(g, 2)
      g.pop()
    }
    g.pop()
  }
  g.push(0.307, 0, 0.988, -0.239)
  g.box(0, 0.024, 0, 0.137, 0.036, 0.185, binder, 0.012)
  g.box(0, 0.043, 0, 0.126, 0.009, 0.174, polished, 0.004)
  g.box(0, 0.048, 0, 0.118, 0.004, 0.165, poolInk, 0.002)
  g.pop()
  g.push(-0.266, 0.019, 1.232, 0.22)
  g.box(0, 0, 0, 0.131, 0.015, 0.187, pine, 0.006)
  g.print(0, 0.0081, 0, 0.127, 0.169, P.stamps, X, back)
  g.pop()
  for (let i = 0; i < 8; i++) {
    let x = -0.261 + rng(-0.026, 0.023),
      z = 0.783 + rng(-0.027, 0.07)
    g.cyl(x, 0.024 + i * 0.003, z, 0.023, 0.005, polished, 34, 0.001)
    g.ring(x, 0.026 + i * 0.003, z, 0.019, 0.001, binder, 26)
  }
  g.light(-0.176, 0.413, 1.188, 0xffdfaa, 0.131, [0.156, 0.047, 0.135])
  g.light(0.282, 0.167, 0.924, 0xb7d9ff, 0.023, 0.089)
}

const chartIvory = M(18, 0xe0dab2, 0.48, 0.675, 0.03)
const dash = M(1, 0xcb8851, 0.026, 0.584, 0.169)
const signalBright = M(1, 0xf44524, 0.04, 0.111, 0.321, 1.282)
const translucent = M(1, 0x44504c, 0.27, 0.277, 0.152)
const drums = M(3, 0xc7b491, 0.122, 0.252, 0.396)
const oxide = M(1, 0x191a1b, 0.321, 0.217, 0.519)
const K = 0.0119 / stride
const startX = -0.155
const laneZ = [0.909, 1.047]
function graph(g: Mesh, east: boolean, m: Material, raw = false) {
  let q = bumps[Number(east)]
  // Pen oscillograph: three chimes with decaying envelopes plus irregular footsteps.
  for (let j = 0; j < 252; j++) {
    const x = j * 0.001263
    const t = x / K
    let n = 0
    for (let [k, b] of q.entries()) {
      let w = t - b
      n += w >= 0 ? (0.62 + 0.31 * cos(k * 4)) * (0.829 + 0.228 * cos(w * 301)) * Math.exp(-32 * w) : 0
    }
    if (east)
      for (let k of bellAt) {
        let d = t - k
        n += d >= 0 ? 1.059 * (0.81 + 0.19 * cos(941 * d)) * Math.exp(-11 * d) : 0
      }
    const val = 0.0027 + 0.0016 * cos(j * 1.183) + 0.00091 * sin(122 * t) + 0.0324 * n
    g.plane(x, 0.001, 0, 0.001066, val * 2, m, X, back)
  }
  if (!raw) g.box(0.009, 0.00093, 0, 0.0012, 0.0013, 0.067, cardinal)
}
function register(g: Stage, x: number, z: number, layer: number) {
  g.push(x, 0.029, z)
  g.box(0, 0, 0, 0.486, 0.054, 0.137, oxidized, 0.012)
  g.box(0, 0.023, 0, 0.444, 0.023, 0.128, iron, 0.006)
  g.box(0, 0.037, 0, 0.427, 0.009, 0.116, chartIvory, 0.003)
  for (let z of [-0.043, 0.043]) {
    g.box(0, 0.04167, z, 0.414, 0.0005, 0.00062, cardinal)
    for (let t = -16; t <= 16; t++) {
      let h = t % 5 === 0 ? 0.013 : 0.007
      g.box(startX + 0.009 + (t + 12) * 0.0119, 0.04184, z - (Math.sign(z) * h) / 2, 0.00073, 0.0007, h, cardinal)
    }
  }
  g.box(0, 0.04173, 0, 0.401, 0.00038, 0.00059, pencil)
  for (let j of [-1, 1]) {
    for (let k of [-1, 1]) g.cyl(j * 0.226, 0.029, 0.054 * k, 0.004, 0.007, polished, 14, 0.001)
    g.push(0.204 * j, 0.041, 0, 0, half)
    g.cyl(0, 0, 0, 0.013, 0.118, drums, 27, 0.002)
    g.cyl(0, 0, 0, 0.015, 0.091, chartIvory, 32, 0.001)
    for (let i of [-1, 1]) g.cyl(0, 0.052 * i, 0, 0.017, 0.011, oxide, 24, 0.002)
    g.pop()
  }
  g.pop()
}
const oxidized = M(3, 0x354240, 0.324, 0.427, 0.647)
export function paperTrace(g: Stage) {
  g.push().detail(142).box(0, -0.043, 1, 1.997, 0.071, 1.822, pine, 0.019).pop()
  g.push(-0.024, -0.004, 1, 0.173)
  g.box(0, 0, 0, 0.68, 0.011, 0.656, tinted, 0.003)
  g.print(0, 0.006, 0, 0.632, 0.628, P.ledger, X, back)
  g.pop()
  g.box(0, 0.013, 1, 0.538, 0.045, 0.517, binder, 0.017)
  g.box(0, 0.031, 1, 0.512, 0.026, 0.514, iron, 0.009)
  for (let i of [0, 1]) register(g, 0, laneZ[i], i)
  g.push(0, 0.046, 0.795)
  g.box(0, 0, 0, 0.215, 0.018, 0.072, polished, 0.005)
  g.print(0, 0.0096, 0, 0.183, 0.063, P.dolbyPrint, X, back)
  g.pop()
  for (let j of [-1, 1]) {
    g.push(0.179 * j, 0.035, 0.793)
    g.cyl(0, 0.023, 0, 0.046, 0.023, polished, 34, 0.002)
    g.cyl(0, 0.033, 0, 0.041, 0.011, oxide, 34, 0.003)
    for (let k = 0; k < 23; k++)
      g.cyl(0.032 * cos((TAU * k) / 23), 0.039, 0.032 * sin((TAU * k) / 23), 0.0028, 0.003, drums, 10)
    g.cyl(0, 0.04, 0, 0.025, 0.006, binder, 29, 0.002)
    g.pop()
  }
  for (let i = 0; i < 2; i++) {
    const x = i === 0 ? -0.103 : 0.103
    g.push(x, 0.044, 1.17)
    g.box(0, 0.003, 0, 0.171, 0.021, 0.083, translucent, 0.007)
    g.box(0, 0.016, 0, 0.166, 0.014, 0.081, drums, 0.005)
    g.print(0, 0.024, 0, 0.151, 0.056, i === 0 ? P.rollW : P.rollE, X, back)
    g.pop()
  }
  g.light(-0.064, 0.369, 0.789, 0xffd398, 0.162, [0.223, 0.076, 0.078])
  g.light(0.263, 0.271, 1.206, 0x67bbd2, 0.034, 0.112)
}
const graphOrigin = (n: number) => startX + n * 0.0119
function stylus(g: Mesh) {
  g.box(0, 0, 0, 0.0016, 0.0013, 0.103, signalBright)
  g.box(0, 0.001, -0.052, 0.012, 0.006, 0.009, polished, 0.002)
}
export const proofParts = {
  seal,
  stylus,
  tip0: (g: Mesh) => handleStar(g, 0),
  tip1: (g: Mesh) => handleStar(g, 1),
  tip2: (g: Mesh) => handleStar(g, 2),
  print0: (g: Mesh) => imprint(g, 0),
  print1: (g: Mesh) => imprint(g, 1),
  print2: (g: Mesh) => imprint(g, 2),
  recordW: (g: Mesh) => graph(g, false, markInk),
  recordE: (g: Mesh) => graph(g, true, markInk),
  recordUpper: (g: Mesh) => graph(g, true, cardinal),
  recordLamp(g: Mesh) {
    g.ring(0, 0, 0, 0.008, 0.002, polished, 23)
    g.cyl(0, 0.001, 0, 0.0065, 0.004, signalBright, 22, 0.001)
  }
}
type Prop = (tag: string, m: mat4) => void
type Proof = { values?: number[]; real?: number[]; clock?: number; spin?: number; played?: number }
export function proofMotion(g: Stage, obj: Prop, opt: { macro?: Proof }) {
  if (g.id !== 'inkTest' && g.id !== 'paperTrace') return
  const m = opt.macro || {},
    v = m.values || [-1, 0],
    real = m.real || v,
    t = m.clock ?? 9
  if (g.id === 'inkTest') {
    const lift = smooth(0.009, 0.139, t) * (1 - smooth(0.242, 0.47, t))
    for (let i = 0; i < 3; i++) {
      obj(
        'tip' + i,
        pose(
          [0.152 * (i - 1), 0.038 + (real[0] === i ? 0.006 + lift * 0.009 : 0), 0.881],
          real[0] === i ? (-TAU * (m.spin ?? 0)) / 5 : 0
        )
      )
    }
    if (real[0] >= 0) {
      if (t > 0.141) obj('print' + real[0], pose([0.112, 0.0507, 1.112], 0.023 - (TAU * (m.spin ?? 0)) / 5))
      if (t < 0.478) {
        const y = 0.194 - 0.157 * smooth(0, 0.162, t) + 0.193 * smooth(0.244, 0.455, t)
        obj(
          'seal',
          pose(
            [
              0.112 + 0.238 * (1 - smooth(0, 0.121, t)) + 0.372 * smooth(0.247, 0.477, t),
              y,
              1.112 + 0.272 * smooth(0.238, 0.491, t)
            ],
            0,
            0.21 * (1 - lift),
            -0.192 * (1 - lift),
            0.81
          )
        )
      }
    }
    return
  }
  obj('recordUpper', pose([graphOrigin(cutGap), 0.0714, laneZ[0]]))
  if (real[0] >= 0) {
    obj(real[0] === 0 ? 'recordW' : 'recordE', pose([graphOrigin(v[1]), 0.0714, laneZ[1]]))
    obj('recordLamp', pose([0.207 * (real[0] * 2 - 1), 0.048, 1.17]))
  }
  if (t <= 2.61) {
    const mark = m.played ?? -1
    for (let i = 0; i < 2; i++)
      if (mark === 5 || (mark === 2 && i === 0) || (i === 1 && (mark === 0 || mark === 1))) {
        let x = graphOrigin(mark === 5 ? -4 : i === 0 ? cutGap : real[1]) + K * (t - 0.04)
        if (x > -0.194 && x < 0.193) obj('stylus', pose([x, 0.076, laneZ[i]]))
      }
  }
}
