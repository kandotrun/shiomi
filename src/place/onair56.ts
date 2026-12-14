import { M, lamp, type Mesh, type Material } from '../graphics/mesh.ts'
import {
  type Stage,
  ink,
  gun,
  rubber,
  brass,
  copper,
  chrome,
  coal,
  enamel,
  red,
  cream,
  ivory,
  wood,
  walnut,
  bark,
  paper,
  cloth,
  bakelite,
  ochre
} from './stage.ts'
import { X, Y, Z, rand, half, TAU, PI, sin, cos, pose, type mat4, type V3 } from '../core/math.ts'
import { P } from './type.ts'
import { bolt, panel, poster, strip, pipe } from './fittings.js'
import { desk, deskLamp, mug, phone, book, chair, cassette, rack } from './objects.js'
import { curtain, plant, cupboard } from './house.js'
import { plate } from './timeBell.ts'
import { wire } from './mast46.ts'
import { board56 } from './faders56.ts'
import { channelX56, rowY56, liveDesk56, target56 } from '../play/faders56.ts'

// The clock faces the street. Its numbers, the counterweights and the
// direction of the sweep are all reversed when seen from the back.
const halfW = 3.73,
  H = 4.462,
  D = 7.72
const hub: V3 = [-0.407, 2.27, D - 0.486]
const slant = -1.217,
  deskX = -0.584,
  deskZ = 5.582
const board: V3 = [deskX, 1.134, deskZ - 0.092]
const maple = M(13, [1.314, 1.015, 0.908], 0.71, 0.288, 0.102)
const terrazzo = M(10, [0.922, 1.019, 1.039], 1.351, 0.248, 0.052)
const walls = M(12, 0xaca68e, 0.926, 0.774)
const seam = M(1, 0x413a2d, 0.335, 0.378, 0.342)
const cast = M(0, 0x2f3835, 0.649, 0.356, 0.417)
const patina = M(4, 0x87683b, 0.693, 0.341, 0.462)
const lid = M(2, 0x5b6e63, 0.337, 0.315, 0.238)
const cloth56 = M(17, [1.281, 1.049, 0.673], 0.59, 0.945)
const screen = M(8, 0xe2bd7c, 0.416, 0.511, 0, 0.068, 75)
const enamel56 = M(2, 0x7e322a, 0.335, 0.427, 0.21)
const clockGlass = M(17, 0xfbd296, 0.672, 0.315, 0.017, 0.533, 76)
const tableTop = M(8, 0x326052, 0.281, 0.437)
const scrap = M(18, [1.381, 1.162, 1.018], 0.39, 0.821)
const leather = M(1, 0x602e1f, 0.092, 0.587, 0.064)
const upright = M(1, 0x131b25, 0.197, 0.256, 0.431)
const porcelain = M(1, 0xe4d492, 0.491, 0.211, 0.12)
const vermilion = M(2, 0x9c161c, 0.074, 0.357, 0.133)
const lip = M(1, 0x9d2734, 0.151, 0.473)
const mesh = M(16, 0xad996d, 0.243, 0.447, 0.361)
const back: V3 = [0, 0, -1]
const near = M(1, 0x171313, 0.174, 0.426, 0.111)
const soot = M(2, 0x303536, 0.781, 0.412, 0.496)

function clockFace(g: Stage) {
  g.push(...hub, PI).detail(47)
  // A turned, rolled brass case and separate steel sub-frame. A pair of
  // flourishes on the border are the old town crest, two swells and a gull.
  g.push(0, 0, -0.131, 0, half)
  g.cyl(0, 0, 0, 2.095, 0.22, cast, 212, 0.031, 4)
  g.cyl(0, 0.113, 0, 1.931, 0.034, clockGlass, 184, 0.005)
  g.ring(0, 0.157, 0, 1.933, 0.06, brass, 210, 14)
  g.ring(0, 0.102, 0, 2.057, 0.026, patina, 200, 9)
  g.ring(0, 0.163, 0, 1.663, 0.014, patina, 202, 8)
  g.ring(0, 0.139, 0, 1.263, 0.009, soot, 201, 8)
  g.ring(0, 0.153, 0, 0.62, 0.0133, soot, 172, 10)
  g.ring(0, 0.165, 0, 0.286, 0.026, patina, 122, 10)
  g.pop()
  for (let i = 0; i < 60; i++) {
    const a = (i * TAU) / 60
    g.push(0, 0, 0.016, 0, 0, a)
    g.box(0, 1.773, 0, i % 5 ? 0.023 : 0.064, i % 5 ? 0.111 : 0.163, 0.031, soot, 0.006)
    if (i % 5 === 0) {
      bolt(g, 0, 2, 0.013, 0.029, copper, 8)
      // The marks on the public side are enamel, their fixing tabs project inwards.
      g.box(0, 1.456, -0.001, 0.076, 0.287, 0.027, near, 0.007)
      for (const s of [-1, 1]) {
        g.box(0, 1.455 + s * 0.142, 0, 0.116, 0.032, 0.036, near, 0.006)
        g.push(0, 1.456 + s * 0.098, 0.018, 0, half)
          .cyl(0, 0, 0, 0.012, 0.008, brass, 12)
          .pop()
      }
      if (i % 15 === 0) {
        for (const s of [-1, 1]) g.box(s * 0.083, 1.456, -0.002, 0.024, 0.29, 0.027, near, 0.005)
      }
      if (i % 10 === 5) g.beam([0, 0.272, -0.008], [0, 1.92, -0.008], 0.024, 0.017, cast, 0.006)
    }
    g.pop()
  }
  g.pin('sun56', 0.278, 0.518, 0.12)
  g.pin('pin56', -0.061, 0.03, 0.24)
  for (const s of [-1, 1]) {
    g.push(1.942 * s, -0.127, 0.138)
    g.box(0, 0, 0, 0.118, H, 0.157, cast, 0.026)
    for (let j = -1; j <= 1; j++) {
      panel(g, 0, j * 1.669, 0.081, 0.201, 0.284, 0.035, gun, 0.016)
    }
    g.pop()
    g.push(s * 0.379, 0, 0.056)
    g.box(0, -1.743, 0.108, 0.166, 0.866, 0.138, patina, 0.024)
    for (let k = 0; k < 2; k++) {
      g.rod([-0.033 + k * 0.066, -1.312, 0.11], [-0.033 + k * 0.066, -0.215, 0.121], 0.005, ink)
    }
    g.pop()
  }
  g.push(0, 0, 0.183, 0, half)
  g.cyl(0, 0, 0, 0.297, 0.131, cast, 84, 0.019)
  g.cyl(0, 0.086, 0, 0.223, 0.036, patina, 81, 0.009)
  g.cyl(0, 0.113, 0, 0.203, 0.034, soot, 82, 0.007)
  g.cyl(0, 0.153, 0, 0.139, 0.058, gun, 72, 0.017)
  g.cyl(0, 0.226, 0, 0.064, 0.116, brass, 62, 0.014)
  for (let i = 0; i < 8; i++) {
    const x = 0.173 * sin(i * 0.78539),
      z = 0.173 * cos(i * 0.78539)
    g.cyl(x, 0.139, z, 0.016, 0.033, brass, 9, 0.002)
  }
  g.ring(0, 0.187, 0, 0.092, 0.011, chrome, 58, 12)
  g.pop()
  // The minute hand and the hour hand are visible through the opal glass.
  g.push(0, 0, 0.044, 0, 0, -0.1047)
  g.box(0, 0.576, 0, 0.079, 1.983, 0.05, ink, 0.009)
  g.box(0, 1.358, 0.004, 0.112, 0.323, 0.077, cast, 0.017)
  g.push(0, 1.56, 0.009, 0, 0, 0.7854).box(0, 0, 0, 0.084, 0.084, 0.046, gun, 0.011).pop()
  g.pop()
  g.push(0, 0, 0.1, 0, 0, PI - 0.00873)
  g.box(0, 0.46, 0, 0.113, 1.486, 0.046, gun, 0.007)
  g.push(0, 0.934, 0.035, 0, half).ring(0, 0, 0, 0.142, 0.037, brass, 56, 11).pop()
  g.box(0, 0.461, 0.037, 0.044, 1.041, 0.019, cast, 0.004)
  g.pop()
  g.light(1.112, 0.649, 0.326, 0xffd8a1, 2.836, [0.747, 0.698, 0.084], 1.112)
  g.light(-0.802, -0.487, 0.348, 0xffad64, 1.398, [0.68, 0.689, 0.138], 1.219)
  g.glow(1.079, 0.931, 0.281, 0xffc678, 1.342, 0.64, 1)
  g.glow(-1.081, -0.549, 0.292, 0xf57345, 1.077, 0.298, 1)
  g.shaft([1.048, 0.612, 0.187], [2.418, -2.27, 4.82], 0.438, 1.167, 0xffd790, 0.139)
  g.shaft([-0.726, 0.132, 0.293], [0.606, -2.262, 4.721], 0.659, 0.881, 0xffbc79, 0.124)
  g.pop()
  g.block(hub[0], D - 0.471, 4.36, 0.824, H)
  // Transmission belts, strapped to angle-iron supports, descend into the floor.
  for (let s of [-1, 1]) {
    const x = hub[0] + s * 2.393
    g.push(x, 0, D - 0.569, PI)
    g.box(0, H / 2, 0, 0.219, H, 0.235, walnut, 0.022)
    g.box(0, 1.132, 0.087, 0.457, 2.22, 0.24, cast, 0.016)
    for (let n = 0; n < 11; n++) g.box(0, 1.531 + n * 0.046, 0.211, 0.361, 0.023, 0.042, coal, 0.006)
    plate(g, 0, 1.321, 0.219, 0.381, 0.109, P.clock56)
    for (let k = 0; k < 3; k++) {
      pipe(g, -0.086 + k * 0.082, (2.24 + H) * 0.5, 0.068, H - 2.24, 0.029, patina, 2)
    }
    g.block(0, 0.104, 0.553, 0.472, 2.24)
    g.pop()
  }
}
function second56(g: Mesh) {
  g.box(0, 0.467, 0, 0.024, 2.265, 0.021, enamel56, 0.006, 3)
  g.box(0, 1.616, 0, 0.039, 0.262, 0.021, vermilion, 0.005)
  g.push(0, -0.516, 0, 0, half).ring(0, 0, 0, 0.126, 0.026, enamel56, 68, 12).pop()
}
function theatre56(g: Stage) {
  const w = 2 * halfW
  g.floor(0, D * 0.5, w, D, 0, 'vinyl')
  g.plane(0, 0, D * 0.5, w, D, terrazzo, X, back)
  g.plane(0, H, D * 0.5, w, D, M(12, 0x9d8871, 1.112, 0.626), X, Z)
  g.block(0, D, w, 0.17, H).block(0, 0, w, 0.137, H)
  for (let i = 0; i < 4; i++) {
    const n = i % 2 ? D : w
    g.push(i === 1 ? -halfW : i === 3 ? halfW : 0, 0, i % 2 ? D / 2 : i === 2 ? D : 0, i * half)
    g.box(0, H / 2, -0.086, n, H, 0.162, walls)
    g.box(0, 0.12, 0.028, n, 0.24, 0.078, walnut, 0.007)
    g.box(0, 0.713, 0.009, n, 1.095, 0.041, maple)
    g.box(0, 1.271, 0.03, n, 0.061, 0.082, walnut, 0.009)
    for (let j = -4; j <= 4; j++) {
      g.box(0.778 * j, 0.671, 0.039, 0.016, 1.182, 0.022, walnut, 0.003)
    }
    g.box(0, H - 0.124, 0.069, n, 0.249, 0.169, bark, 0.019)
    for (let s of [-1, 1]) {
      for (let k = 0; k < 2; k++) g.box((n / 2 - 0.073 - k * 1.223) * s, H / 2, 0.042, 0.134, H, 0.108, walnut, 0.011)
    }
    g.pop()
  }
  g.block(-halfW, D / 2, 0.16, D, H).block(halfW, D / 2, 0.16, D, H)
  for (let i = 0; i < 4; i++) {
    g.box(0, H - 0.173, 0.737 + i * 1.94, w, 0.341, 0.192, bark, 0.022)
    g.box(0, H - 0.327, 0.737 + i * 1.94, w, 0.059, 0.204, walnut, 0.008)
  }
  for (const s of [-1, 1]) {
    g.push(3.274 * s, 0, 0.22)
    pipe(g, 0, H * 0.5, 0, H, 0.092, gun, 4)
    pipe(g, -s * 0.227, H * 0.5, 0.01, H, 0.059, brass, 3)
    g.pop()
    wire(g, [2.43 * s, 3.962, 0.024], [2.43 * s, 3.991, 4.582], 0.996, 0.02, rubber, 0.216)
    g.box(s * 3.536, 3.381, D / 2, 0.223, 0.214, D, bark, 0.022)
  }
  g.push(0, 0, 0.036)
  g.box(0.318, 1.128, 0, 1.147, 2.256, 0.158, maple, 0.011)
  g.box(0.318, 1.529, 0.073, 0.989, 0.913, 0.022, M(17, 0x607272, 0.333, 0.374, 0.262, 0.062), 0.007)
  for (let i of [-1, 1]) g.box(0.318 + 0.569 * i, 1.153, 0.092, 0.103, 2.341, 0.153, walnut, 0.009)
  g.box(0.318, 2.279, 0.069, 1.257, 0.128, 0.197, walnut, 0.009)
  for (let i = 0; i < 5; i++) g.box(-0.066 + 0.19 * i, 1.529, 0.093, 0.03, 0.941, 0.034, bark, 0.003)
  g.box(0.318, 1.071, 0.093, 1.071, 0.051, 0.041, walnut, 0.006)
  g.push(-0.127, 0.929, 0.135, 0, half)
    .cyl(0, 0.016, 0, 0.027, 0.072, brass, 32, 0.006)
    .ball(0, 0.051, 0, 0.045, 0.042, 0.045, brass, 24, 16)
    .pop()
  plate(g, 0.316, 2.563, 0.037, 1.226, 0.321, P.western56)
  // Stool with one split red cushion. The leg rests against the door.
  g.push(0.391, 0, 0.303, -0.419)
  g.cyl(0, 0.464, 0, 0.207, 0.068, leather, 64, 0.017, 4)
  g.ring(0, 0.452, 0, 0.206, 0.006, ochre, 55, 7)
  g.ring(0, 0.156, 0, 0.162, 0.012, chrome, 48, 8)
  for (const a of [0.57, 2.142, 3.712, 5.283]) {
    g.rod([0.203 * sin(a), 0.014, 0.203 * cos(a)], [0.13 * sin(a), 0.45, 0.13 * cos(a)], 0.012, chrome)
    g.cyl(0.203 * sin(a), 0.019, 0.203 * cos(a), 0.021, 0.038, rubber, 12, 0.003)
  }
  g.block(0, 0, 0.433, 0.417, 0.506)
  g.pin('chair56', 0, 0.426, 0)
  g.pop()
  g.pop()
  // The skylights still pick up a cold remnant of the storm.
  for (let k = 0; k < 2; k++) {
    const x = k ? -1.912 : 2.337
    for (let j = 0; j < 5; j++)
      g.box(x + (j - 2) * 0.39, 3.408, 0.041, 0.36, 0.91, 0.059, M(17, 0x7facc0, 0.37, 0.371, 0.117, 0.816), 0.009)
    for (const s of [-1, 1]) g.box(x, 3.41 + s * 0.462, 0.082, 2.066, 0.048, 0.099, gun, 0.007)
    g.light(x, 3.384, 0.137, 0xaed8ff, 1.889, [0.938, 0.438, 0.071], 1.432)
    g.glow(x, 3.438, 0.181, 0x8cc8ff, 1.631, 0.297)
  }
  g.light(-0.611, 3.936, 3.234, 0xffedce, 1.643, [0.317, 0.142, 0.233])
  g.pin('start', -0.18, 0, 1.031)
}

function envelope56(g: Mesh, t: number, m: Material) {
  // The diagonals are paper folds and a slit for the string, not another print.
  g.push().detail(58)
  g.box(0, 0, 0, 0.253, 0.168, 0.012, m, 0.0021)
  g.quad([-0.124, 0.074, 0.0062], [0, -0.014, 0.0063], [0, 0.079, 0.0068], [-0.124, 0.079, 0.0064], ochre)
  g.quad([0, -0.014, 0.0063], [0.124, 0.074, 0.0062], [0.124, 0.079, 0.0066], [0, 0.079, 0.0068], ochre)
  for (const d of [-1, 1]) {
    g.rod([0, -0.014, 0.0063], [0.125 * d, 0.074, 0.0062], 0.00091, leather, 7)
    g.push(0, d * 0.027, 0.0062, 0, half)
    g.cyl(0, 0.0016, 0, 0.011, 0.0033, enamel56, 22, 0.00045)
    g.cyl(0, 0.0027, 0, 0.0038, 0.003, brass, 13)
    g.pop()
  }
  g.rod([-0.005, 0.027, 0.011], [0.005, -0.029, 0.011], 0.00138, cloth)
  g.rod([0.006, 0.026, 0.011], [-0.006, -0.027, 0.011], 0.00143, cloth)
  g.push(-0.075, 0.017, 0.009, 0, 0, -0.042 * t)
  g.box(0, 0, 0, 0.048, 0.065, 0.003, paper, 0.001)
  for (let j = 0; j < (t % 6) + 1; j++) g.box(-0.016 + j * 0.0057, 0.009, 0.00172, 0.0013, 0.013, 0.00061, ink)
  g.print(0, -0.012, 0.002, 0.042, 0.0132, P.answer56)
  g.pop()
  g.pop()
}
function letters56(g: Stage) {
  const random = rand(612)
  g.push(-halfW + 0.081, 0, 3.331, half).detail(72)
  g.box(0, 1.62, 0, 1.551, 1.229, 0.126, walnut, 0.035, 3)
  g.box(0, 1.56, 0.078, 1.446, 0.974, 0.049, seam, 0.019)
  for (let i = 0; i < 3; i++) {
    const h = 1.255 + i * 0.297
    for (let j = 0; j < 4; j++) {
      const x = (j - 1.5) * 0.337,
        t = i * 4 + j
      g.push(
        x + random(-0.011, 0.011),
        h + random(-0.013, 0.017),
        0.177,
        0,
        -0.381 + random(-0.168, 0.09),
        random(-0.089, 0.089)
      )
      for (let k = 0; k < t % 3; k++) g.box(0, 0.0014, -0.013 - k * 0.007, 0.251, 0.171, 0.013, scrap, 0.003)
      envelope56(g, t, t < 4 ? ochre : t < 8 ? scrap : paper)
      g.pop()
      g.box(x, h - 0.078, 0.23, 0.336, 0.051, 0.018, bark, 0.003)
      for (let s of [-1, 1]) bolt(g, x + s * 0.141, h - 0.079, 0.244, 0.0046)
      g.push(x, h - 0.079, 0.244)
      g.box(0, 0, 0, 0.084, 0.025, 0.009, brass, 0.004)
      g.box(0, 0, 0.005, 0.07, 0.017, 0.004, ivory)
      for (let u = 0; u < t + 1; u++) g.box(-0.026 + 0.0047 * u, 0.0, 0.0073, 0.0013, 0.009, 0.00038, ink)
      g.pop()
    }
    g.box(0, h - 0.119, 0.149, 1.361, 0.021, 0.173, walnut, 0.004)
  }
  for (let j = 0; j <= 4; j++) g.box(-0.674 + 0.337 * j, 1.546, 0.155, 0.021, 0.917, 0.15, walnut, 0.003)
  plate(g, 0, 2.106, 0.079, 0.574, 0.17, P.mailbox56)
  g.item('packet56', -0.072, 1.522, 0.216, 0.551, 2.575)
  g.pin('carbon56', 0.501, 1.888, 0.162)
  g.pin('shelf56', 0, 1.613, 0.222)
  g.block(0, 0.122, 1.552, 0.264, 1.242, 1.017, 'soft')
  desk(g, 0.057, 0.784, 0.348, 1.74, 0.583, walnut)
  deskLamp(g, 0.743, 0.784, 0.26, -0.537)
  g.light(0.399, 1.42, 0.583, 0xffd390, 0.296, 0.183, 1.212)
  g.push(-0.133, 0.786, 0.357, -0.031)
  for (let k = 0; k < 10; k++) {
    g.push(random(-0.017, 0.017), k * 0.005, random(-0.019, 0.019), random(-0.137, 0.124))
    g.box(0, 0.002, 0, 0.261, 0.005, 0.323, k % 2 ? ochre : paper, 0.001)
    if (k === 9) {
      g.print(0, 0.00479, -0.072, 0.193, 0.061, P.answer56, X, back)
      for (let n = 0; n < 12; n++) g.box(-0.022, 0.0056, 0.024 + n * 0.0087, n === 11 ? 0.091 : 0.163, 0.00054, 0.0014, ink)
    }
    g.pop()
  }
  g.pop()
  g.push(-0.347, 0.784, 0.45)
  g.cyl(0, 0.012, 0, 0.064, 0.024, near, 46, 0.0043, 3)
  g.cyl(0, 0.023, 0, 0.056, 0.007, vermilion, 38, 0.001)
  g.push(-0.119, 0.0112, -0.014)
  g.lathe(
    0,
    0.0,
    0,
    [
      [0.0173, 0],
      [0.019, 0.011],
      [0.018, 0.018],
      [0.012, 0.024],
      [0.011, 0.061],
      [0.019, 0.081],
      [0.021, 0.087],
      [0.018, 0.095],
      [0, 0.096]
    ],
    leather,
    37
  )
  g.cyl(0, -0.003, 0, 0.019, 0.013, brass, 39, 0.002)
  g.pop()
  g.item('stamp56', 0.017, 0.06, -0.019, 0.176, 1.949)
  g.pop()
  for (let k = 0; k < 3; k++)
    book(g, 0.419, 0.785 + k * 0.048, 0.418, 0.229, 0.043, 0.282, k % 2 ? leather : lid, random(-0.214, 0.131))
  poster(g, -1.403, 1.894, 0.058, 0.79, 0.292, P.shoes56, -0.023)
  g.push(-1.38, 1.474, 0.071, 0, 0, -0.025)
  g.box(0, 0, 0, 0.772, 0.516, 0.012, paper)
  for (let i = 0; i < 11; i++) {
    const x = -0.33 + i * 0.065
    g.box(x - 0.031, 0, 0.0065, 0.001, 0.461, 0.0004, seam)
    for (let j = 0; j < 6; j++) {
      const y = 0.2 - j * 0.072
      if (random(0, 1) < 0.786) g.box(x - 0.003, y, 0.0066, 0.041, 0.004, 0.00056, coal)
      if (random(0, 1) < 0.194)
        g.push(x - 0.007, y, 0.0068, 0, half)
          .ring(0, 0, 0, 0.021, 0.0019, vermilion, 20, 4)
          .pop()
    }
  }
  for (let j = 0; j < 7; j++) g.box(0, 0.233 - j * 0.072, 0.0067, 0.74, 0.001, 0.0004, ink)
  g.pop()
  g.pop()
}
function china56(g: Mesh, x: number, z: number, a: number) {
  g.push(x, 0, z, a).detail(106)
  const d = 0.046
  g.cyl(0, 0.0041, 0, 0.076, 0.0082, porcelain, 51, 0.003, 3)
  g.ring(0, 0.009, 0, 0.069, 0.0029, brass, 61, 9)
  mug(g, 0, 0.009, 0, d, porcelain)
  g.ring(0, 0.093, 0, d - 0.0003, 0.00168, lid, 61, 7)
  g.ring(0, 0.022, 0, d - 0.00021, 0.0012, lid, 64, 7)
  g.ring(0, 0.1056, 0, 0.0438, 0.00213, lip, 29, 6, 0.737, 1.076)
  for (let k = 0; k < 6; k++) {
    g.push(0, 0.061, 0, (TAU * k) / 6 + 0.086)
    for (let i = 0; i < 5; i++) {
      const u = (i * TAU) / 5
      g.push(0, 0, 0, u * 0.187)
      g.ball(0, 0.011 * cos(u), d - 0.0005, 0.005, 0.0073, 0.0012, enamel56, 12, 6)
      g.pop()
    }
    g.ball(0, 0, d, 0.0055, 0.0055, 0.0017, ochre, 12, 8)
    g.pop()
  }
  g.pop()
}
function shade56(g: Stage) {
  g.push(halfW - 0.077, 0, 3.548, -half)
  // This whole pane is one sheet of hammered glass. Space in the little
  // room behind it can be inferred from the operator, boom and curtain.
  g.box(0, 1.694, 0.043, 2.67, 1.341, 0.096, bark, 0.022)
  g.plane(0, 1.694, 0.097, 2.42, 1.167, screen)
  for (let h of [1.071, 2.306]) g.box(0, h, 0.107, 2.593, 0.098, 0.119, walnut, 0.01)
  for (let s of [-1, 1]) {
    g.box(1.252 * s, 1.691, 0.106, 0.094, 1.28, 0.128, walnut, 0.011)
    g.box(0.919 * s, 1.692, 0.103, 0.027, 1.158, 0.037, brass, 0.007)
    curtain(g, 1.115 * s, 1.725, 0.232, 0.262, 1.406, false, cloth56, 3.1 * s)
  }
  g.box(0, 1.054, 0.199, 2.761, 0.063, 0.351, maple, 0.012)
  g.block(0, 0.097, 2.644, 0.39, 1.118)
  g.pin('shade56', -0.201, 1.458, 0.231)
  g.light(-0.138, 1.821, 0.296, 0xffa974, 0.633, [0.702, 0.314, 0.128])
  g.glow(0.232, 1.857, 0.208, 0xff9b54, 0.684, 0.182)
  g.shaft([0.57, 1.737, 0.155], [0.262, 0.131, 3.721], 0.322, 0.71, 0xffbc68, 0.045)
  g.pin('doorlamp56', 0, 2.612, 0.183)
  g.box(0, 2.612, 0.099, 0.79, 0.282, 0.139, coal, 0.019)
  g.box(0, 2.612, 0.168, 0.745, 0.251, 0.078, leather, 0.014)
  g.print(0, 2.612, 0.209, 0.701, 0.231, P.off56)
  plate(g, -1.872, 1.711, 0.062, 0.601, 0.181, P.studio56)
  desk(g, -0.382, 0.836, 0.559, 1.588, 0.618, maple, 1)
  g.push(-0.576, 0.836, 0.563, -0.266)
  phone(g, true, true)
  g.item('phone', 0, 0.18, 0, 0.217, 2.274)
  g.pop()
  g.push(-0.086, 0.836, 0.611, 0.193)
  for (let i = 0; i < 4; i++) book(g, 0, 0.041 * i, 0, 0.186, 0.039, 0.247, i % 2 ? ivory : leather, i * 0.091)
  g.pop()
  deskLamp(g, -1.019, 0.836, 0.43, 0.576)
  g.push(0.906, 1.087, 0.249)
  china56(g, -0.181, 0, -1.413)
  china56(g, 0.158, -0.043, 0.644)
  g.item('cup56', -0.18, 0.076, 0, 0.153, 1.946)
  g.pin('stain56', -0.182, 0.082, 0.027)
  g.pop()
  g.push(1.156, 0, 0.377, -0.113)
  chair(g, 0.037, 0, 0.43, -0.566, maple, leather, true)
  g.pop()
  g.pop()
}
function gooseneck56(g: Mesh) {
  g.push().detail(134)
  g.cyl(0, 0.015, 0, 0.112, 0.029, rubber, 64, 0.009, 3)
  g.cyl(0, 0.039, 0, 0.109, 0.03, lid, 64, 0.008)
  g.cyl(0, 0.073, -0.021, 0.032, 0.052, brass, 43, 0.006)
  const points: V3[] = []
  for (let k = 0; k < 34; k++) {
    const f = k / 33
    const m: V3 = [0, 0.094 + f * 0.32, -0.022 + 0.123 * f * f * f]
    points.push(m)
    if (k % 2 === 0) g.ball(...m, 0.012, 0.0058, 0.013, chrome, 16, 8)
  }
  g.tube(points, 0.0105, gun, 20)
  g.push(0, 0.453, 0.139, 0, 1.172)
  g.cyl(0, 0, 0, 0.042, 0.133, chrome, 47, 0.005, 3)
  g.cyl(0,.062,0,.0444,.0143,cast,73,.003,4)
  g.cyl(0,.089,0,.0412,.044,mesh,57,.006,4)
  g.ball(0,.105,0,.0406,.0186,.0406,near,63,27)
  // A ribbed fifties microphone, with a fine metal weave in the gaps.
  for(let k=-8;k<=8;k++){
    let z=k*.00419
    let span=.0386*Math.sqrt(1-(z/.0386)**2)
    const path:V3[]=[]
    for(let j=-12;j<=12;j++){
      const x=span*j/12
      path.push([x,.106+.01946*Math.sqrt(1-(x*x+z*z)/.001681),z])
    }
    g.tube(path,k%2===0?.00126:.00052,k%2?gun:chrome,8)
  }
  for(let i=0;i<12;i++){
   g.push(0,.0,0,i*TAU/12)
   g.rod([0,.071,.041],[0,.108,.041],.00113,chrome,7)
   g.pop()
  }
  for(let k=0;k<4;k++)g.ring(0,.07+k*.012,0,.041,.00163,brass,64,10)
  g.ring(0,.112,0,.0372,.00243,chrome,64,9)
  g.ring(0,.1127,0,.0357,.0017,brass,64,8)
  g.pop()
  g.pop()
}
function cans56(g: Mesh) {
  g.push().detail(78)
  for (const s of [-1, 1]) {
    g.push(0.076 * s, 0.027, 0.033, 0, -0.051, half)
    g.cyl(0, 0.001, 0, 0.064, 0.048, coal, 43, 0.011)
    g.ring(0, -s * 0.027, 0, 0.049, 0.013, leather, 45, 9)
    g.cyl(0, s * 0.025, 0, 0.031, 0.012, gun, 29, 0.002)
    g.pop()
  }
  const path: V3[] = []
  for (let n = 0; n <= 40; n++) {
    const a = (n * PI) / 40
    path.push([0.113 * cos(a), 0.029, 0.024 - 0.167 * sin(a)])
  }
  g.tube(path, 0.011, leather, 19)
  g.tube(
    path.map((v) => [v[0], v[1] + 0.012, v[2]]),
    0.0035,
    chrome,
    9
  )
  g.pop()
}
function bench56(g: Stage) {
  g.push(deskX, 0, deskZ, PI)
  desk(g, 0, 0.769, 0, 2.813, 1.018, walnut, -1)
  g.pop()
  g.box(deskX, 0.778, deskZ, 2.651, 0.014, 0.886, tableTop, 0.007)
  g.push(...board, PI, slant)
  board56(g)
  g.pin('levers56', 0.016, -0.002, 0.014)
  g.item('desk56', 0, 0.01, 0.073, 0.445, 2.42)
  g.pop()
  g.block(deskX, deskZ, 1.104, 0.865, 0.531, 0.769, 'soft')
  g.push(deskX - 1.089, 0.788, deskZ - 0.123, PI + 0.267)
  gooseneck56(g)
  g.box(0.042, 0.027, 0.189, 0.224, 0.052, 0.106, bakelite, 0.011, 3)
  g.box(0.041, 0.064, 0.191, 0.188, 0.032, 0.074, vermilion, 0.009, 4)
  g.print(0.041, 0.0806, 0.19, 0.141, 0.0518, P.start56, X, back, 0.251)
  g.item('talk56', 0.031, 0.123, 0.147, 0.206, 2.185)
  g.pin('handover56', 0.031, 0.111, 0.147)
  g.pop()
  g.push(deskX + 0.841, 0.85, deskZ - 0.142, 0.356)
  cans56(g)
  g.pin('cans56', 0, 0.097, 0)
  wire(g, [0.088, 0.046, 0.038], [0.312, 0.039, 0.128], 0.038, 0.004, coal)
  g.pop()
  g.push(deskX + 0.957, 0.787, deskZ + 0.204, PI - 0.197)
  book(g, 0, 0, 0, 0.358, 0.022, 0.246, leather)
  g.print(0, 0.023, 0, 0.323, 0.095, P.western56, X, back)
  g.pop()
  cassette(g, deskX - 0.817, 0.789, deskZ + 0.187, 0.541, 1)
  for (const i of [-1, 1]) {
    const x = deskX + i * 1.299
    g.push(x, 0.784, deskZ + 0.285, PI - i * 0.231)
    g.box(0, 0.138, 0, 0.172, 0.273, 0.174, walnut, 0.013)
    g.box(0, 0.139, 0.086, 0.15, 0.25, 0.018, cloth56, 0.009)
    for (let k = 0; k < 16; k++) g.box(0, 0.057 + k * 0.011, 0.099, 0.149, 0.003, 0.005, ink, 0.0014)
    if (i === 1) g.pin('speaker56', 0, 0.137, 0.111)
    g.pop()
  }
  deskLamp(g, deskX - 0.787, 0.785, deskZ + 0.339, PI + 0.305)
  chair(g, deskX + 1.623, 0, 4.778, 2.354, walnut, enamel56)
  g.light(-0.12, 2.515, 5.691, 0xffdbb4, 1.032, [0.482, 0.112, 0.122])
}
function shelf56(g: Stage, x: number, z: number, a: number) {
  g.push(x, 0, z, a).detail(34)
  g.box(0, 1.164, -0.276, 1.047, 2.319, 0.068, walnut, 0.008)
  for (const s of [-1, 1]) g.box(s * 0.506, 1.156, 0, 0.042, 2.312, 0.62, maple, 0.007)
  g.block(0, 0, 1.053, 0.627, 2.328)
  for (let i = 0; i < 5; i++) {
    const y = 0.094 + i * 0.447
    g.box(0, y, 0, 1.067, 0.031, 0.64, walnut, 0.006)
    for (let j = 0; j < 2; j++) {
      rack(g, j * 0.478 - 0.241, y + 0.021, 0.059, 0.453, 0.345, 0.426, (i * 2 + j) % 3, i === 1 ? cast : lid)
    }
  }
  g.box(0, 2.29, 0, 1.114, 0.071, 0.676, maple, 0.007)
  wire(g, [-0.361, 2.331, 0], [-0.817, 3.371, -0.312], 0.429, 0.014, rubber)
  g.pop()
}
export function onair56(g: Stage) {
  theatre56(g)
  clockFace(g)
  letters56(g)
  shade56(g)
  bench56(g)
  shelf56(g, halfW - 0.491, 5.98, -half)
  shelf56(g, -halfW + 0.473, 5.283, half)
  g.push(-2.274, 0, 0.139)
  cupboard(g, 0, 0, 0, 1.466, 1.28, 0.432, walnut, 3)
  g.block(0, 0.174, 1.481, 0.55, 1.3)
  plant(g, 0.362, 1.308, 0.238, 0.118, 23)
  for (let k = 0; k < 4; k++) book(g, -0.306, 1.293 + k * 0.057, 0.189, 0.37, 0.053, 0.314, leather, k * 0.017)
  g.pop()
  g.push(2.414, 0, 0.49, -0.216)
  chair(g, 0.0, 0, 0.181, -0.411, walnut, leather)
  g.pop()
  g.pin('exit56', 0.129, 1.02, 0.108)
}
function liveBanner(g: Mesh) {
  g.print(0, 0, 0, 0.702, 0.231, P.air56, X, Y, 1.942)
}
export const boothParts56 = { second56, banner56: liveBanner }
type Put = (id: string, m: mat4) => void
export function boothMotion56(g: Stage, put: Put, opt: { flags?: Record<string, boolean>; time: number }) {
  if (g.id !== 'onair') return
  const f = opt.flags ?? {}
  const t = opt.time
  const second = ((Math.floor(t) + 0.11 * sin((t % 1) * 22) * Math.exp(-8 * (t % 1))) * TAU) / 60
  put('second56', pose([hub[0], hub[1], hub[2] - 0.37], PI, 0, second))
  if(f.live56){
   put('banner56',pose([halfW-.29,2.612,3.548],-half))
   const hand:V3=[-1.786,.934+.00041*sin(22.327*t),5.103]
   put('reach',pose(hand,PI+.089,-.223,.132))
   put('leftSleeve',pose(hand,PI+.089,-.223,.132))
  }
  const values = f.ready56 ? target56 : liveDesk56.init
  for (let i = 0; i < 4; i++) {
    const a = values[i],
      x = channelX56(i)
    put('lever56', pose([x, rowY56(a), 0.016], 0, 0, 0, 1, pose(board, PI, slant)))
    put(['cyan56', 'off56', 'amber56'][a], pose([x + 0.058, rowY56(a), 0.007], 0, 0, 0, 1, pose(board, PI, slant)))
    put(
      'arm56',
      pose([x, 0.21, 0.022], 0, 0, 0.846 - (a === 1 ? 0 : 0.551 + 0.161 * sin(t * 9.16 + 3 * i)), 1, pose(board, PI, slant))
    )
  }
}
