// Dormitory, lower berth. Film insert. Coordinates are metres; the two cups
// hang through loops on a bunk, their diaphragms tied with a waxed cotton line.
import { type Mesh, M, lamp, solid, type Path, type Material } from '../graphics/mesh.ts'
import { type Stage, brass, ochre, bark, copper, zinc, rail, wood, gun, ink, ivory, cloth, paper, green } from './stage.ts'
import {
  type V3,
  X,
  Y,
  Z,
  PI,
  TAU,
  half,
  sin,
  cos,
  max,
  min,
  mix,
  smooth,
  norm,
  cross,
  sub,
  rand,
  pose,
  pt
} from '../core/math.ts'
import { P } from './type.ts'
import { mug, book, stool, photo, phone, receiver, deskLamp } from './objects.js'
import { plant } from './house.js'
const coal = M(11, 0x22202b, 0.099, 0.702)
const ivoryPaper = M(18, [1.211, 1.051, 0.832], 0.163, 0.647, 0.043)
const blueBand = M(11, 0x326e97, 0.153, 0.637)
const redBand = M(11, 0xc64434, 0.132, 0.634)
const stamp = M(11, 0x30855c, 0.112, 0.788)
const cotton = M(17, 0xebcda2, 0.141, 0.655)
const naval = M(1, 0x21748b, 0.329, 0.349, 0.371)
const maple = M(13, 0xb57946, 0.574, 0.341, 0.153)
const rust = M(4, 0x755a42, 0.439, 0.421, 0.316)
const shoji = M(18, 0xffdfa6, 1, 0.827, 0.042, 0.011, 43)
const wire = M(2, 0x451824, 0.169, 0.128, 0.521)
const ribbon = M(2, 0xc35229, 0.106, 0.26, 0.314)
const clearcoat = M(2, 0xf19d31, 0.137, 0.226, 0.357)
const inkBlue = M(17, 0x426593, 0.34, 0.797)
const tick = M(11, 0x103036, 0.18, 0.662)
const offWhite = M(17, 0xffebc7, 0.391, 0.692)
const back: V3 = [0, 0, -1]
const switchBrass = M(1, 0xbf8850, 0.203, 0.257, 0.611)
const threadPaint = M(11, 0xe42c19, 0.031, 0.61, 0.074, 0.189)
export const cupY = 0.355,
  cupZ = 1.573,
  cupX = 0.316
function cup(g: Mesh, girl: boolean) {
  const border = girl ? blueBand : redBand,
    fn = (y: number) => 0.029 + y * 0.142
  g.lathe(
    0,
    0,
    0,
    [
      [0.0011, 0.002],
      [0.025, 0.002],
      [0.027, 0.001],
      [0.0283, 0.0],
      [0.029, 0],
      [fn(0.095), 0.095],
      [0.0427, 0.0956],
      [0.0419, 0.096],
      [0.0415, 0.094],
      [0.0287, 0.0049],
      [0.0273, 0.004],
      [0.027, 0.00293],
      [0.0021, 0.00293]
    ],
    ivoryPaper,
    124
  )
  g.ring(0, 0.095, 0, 0.04241, 0.00148, ivoryPaper, 117)
  g.ring(0, 0.00044, 0, 0.02847, 0.00071, ivoryPaper, 111)
  g.ring(0, 0.028, 0, fn(0.028) + 0.00013, 0.00017, ivoryPaper, 111)
  for (let y of [0.006, 0.009, 0.074, 0.081, 0.083, 0.09]) {
    const h = y === 0.074 ? 0.00441 : y === 0.09 ? 0.0021 : 0.00091
    g.lathe(
      0,
      0,
      0,
      [
        [fn(y) + 0.00017, y],
        [fn(y + h) + 0.00017, y + h]
      ],
      border,
      109
    )
  }
  // A seam, machine crimp and hand-drawn animal, all following the taper.
  for (let i = 0; i < 77; i++) {
    const a = (TAU * i) / 77
    g.rod([0.02896 * cos(a), 0.00062, 0.02896 * sin(a)], [0.0296 * cos(a), 0.0048, 0.0296 * sin(a)], 0.000121, cotton, 5)
  }
  g.rod([-0.02096, 0.003, -0.02096], [-0.03021, 0.09456, -0.03021], 0.000301, ivoryPaper, 9)
  // Each mark is wrapped onto the actual cone instead of floating in front
  // of the paper. On both sides the ears of the rabbit point up in world space.
  for (const side of [-1, 1]) {
    const k = girl ? 1 : -1,
      random = rand(side * 941)
    function spot(x: number, y: number, depth = 0.00035): V3 {
      let a = (-k * y) / 0.0359,
        b = 0.04 + k * x * side,
        r = fn(b) + depth
      return [sin(a) * r, b, side * r * cos(a)]
    }
    function fill(cx: number, cy: number, w: number, h: number, depth: number, m: Material) {
      g.grid(59, 7, TAU * max(w, h), h, m, (u, v) => {
        let A = TAU * u
        const q = spot(cx + w * v * sin(A), cy + v * h * cos(A), depth)
        const n = norm([q[0], -0.143 * fn(q[1]), q[2]])
        return [...q, ...n, w * v * sin(A), h * v * cos(A)]
      })
    }
    if (girl) {
      fill(0, -0.002, 0.0117, 0.0089, 0.00023, blueBand)
      for (let l of [-1, 1]) {
        const path: Path = []
        for (let i = 0; i <= 29; i++)
          path.push(spot(l * 0.0052 + 0.0029 * cos((i * TAU) / 29), 0.011 + 0.009 * sin((i * TAU) / 29)))
        g.tube(path, 0.00106, border, 9)
        fill(l * 0.0043, -0.0013, 0.00121, 0.00141, 0.00046, ivoryPaper)
      }
      fill(0, -0.0042, 0.00164, 0.00106, 0.00049, redBand)
    } else {
      for (let l = 0; l < 5; l++) {
        const a = (l * 2 * TAU) / 5 + half + 0.153,
          b = a + (2 * TAU) / 5,
          r = 0.0187
        const points: Path = []
        for (let j = 0; j < 23; j++) {
          const x = mix(r * cos(a), r * cos(b), j / 22),
            y = mix(r * sin(a), r * sin(b), j / 22)
          points.push(spot(x + random(-0.000158, 0.000158), y + random(-0.00016, 0.00016)))
        }
        g.tube(points, 0.00113, stamp, 7)
      }
      for (let l of [-1, 1]) fill(l * 0.00279, 0.0017, 0.0011, 0.00127, 0.00053, coal)
    }
  }
  // The knotted stop crosses the small hole. Face the folded seam away from the lens.
  g.cyl(0, 0.00177, 0, 0.00201, 0.00126, bark, 39, 0.00031)
  g.cyl(0, 0.00128, 0, 0.00129, 0.00123, coal, 39, 0.00031)
  g.rod([-0.0148, 0.004, 0.0], [0.0147, 0.004, 0], 0.00107, wood, 12)
  for (let j = 0; j < 4; j++) {
    g.push(j * 0.0015 - 0.003, 0.004, 0, 0, 0, -half)
    g.ring(0, 0, 0, 0.00159, 0.00071, threadPaint, 19)
    g.pop()
  }
  g.tube(
    [
      [0, 0.00124, 0],
      [0.00018, 0.0041, 0.00033],
      [0.0014, 0.0061, -0.0016],
      [0.0047, 0.0068, -0.0057],
      [0.0091, 0.0049, -0.0093]
    ],
    0.00081,
    threadPaint,
    8
  )
  g.ring(0, 0.0641, 0, fn(0.0641) + 0.00056, 0.00151, cotton, 77)
}
function yarn(g: Mesh) {
  const route: Path = []
  for (let j = 0; j <= 214; j++) {
    const x = cupX * (j / 107 - 1),
      y = -0.021 * (1 - (x / cupX) ** 2)
    route.push([x, y, 0])
  }
  const loose = rand(22),
    m = M(11, 0xf5452c, 0.013, 0.61, 0.014, 0.086, 45)
  g.tube(route, 0.00087, m, 13)
  for (let k of [0, 1]) {
    const path: Path = []
    for (let j = 0; j <= 1407; j++) {
      const x = cupX * (j / 703.5 - 1),
        y = -0.021 * (1 - (x / cupX) ** 2),
        a = Math.PI * k + (TAU * j) / 9.3
      path.push([x, y + 0.00078 * sin(a), 0.00078 * cos(a)])
      if (j % 17 === 0) {
        const length = loose(0.001, 0.00341)
        g.tube(
          [
            [x, y, 0],
            [x + 0.001, y + length * sin(a), length * cos(a)],
            [x + 0.0026, y + length * 1.25 * sin(a), length * 0.78 * cos(a)]
          ],
          0.000053,
          m,
          6
        )
      }
    }
    g.tube(path, 0.000237, k ? m : { ...m, c: [0.987, 0.234, 0.073] }, 6)
  }
}

function weave(g: Mesh, m: Material, x: number, y: number, z: number, w: number, d: number, h: number, skew: number) {
  const point = (u: number, v: number): V3 => {
    const dx = (u - 0.5) * w,
      dz = (0.5 - v) * d,
      a = max(0.0001, 1 - (u * 2 - 1) ** 2),
      b = max(0.0001, 1 - (v * 2 - 1) ** 2)
    const tuck = (a * b) ** 0.281
    const diagonals =
      0.013 * sin(dx * 11.19 + dz * 2.31 + skew) +
      0.0078 * sin(dx * 29.34 - 3.31 * dz + skew * 1.34) +
      0.0031 * sin(dx * 49.7 + dz * 71.1 + 2.108 * skew)
    const gathers = 0.0063 * sin(56 * u + 5 * v) * Math.exp(-14 * v) + 0.008 * sin(49 * v + 7 * u + skew) * (1 - a) ** 2
    return [
      x + dx + 0.009 * sin(dz * 14 + skew) + 0.026 * sin(4 * dz),
      y + tuck * (h + diagonals * 1.27 + gathers) + 0.001,
      z + dz + 0.013 * cos(7 * dx + skew) + 0.008 * sin(19 * dx + skew)
    ]
  }
  g.grid(123, 97, w, d, m, (u, v) => {
    let n = norm(
      cross(sub(point(u + 0.00035, v), point(u - 0.00035, v)), sub(point(u, v + 0.00035), point(u, v - 0.00035)))
    )
    return [...point(u, v), ...n, w * u, d * v]
  })
  for (const v of [0.04, 0.966]) {
    let stitch: Path = []
    for (let i = 0; i <= 81; i++) stitch.push(point(i / 81, v))
    g.tube(stitch, 0.0021, offWhite, 9)
  }
}
function china(g: Stage, x: number, z: number) {
  // A rotating firefly night-light, cut paper and a tiny brass wind vane.
  g.push(x, 0, z, -0.239)
  g.cyl(0, 0.023, 0, 0.139, 0.046, maple, 63, 0.011)
  g.cyl(0, 0.061, 0, 0.12, 0.037, coal, 67, 0.007)
  g.lathe(
    0,
    0.077,
    0,
    [
      [0.086, 0],
      [0.104, 0.01],
      [0.108, 0.031],
      [0.109, 0.043],
      [0.109, 0.264],
      [0.106, 0.279],
      [0.096, 0.293],
      [0.086, 0.296]
    ],
    M(18, 0xffaf54, 0.113, 0.633, 0.01, 2.184),
    82
  )
  for (let i = 0; i < 9; i++) g.ring(0, 0.109 + i * 0.029, 0, 0.109, 0.00098, maple, 68)
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6
    g.rod([0.109 * cos(a), 0.048, 0.109 * sin(a)], [0.109 * cos(a), 0.372, 0.109 * sin(a)], 0.0051, naval, 13)
  }
  g.cyl(0, 0.381, 0, 0.115, 0.023, naval, 71, 0.008)
  g.ring(0, 0.386, 0, 0.109, 0.008, switchBrass, 77)
  g.light(0.0, 0.253, 0.0, 0xffb263, 0.862, 0.142)
  g.glow(0, 0.271, 0.133, 0xffc972, 0.196, 0.251)
  g.pop()
}
function frame(g: Stage) {
  const rail = M(3, 0x193438, 0.417, 0.376, 0.24)
  for (const x of [-1.065, 1.065]) {
    for (const z of [0.689, 1.673]) {
      g.cyl(x, 0.669, z, 0.039, 1.339, naval, 33, 0.011)
      for (let y of [0.046, 0.197, 0.926, 1.239]) {
        g.cyl(x, y, z, 0.046, 0.091, rail, 32, 0.006)
        g.ring(x, y + 0.034, z, 0.046, 0.0027, brass, 31)
      }
      g.ball(x, 1.339, z, 0.04, 0.032, 0.04, switchBrass, 31, 19)
    }
    g.rod([x, 0.479, 0.669], [x, 0.479, 1.686], 0.017, rail, 23)
    g.rod([x, 0.649, 0.669], [x, 0.649, 1.686], 0.017, naval, 23)
  }
  for (let z of [0.69, 1.674]) {
    g.box(0, 0.922, z, 2.143, 0.11, 0.052, naval, 0.008)
    g.box(0, 0.061, z, 2.139, 0.067, 0.048, naval, 0.008)
    g.box(0, 0.948, z, 2.132, 0.013, 0.058, ivory, 0.003)
  }
  for (let x = -0.958; x < 1.0; x += 0.151) g.box(x, 0.967, 1.179, 0.147, 0.061, 0.969, maple, 0.009)
  g.box(0, 1.054, 1.188, 2.041, 0.143, 0.914, offWhite, 0.065)
  g.box(0, 0.149, 1.155, 2.032, 0.142, 0.937, offWhite, 0.058)
  g.box(0.0, 0.243, 1.147, 2.01, 0.061, 0.918, inkBlue, 0.027)
  weave(g, cloth, -0.653, 0.278, 0.991, 0.568, 0.453, 0.115, 0.841)
  weave(g, inkBlue, 0.198, 0.265, 1.045, 1.103, 0.769, 0.116, 2.547)
  weave(g, cloth, 0.68, 0.239, 1.124, 0.602, 0.769, 0.091, 1.313)
  weave(g, cloth, 0.167, 1.117, 1.161, 1.966, 0.887, 0.136, 0.63)
  for (const i of [-1, 1]) {
    g.push(0.211 * i, 0.153, 1.355, 0, 0, 0.014 * i)
    g.box(0, 0, 0, 0.482, 0.137, 0.089, maple, 0.011)
    g.box(0, 0.01, 0.062, 0.314, 0.051, 0.049, rust, 0.008)
    g.pop()
  }
}
function shoebox(g: Stage) {
  g.floor(0, 1.5, 3, 3, 0)
  for (let k = 0; k < 3; k++) {
    g.box(0, -0.052, 0.586 + k * 1.011, 3.721, 0.104, 1.008, M(15, 0xd5bb84, 0.74, 0.633), 0.024)
    g.box(0, -0.018, 0.122 + k * 1.011, 3.594, 0.044, 0.056, tick, 0.012)
  }
  g.box(0, 1.302, 0.102, 3.886, 2.785, 0.177, maple, 0.026)
  g.plane(0, 1.012, 0.202, 3.5, 2.02, shoji, X, Y)
  for (let x of [-1.744, 0, 1.744]) g.box(x, 1.055, 0.221, 0.076, 2.116, 0.081, maple, 0.008)
  for (let j = 0; j < 15; j++) {
    g.box((j - 7) * 0.219, 1.021, 0.206, 0.013, 2.028, 0.016, bark, 0.002)
  }
  for (let j = 0; j < 9; j++) g.box(0, j * 0.24 + 0.067, 0.213, 3.511, 0.016, 0.017, bark, 0.003)
  g.box(0, 0.196, 0.243, 3.677, 0.421, 0.131, maple, 0.016)
  for (let x of [-1.821, 1.821]) {
    g.box(x, 1.096, 1.842, 0.106, 2.246, 3.645, M(10, 0xc7b494, 0.818, 0.711), 0.018)
    g.box(x * 0.957, 0.213, 1.842, 0.089, 0.42, 3.645, wood, 0.014)
    for (let y of [0.068, 0.417, 1.847]) g.box(x * 0.944, y, 1.878, 0.049, 0.053, 3.606, maple, 0.011)
  }
  g.box(0, 1.211, 3.27, 3.694, 2.431, 0.157, bark, 0.018)
  g.box(0, 2.26, 1.64, 3.694, 0.134, 3.335, wood, 0.013)
}
function rockers(g: Stage) {
  g.push(-1.391, 0, 1.844, 0.617)
  g.box(0, 0.183, 0.0, 0.561, 0.366, 0.59, maple, 0.034)
  for (let y of [0.126, 0.298]) {
    g.box(0, y, 0.31, 0.502, 0.137, 0.05, wood, 0.009)
    g.box(0, y, 0.34, 0.113, 0.023, 0.027, switchBrass, 0.009)
  }
  g.push(0, 0.372, 0)
  china(g, 0, 0)
  g.pop()
  g.pop()
  plant(g, 1.361, 0.0, 1.261, 0.136, 23)
  g.push(0.668, 0, 1.794, 0.229)
  for (let i = 0; i < 5; i++)
    book(g, 0, 0.016 + 0.033 * i, 0, 0.237, 0.032, 0.253, [inkBlue, cloth, redBand, stamp, maple][i], -0.031 * i)
  mug(g, -0.311, 0.007, 0.162)
  g.pop()
  g.push(-0.836, 0, 2.227, 0.719)
  stool(g)
  g.pop()
}
function suspended(g: Stage) {
  for (const k of [-1, 1]) {
    g.push(k * (cupX + 0.0641), cupY, cupZ)
    // Hold both cups by their seams. A lead from the top bunk takes the weight.
    for (const side of [-1, 1]) {
      const a: V3 = [0, 0.54, 0.0988],
        b: V3 = [0.0, 0.11, 0.0274 * side + 0.022],
        c: V3 = [0.0, 0.003, 0.0379 * side]
      g.tube([a, b, c], 0.00116, cotton, 9)
    }
    g.push(0, 0.558, 0.099, 0, 0, half)
    g.ring(0, 0, 0, 0.051, 0.00293, cotton, 49)
    g.pop()
    g.rod([-0.019, 0.39, 0.072], [0.019, 0.424, 0.076], 0.0044, bark, 17)
    g.rod([-0.031, 0.424, 0.076], [0.032, 0.391, 0.073], 0.0044, bark, 17)
    g.pop()
  }
  // The red cord is a continuous, displaced strand with a pair of filaments.
  g.push(0, cupY, cupZ)
  yarn(g)
  g.pop()
  for (const k of [-1, 1]) {
    g.push(k * cupX, cupY, cupZ, 0, 0, -k * half)
    cup(g, k === 1)
    g.pop()
  }
}
export function sleepOver(g: Stage) {
  shoebox(g)
  frame(g)
  rockers(g)
  suspended(g)
  g.light(0.412, 0.593, 0.438, 0xffc995, 1.213, [0.493, 0.367, 0.151])
  g.light(0.531, 0.834, 2.524, 0x7196cc, 0.291, [0.428, 0.232, 0.284])
  g.light(0.03, 0.624, 1.291, 0xffcc8c, 0.072, [0.462, 0.136, 0.07])
  g.light(-0.342, 0.261, 1.741, 0xffc287, 0.032, 0.189)
  g.light(-1.209, 1.352, 1.936, 0xffb86e, 0.342, [0.137, 0.112, 0.136])
  g.light(-1.173, 0.318, 0.451, 0xffb867, 1.163, [0.511, 0.22, 0.116])
  g.light(1.236, 1.721, 0.478, 0x7297c7, 1.006, 0.318)
  g.shaft([1.34, 1.409, 0.291], [0.084, 0.063, 2.233], 0.26, 0.739, 0x6c99bd, 0.012, 0.184)
}

const whitePhone = M(11, [1.296, 1.224, 1.101], 0.237, 0.194, 0.176)
const coldWood = M(13, 0x654834, 0.619, 0.317, 0.113)
const speckle = M(1, 0x38484e, 0.537, 0.387, 0.478)
const weathered = M(9, 0x9ba19a, 0.872, 0.761)
const redHot = lamp(0xef2719, 3.608)
const ridge = M(3, 0x223636, 0.215, 0.286, 0.417)
const insulated = M(4, 0x3a2922, 0.119, 0.279, 0.164)
const frost = M(11, [1.216,1.122,1.031], 0.13, 0.101, 0.319, 0, 47)
function rotary(g: Stage, x: number, y: number, z: number) {
  g.push(x, y, z, 0.133)
  phone(g, null, false, true, whitePhone, P.whiteWest)
  // A lead pulled over the edge of the counter; coils compress behind the mouthpiece.
  g.tube(
    [
      [-0.142, 0.05, -0.043],
      [-0.18, 0.034, -0.041],
      [-0.226, 0.018, -0.029],
      [-0.23, 0.017, 0.03]
    ],
    0.005,
    insulated,
    21
  )
  const path: Path = []
  for (let i = 0; i <= 2371; i++) {
    const t = i / 2371,
      a = 38 * TAU * t
    const x = -0.23 + 0.172 * t ** 3 - 0.031 * sin(PI * t)
    const z = 0.03 + 0.409 * t,
      y = 0.0175 - 0.091 * t ** 9
    const slope = 0.132 * cos(PI * t) - 0.929 * t * t
    path.push([x + 0.011 * cos(a), y + 0.011 * sin(a), z + 0.011 * cos(a) * slope])
  }
  g.tube(path, 0.0037, insulated, 9)
  g.tube(
    [
      [-0.047, -0.074, 0.432],
      [-0.076, -0.191, 0.456],
      [-0.226, -0.762, 0.458]
    ],
    0.006,
    insulated,
    22
  )
  g.pop()
}
function ironwork(g: Stage) {
  g.box(0, 0.229, 0.162, 2.41, 1.38, 0.172, speckle, 0.018)
  for (const k of [-1, 1]) {
    g.push(k * 0.961, 0.283, 1.066, k * -half)
    g.box(0, 0, 0, 1.915, 1.43, 0.156, weathered, 0.027)
    g.box(0, -0.147, 0.084, 1.861, 0.534, 0.033, ridge, 0.013)
    for (let z of [-0.863, 0, 0.837]) {
      g.box(z, -0.033, 0.117, 0.037, 1.371, 0.093, speckle, 0.009)
      for (let j = 0; j < 5; j++) {
        g.push(z, -0.418 + 0.22 * j, 0.172, 0, half)
        g.cyl(0, 0, 0, 0.011, 0.014, switchBrass, 8, 0.003)
        g.pop()
      }
    }
    g.pop()
  }
  g.box(0, 0.992, 1.128, 1.983, 0.089, 1.944, speckle, 0.023)
  for (let k = -3; k <= 3; k++) {
    g.push(k * 0.235, 0.346, 0.29)
    g.box(0, 0.033, 0.0, 0.229, 0.611, 0.079, k % 2 ? maple : coldWood, 0.007)
    g.box(0, -0.039, 0.042, 0.202, 0.197, 0.079, speckle, 0.009)
    for (let b of [-1, 1]) {
      g.push(b * 0.047, -0.047, 0.081, 0, half)
      g.cyl(0, 0.013, 0, 0.036, 0.026, switchBrass, 29, 0.005)
      g.cyl(0, 0.031, 0, 0.031, 0.015, ink, 31, 0.004)
      g.ring(0, 0.036, 0, 0.016, 0.003, brass, 33, 8)
      g.pop()
    }
    g.box(0, 0.119, 0.059, 0.146, 0.069, 0.047, coal, 0.008)
    for (let i = -1; i <= 1; i++) {
      g.push(i * 0.038, 0.118, 0.086, 0, half)
      g.cyl(0, 0, 0, 0.015, 0.013, copper, 29, 0.003)
      g.ball(0, 0.007, 0, 0.011, 0.014, 0.011, k === 2 && i === 0 ? redHot : wire, 24, 14)
      g.pop()
    }
    g.pop()
  }
  g.box(0, 0.021, 0.417, 1.791, 0.073, 0.31, maple, 0.016)
  for (const j of [-1, 1]) g.rod([j * 0.895, 0.753, 0.6], [j * 0.558, 0.991, 0.6], 0.019, ridge, 12)
  g.rod([-0.897, 0.776, 0.574], [0.897, 0.776, 0.574], 0.021, switchBrass, 21)
  g.rod([-0.229, 0.832, 0.565], [0.229, 0.832, 0.565], 0.028, lamp(0x96e4fa, 2.731), 34)
}
// Someone counted them into a pile of three and a pile of four.
// A piece of pink plaster keeps the top coin dry.
function change(g: Stage) {
  const penny = M(11, 0xbf7545, 0.057, 0.329, 0.734),
    edge = M(11, 0xe19d6e, 0.104, 0.247, 0.783)
  const band = M(17, 0xff9195, 0.022, 0.618),
    pad = M(11, 0xf8b9a9, 0.022, 0.833)
  g.push(-0.187, -0.00046, 1.163, -0.069)
  g.box(0, 0, 0, 0.184, 0.00056, 0.0935, ivoryPaper, 0.000149)
  g.print(0, 0.000431, 0, 0.1834, 0.0931, P.sevenCalls, X, back)
  for (let i = 0; i < 2; i++) {
    g.push(0.029 + i * 0.029, 0.00057, -0.022 + i * 0.007, -0.134 + i * 0.741)
    for (let j = 0; j < i + 3; j++) {
      g.push(0.00063 * cos(j * 4), 0.00075 + j * 0.0015, 0.00077 * sin(j * 5), j * 0.641)
      g.cyl(0, 0, 0, 0.01175, 0.00146, penny, 76, 0.000184)
      g.ring(0, 0.00069, 0, 0.01115, 0.000142, edge, 74, 9)
      g.ring(0, 0.00074, 0, 0.0104, 0.000032, edge, 81, 7)
      if (j == i + 2) {
        g.box(-0.00231, 0.00078, 0, 0.00089, 0.000103, 0.0061, edge, 0.000048)
        g.ring(0.0018, 0.00076, 0, 0.00261, 0.000164, edge, 48, 8)
        for (let u of [-1, 1]) {
          for (let l = 0; l < 8; l++) {
            let a = l * 0.17 - 0.35
            g.push(0.008 * cos(a) * u, 0.000812, 0.008 * sin(a), -u * a - 0.6)
            g.ball(0, 0, 0, 0.00124, 0.000149, 0.0004, edge, 11, 6)
            g.pop()
          }
        }
      }
      g.pop()
    }
    if (i === 1) {
      g.box(0.001, 0.00627, 0.00073, 0.0234, 0.000399, 0.00783, band, 0.000186)
      g.box(0.001, 0.00651, 0.00073, 0.008, 0.000241, 0.007931, pad, 0.000112)
      for (let j of [-1, 1])
        for (let x = 0; x < 3; x++)
          for (let z = -1; z <= 1; z++)
            g.disc(0.001 + j * (0.00513 + 0.00185 * x), 0.00649, 0.00073 + 0.0021 * z, 0.000274, rust, 13)
    }
    g.pop()
  }
  g.pop()
}
function booth(g: Stage) {
  // Light leaking from the pilot lamps catches water beading on the dial.
  g.box(0, -0.076, 1.001, 1.748, 0.144, 0.822, coldWood, 0.023)
  for (let i = 0; i < 9; i++) g.box((i - 4) * 0.193, -0.019, 1.0, 0.191, 0.036, 0.821, maple, 0.004)
  g.box(0.0, -0.053, 1.412, 1.768, 0.099, 0.017, switchBrass, 0.006)
  g.box(0.0, -0.082, 1.417, 1.74, 0.006, 0.017, gun, 0.002)
  rotary(g, -0.206, 0.002, 0.961)
  change(g)
  g.push(0.239, 0.032, 1.207, -0.277, -half - 0.321, 0.018)
  receiver(g, whitePhone, true)
  const rnd = rand(302)
  for (let i = 0; i < 42; i++) {
    let r = rnd(0.00049, 0.00246),
      u = rnd(-0.71, 0.71),
      rad = 0.018 + 0.016 * u ** 4,
      a = rnd(1.197, 3.75)
    g.ball(
      0.135 * u,
      0.006 - 0.042 * u * u + rad * 0.89 * cos(a),
      rad * 1.04 * sin(a),
      r,
      r * 0.871,
      r * 0.921,
      frost,
      12,
      8
    )
  }
  g.pop()
  g.tube(
    [
      [0.076, 0.041, 1.223],
      [0.033, 0.047, 1.273],
      [0.033, 0.021, 1.392],
      [-0.037, -0.11, 1.463],
      [-0.102, -0.433, 1.46]
    ],
    0.0053,
    insulated,
    19
  )
  const socket = pose([0.239, 0.032, 1.207], -0.277, -half - 0.321, 0.018)
  pose([0.126, -0.035, 0], 0, 0, -0.247, 1, socket)
  const [tx, ty, tz] = pt(socket, -0.011, -0.0434, 0)
  const twist: Path = []
  for (let i = 0; i <= 92; i++) {
    const x = i / 92
    twist.push([tx + 0.193 * x * x, ty + 0.029 * sin(PI * x) - 0.019 * x - 0.182 * x ** 8, tz + 0.269 * x])
  }
  g.tube(twist, 0.00104, threadPaint, 12)
  // On wet wood the crayon star has left a green stain.
  g.push(0.538, 0, 0.893, 0.177)
  for (let i = 0; i < 6; i++) {
    g.push(0.0, 0.003 + i * 0.0014, 0, 0.097 * i)
    g.box(0, 0, 0, 0.197, 0.0012, 0.289, ivoryPaper, 0.00041)

    g.pop()
  }
  g.cyl(-0.001, 0.024, 0, 0.026, 0.026, ribbon, 29, 0.002)
  g.cyl(-0.001, 0.042, 0, 0.022, 0.022, rust, 34, 0.002)
  g.cyl(-0.001, 0.054, 0, 0.023, 0.008, naval, 31, 0.002)
  g.pop()
}
export function switchboard40(g: Stage) {
  ironwork(g)
  booth(g)
}
export function waitingRoom(g: Stage) {
  switchboard40(g)
  g.light(0.487, 0.489, 0.64, 0x6cbae1, 0.281, [0.21, 0.192, 0.34])
  g.light(-0.794, 0.317, 1.282, 0xff8137, 0.284, [0.124, 0.236, 0.178])
  g.light(-.111,.137,1.219,0xffc7a1,.0059,[.046,.043,.021])
  g.light(-0.064, 0.726, 1.703, 0xb7d8e4, 0.068, [0.181, 0.218, 0.117])
  g.light(0.47, 0.473, 0.447, 0xff351a, 0.08, 0.083)
  g.light(0.63, 0.015, 1.608, 0x4cbcff, 0.046, 0.173)
  g.light(0.0, 0.677, 0.544, 0x58bbef, 0.233, [0.318, 0.198, 0.032])
  g.light(0.294, 0.116, 1.449, 0xe2efee, 0.039, 0.064)
  g.shaft([0.06, 0.814, 0.61], [0.297, 0.019, 1.573], 0.054, 0.274, 0xadaeff, 0.027, 0.053)
}

export const threadParts = {
  tears(g: Mesh) {
    g.grid(348, 348, 2.36, 2.36, M(0, 0x396270, 2.42, 0.243, 0.554, 0, 46), (u, v) => [
      (u - 0.5) * 2.36,
      0,
      (0.5 - v) * 2.36,
      0,
      1,
      0
    ])
  }
}
