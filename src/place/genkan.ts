// The landing in front of the Takase house is also the finish of
// the roof crossing. Measurements here are in the frame of the sill.
// The inner step is only 16 cm above the flagstones.
import { type Mesh, type Material, M, lamp, tint } from '../graphics/mesh.ts'
import {
  type Stage,
  ink,
  bark,
  walnut,
  wood,
  zinc,
  coal,
  cream,
  red,
  gun,
  ivory,
  chrome,
  brass,
  copper,
  rubber,
  green,
  cloth,
  blue,
  bakelite
} from './stage.ts'
import { type V3, PI, TAU, half, X, Y, Z, abs, max, min, sin, cos, smooth, rand, mix } from '../core/math.ts'
import { oldHouseRoof, pantile, gutter } from './tiles.ts'
import { plant, curtain, shojiDoor, bowl } from './house.js'
import { phone, book, photo } from './objects.js'
import { geta } from './tatami.ts'
import { P } from './type.ts'
const frames = M(13, [0.677, 0.475, 0.316], 0.839, 0.426)
const plaster = M(10, [1.245, 1.171, 1.008], 1.454, 0.673)
const pear = M(14, [1.689, 1.22, 0.781], 0.729, 0.611)
const stone = M(9, [1.261, 1.235, 1.162], 1.314, 0.506, 0.068)
const pad = M(9, [1.257, 1.182, 1.11], 0.937, 0.362, 0.131)
const leaves = M(8, [0.482, 0.636, 0.347], 0.733, 0.678)
const grout = M(8, [0.586, 0.655, 0.642], 0.531, 0.597)
const olives = M(3, [0.937, 0.914, 0.869], 0.786, 0.421, 0.387)
const shell = M(2, [0.267, 0.391, 0.543], 0.736, 0.409, 0.232)
const bronze = M(1, [0.341, 0.227, 0.136], 0.253, 0.331, 0.647)
const tin = M(4, [0.453, 0.557, 0.645], 0.631, 0.417, 0.336)
const maple = M(13, [1.54, 1.169, 0.871], 0.261, 0.476)
const camellia = M(17, 0xcc3221, 0.183, 0.739)
const frost = M(16, [1.184, 0.995, 0.732], 0.461, 0.633, 0.022, 0.348)
const light = M(16, [1.249, 1.09, 0.782], 0.483, 0.49, 0.052, 1.852)
const base = 0.041
const hall = 0.192
const doorWidth = 1.072,
  slide = 1.023
export const arrival00 = [0.035, 0.094, 32.6625] as const
function paving(g: Stage) {
  const rng = rand(36721)
  g.push().detail(28)
  for (let i = -4; i <= 4; i++)
    for (let j = 0; j < 8; j++) {
      const x = 0.331 * i,
        z = 0.199 + j * 0.342
      const height = 0.025 - 0.002 * abs(i) + rng(-0.003, 0.001)
      g.push(x, 0, z, rng(-0.011, 0.009))
        .box(0, height - 0.024, 0, 0.325, 0.048, 0.336, tint(pad, 0xffffff, rng(0.744, 1.069)), 0.009)
        .pop()
    }
  // Missing pavement gives way to a broken line of river stones.
  for (const d of [1, -1]) {
    for (let i = 0; i < 15; i++) {
      const x = d * (1.472 + 0.213 * i + rng(-0.026, 0.014)),
        z = rng(1.136, 1.384)
      g.push(x, 0, z, rng(-0.41, 0.39))
      g.ball(
        0,
        -0.048,
        0,
        rng(0.099, 0.157),
        rng(0.074, 0.189),
        rng(0.092, 0.176),
        tint(stone, 0xffffff, rng(0.39, 0.83)),
        13,
        9
      )
      g.pop()
    }
    for (let i = 0; i < 110; i++) {
      const x = d * rng(1.586, 4.741),
        z = rng(0.194, 1.217)
      const r = rng(0.028, 0.121)
      g.ball(
        x,
        0.031,
        z,
        r,
        r * 0.34,
        r * rng(0.417, 1.326),
        tint(i % 5 ? leaves : stone, 0xffffff, rng(0.352, 0.972)),
        9,
        5
      )
      if (i % 3 === 0) {
        const a = rng(-1.341, 1.491),
          h = rng(0.049, 0.237)
        for (let j = 0; j < 4; j++) {
          g.push(x, 0.012, z, a + 1.61 * j, rng(-0.546, 0.574))
          g.grid(3, 6, 0.039, h, leaves, (u, v) => [
            (u - 0.5) * 0.039 * (1 - v * v),
            v * h,
            0.347 * h * v * v + 0.003 * sin(PI * u),
            0.287 * cos(PI * u),
            -0.61 * v,
            1
          ])
          g.pop()
        }
      }
    }
    // Glazed planters across both sides and two narrow stripes of soil.
    for (let i = 0; i < 3; i++)
      plant(g, d * (1.665 + i * 0.436), 0.032, 0.706 + 0.252 * sin(i * 3.912), 0.119 + i * 0.028, 16 + i * 8)
    g.block(d * 2.26, 0.536, 1.431, 1.134, 0.637)
  }
  g.pop()
}
function pines(g: Stage, x: number, z: number, s: number) {
  const rng = rand(x < 0 ? 197 : 719)
  g.block(x, z, 0.568, 0.557, 2.063)
  g.push(x, 0, z, s * 0.119, 0, s * 0.054).detail(21)
  const branch = (p: V3, a: number, h: number, r: number, d: number) => {
    const q: V3 = [p[0] + r * cos(a), p[1] + h, p[2] + r * sin(a)]
    const mid: V3 = [mix(p[0], q[0], 0.417), p[1] + h * 0.693, mix(p[2], q[2], 0.417)]
    const w = (d + 1) ** 2 * 0.0031
    g.tube(
      [
        [...p, w],
        [...mid, w * 0.783],
        [...q, w * 0.451]
      ],
      w,
      bark,
      7 + d * 2
    )
    if (d > 0) {
      branch(q, a + rng(-0.523, 0.761), h * 0.647, r * 0.731, d - 1)
      branch(q, a + rng(1.103, 2.584), h * 0.517, r * 0.895, d - 1)
      if (d > 1) branch(mid, a - 1.877, h * 0.711, r * 0.863, d - 1)
    } else {
      g.push(...q)
      for (let i = 0; i < 17; i++) {
        const b = i * 2.407
        g.push(0.195 * sin(b), rng(-0.087, 0.15), 0.229 * cos(b), b, rng(-1.17, 0.061), rng(-0.846, 0.913))
        g.print(0, 0, 0, rng(0.175, 0.282), rng(0.219, 0.369), P.leaf)
        g.pop()
      }
      g.pop()
    }
  }
  branch([0, 0.013, 0], s * 1.626, 1.159, 0.116, 4)
  for (let i = 0; i < 5; i++) branch([0.043, 0.567 + i * 0.178, s * 0.061], 2.368 * i, 0.233 + i * 0.036, 0.434, 2)
  g.pop()
}
function fence(g: Stage, x: number, d: number) {
  g.push(x, 0, -2.071, d * half).detail(19)
  g.block(0, 0, 10.681, 0.173, 1.207)
  for (let j = -4; j <= 4; j++) {
    const z = j * 1.171
    g.box(z, 0.512, 0, 0.114, 1.071, 0.12, frames, 0.011)
    g.box(z, 1.052, 0, 0.128, 0.062, 0.14, bronze, 0.009)
  }
  for (const y of [0.267, 0.858]) g.box(0, y, 0, 10.613, 0.074, 0.089, bark, 0.006)
  for (let j = -32; j <= 32; j++) g.box(0.162 * j, 0.568, 0.069, 0.14, 1.071 + 0.027 * sin(j * 14.49), 0.026, pear, 0.004)
  g.box(0, 1.112, 0.047, 10.649, 0.076, 0.201, frames, 0.011)
  g.pop()
}
function bell(g: Stage) {
  g.push(-1.345, 1.238, 0.077).detail(93)
  g.box(0, 0, 0, 0.151, 0.216, 0.072, bakelite, 0.021)
  g.box(0, 0.003, 0.035, 0.133, 0.204, 0.013, ivory, 0.013)
  for (let i = -3; i <= 3; i++) g.box(0, 0.047 + i * 0.011, 0.042, 0.097, 0.006, 0.0035, coal, 0.0016)
  g.box(0, -0.046, 0.044, 0.087, 0.054, 0.013, brass, 0.009)
  g.box(0, -0.046, 0.053, 0.063, 0.033, 0.016, bone, 0.008)
  for (const s of [-1, 1]) g.rod([0, 0.092 * s, 0.041], [0, 0.092 * s, 0.046], 0.0046, gun, 14)
  g.item('bell00', 0, 0, 0.059, 0.123, 2.124)
  g.tube(
    [
      [0, 0.105, 0],
      [0, 0.178, -0.036],
      [0, 0.412, -0.044],
      [0, 0.885, -0.044]
    ],
    0.009,
    coal,
    12
  )
  g.pop()
}
const bone = M(7, [1.356, 1.228, 0.971], 0.167, 0.395)
function canopy(g: Stage) {
  // A shallow lean-to. Keep the entire landing clear, including the
  // slightly off-axis trajectory onto the first square tile.
  g.push().detail(36)
  for (let k of [-1, 1]) {
    const x = k * 1.631
    g.push(x, 0, 1.125)
    g.box(0, 1.203, 0, 0.124, 2.399, 0.122, frames, 0.012)
    g.box(0, 0.211, 0, 0.169, 0.422, 0.172, stone, 0.018)
    g.box(0, 0.423, 0, 0.174, 0.051, 0.176, bronze, 0.009)
    g.box(0, 2.242, 0, 0.231, 0.107, 0.236, pear, 0.011)
    g.beam([0, 1.813, 0], [-k * 0.533, 2.267, 0], 0.074, 0.077, frames)
    g.beam([0, 1.763, 0], [0, 2.411, -0.692], 0.081, 0.092, frames)
    g.block(0, 0, 0.174, 0.172, 2.439)
    g.pop()
  }
  g.box(0, 2.32, 1.119, 3.831, 0.147, 0.14, frames, 0.018)
  g.box(0, 2.541, 0.158, 3.684, 0.178, 0.191, frames, 0.011)
  g.push(0, 2.592, 0.776, 0, 0.192)
  g.box(0, -0.067, 0, 3.96, 0.097, 1.578, pear, 0.01)
  for (let i = -6; i <= 6; i++) g.box(0.313 * i, -0.134, 0, 0.081, 0.082, 1.602, frames, 0.009)
  pantile(g, 3.991, 1.663, tin, true)
  for (let j of [-1, 1]) g.box(j * 1.957, -0.071, 0, 0.103, 0.174, 1.654, bronze, 0.009)
  g.pop()
  g.push(0, 2.393, 1.541)
  gutter(g, 4.015, false)
  g.pop()
  // A canary glass porch lamp beneath the edge of the lean-to.
  g.push(0, 2.373, 0.719).detail(49)
  g.cyl(0, 0.033, 0, 0.123, 0.132, bronze, 38, 0.009)
  g.ball(0, -0.08, 0, 0.135, 0.122, 0.135, light, 44, 25)
  for (let i = -1; i <= 1; i++) g.ring(0, -0.086 + i * 0.042, 0, 0.132 - 0.009 * abs(i), 0.005, bronze, 41, 8)
  g.cyl(0, -0.187, 0, 0.074, 0.036, brass, 37, 0.006)
  for (let i = 0; i < 6; i++) {
    const a = (TAU * i) / 6
    g.rod([0.124 * cos(a), 0.006, 0.124 * sin(a)], [0.122 * cos(a), -0.142, 0.122 * sin(a)], 0.005, bronze, 8)
  }
  g.light(0, -0.149, 0, 0xffc285, 1.881, [0.19, 0.073, 0.19])
  g.glow(0, -0.094, 0, 0xffd594, 0.591, 0.327)
  g.shaft([0, -0.117, 0], [0.148, -2.365, 0], 0.159, 1.116, 0xffcc87, 0.048)
  g.pop()
  g.pop()
}
// The childhood latch carries two fish on a brass pin. Each leaf
// is drawn separately so the silhouettes move with the real shutters.
export function fishLatch(g: Mesh, k: number) {
  const m = k < 0 ? red : shell
  g.push(0, 0, 0, k < 0 ? 0 : PI).detail(132)
  g.ball(0, 0, 0, 0.035, 0.017, 0.006, m, 28, 16)
  for (const s of [-1, 1]) {
    g.push(-0.037, s * 0.007, 0, 0, 0, -s * 0.511)
    g.ball(0, 0, 0, 0.019, 0.008, 0.005, m, 19, 13)
    g.pop()
    g.ball(0.019, 0.004, 0.004 * s, 0.0044, 0.0044, 0.0028, ivory, 14, 10)
    g.ball(0.02, 0.004, 0.0062 * s, 0.0024, 0.0024, 0.0011, black, 13, 8)
    g.ball(-0.003, -0.008, 0.005 * s, 0.011, 0.006, 0.0022, brass, 17, 8)
    g.rod([0.034, -0.003, 0.0], [0.04, -0.003, 0], 0.0022, cream, 10)
  }
  for (let i = -2; i <= 2; i++)
    g.push(-0.004 + i * 0.004, 0.016, 0, 0, 0, 0.521)
      .ball(0, 0, 0, 0.002, 0.005, 0.0027, brass, 11, 7)
      .pop()
  g.pop()
}
const black = M(1, 0x201712, 0.073, 0.347)
const piv = M(1, [0.977, 0.757, 0.462], 0.122, 0.238, 0.651)
export function catchGlass(g: Mesh, k: number) {
  const w = doorWidth
  g.push().detail(48)
  g.box(0, 1.066, -0.02, w - 0.073, 2.083, 0.027, frames, 0.004)
  g.box(0, 1.231, 0, w - 0.122, 1.532, 0.033, frost, 0.006)
  // Thick fluted panels stop just short of the wooden rails.
  for (let j = -3; j <= 3; j++) g.box(0.127 * j, 1.237, 0.019, 0.009, 1.49, 0.009, pear, 0.002)
  for (let j = 0; j < 5; j++) g.box(0, 0.534 + 0.353 * j, 0.024, w - 0.081, 0.021, 0.027, frames, 0.004)
  for (let d of [-1, 1]) {
    g.box(d * (w / 2 - 0.039), 1.066, 0.005, 0.078, 2.116, 0.073, frames, 0.007)
    g.box(d * (w / 2 - 0.013), 1.066, 0.039, 0.014, 2.103, 0.012, bronze, 0.0028)
    g.box(0, 1.066 + d * 1.018, 0, w, 0.094, 0.071, pear, 0.009)
    g.box(0, 1.066 + d * 0.633, 0.012, w, 0.067, 0.059, frames, 0.004)
  }
  for (let j = -5; j <= 5; j++) g.box(0.084 * j, 0.246, 0.004, 0.081, 0.304, 0.029, pear, 0.002)
  const x = -k * (w * 0.5 - 0.039)
  g.box(x, 0.996, 0.046, 0.066, 0.273, 0.018, bronze, 0.005)
  g.box(x, 0.987, 0.055, 0.047, 0.148, 0.007, black, 0.002)
  for (const d of [-1, 1]) {
    g.push(x, 1.002 + d * 0.116, 0.055, 0, half)
      .cyl(0, 0, 0, 0.0049, 0.004, piv, 21, 0.001)
      .pop()
    g.box(x, 0.986 + d * 0.065, 0.068, 0.046, 0.014, 0.027, piv, 0.003)
  }
  g.box(x, 0.986, 0.083, 0.044, 0.134, 0.017, piv, 0.006)
  if (k < 0) {
    g.push(x, 0.974, 0.092, 0, half)
    g.cyl(0, 0, 0, 0.022, 0.011, bronze, 53, 0.002)
    g.cyl(0, 0.007, 0, 0.017, 0.007, piv, 47, 0.002)
    g.ring(0, 0.009, 0, 0.015, 0.0013, chrome, 47, 10)
    g.box(0, 0.011, 0, 0.004, 0.003, 0.022, black, 0.0007)
    g.pop()
  } else g.box(x, 0.986, 0.096, 0.014, 0.096, 0.012, black, 0.003)
  // Interior face is seen only after walking into the house.
  g.push(0, 0, -0.039, PI)
  g.plane(0, 1.23, 0, w - 0.129, 1.531, frost)
  for (let i = -3; i <= 3; i++) g.box(0.127 * i, 1.232, 0.009, 0.016, 1.531, 0.021, bark, 0.003)
  for (let j = 0; j < 5; j++) g.box(0, 0.534 + 0.353 * j, 0.014, w - 0.052, 0.031, 0.029, frames, 0.004)
  g.box(-x, 1.019, 0.018, 0.061, 0.264, 0.031, brass, 0.007)
  g.pop()
  g.push(x + k * 0.077, 1.092 + 0.009 * k, 0.044)
  fishLatch(g, k)
  g.pop().pop()
}
export function genkanSlide(elapsed: number) {
  const r = smooth(0.169, 1.422, elapsed)
  return [
    slide * r - 0.011 * sin(23 * (elapsed - 1.429)) * r * Math.exp(-max(0, elapsed - 1.429) * 9),
    0.016 * smooth(0, 0.212, elapsed) * (1 - smooth(0.379, 1.332, elapsed)),
    0
  ] as V3
}
export const homeParts = { leftLeaf00: (g: Mesh) => catchGlass(g, -1) }
function panels(g: Stage) {
  g.push()
  for (const k of [-1, 1]) {
    g.box(k * 1.138, 1.146, 0, 0.146, 2.291, 0.223, frames, 0.014)
    g.box(k * 1.099, 1.146, 0.121, 0.039, 2.313, 0.029, pear, 0.005)
    g.box(k * 1.139, 0.124, 0.011, 0.189, 0.248, 0.241, stone, 0.023)
    g.box(0, 0.032, 0.055 + 0.119 * k, 2.23, 0.031, 0.042, brass, 0.005)
  }
  g.box(0, 2.186, 0.014, 2.389, 0.111, 0.24, frames, 0.013)
  g.box(0, 2.301, 0, 2.244, 0.219, 0.126, walnut, 0.003)
  for (let i = -9; i <= 9; i++) g.box(i * 0.114, 2.315, 0.071, 0.021, 0.172, 0.026, pear, 0.003)
  g.push(doorWidth / 2, 0, 0)
  catchGlass(g, 1)
  g.block(0, 0, doorWidth, 0.138, 2.166)
  g.pop()
  g.phase('!openHouse00', 'leftLeaf00', [-doorWidth / 2, 0, 0.117], 0, (p) => p.block(0, 0, doorWidth, 0.109, 2.177))
  g.item('lock00', -0.061, 0.992, 0.227, 0.243, 2.18)
  g.pin('keyhole00', -0.04, 0.981, 0.219)
  g.pin('smallHand00', 0.783, 1.231, 0.121)
  g.actor('handprint00', 'handPane00', 0.838, 1.234, 0.137, 0, 0, -0.241)
  g.actor('adultPrint00', 'handPane00', 0.676, 1.219, 0.137, 0, 0, 0.187, 1.318)
  g.pin('shut00', 0.959, 1.064, 0.253)
  g.inspect('lock00', g.at(-0.231, 1.269, 1.085), [1.39, 1.214, 0.922])
  g.pop()
}
function cabinet(g: Stage) {
  g.push(1.184, base, -1.408, -half)
  g.box(0, 0.401, 0.043, 1.711, 0.732, 0.382, walnut, 0.027)
  g.box(0, 0.78, 0.056, 1.767, 0.059, 0.417, maple, 0.012)
  for (let k of [-1, 1]) {
    g.box(k * 0.409, 0.399, 0.233, 0.81, 0.643, 0.036, frames, 0.008)
    for (let j = -3; j <= 3; j++) g.box(k * 0.409 + 0.105 * j, 0.399, 0.252, 0.097, 0.604, 0.019, pear, 0.004)
    g.box(k * 0.087, 0.416, 0.276, 0.039, 0.153, 0.021, brass, 0.008)
    g.box(k * 0.087, 0.416, 0.286, 0.024, 0.113, 0.008, black, 0.004)
  }
  g.block(0, 0.094, 1.766, 0.433, 0.807)
  plant(g, 0.607, 0.81, 0.074, 0.114, 21, 4)
  bowl(g, -0.152, 0.81, 0.045, 0.087, ivory, true)
  g.push(-0.487, 0.811, 0.055, 0.192)
  phone(g, false, false, false, bakelite)
  g.item('bathCall00', 0, 0.139, 0, 0.186, 2.194)
  g.pin('ear00', 0.112, 0.218, -0.067)
  g.pop()
  g.push(0.207, 0.809, 0.043, -0.173)
  g.push(0, 0.093, 0, 0, -0.184)
  g.box(0, 0, 0, 0.246, 0.19, 0.018, frames, 0.008)
  g.box(0, 0, 0.011, 0.229, 0.169, 0.009, cream, 0.004)
  g.print(0, 0, 0.0165, 0.201, 0.138, P.fairPair)
  g.pop()
  g.beam([0, 0.093, -0.011], [0, 0.003, -0.076], 0.034, 0.009, bark)
  g.item('frame00', 0, 0.106, 0, 0.143, 1.998)
  g.pop().pop()
}

// A parent used this stile as a height chart. The top line sits at
// the same height as the grown player's eyes. Pencil marks, not a UI.
function keepsakes(g: Stage) {
  g.push(-1.059, hall, -2.899, half)
  g.box(0, 1.173, 0, 0.207, 2.393, 0.114, pear, 0.011)
  g.box(0, 1.266, 0.058, 0.186, 0.849, 0.012, maple, 0.003)
  g.print(0, 1.2595, 0.065, 0.172, 0.719, P.growing00)
  for (const k of [-1, 1]) g.rod([0, 1.263 + k * 0.389, 0.064], [0, 1.263 + k * 0.389, 0.067], 0.0041, brass, 13)
  g.item('measure00', 0, 1.197, 0.073, 0.177, 1.969)
  g.pop()
  // Medicine bag and change of clothes from the night shift.
  g.push(-1.073, hall, -3.757, half)
  g.box(0, 1.693, 0, 0.957, 0.173, 0.067, frames, 0.008)
  for (let i = -1; i <= 1; i++) {
    g.rod([i * 0.331, 1.674, 0.03], [i * 0.331, 1.703, 0.108], 0.013, brass, 14)
    g.ball(i * 0.331, 1.703, 0.111, 0.02, 0.02, 0.02, ivory)
  }
  g.tube(
    [
      [-0.09, 1.356, 0.054],
      [-0.041, 1.644, 0.082],
      [-0.018, 1.691, 0.086],
      [0.005, 1.703, 0.086],
      [0.038, 1.669, 0.073],
      [0.163, 1.332, 0.084]
    ],
    0.009,
    cream,
    9
  )
  g.box(0.029, 1.192, 0.063, 0.377, 0.363, 0.179, cloth, 0.051)
  g.box(0.029, 1.181, 0.149, 0.391, 0.173, 0.055, cloth, 0.019)
  g.box(0.029, 1.177, 0.179, 0.056, 0.049, 0.011, blue, 0.003)
  g.box(0.029, 1.177, 0.186, 0.036, 0.015, 0.004, ivory, 0.003)
  g.rod([-0.32, 1.701, 0.077], [-0.33, 1.451, 0.101], 0.003, brass, 8)
  g.box(-0.332, 1.384, 0.102, 0.071, 0.138, 0.017, green, 0.009)
  g.push(-0.332, 1.384, 0.111, 0, 0, half)
  g.print(0, 0, 0, 0.126, 0.033, P.oneDay00)
  g.pop().pop()
  g.push(0.943, hall, -3.933, 0.017)
  g.cyl(0, 0.015, 0, 0.158, 0.024, pear, 37, 0.003)
  g.lathe(
    0,
    0,
    0,
    [
      [0.146, 0.019],
      [0.165, 0.111],
      [0.157, 0.132],
      [0.144, 0.134],
      [0.142, 0.096],
      [0.137, 0.023]
    ],
    maple,
    33
  )
  for (let i = 0; i < 2; i++) g.ring(0, 0.044 + 0.064 * i, 0, 0.151 + 0.013 * i, 0.0042, bronze, 34, 6)
  for (let i = 0; i < 3; i++) g.box(0, 0.079 + 0.038 * i, 0, 0.194, 0.066, 0.201, i === 1 ? blue : cloth, 0.031)
  g.pop()
  g.push(1.073, hall, -3.029, -half)
  g.box(0, 1.151, 0.032, 0.554, 0.067, 0.086, frames, 0.011)
  g.box(0, 1.152, 0.083, 0.583, 0.039, 0.038, brass, 0.006)
  g.grid(72, 32, 0.327, 0.634, cloth, (u, v) => {
    const a = u * 24.51 + v * 1.793,
      h = (1 - v) ** 0.34
    return [
      (u - 0.543) * 0.331,
      0.501 + 0.661 * v + 0.014 * sin(7 * u) * h,
      0.111 + h * (0.021 * sin(a) + 0.009 * cos(4 * a + v)),
      h * (-1.3 * cos(a) + 0.864 * sin(4 * a + v)),
      0.054,
      1
    ]
  })
  for (let i = 0; i < 3; i++) {
    const m = i === 1 ? blue : red
    g.grid(72, 3, 0.33, 0.008, m, (u, v) => {
      const a = 24.51 * u + 0.112 + 0.033 * i
      return [
        (u - 0.543) * 0.331,
        0.545 + 0.016 * i + 0.01 * v + 0.014 * sin(7 * u),
        0.115 + 0.967 * (0.021 * sin(a) + 0.009 * cos(4 * a + 0.082)),
        -1.3 * cos(a) + 0.864 * sin(4 * a + 0.082),
        0.054,
        1
      ]
    })
  }
  g.pop()
  g.push(-1.062, 0.011, -0.664, half)
  for (let i = 0; i < 3; i++) {
    const id = [P.cyclePath, P.lastPier, P.palm][i]
    g.push(0.408 - i * 0.578, 1.673 - i * 0.059, 0.017, 0, 0, i === 2 ? -0.073 : 0.009)
    g.box(0, 0, 0.03, 0.425, 0.315, 0.048, frames, 0.012)
    g.box(0, 0, 0.054, 0.39, 0.276, 0.009, ivory, 0.004)
    g.print(0, 0, 0.061, 0.343, 0.241, id)
    g.pop()
  }
  g.pop()
}

function interior(g: Stage) {
  g.push().detail(36)
  g.floor(0, -1.168, 2.55, 2.458, base, 'hard')
  g.box(0, base - 0.039, -1.151, 2.579, 0.078, 2.388, pad, 0.006)
  for (let j = -4; j <= 4; j++)
    for (let i = 0; i < 8; i++)
      g.box(
        j * 0.279,
        base - 0.014,
        -0.179 - i * 0.293,
        0.275,
        0.031,
        0.289,
        tint(stone, 0xffffff, 0.813 + 0.113 * sin(i * 5.83 + j * 4.33)),
        0.003
      )
  // The hall turns into the bath at the end of the narrow tiled entry.
  g.floor(0, -3.582, 2.618, 2.513, hall, 'wood')
  g.box(0, 0.087, -3.579, 2.626, 0.183, 2.513, frames, 0.011)
  g.box(0, 0.13, -2.342, 2.57, 0.12, 0.129, pear, 0.012)
  for (let i = 0; i < 18; i++)
    g.box(
      0,
      hall - 0.017,
      -2.412 - i * 0.136,
      2.637,
      0.034,
      0.134,
      tint(pear, 0xffffff, 0.918 + 0.046 * sin(1.171 * i)),
      0.003
    )
  for (let k of [-1, 1]) {
    g.push(k * 1.299, 0, -2.381, -k * half)
    g.box(0, 1.379, 0, 4.798, 2.761, 0.125, plaster, 0.019)
    g.box(0, 0.584, 0.065, 4.758, 1.168, 0.029, pear, 0.005)
    for (let j = -4; j <= 4; j++) g.box(0.57 * j, 1.371, 0.08, 0.071, 2.735, 0.087, frames, 0.006)
    for (let y of [0.132, 1.172, 2.236]) g.box(0, y, 0.102, 4.78, 0.088, 0.081, frames, 0.012)
    g.pop()
  }
  g.box(0, 2.669, -2.365, 2.677, 0.083, 4.833, frames, 0.009)
  for (let i = 0; i < 18; i++) g.box(0, 2.619, -i * 0.267 - 0.133, 2.684, 0.021, 0.26, pear, 0.003)
  for (let i = 0; i < 2; i++) {
    g.push(0, 2.541, i ? -3.631 : -1.116)
    g.cyl(0, 0.03, 0, 0.123, 0.089, frames, 36, 0.009)
    g.ball(0, -0.049, 0, 0.119, 0.094, 0.119, i ? frost : light, 33, 19)
    g.light(0, -0.136, 0, i ? 0x9db4a7 : 0xffc573, i ? 0.394 : 1.387, [0.136, 0.119, 0.136])
    g.pop()
  }
  g.push(0, hall, -4.58)
  g.box(0, 1.159, -0.177, 2.696, 2.421, 0.359, plaster, 0.009)
  shojiDoor(g, 1.697, 2.119, M(16, [0.56, 1.017, 1.129], 0.431, 0.395, 0.113, 0.912))
  for (let k of [-1, 1]) g.box(0.921 * k, 1.043, 0.069, 0.157, 2.206, 0.226, frames, 0.019)
  g.box(0, 2.143, 0.091, 2.413, 0.145, 0.231, frames, 0.036)
  g.light(0, 1.312, 0.311, 0x9ac5d3, 0.812, [0.41, 0.783, 0.168])
  g.glow(0, 1.323, 0.166, 0x87cbda, 0.849, 0.278)
  g.shaft([0.013, 1.216, 0.194], [-0.496, 0.501, 3.384], 0.412, 1.238, 0x79aec7, 0.046)
  g.box(0.005, 1.991, 0.161, 0.316, 0.137, 0.026, pear, 0.009)
  g.print(0.005, 1.991, 0.176, 0.29, 0.11, P.bathTag00)
  g.item('bath00', -0.407, 0.99, 0.171, 0.326, 2.041)
  g.pin('steam00', 0, 1.634, 0.23)
  g.actor('throughBath00', 'handPane00', -0.404, 1.312, 0.096, 0, 0, -0.287, 1.511)
  g.actor('throughBathOther00', 'handPane00', 0.321, 1.089, 0.096, 0, 0, 0.301, 1.075)
  g.block(0, 0.074, 2.774, 0.299, 2.447)
  g.pop()
  for (let i = 0; i < 5; i++) {
    g.actor(
      'damp00' + i,
      'foot' + (i % 2),
      -0.084 + 0.176 * (i % 2),
      hall + 0.0014,
      -2.632 - 0.354 * i,
      PI + (i % 2 ? 0.091 : -0.103),
      0,
      0,
      0.598 + 0.041 * cos(2.34 * i)
    )
  }
  keepsakes(g)
  cabinet(g)
  for (let i = 0; i < 2; i++) {
    g.push(-0.731 + 0.263 * i, base, -2.041 + i * 0.165, 0.037 - 0.14 * i)
    for (const k of [-1, 1]) {
      g.push(k * 0.057, 0, k * 0.026, 0.039 * k, 0, 0, i ? 0.718 : 1.214)
      geta(g, i ? red : ink, i ? bark : walnut)
      g.pop()
    }
    g.pop()
  }
  g.item('step00', -0.612, 0.137, -1.846, 0.244, 1.851)
  g.safe(-0.33, base, -1.43, -0.191, 1.332, -4.292, 0.82, '高瀬家の玄関')
  g.pop()
}
type Sash = (g: Stage, x: number, y: number, z: number, w: number, h: number, t: number) => void
export function familyEntrance(g: Stage, blind: Sash) {
  const width = 10.131,
    depth = 5.703,
    top = 3.251,
    b = width * 0.5
  g.push(0, 0, 0).detail(29)
  oldHouseRoof(g, top, width, depth, 1.631, tin, true)
  g.push(0, 0, depth * 0.5)
  const wing = (b + 1.325) * 0.5
  for (let k of [-1, 1]) {
    g.push(k * wing, 0, -depth * 0.5)
    g.box(0, top / 2, 0, b - 1.325, top, depth, plaster, 0.021)
    g.block(0, 0, b - 1.156, depth + 0.125, top + 0.046)
    g.push(0, 0, depth * 0.5)
    for (let j = 0; j < 9; j++)
      g.box(0.002, j * 0.091 + 0.095, 0.018, b - 1.338, 0.088, 0.053, j === 1 ? frames : pear, 0.007)
    g.box(0, 0.097, 0.034, b - 1.202, 0.193, 0.082, stone, 0.009)
    for (let j of [-1, 1]) g.box(1.788 * j, 1.667, 0.061, 0.137, 3.163, 0.158, frames, 0.013)
    g.box(0, 2.929, 0.058, b - 1.219, 0.192, 0.153, frames, 0.016)
    g.pop().pop()
  }
  g.box(0, 2.843, 0, 2.71, 0.816, 0.144, plaster, 0.011)
  g.box(0, 2.929, 0.062, 2.68, 0.192, 0.152, frames, 0.016)
  g.box(0, 1.592, -5.152, 2.748, 3.222, 1.102, plaster, 0.024)
  g.block(0, -5.136, 2.738, 1.142, top + 0.036)
  blind(g, -3.067, 1.697, 0.039, 2.552, 1.347, 0.894)
  g.light(-2.911, 1.696, 0.381, 0xffb073, 1.731, [0.932, 0.587, 0.146])
  g.glow(-3.092, 1.711, 0.192, 0xffc58a, 2.153, 0.422)
  g.pin('window00', -2.912, 1.738, 0.192)
  blind(g, 3.172, 1.546, 0.033, 2.291, 1.347, 0.089)
  for (const k of [-1, 1]) {
    g.push(k * 3.144, 0.861, 0.296)
    g.box(0, 0, 0, 2.776, 0.072, 0.411, frames, 0.006)
    for (let i of [-1, 1]) {
      g.beam([i * 0.919, -0.289, -0.239], [i * 0.919, -0.046, 0.142], 0.066, 0.07, pear)
      g.box(i * 1.296, 0.231, 0.182, 0.045, 0.433, 0.044, bronze, 0.007)
    }
    if (k > 0)
      for (let i = 0; i < 5; i++) plant(g, -1.073 + i * 0.514, 0.041, 0, 0.106 + 0.039 * cos(5.25 * i), 17, i % 2 ? 7 : 0)
    g.box(0, 0.417, 0.182, 2.623, 0.038, 0.047, bronze, 0.009)
    g.block(0, 0, 2.787, 0.412, 1.301)
    g.pop()
  }
  panels(g)
  canopy(g)
  bell(g)
  g.push(1.388, 1.408, 0.068)
  g.box(0, 0, 0, 0.312, 0.139, 0.067, cream, 0.012)
  g.print(0, 0, 0.035, 0.291, 0.128, P.name00, X, Y, 0.19)
  g.pop()
  paving(g)
  g.push(-1.442, 0.014, 0.428)
  g.cyl(0, 0.272, 0, 0.136, 0.484, olives, 23, 0.017)
  g.ring(0, 0.511, 0, 0.139, 0.009, gun, 29, 7)
  g.cyl(0, 0.503, 0, 0.129, 0.014, coal, 29, 0.001)
  for (let k of [-1, 1]) {
    g.push(k * 0.052, 0.492, k * 0.024, k * 0.781, k * 0.121, k * 0.094)
    g.lathe(
      0,
      0,
      0,
      [
        [0.029, -0.031],
        [0.055, 0.167],
        [0.047, 0.198],
        [0.029, 0.286],
        [0.044, 0.376],
        [0.011, 0.401]
      ],
      k > 0 ? camellia : blue,
      23
    )
    g.cyl(0, 0.433, 0, 0.006, 0.211, chrome, 16)
    g.tube(
      Array.from({ length: 24 }, (_, i) => [0.041 * (1 - cos((PI * i) / 23)), 0.519 + 0.041 * sin((PI * i) / 23), 0] as V3),
      0.011,
      k > 0 ? ivory : ruby,
      14
    )
    g.pop()
  }
  g.pop()
  for (let k of [-1, 1]) {
    fence(g, 7.429 * k, k)
    pines(g, k * 5.662, 0.311, k)
    pines(g, k * 6.354, -4.78, -k)
  }
  interior(g)
  g.pop().pop()
}
const ruby = M(1, 0xba2c19, 0.108, 0.23, 0.097)
