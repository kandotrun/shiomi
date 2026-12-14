import { M, trace, decal, lamp, type Mesh, type Material, type Profile } from '../graphics/mesh.ts'
import {
  type Stage,
  brass,
  gun,
  walnut,
  wood,
  ink,
  paper,
  cream,
  cloth,
  chrome,
  zinc,
  marine,
  bakelite,
  ivory
} from './stage.ts'
import { PI, TAU, half, sin, cos, X, rand, type V3 } from '../core/math.ts'
import { P } from './type.ts'
import { book, mug, phone, boat } from './objects.js'
import { plant } from './house.js'
import { hill } from './bay.js'
import { skyline, skyLights, facade, rooftop, stucco, tile } from './town.js'
import { pool } from './routes.js'

const up: V3 = [0, 0, -1]
const bond = M(18, 0xfff4db, 0.119, 0.583, 0.073)
const indigo = M(3, 0x19526b, 0.274, 0.34, 0.44)
const rust = M(1, 0x9e301b, 0.138, 0.271, 0.357)
const green = M(1, 0x307257, 0.115, 0.281, 0.312)
const amber = M(1, 0xe58c21, 0.155, 0.233, 0.453)
const tin = M(1, 0xddceaa, 0.162, 0.245, 0.744)
const gold = M(1, 0xd4944d, 0.156, 0.273, 0.631)
const rind = M(18, [1.173, 1.002, 0.307], 0.113, 0.528, 0.064)
const frost = M(-1, 0xbbded6, 1, 0.156, 0.118, 0, 78)
const pearl = M(-1, 0xd0832a, 1, 0.156, 0.147, 0, 79)
const mat = M(17, 0x43332b, 0.118, 0.571, 0.107)
const stain = M(14, 0x645443, 0.398, 0.156, 0.383)
const glimmer = M(-1, 0xc6f1eb, 1, 0.176, 0.34, 0.063)
const inkWall = M(2, [0.382, 0.317, 0.253], 0.491, 0.574, 0.048)
const goldWall = M(2, [1.02, 0.876, 0.635], 0.483, 0.716, 0.044)

function skin(g: Mesh, rings: Profile[], m: Material) {
  g.grid(104, rings.length - 1, 0.201, 0.213, m, (u, v, i, j) => {
    const a = u * TAU,
      lo = rings[Math.max(0, j - 1)],
      hi = rings[Math.min(j + 1, rings.length - 1)]
    const [r, h, l = hi[1] - lo[1], ny = lo[0] - hi[0]] = rings[j]
    return [sin(a) * r, h, cos(a) * r, l * sin(a), ny, l * cos(a), 0.19654 * u, h]
  })
}
// Rolled lip, return bead, narrow waist and asymmetric mould seam.
function glass(g: Mesh) {
  skin(
    g,
    [
      [0, 0.0003, 0, -1],
      [0.023, 0.0003, 0, -1],
      [0.027, 0.00037],
      [0.029, 0.0013],
      [0.031, 0.0041],
      [0.03151, 0.0061],
      [0.0316, 0.0105],
      [0.0313, 0.012],
      [0.0313, 0.014],
      [0.03165, 0.0156],
      [0.03165, 0.0167],
      [0.03123, 0.0174],
      [0.03123, 0.022],
      [0.0308, 0.023],
      [0.03071, 0.024],
      [0.0307, 0.089],
      [0.0308, 0.091],
      [0.0313, 0.093],
      [0.03124, 0.101],
      [0.0305, 0.108],
      [0.0286, 0.114],
      [0.0261, 0.119],
      [0.0232, 0.124],
      [0.0203, 0.129],
      [0.018, 0.134],
      [0.01645, 0.139],
      [0.0152, 0.146],
      [0.0138, 0.16],
      [0.0124, 0.183],
      [0.01244, 0.194],
      [0.0136, 0.195],
      [0.0141, 0.196],
      [0.0141, 0.197],
      [0.0133, 0.198],
      [0.01286, 0.199],
      [0.0132, 0.201],
      [0.01445, 0.20193],
      [0.0151, 0.203],
      [0.01521, 0.207],
      [0.01483, 0.208],
      [0.01364, 0.2085],
      [0.0105, 0.2085],
      [0.00952, 0.207],
      [0.00931, 0.20542],
      [0.00947, 0.196],
      [0.00951, 0.181],
      [0.01054, 0.163],
      [0.01099, 0.146]
    ],
    frost
  )
  for (let a = 0; a <= 1; a++) {
    g.push(0, 0, 0, a * PI + 0.982)
    g.tube(
      [
        [0, 0.004, 0.03107],
        [0, 0.012, 0.03156],
        [0, 0.028, 0.030653],
        [0, 0.089, 0.030713],
        [0, 0.093, 0.03121],
        [0, 0.101, 0.0312],
        [0, 0.11, 0.02973],
        [0, 0.12, 0.02546],
        [0, 0.13, 0.01952],
        [0, 0.134, 0.0179],
        [0, 0.143, 0.01573],
        [0, 0.164, 0.01342],
        [0, 0.19, 0.01248]
      ],
      0.000233,
      frost,
      8
    )
    g.pop()
  }
}
function liquid(g: Mesh, half = false) {
  const h = half ? 0.073 : 0.1775,
    r = half ? 0.02786 : 0.009822
  const shape: Profile[] = [
    [0.0, 0.00693, 0, -1],
    [0.0235, 0.00629],
    [0.026, 0.00741],
    [0.02771, 0.00907],
    [0.02825, 0.0116],
    [0.02825, 0.014],
    [0.028, 0.021],
    [0.02786, 0.026]
  ]
  if (!half)
    shape.push(
      [0.02785, 0.094],
      [0.02805, 0.102],
      [0.02661, 0.111],
      [0.025, 0.115],
      [0.02243, 0.12],
      [0.01716, 0.129],
      [0.01475, 0.135],
      [0.01332, 0.14],
      [0.01137, 0.152],
      [0.01043, 0.165]
    )
  shape.push(
    [r, h - 0.00373, 1, 0],
    [r, h - 0.00037, 1, 0],
    [r - 0.00031, h],
    [r - 0.00074, h - 0.00046],
    [r - 0.00154, h - 0.00091],
    [r - 0.0033, h - 0.00103, 0, 1],
    [0.0, h - 0.001, 0, 1]
  )
  skin(g, shape, M(-1, [Math.sqrt(h), 0.773, 0.312], 1, 0.092, 0.016, 0, 77))
  g.ring(0, h - 0.00021, 0, r - 0.000266, 0.000239, glimmer, 76, 10)
  const pick = rand(half ? 713 : 811)
  for (let i = 0; i < (half ? 76 : 34); i++) {
    const a = TAU * pick(),
      w = 0.000094 + 0.00049 * pick() ** 2,
      d = r - w - 0.000416 - 0.001704 * pick() ** 3
    g.ball(sin(a) * d, h - 0.00079 + 0.000343 * pick(), cos(a) * d, w, 0.79 * w, w, glimmer, 11, 6)
  }
}
function badge(g: Mesh) {
  // Paper follows the actual bottle. A bare strip in the centre remains a
  // sight glass so the level is readable at the end, even in silhouette.
  const wrap = (r: number, h: number, s: number, span: number, m: Material) => {
    g.grid(56, 2, 1, 1, m, (u, v) => {
      let a = (u - 0.5) * span
      return [r * sin(a), h + (v - 0.5) * s, r * cos(a), sin(a), 0, cos(a), u, v]
    })
  }
  wrap(0.03104, 0.04611, 0.043, 0.04621 / 0.0308, decal(P.soda61, 0.46, 0.097))
  for (let k of [-1, 1]) wrap(0.03106, 0.04611 + k * 0.021456, 0.00064, 0.04601 / 0.0308, gold)
  for (let i = 0; i < 67; i++) {
    let a = (TAU * i) / 67
    g.push(0.0314 * sin(a), 0.0097, 0.0314 * cos(a), a)
    g.box(0, 0, 0, 0.000587, 0.00306, 0.000607, glimmer, 0.00028)
    g.pop()
  }
}
function drops(g: Mesh) {
  const pick = rand(461468)
  for (let i = 0; i < 324; i++) {
    let h = 0.0178 + pick() * 0.1717
    let a = TAU * (pick() - 0.5),
      r = 0.03076
    if (h > 0.083 && h < 0.094) r = 0.03083
    if (h > 0.094) r = 0.03129
    if (h > 0.101) r = 0.03129 - (h - 0.101) * 0.133
    if (h > 0.111) r = 0.02993 - (h - 0.111) * 0.558
    if (h > 0.133) r = 0.01767 - (h - 0.133) * 0.231
    if (h > 0.146) r = 0.01499 - (h - 0.146) * 0.068
    if (h > 0.181) r = 0.01238
    if (Math.abs(a) < 0.792 && h > 0.0241 && h < 0.0681) continue
    const sz = 0.000083 + 0.00081 * pick() ** 3
    g.push(r * sin(a), h, r * cos(a), a)
    g.ball(0, 0, sz * 0.17, sz, sz * (1.08 + pick() * 0.784), sz * 0.83, pearl, 10, 7)
    g.pop()
  }
}
// 21 flutes in the rolled steel, with a paper liner. World pivot at the
// mouth, so the opener can prise it loose in one continuous shot.
function crown(g: Mesh) {
  const tinEdge: Profile[] = [
    [0.0174, -0.00572],
    [0.01743, -0.00535],
    [0.01617, -0.00183],
    [0.01543, -0.0001],
    [0.01483, 0.00076],
    [0.01326, 0.00129],
    [0.01217, 0.00154],
    [0.01074, 0.00109]
  ]
  g.grid(210, tinEdge.length - 1, 0.112, 0.008, amber, (u, v, i, j) => {
    const a = TAU * u,
      r = tinEdge[j][0],
      h = tinEdge[j][1],
      groove = (1 - v) ** 2
    const curl = 0.00112 * groove * cos(a * 21),
      l = r + curl,
      n = 1.39 * groove * sin(a * 21)
    return [l * sin(a), h, l * cos(a), sin(a) + n * cos(a), v ** 2 * 3.17, cos(a) - n * sin(a)]
  })
  g.cyl(0, 0.000614, 0, 0.0126, 0.001124, amber, 86, 0.000284)
  g.cyl(0, -0.000211, 0, 0.01463, 0.000661, ivory, 86, 0.000198)
  g.ring(0, 0.00121, 0, 0.01163, 0.000387, gold, 89, 8)
  g.print(0, 0.00138, 0, 0.01378, 0.01378, P.fixedStar61, X, up, 0.147)
}
function opener(g: Mesh) {
  // Open end hangs below the skirt. Small steel pin on the far lip.
  g.push(0.001, 0.001, -0.001)
  for (let k of [-1, 1]) {
    g.beam([k * 0.0171, -0.0073, 0.02], [k * 0.01321, 0.0041, -0.014], 0.0063, 0.0037, tin, 0.0011)
    g.beam([k * 0.0132, 0.0041, -0.014], [k * 0.00631, 0.014, -0.034], 0.0068, 0.0036, tin, 0.0013)
  }
  g.box(0, 0.00413, -0.014, 0.02935, 0.0035, 0.0053, tin, 0.0011)
  g.box(0, -0.0081, 0.0208, 0.0373, 0.0046, 0.0058, tin, 0.00168)
  g.box(0, -0.0091, 0.0201, 0.0136, 0.0031, 0.0069, chrome, 0.00068)
  g.beam([0, 0.0141, -0.032], [0, 0.052, -0.138], 0.0173, 0.00521, tin, 0.00235)
  g.beam([0, 0.0218, -0.054], [0, 0.051, -0.135], 0.0189, 0.00673, rust, 0.00263)
  g.pop()
}
export const bottleParts = {
  crossing61: crossing,
  paperRun61: envelope,
  mineral61: glass,
  dewy61: drops,
  orangeFull61: (g: Mesh) => liquid(g),
  orangeHalf61: (g: Mesh) => liquid(g, true),
  waxed61: badge,
  cap61: crown,
  pop61: opener
}
export interface Moving61 {
  room: string
  mesh: string
  p: V3
  size?: V3 | number
  yaw?: number
  pitch?: number
  roll?: number
  flags?: { kind?: number; translucent?: boolean; noShadow?: boolean; occluder?: [number, number, number, number] }
}
export function mikan(room: string, p: V3, yaw = 0, sealed = true, half = false): Moving61[] {
  const clear = { translucent: true, noShadow: true, kind: 61 }
  const [x, y, z] = p
  const row: Moving61[] = [
    { room, mesh: half ? 'orangeHalf61' : 'orangeFull61', p, yaw, flags: { occluder: [0, 0.061, 0, 0.034] } },
    { room, mesh: 'waxed61', p, yaw },
    { room, mesh: 'mineral61', p, yaw, flags: clear },
    { room, mesh: 'dewy61', p, yaw, flags: clear }
  ]
  if (sealed) row.push({ room, mesh: 'cap61', p: [x, y + 0.2085, z], yaw })
  return row
}

// Four prints are props in a single unbroken lighting setup. The seating of
// the girls in 1987 is matched by that of the two women in 1999.
export const snapshots61 = [
  [-0.327, 0.94, 0.084, P.practice61],
  [-0.349, 1.092, -0.058, P.suzu61],
  [0.317, 1.009, -0.079, P.sodaGirl61],
  [0.343, 1.167, 0.041, P.ride61]
]
function memory(g: Stage, i: number) {
  const [x, z, a, mark] = snapshots61[i]
  g.push(x, 0.00157, z, a)
  const w = 0.18441,
    d = 0.1252,
    h = 0.0019
  g.box(0, -h * 0.5, 0, w, h, d, bond, 0.00033)
  g.print(0, 0.000066, 0, 0.17532, 0.11594, decal(mark, 0.421, 0.111), X, up)
  g.pin('snap' + i, 0, 0, 0)
  for (let k of [-1, 1]) {
    g.push(k * 0.07931, 0.00022, k * 0.05, a * k - 0.134)
    g.box(0, 0, 0, 0.037, 0.000205, 0.0181, M(18, 0xd9c49d, 0.116, 0.438, 0.192), 0.000073)
    for (let m = 0; m < 10; m++)
      g.box(-0.01829 - (m % 3) * 0.00034, 0.000035, -0.00814 + 0.001814 * m, 0.00254, 0.000186, 0.001846, bond)
    g.pop()
  }
  g.pop()
}
function press(g: Mesh) {
  g.box(0, 0.0145, 0, 0.042, 0.029, 0.042, wood, 0.003)
  g.box(0, 0.00213, 0, 0.041, 0.0026, 0.041, M(1, 0x29332a, 0.172, 0.487), 0.00041)
  g.cyl(0, 0.029, 0, 0.019, 0.0093, marine, 64, 0.0013)
  g.lathe(
    0,
    0,
    0,
    [
      [0.019, 0.029],
      [0.019, 0.033],
      [0.0134, 0.037],
      [0.01, 0.042],
      [0.00914, 0.047],
      [0.0103, 0.056],
      [0.0147, 0.063],
      [0.0164, 0.067],
      [0.0164, 0.071],
      [0.014, 0.076],
      [0.009, 0.0781],
      [0, 0.079]
    ],
    green,
    56
  )
  g.ring(0, 0.073, 0, 0.0158, 0.00065, brass, 49, 8)
}
function shopBack(g: Stage) {
  g.push().detail(49)
  g.box(0, 0.175, -0.379, 2.515, 2.154, 0.091, goldWall, 0.00374)
  g.box(-1.105, 0.175, 0.989, 0.088, 2.081, 2.794, inkWall, 0.0052)
  g.box(1.005, 0.224, 0.693, 0.091, 2.244, 2.276, goldWall, 0.0054)
  for (let j = -1; j < 4; j++) {
    g.box(-0.151, j * 0.268, -0.082, 1.597, 0.037, 0.395, walnut, 0.005)
    for (let i = -4; i < 6; i++) {
      const x = i * 0.144 - 0.218
      if (j >= 0 && i % 3 !== 1) {
        let r = g.rng(0.032, 0.06),
          h = g.rng(0.109, 0.198)
        g.cyl(x, j * 0.268 + h / 2 + 0.0185, -0.052, r, h, amber, 29, 0.013)
        g.cyl(x, j * 0.268 + h + 0.023, -0.052, r * 0.954, 0.024, tin, 28, 0.005)
        g.cyl(x, j * 0.268 + h / 2 + 0.017, -0.052, r * 1.008, h * 0.61, ivory, 31, 0.002)
        g.print(x, j * 0.268 + h / 2 + 0.018, -0.051 + r, 0.056, 0.038, P.soda61)
      } else {
        for (let b = 0; b < 4; b++)
          g.box(
            x + g.rng(-0.003, 0.003),
            j * 0.268 + 0.04 + 0.044 * b,
            -0.058,
            0.139,
            0.042,
            0.226,
            [ink, wood, bond, indigo][(j + i + b + 16) % 4],
            0.0037
          )
      }
    }
  }
  for (let i = 0; i < 4; i++) g.box(-0.909 + i * 0.525, 0.34, 0.133, 0.031, 1.562, 0.041, walnut, 0.004)
  g.push(-0.926, 0.002, 0.747, 0.334)
  plant(g, 0, 0, 0, 0.109, 29)
  g.pop()
  for (let i = 0; i < 9; i++) g.box(-0.985 + i * 0.238, 0.446, 1.931, 0.027, 2.37, 0.045, wood, 0.003)
  g.box(0.014, 0.549, 1.925, 2.17, 0.048, 0.048, wood, 0.004)
  g.box(0.014, -0.077, 1.925, 2.17, 0.073, 0.048, wood, 0.004)
  g.box(0, 0.58, 2.943, 3, 2.284, 0.027, lamp(0xf2f7ff, 2.677))
  g.pop()
}
export function counter61(g: Stage) {
  shopBack(g)
  g.detail(347)
  g.box(0, -0.054, 1.041, 1.939, 0.098, 1.138, walnut, 0.014)
  for (let i = 0; i < 9; i++) g.box(0, -0.006, 0.541 + i * 0.125, 1.94, 0.012, 0.1247, i < 3 ? walnut : wood, 0.000934)
  g.box(0, -0.036, 1.611, 1.932, 0.072, 0.023, walnut, 0.0057)
  g.box(0, -0.01, 1.624, 1.93, 0.0072, 0.0034, brass, 0.0014)
  g.push(0.233, 0, 0.642, 0.285)
  phone(g, false, false, false)
  g.pop()
  g.push(-0.164, 0, 0.689, -0.276)
  boat(g)
  g.pop()
  book(g, -0.427, 0, 0.624, 0.241, 0.028, 0.298, marine, 0.043, true)
  book(g, -0.467, 0.0281, 0.631, 0.22, 0.022, 0.273, mat, 0.246, false)
  mug(g, 0.565, 0.0002, 0.851, 0.044, ivory)
  g.push(0.705, 0, 1.187, 0.244)
  plant(g, 0, 0, 0, 0.091, 19)
  g.pop()
  for (let j = 0; j < 4; j++) memory(g, j)
  g.push(-0.126, 0.00046, 0.96, -0.118)
  g.box(0, -0.00026, 0, 0.118, 0.00051, 0.0613, paper, 0.000166)
  g.print(0, 0.000046, 0, 0.118, 0.0613, P.heel61, X, up)
  g.pop()
  g.push(0.026, 0.00011, 0.943, 0.216)
  for (let i = 0; i < 7; i++) {
    g.push(-0.00431 * i, 0.000436 + i * 0.000777, -0.00231 * i, 0.029 * i)
    g.box(0, 0, 0, 0.1284, 0.000775, 0.1284, rind, 0.000117)
    g.pop()
  }
  g.print(0.014, 0.00569, 0.022, 0.037, 0.037, P.cutStar61, X, up)
  g.pop()
  g.push(0.145, 0.00024, 0.996, 0.267)
  press(g)
  g.pop()
  for (let i = 0; i < 6; i++) {
    const r = 0.01257 + 0.00114 * (i % 2)
    g.push(-0.189 - 0.00362 * sin(i), 0.00112 + i * 0.0023, 1.153 - 0.00172 * cos(i * 1.613), i * 0.793)
    g.cyl(0, 0, 0, r, 0.00215, i > 2 ? tin : gold, 49, 0.00037)
    g.ring(0, 0.001104, 0, r - 0.0013, 0.000176, gold, 45, 5)
    g.pop()
  }
  // A pair of rings from the last order. The damp veneer glints at
  // grazing angles, with a broken trail of tiny drops towards the slip.
  for (let [x, z] of [
    [-0.057, 1.199],
    [0.055, 1.151]
  ]) {
    g.ring(x, 0, z, 0.0291, 0.000739, stain, 86, 9, PI * 1.76, 0.741)
    for (let i = 0; i < 21; i++) {
      let a = g.rng(0, TAU),
        r = g.rng(0.0298, 0.0426),
        b = g.rng(0.00015, 0.0017)
      g.ball(x + r * sin(a), 0, z + r * cos(a), b, 0.471 * b, b, stain, 13, 5)
    }
  }
  g.light(-0.514, 0.471, 1.551, 0xffda9b, 0.395, [0.104, 0.23, 0.047])
  g.light(0.623, 0.434, 1.204, 0xaad7ff, 0.163, [0.037, 0.274, 0.091])
  g.light(0.019, 0.631, 0.686, 0xffc783, 0.167, [0.211, 0.036, 0.084])
  g.light(0.311, 0.223, -0.141, 0xffcf86, 0.066, [0.17, 0.062, 0.043])
  g.light(-0.827, 0.204, 1.349, 0x92abca, 0.163, 0.172)
}

const seaY = -1.289
const scratch = M(9, [0.825, 0.826, 0.829], 1.337, 0.571, 0.089)
const tar = M(11, 0x32393a, 0.62, 0.314, 0.233)
const salt = M(3, 0xccc3ad, 0.68, 0.44, 0.16)
function harbor(g: Stage) {
  g.push().detail(1)
  const pick = rand(317806)
  for (let i = -8; i < 9; i++) {
    let a = i * 0.171 + 0.027
    // Preserve the light reflected between the islands under the sun.
    let q = i === 1 || i === 2
    hill(g, 173 * sin(a), 158 * cos(a), pick(28, 69), q ? pick(6.7, 12.7) : pick(15.6, 53.14), -a, skyline)
  }
  g.pop()
  for (let k of [-1, 1]) {
    g.push(k * 18.773, -1.463, 18.114, k * 0.37).detail(9)
    g.box(0, 0.601, -6.66, 6.827, 1.41, 51.832, scratch, 0.094)
    for (let j = 0; j < 7; j++) {
      const x = k * pick(4.1, 7.1),
        h = pick(4.5, 7.8),
        z = j * 6.17 - 23
      g.box(x, h * 0.5, z, 6.376, h, 5.955, stucco, 0.043)
      rooftop(g, x, h, z, 6.149, 6.458, 2.13, half, false, tile)
      facade(g, x - 3.221 * k, h - 1.463, z, 4.178, 1.517, -k * half, false, 5)
      g.cyl(-k * 3.23, 0, z, 0.102, 4.14, tar, 23)
      g.box(-k * 3.406, 0.15, z, 0.122, 2.824, 0.287, mat, 0.039)
    }
    g.push(0, 1.316, 18.253, 0, 0, 0, 0.916)
    g.lathe(
      0,
      0,
      0,
      [
        [1.17, 0],
        [1.073, 0.522],
        [0.91, 1.07],
        [0.662, 4.69],
        [1.197, 4.83],
        [1.19, 5.02]
      ],
      k > 0 ? salt : rust,
      54
    )
    g.cyl(0, 5.722, 0, 0.51, 1.414, tar, 41, 0.036)
    g.cyl(0, 5.722, 0, 0.521, 0.799, lamp(k > 0 ? 0x8ee6ca : 0xff431e, 1.857), 42)
    for (let j = 0; j < 8; j++) {
      const a = (j * TAU) / 8
      g.cyl(0.517 * sin(a), 5.721, 0.517 * cos(a), 0.033, 1.418, tar, 11)
      g.cyl(1.123 * sin(a), 5.422, 1.123 * cos(a), 0.021, 0.804, tar, 9)
    }
    for (let y of [5.821, 5.43]) g.ring(0, y, 0, 1.124, 0.021, tar, 76, 7)
    g.glow(0, 5.713, 0, k > 0 ? 0x8ef4b1 : 0xff2222, 0.076, 0.082)
    g.pop()
    g.pop()
  }
  g.push().detail(0.99)
  function reach(v: number, k: number, outer: number) {
    const t = 2 * v - 1
    return t * (k + outer * t * t * t * t * t * t)
  }
  g.grid(561, 643, 46.627, 84.376, trace(pool, 12), (u, v) => [
    reach(u, 19.16, 182),
    seaY,
    10.15 - reach(v, 22.91, 216),
    0,
    1,
    0
  ])
  g.pop()
}
// A small island ferry seen abeam. It is never moored in either ending.
function crossing(g: Mesh) {
  const chalk = M(3, 0xf0ede3, 0.55, 0.651, 0.251)
  const hull = M(1, 0x27465a, 0.852, 0.389, 0.327)
  g.push(0, 0, 0, 0, 0, 0, 0.757)
  g.box(0, 0.213, 0, 19.36, 2.394, 5.347, hull, 0.823, 6)
  g.box(0, 1.321, 0, 19.166, 0.591, 5.336, chalk, 0.147)
  g.box(0, 1.014, 0, 19.438, 0.16, 5.394, tar, 0.062)
  g.box(0.1, 2.46, 0.013, 11.596, 2.532, 3.722, chalk, 0.167)
  g.box(0.1, 3.658, 0.013, 12.396, 0.246, 4.129, hull, 0.081)
  g.box(1.431, 4.491, 0.013, 4.329, 1.668, 3.427, chalk, 0.071)
  g.box(1.427, 5.298, 0.013, 5.264, 0.192, 3.93, chalk, 0.063)
  for (let k of [-1, 1]) {
    for (let j = -4; j <= 4; j++) g.box(j * 1.171, 2.728, k * 1.877, 1.016, 0.947, 0.222, hull, 0.081)
    for (let j = -1; j <= 1; j++) g.box(1.431 + j * 1.292, 4.736, k * 1.726, 1.079, 0.671, 0.228, hull, 0.066)
    g.rod([-9.127, 2.486, k * 2.501], [8.931, 2.486, k * 2.501], 0.046, chalk)
    for (let j = -9; j <= 9; j++) g.cyl(j, 1.934, k * 2.483, 0.054, 1.106, chalk, 9)
    for (let i = 0; i < 4; i++) {
      g.push(-6.49 + i * 4.176, 1.131, k * 2.756, 0, half)
      g.ring(0, 0, 0, 0.438, 0.176, tar, 28, 9)
      g.pop()
    }
  }
  g.cyl(-4.082, 4.835, 0.081, 0.682, 2.297, marine, 34, 0.022)
  g.cyl(-4.082, 5.731, 0.081, 0.717, 0.326, rust, 31, 0.026)
  g.cyl(2.471, 6.944, 0, 0.059, 4.272, tar, 14)
  g.rod([1.488, 7.659, 0], [3.534, 7.659, 0], 0.051, hull)
  g.rod([2.47, 8.837, 0], [-3.328, 4.516, 0], 0.023, tar)
  g.rod([2.47, 8.837, 0], [7.36, 2.496, 0], 0.023, tar)
  g.pop()
}
const pos61: [number, number][] = [
  [-0.061, 1.176],
  [0.062, 1.226]
]
function treads(g: Stage) {
  g.push().detail(339)
  g.box(0, -0.243, 1.191, 2.366, 0.478, 0.758, scratch, 0.026, 5)
  for (let i = -4; i <= 4; i++) {
    let x = i * 0.2631
    g.box(x, -0.02251, 1.198, 0.26252, 0.045, 0.756, i % 3 === 0 ? salt : scratch, 0.00347, 4)
  }
  // Two dark circles break up the reflected sky at the foot of the glass.
  for (let [x, z] of pos61) {
    g.print(x, 0.000095, z, 0.112, 0.096, P.foot61, X, up)
    g.ring(x, 0, z, 0.02989, 0.000675, tar, 83, 9, PI * 1.861, 0.141)
    for (let i = 0; i < 21; i++) {
      const a = g.rng(0, TAU),
        r = g.rng(0.031, 0.058),
        w = g.rng(0.00033, 0.00161)
      g.ball(x + r * sin(a), 0.000097, z + r * cos(a), w, 0.62 * w, w, glimmer, 12, 7)
    }
  }
  for (let i = 0; i < 242; i++) {
    const a = g.rng(-0.759, 0.872),
      z = g.rng(0.842, 1.554)
    if (Math.abs(a) < 0.122 && z > 0.99 && z < 1.32) continue
    let w = g.rng(0.000331, 0.002767)
    g.ball(a, -0.00031, z, w, 0.474 * w, w * 1.423, i % 8 === 0 ? tar : i % 3 === 0 ? bond : inkWall, 9, 5)
  }
  // Suzu's old service flag is set in a split in the stones.
  g.push(0.311, 0.0012, 1.291, -0.22, 0, 0, 0.81)
  boat(g)
  g.push(0, 0.031, -0.042, PI, 0.385)
  g.print(0, 0, 0, 0.032, 0.032, P.fixedStar61)
  g.pop()
  g.pop()
  // Joined to the old sea wall, with an abandoned pair of mooring eyes.
  g.pop()
  g.push().detail(41)
  for (let k of [-1, 1]) {
    g.box(k * 3.844, -0.244, 1.197, 5.319, 0.476, 0.744, scratch, 0.014, 5)
    g.push(k * 1.637, 0.0, 1.134, k * 0.32)
    for (let j of [-1, 1]) {
      g.cyl(j * 0.091, 0.086, 0, 0.088, 0.228, tar, 39, 0.023)
      g.cyl(j * 0.091, 0.211, 0, 0.108, 0.054, tar, 47, 0.012)
    }
    for (let n = 0; n < 3; n++) {
      g.push(0.0, 0.042 + n * 0.036, 0, 0.064 * n, 0, 0.017, [1.67, 1, 1])
      g.ring(0, 0, 0, 0.119, 0.018, mat, 63, 11)
      g.pop()
    }
    g.pop()
  }
  g.box(0, -1.276, -1.439, 22.34, 1.764, 5.841, scratch, 0.044, 4)
  for (let i = -18; i <= 18; i++) g.box(i * 0.573, -1.218, 1.496, 0.562, 1.817, 0.251, tar, 0.029)
  g.pop()
}
export function cove61(g: Stage) {
  skyLights(g, 0.244, 2.819, 0.191, 0.778, 0xffd7a3)
  treads(g)
  harbor(g)
  g.light(-0.461, 0.488, 0.646, 0xfff2ce, 0.171, [0.181, 0.211, 0.244])
}

// The hem is 9.2 mm off the hardwood. Seven sheets with a folded delivery
// note can pass under it. Nothing comes through the letterbox.
export const threshold61 = 0.052
function envelope(g: Mesh) {
  for (let i = 0; i < 7; i++) {
    g.push(-0.000596 * i, 0.000203 + i * 0.000419, -0.00023 * i, 0.00191 * i)
    g.box(0, 0, 0, 0.149, 0.000412, 0.149, rind, 0.00009)
    g.pop()
  }
  g.push(0.002, 0.00322, -0.033, 0.018)
  g.box(0, 0, 0, 0.066, 0.000436, 0.067, bond, 0.00017)
  g.print(0, 0.000241, 0, 0.064, 0.064, P.today61, X, up)
  g.pop()
  g.print(0, 0.00308, 0.032, 0.054, 0.054, P.cutStar61, X, up)
}
function slipLeft(g: Stage) {
  g.push(-1.643, 0.011, 1.098, 0.209)
  g.box(0, 0.444, 0, 0.539, 0.888, 0.51, walnut, 0.022)
  g.box(0, 0.882, 0, 0.61, 0.061, 0.541, wood, 0.017)
  for (let k = 0; k < 4; k++) {
    g.box(0, 0.137 + k * 0.203, 0.263, 0.502, 0.193, 0.037, wood, 0.009)
    g.cyl(0, 0.155 + k * 0.203, 0.304, 0.013, 0.029, brass, 26)
  }
  plant(g, 0, 0.917, 0, 0.131, 19)
  g.pop()
  g.push(-1.312, 0.0021, 1.595, 0.352)
  plant(g, 0, 0, 0, 0.151, 24)
  g.pop()
  g.push(1.484, 0, 1.164, -0.159)
  g.cyl(0, 0.184, 0, 0.153, 0.346, marine, 43, 0.022)
  g.ring(0, 0.353, 0, 0.145, 0.011, gun, 42, 9)
  g.ring(0, 0.026, 0, 0.15, 0.009, gun, 42, 7)
  for (let j = 0; j < 3; j++) {
    g.push(j * 0.073 - 0.07, 0.162, 0.04 * cos(j * 5), j * 0.087, j * 0.104 - 0.09, j * 0.171 - 0.171)
    g.cyl(0, 0.341, 0, 0.009, 0.692, gun, 25, 0.003)
    g.lathe(
      0,
      0,
      0,
      [
        [0.012, 0.057],
        [0.036, 0.436],
        [0.024, 0.549],
        [0.013, 0.591]
      ],
      j === 0 ? amber : j === 1 ? rust : indigo,
      32
    )
    g.tube(
      [
        [0, 0.641, 0],
        [0, 0.699, 0],
        [0.006, 0.729, 0],
        [0.029, 0.741, 0],
        [0.051, 0.74, 0],
        [0.07, 0.718, 0],
        [0.07, 0.68, 0]
      ],
      0.012,
      j === 1 ? brass : ink,
      19
    )
    g.pop()
  }
  g.pop()
}
// A scuffed approach, a sliver of reflected street at the post. The door
// leaves reuse the geometry of the side the player shut in the kitchen.
export function slip61(g: Stage) {
  g.push().detail(133)
  g.box(0, -0.103, 1.426, 4.614, 0.162, 3.261, inkWall, 0.016)
  for (let i = -5; i <= 5; i++)
    for (let j = 0; j < 6; j++)
      g.box(i * 0.403, -0.0131, 0.926 + 0.395 * j, 0.401, 0.026, 0.393, (i + 2 * j) % 3 === 0 ? scratch : salt, 0.0024)
  for (let k of [-1, 1]) {
    g.box(k * 1.836, 1.482, 0.701, 1.315, 3.107, 0.198, goldWall, 0.006)
    g.box(k * 1.219, 1.304, 0.894, 0.133, 2.657, 0.184, walnut, 0.0071)
    g.box(k * 1.283, 1.321, 0.961, 0.019, 2.712, 0.061, wood, 0.0032)
    g.box(k * 2.231, 1.31, 1.968, 0.134, 2.687, 0.135, wood, 0.0071)
    g.box(k * 2.179, 0.146, 1.968, 0.278, 0.316, 0.318, tar, 0.014)
    g.box(k * 2.229, 1.393, 1.267, 0.118, 2.786, 1.448, stucco, 0.019)
  }
  g.box(0, 2.428, 0.839, 3.083, 0.189, 0.172, walnut, 0.007)
  g.box(0, 2.672, 0.868, 4.624, 0.447, 0.149, goldWall, 0.008)
  g.box(0, 2.834, 1.944, 4.57, 0.091, 2.703, walnut, 0.041)
  for (let j = -4; j <= 4; j++) g.box(j * 0.533, 2.783, 1.737, 0.087, 0.167, 2.189, wood, 0.0064)
  g.box(0, 1.201, -0.547, 2.894, 2.62, 0.14, inkWall, 0.023)
  for (let k of [-1, 1]) g.box(k * 1.203, 1.088, 0.046, 0.18, 2.492, 1.563, walnut, 0.003)
  g.box(0, 0.0169, 0.946, 2.363, 0.0691, 0.569, wood, 0.0043)
  g.box(0, 0.0384, 1.009, 2.311, 0.0272, 0.42, walnut, 0.0021)
  g.box(0, 0.0391, 0.815, 2.303, 0.0254, 0.072, brass, 0.00034)
  for (let i of [-1, 1]) {
    g.box(0, 0.0497, 0.871 + i * 0.031, 2.311, 0.00494, 0.0063, brass, 0.00039)
    g.box(0, 0.05, 0.871 + i * 0.023, 2.311, 0.00428, 0.00264, inkWall, 0.00034)
  }
  // Inlaid strip, worn screw slots and a catch only visible from the floor.
  g.box(0, 0.0513, 1.185, 2.313, 0.00213, 0.022, wood, 0.00072)
  for (let i = -4; i <= 4; i++) {
    g.cyl(0.233 * i, 0.0524, 1.184, 0.00321, 0.000347, brass, 27, 0.00011)
    g.push(0.233 * i, 0.05262, 1.184, 0.1 * i)
    g.box(0, 0, 0, 0.000413, 0.000069, 0.00479, ink)
    g.pop()
  }
  g.push(0.035, 0.0, 0.887)
  g.box(0, 0.054, 0, 0.033, 0.003, 0.087, gun, 0.0012)
  for (let i of [-1, 1]) g.ball(0.009 * i, 0.0556, 0.032, 0.00251, 0.00067, 0.00247, tin)
  g.pop()
  g.push(1.213, 1.583, 0.994, -0.041)
  g.box(0, 0, 0, 0.143, 0.326, 0.034, wood, 0.0028)
  g.print(0, 0, 0.01734, 0.135, 0.302, P.takase61)
  for (let j of [-1, 1]) g.ball(0, j * 0.149, 0.0182, 0.00316, 0.00359, 0.0017, ink, 16, 8)
  g.pop()
  slipLeft(g)
  g.push(-0.689, 0.0012, 1.518, -0.218)
  g.box(0, 0.113, 0, 0.306, 0.226, 0.202, mat, 0.0048)
  for (let j of [-1, 1])
    g.tube(
      [
        [-0.081, 0.207, j * 0.093],
        [-0.079, 0.299, j * 0.061],
        [-0.043, 0.344, j * 0.046],
        [0.059, 0.348, j * 0.034],
        [0.096, 0.291, j * 0.084],
        [0.093, 0.204, j * 0.094]
      ],
      0.00641,
      bond,
      16
    )
  g.print(0.012, 0.122, 0.1015, 0.147, 0.147, P.today61)
  g.pop()
  g.box(0, 0.111, 0.549, 2.441, 0.131, 0.126, lamp(0xffbb56, 0.87), 0.008)
  g.light(0.092, 0.205, 0.624, 0xffae57, 0.069, [0.354, 0.063, 0.055])
  g.light(1.337, 1.701, 1.732, 0xffb55d, 0.526, [0.339, 0.28, 0.495])
  g.light(-0.371, 1.639, 2.692, 0x9abdff, 1.17, [0.384, 0.983, 0.347])
  g.light(-0.673, 0.514, 1.539, 0xffcd8e, 0.201, [0.077, 0.261, 0.147])
  g.light(0.316, 0.332, 1.673, 0xffce80, 0.211, [0.139, 0.156, 0.21])
  g.pop()
}
