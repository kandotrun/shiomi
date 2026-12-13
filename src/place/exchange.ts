// The disused trunk exchange. The floor and the walking drums form the same
// circuit as the patchboard on the desk. Coordinates here are in metres.
import { type Mesh, type Material, type Path, type Profile, M, decal, solid, lamp, trace, tint } from '../graphics/mesh.ts'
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
  atan2,
  min,
  max,
  abs,
  ceil,
  floor,
  mix,
  clamp,
  smooth,
  norm,
  cross,
  dist,
  sub,
  add,
  mul,
  mad,
  blend,
  rand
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
import { phone, receiver, desk, deskLamp, book, cassette, mug, rack, chair, photo } from './objects.js'
import {
  cement,
  pool,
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
import { P } from './type.ts'

const back: V3 = [0, 0, -1]
const plaster = M(9, [0.758, 0.827, 0.786], 3.417, 0.572, 0.114)
const tank = M(3, 0x45605f, 1.517, 0.431, 0.329)
const jade = M(11, 0x417878, 0.831, 0.29, 0.313)
const pillar = M(23, [1.066, 1.218, 1.136], 1.583, 0.614, 0.082, 0, 39)
const cast = M(4, [0.431, 0.592, 0.567], 0.984, 0.379, 0.491)
const greenCopper = M(5, 0x8dc4a3, 1.329, 0.417, 0.448)
const cable = M(17, 0x392b2c, 0.238, 0.438, 0.126)
const cordRed = M(17, 0xa72f19, 0.127, 0.471, 0.139)
const cordSky = M(17, 0x497c86, 0.146, 0.432, 0.183)
const maroon = M(13, [1.119, 0.524, 0.336], 0.837, 0.322, 0.159)
const bronze = M(1, [0.814, 0.527, 0.236], 0.793, 0.297, 0.684)
const oil = M(11, 0x201e24, 0.218, 0.217, 0.181)
const boot = M(8, 0x484038, 0.551, 0.423, 0.095)
const ruby = lamp(0xff3814, 2.136),
  golden = lamp(0xffab4a, 3.311),
  flare = lamp(0xabf2ff, 3.372)
const white = 0xc9eeff,
  gold = 0xffac62,
  teal = 0x68dbec
const colorLoop = [cable, cordRed, creamCord, cable, cordSky, cordRed, cable, boot]
const south = 49.231,
  side = 13.21,
  returnX = -8.413
const shallow = -2.714

function lead(g: Mesh, start: V3, exit: V3, entry: V3, end: V3, m: Material = cable, r = 0.037, count = 37, sides = 11) {
  const path: Path = []
  for (let i = 0; i <= count; i++) {
    const t = i / count,
      v = 1 - t
    path.push(
      add(add(mul(start, v * v * v), mul(exit, 3 * v * v * t)), add(mul(entry, 3 * v * t * t), mul(end, t * t * t)))
    )
  }
  g.tube(path, r, m, sides)
}
function vault(g: Stage) {
  threshold(g, -side, side, 15.22, true, plaster, marine)
  g.block(0, 0.018, 2 * side, 0.167, 12.94, 2.314)
  g.block(0, south, 2 * side, 0.298, 16, -4.174)
  // The arch dies into the abutments. Nothing opens out to a void at the bottom.
  for (let s of [-1, 1]) g.block(s * side, south / 2, 0.476, south, 18, -5)
  if (g.layoutOnly) return
  g.push().detail(11)
  g.box(0, -2.453, 0.122, 2 * side, 4.923, 0.191, tank, 0.012)
  g.box(0, 5.13, south + 0.218, 2 * side + 0.421, 20.149, 0.496, plaster, 0.092)
  g.box(0, -4.621, south / 2, side * 2, 0.514, south, plaster, 0.032)
  g.plane(0, shallow, south / 2, side * 2, south, pool, X, back)
  const rx = side - 0.142,
    top = 7.042,
    ry = 7.843
  const along = (a: number, u: number, d: number): V3 => [(rx + d) * sin(a), top + (ry + d) * cos(a), u]
  g.grid(172, 49, 34.71, south, plaster, (u, v) => {
    const a = u * PI - half,
      t = v * south
    return [...along(a, t, 0.019), ...norm([-sin(a) / rx, -cos(a) / ry, 0])]
  })
  for (let k of [-1, 1]) {
    g.push(k * side, 0, south / 2, -k * half)
    g.box(0, 1.217, -0.123, south + 0.541, 11.861, 0.54, plaster, 0.041)
    g.box(0, -0.289, 0.187, south, 8.692, 0.119, tank, 0.019)
    for (let y of [3.347, 3.894, 6.243]) g.box(0, y, 0.23, south, 0.177, 0.21, cast, 0.016)
    for (let i = 0; i < 8; i++) {
      let x = (i - 3.5) * 6.043
      if (i === 0 || i === 7) continue
      g.print(x, 1.331, 0.257, 4.682, 5.28, P.drip)
      g.print(x + 1.876, -0.057, 0.258, 1.63, 5.1, P.rust)
    }
    for (let y of [4.466, 5.071, 5.463])
      pipe(g, 0, y, 0.532, 49.27, y < 5 ? 0.201 : 0.126, y === 5.071 ? rust : greenCopper, 8, 2)
    g.pop()
  }
  for (let j = 0; j < 9; j++) {
    let z = 0.447 + 6.035 * j
    g.push().detail(9)
    for (let k of [-1, 1]) {
      // A rolled concrete foot and a cast girder, bolted to each springer.
      const x = (side - 0.826) * k
      g.cyl(x, 1.343, z, 0.568, 12.037, pillar, 69, 0.043)
      for (let y of [-2.29, -1.713, 0.544, 3.343, 5.946, 6.66]) {
        g.cyl(x, y, z, 0.631, 0.14, greenCopper, 57, 0.024)
        g.cyl(x, y + 0.074, z, 0.608, 0.056, bronze, 54, 0.019)
      }
      g.beam([x, 4.347, z], [k * 9.272, 9.323, z], 0.272, 0.342, cast, 0.029)
      for (let off of [-1, 1]) {
        g.beam([x, 4.347, z + off * 0.176], [k * 9.272, 9.323, z + off * 0.176], 0.347, 0.047, hull, 0.012)
      }
    }
    for (let [r, d, m] of [
      [0.281, -0.349, tank],
      [0.113, -0.679, bronze],
      [0.096, -0.091, cast]
    ] as const) {
      let path: Path = []
      for (let i = 0; i <= 117; i++) path.push(along((i * PI) / 117 - half, z, d))
      g.tube(path, r, m, 12)
    }
    for (let i = 0; i < 27; i++) {
      let a = (i * PI) / 27 - half,
        p = along(a, z, -0.327)
      g.push(...p, 0, 0, -a)
        .box(0, 0, 0, 0.117, 0.866, 0.639, cast, 0.024)
        .pop()
    }
    g.pop()
  }
  for (let dx of [-2.661, -2.275, 2.275, 2.661]) {
    const a = dx / rx
    const p = along(a, 0, -0.941)
    pipe(g, p[0], p[1], south / 2, south, 0.111, cast, 6, 1)
  }
  for (let j = 0; j < 5; j++) {
    const z = 6.122 + j * 9.72
    const x = (j % 2 === 0 ? -1 : 1) * 7.93
    const p: V3 = [x, 12.197, z],
      b: V3 = [x * 0.494, -2.627, z + 2.216]
    g.light(...p, teal, 8.41, [1.314, 0.23, 0.684])
    g.shaft(p, b, 0.924, 3.882, teal, 0.076, 0.1)
  }
  g.pop()
}

// Hundreds of long distance lines terminate on the sides of the coil vault.
// A bulb's state is evaluated from its world position so the pulse travels
// down the complete row even at the seams between baked panels.
const arcLight = M(11, 0xffbe71, 0.124, 0.232, 0.172, 0.167, 48)
const lanternFilm = M(11, 0xfa8e30, 0.414, 0.194, 0.188, 0.291, 49)
const darkPanel = M(8, 0x282326, 0.807, 0.288, 0.138)
export function jack(g: Mesh, x: number, y: number, r: number, lit: boolean, m: Material = bronze) {
  const n = r > 0.058 ? 20 : 15
  g.push(x, y, 0, 0, half)
  g.cyl(0, 0, 0, r * 1.312, r * 0.487, m, n, r * 0.097)
  g.cyl(0, r * 0.249, 0, r * 0.946, r * 0.101, oil, n, r * 0.036)
  if (lit) {
    g.ball(0, r * 0.296, 0, r * 0.726, r * 0.626, r * 0.726, arcLight, n, 8)
  } else g.disc(0, r * 0.315, 0, r * 0.633, ink, n)
  g.pop()
}
export function plug(g: Mesh, x: number, y: number, z: number, r: number, m: Material, ry = 0, rx = 0) {
  g.push(x, y, z, ry, rx + half)
  const h = 3.76 * r
  g.cyl(0, h * 0.467, 0, r, h, oil, 18, 0.008)
  g.cyl(0, 0.417 * r, 0, r * 1.012, r * 0.492, brass, 24, r * 0.118)
  for (let k of [1.16, 1.465, 1.77]) g.cyl(0, k * r, 0, 1.033 * r, 0.161 * r, boot, 21, 0.001)
  g.cyl(0, r * 2.716, 0, 1.028 * r, 0.62 * r, m, 18, 0.0018)
  g.cyl(0, h, 0, 0.471 * r, 0.732 * r, m, 26, r * 0.069)
  g.pop()
}
function phoneBank(g: Stage, x: number, z: number, k: number, count: number) {
  const r = rand(8291 + count * 104 + k * 32)
  g.push(x, 0, z, -k * half).detail(9)
  g.box(0, 1.34, -0.467, 5.443, 7.11, 0.918, tank, 0.157)
  for (let i of [-1, 1]) {
    g.box(i * 2.553, 1.41, 0.024, 0.184, 6.926, 0.24, oxide, 0.041)
    g.box(i * 2.518, 1.26, 0.166, 0.034, 6.337, 0.044, contact, 0.012)
  }
  for (let j = 0; j < 3; j++) {
    const h = j * 2.096 - 0.713
    panel(g, 0, h, 0.037, 4.774, 1.907, 0.174, j === 1 ? cast : darkPanel, 0.046)
    for (let i = -2; i <= 2; i++) {
      let x = 0.896 * i
      g.box(x, h, 0.138, 0.814, 1.796, 0.034, greenCopper, 0.013)
      g.box(x, h, 0.16, 0.749, 1.627, 0.036, oil, 0.009)
      for (let b = 0; b < 5; b++) {
        const y = h + (b - 2) * 0.297
        g.push(x, y, 0.193, 0, half)
        for (let n of [-1, 1]) {
          let w = 0.163 * n
          g.cyl(w, 0, 0, 0.111, 0.061, bronze, 12, 0.012)
          g.cyl(w, 0.032, 0, 0.078, 0.031, ink, 12)
          if (r() < 0.424) g.ball(w, 0.075, 0, 0.073, 0.052, 0.073, arcLight, 10, 6)
        }
        g.pop()
      }
    }
    g.box(0, h + 0.985, 0.106, 4.817, 0.073, 0.278, oxide, 0.021)
  }
  for (let i = 0; i < 17; i++) {
    const ay = 3.477 + floor(r(-2, 3)) * 0.297
    const by = 1.383 + floor(r(-2, 3)) * 0.297
    const ax = floor(r(-2, 3)) * 0.896 + (i % 2 ? -0.163 : 0.163)
    const bx = floor(r(-2, 3)) * 0.896 + (i % 2 ? 0.163 : -0.163)
    const t = r(-2.217, -0.769)
    const h = r(0.7, 2.346)
    lead(g, [ax, ay, 0.252], [ax, t + 0.551, h], [bx, t, h], [bx, by, 0.252], colorLoop[i % 8], r(0.023, 0.05), 39, 9)
  }
  g.box(0, 4.841, 0.013, 5.314, 0.186, 0.674, bronze, 0.028)
  for (let i of [-1, 1]) {
    g.push(i * 1.284, 5.019, 0.0, 0, 0, 0.911 * i).cyl(0, 0, 0, 0.16, 0.729, fuse, 17, 0.021)
    g.cyl(0, 0.254, 0, 0.181, 0.063, contact, 19, 0.014)
    g.pop()
  }
  g.light(0, 2.461, 0.912, count % 3 === 1 ? 0xfc4528 : gold, 2.113, [1.453, 0.431, 0.289])
  g.pop()
}

// A cracked, internally lit call indicator large enough to see from the sill.
// Cast bronze, ribbed opal glass and an overflow bell inside the crown.
function bell(g: Mesh, r: number, m: Material) {
  const prof: Profile[] = [
    [0.007, 0.79, 0, 1],
    [0.25, 0.79, 0.05, 0.99],
    [0.418, 0.741, 0.571, 0.843],
    [0.523, 0.626, 0.857, 0.436],
    [0.566, 0.531, 0.94, 0.31],
    [0.591, 0.401, 0.981, 0.151],
    [0.643, 0.184, 0.945, 0.224],
    [0.711, 0.031, 0.88, 0.552],
    [0.824, -0.167, 0.763, 0.621],
    [0.931, -0.271, 0.521, 0.848],
    [0.991, -0.299, 0.821, 0.431],
    [1, -0.32, 1, 0],
    [0.999, -0.352, 1, 0],
    [0.974, -0.374, 0.271, -0.97],
    [0.888, -0.359, -0.48, -0.71],
    [0.802, -0.299, -0.68, -0.784],
    [0.674, -0.132, -0.83, -0.618],
    [0.523, 0.168, -0.938, -0.311],
    [0.44, 0.438, -0.93, -0.243],
    [0.328, 0.53, -0.643, -0.838],
    [0.018, 0.584, -0.03, -1]
  ]
  g.push(0, 0, 0, 0, 0, 0, r)
  g.lathe(0, 0, 0, prof, m, 126)
  for (let [h, w] of [
    [0.568, 0.556],
    [0.512, 0.57],
    [-0.225, 0.877],
    [-0.146, 0.813]
  ]) {
    g.ring(0, h, 0, w, 0.018, brass, 126, 8)
  }
  g.cyl(0, 0.122, 0, 0.048, 0.941, coal, 23, 0.01)
  g.ball(0, -0.323, 0, 0.134, 0.173, 0.134, ink, 42, 28)
  g.pop()
}
function operator(g: Stage) {
  const y = 6.566,
    z = 24.84
  g.push(0, y, z).detail(11)
  g.push(0, 3.818, 0)
  bell(g, 3.542, bronze)
  g.pop()
  g.cyl(0, 4.74, 0, 0.393, 6.718, tank, 46)
  for (let h of [2.113, 2.417, 2.643]) {
    g.cyl(0, h, 0, 2.182, 0.13, cast, 138, 0.052)
    g.ring(0, h, 0, 2.186, 0.052, copper, 156, 10)
  }
  g.grid(276, 67, 10.853, 3.97, lanternFilm, (u, v) => {
    const a = u * TAU,
      p = (0.076 + 0.821 * v) * PI,
      k = 36 * a
    const r = 1.571 * sin(p) + 0.117 + 0.016 * cos(k)
    const s = sin(a),
      c = cos(a),
      b = sin(k) * 0.276
    return [r * s, 0.791 - 1.829 * cos(p), r * c, (s + b * c) * sin(p), -cos(p), (c - b * s) * sin(p)]
  })
  g.ring(0, 0.843, 0, 1.714, 0.047, bronze, 134, 12)
  g.ring(0, -0.211, 0, 1.397, 0.041, bronze, 124, 12)
  g.ring(0, -0.781, 0, 0.934, 0.059, gun, 112, 11)
  g.cyl(0, -0.942, 0, 0.771, 0.135, bronze, 119, 0.034)
  for (let i = 0; i < 18; i++) {
    g.push(0, 0, 0, (TAU * i) / 18)
    let path: Path = []
    for (let j = 0; j <= 48; j++) {
      let p = PI * (0.073 + (0.811 * j) / 48)
      path.push([0, 0.791 - 1.829 * cos(p), 1.571 * sin(p) + 0.164])
    }
    g.tube(path, 0.029, gun, 13)
    g.rod([0, 1.917, 1.319], [0, 2.544, 1.986], 0.034, gun, 13)
    g.pop()
  }
  for (let i = 0; i < 8; i++) {
    g.push(0, 0, 0, (TAU * (i + 0.5)) / 8)
    g.rod([0, 2.436, 1.731], [0, 7.32, 4.089], 0.084, cable, 19)
    g.cyl(0, 2.691, 1.731, 0.149, 0.319, oxide, 22, 0.031)
    g.pop()
  }
  const r = rand(812)
  for (let k of [-1, 1]) {
    g.glow(0, 0.276, k * 1.712, 0xff9046, 2.762, 0.613)
    g.light(0, 0.93, k * 2.006, gold, 5.24, [1.043, 1.621, 0.327])
    g.shaft([0, -0.727, 0.471 * k], [0, -5.9, k * 2.846], 0.831, 2.16, 0xffbd66, 0.092, 0.024)
    // Slack varies with the load. Keep the tails away from both running lanes.
    for (let j = 0; j < 25; j++) {
      let a = TAU * (j / 50 - 0.238)
      let h = r(6.071, 7.92),
        z = r(-14.004, 15.113),
        w = r(0.019, 0.091)
      lead(
        g,
        [k * cos(a) * 2, 2.382, sin(a) * 1.866],
        [k * 3.24, h * r(-0.61, 0.23), sin(a) * 3.62],
        [k * r(3.752, 8.673), h * r(-0.62, 0.11), z * 0.936],
        [k * 11.352, h - 2.617, z],
        colorLoop[j % 8],
        w,
        73,
        12
      )
    }
  }
  g.light(0.0, -1.318, 0, 0xff8945, 13.09, [0.638, 0.313, 0.784])
  g.pop()
}

const cradleTop = 0.412
function carriage(g: Mesh, connected: boolean) {
  const m = connected ? cordSky : cordRed,
    flame = connected ? flare : ruby
  g.box(0, -0.201, 0, 2.84, 0.365, 3.631, tank, 0.048)
  g.plane(0, 0, 0, 2.69, 3.578, tide, X, back)
  for (let k of [-1, 1]) {
    g.box(k * 1.322, -0.069, 0, 0.232, 0.149, 3.63, greenCopper, 0.017)
    g.box(0, -0.064, k * 1.794, 2.775, 0.139, 0.086, faded, 0.015)
    for (let i = -1; i <= 1; i++) g.cyl(k * 1.321, 0.009, 1.56 * i, 0.027, 0.019, brass, 12, 0.002)
    g.box(k * 1.424, -0.579, 0, 0.176, 1.216, 3.521, m, 0.037)
    for (let l of [-1, 1]) {
      g.push(k * 1.503, -0.46, l * 1.331, 0, 0, half)
      g.cyl(0, 0, 0, 0.372, 0.303, ink, 38, 0.027)
      g.ring(0, 0.151, 0, 0.283, 0.051, brass, 36, 8)
      g.cyl(0, 0.151, 0, 0.176, 0.056, tank, 34, 0.011)
      g.pop()
      g.rod([k * 1.411, -1.07, l * 1.321], [k * 1.411, 0.019, l * 1.321], 0.046, m, 10)
      g.box(k * 1.422, 0.056, l * 1.341, 0.144, 0.112, 0.181, flame, 0.019)
      g.box(k * 0.862, -0.142, l * 1.822, 0.687, 0.06, 0.052, flame, 0.012)
    }
  }
  for (let i = 0; i < 5; i++) {
    g.push(0, -0.491, (i - 2) * 0.626, 0, 0, half)
    g.cyl(0, 0, 0, 0.296, 2.702, boot, 33, 0.039)
    for (let t of [-1, 1]) g.cyl(0, t * 1.191, 0, 0.35, 0.182, m, 36, 0.018)
    g.pop()
  }
  for (let t of [-1, 1]) {
    g.rod([1.021 * t, -0.05, -1.837], [1.23 * t, -5.906, -1.837], 0.1, cast, 18)
    g.rod([1.021 * t, -0.058, 1.837], [1.23 * t, -5.906, 1.837], 0.1, cast, 18)
    for (let i of [-0.37, 0.37]) g.rod([t * 0.27, 0.012, i + 0.163], [0, 0.012, i + 0.43], 0.039, ivory, 11)
  }
}
export const exchangeParts = {
  watch02: listener,
  ripCord02: brakeCord,
  ratchet02: brakeLever,
  liveCord02: mobileGrid,
  ear02: (g: Mesh) => hangingEar(g, 0),
  reelDown02: (g: Mesh) => hangingEar(g, 1),
  reelUp02: (g: Mesh) => hangingEar(g, -1),
  dropIn02: (g: Mesh) => carriage(g, true),
  dropOut02: (g: Mesh) => carriage(g, false)
}
function ladderGate(g: Stage, z: number, y: number, up: boolean) {
  let direction = up ? 1 : -1
  g.phase(
    'threaded02 ' + (up ? 'linked' : '!linked'),
    up ? 'dropIn02' : 'dropOut02',
    [0, y, z],
    0,
    (p) => p.floor(0, 0, 2.84, 3.631, 0, 'wet').block(0, 0, 2.84, 3.631, 0.421, -0.421, 'climb'),
    [0, -5.871, 0]
  )
  g.push(0, y, z).detail(17)
  const m = up ? cordSky : cordRed
  for (let j of [-1, 1]) {
    g.box(j * 1.927, -1.849, 0, 0.401, 5.9, 4.144, cast, 0.053)
    g.push(j * 1.938, 0.284, -2.214)
    g.push(0, 0, 0, 0, half).cyl(0, 0, 0, 0.654, 0.749, hull, 65, 0.047)
    for (let k of [-1, 1]) g.cyl(0, k * 0.371, 0, 0.686, 0.086, bronze, 68, 0.024)
    g.cyl(0, 0, 0, 0.662, 0.538, m, 51, 0.021)
    g.ring(0, -0.421, 0, 0.437, 0.039, gun, 55, 9)
    g.cyl(0, -0.437, 0, 0.217, 0.176, coal, 36, 0.018)
    for (let i = 0; i < 9; i++) {
      let t = (TAU * i) / 9
      g.cyl(0.33 * cos(t), -0.438, 0.33 * sin(t), 0.044, 0.046, brass, 6, 0.003)
    }
    g.pop()
    g.pop()
    for (let s of [-1, 1]) {
      let x = 1.937 * j
      g.cyl(x, 3.815, s * 1.319, 0.087, 8.452, m, 18)
      for (let h of [1, 4.272, 6.9]) g.cyl(x, h, 1.319 * s, 0.112, 0.183, zinc, 18, 0.017)
      g.box(x, 0.021, s * 1.741, 0.673, 0.242, 0.461, hull, 0.035)
      g.cyl(x, 0.265, s * 1.741, 0.126, 0.27, up ? flare : ruby, 29, 0.046)
      g.cyl(x, 0.439, s * 1.741, 0.141, 0.137, tank, 29, 0.018)
    }
    g.light(1.487 * j, 0.914, -1.874, up ? 0x79e1ff : 0xff5a29, 3.331, [0.118, 0.536, 0.384])
    g.glow(1.938 * j, 0.281, -1.741, up ? teal : 0xff4c24, 0.417, 0.771)
    g.box(1.961 * j, 7.871, 0, 0.211, 0.234, 3.373, cast, 0.022)
    g.rod([j * 1.961, 7.83, 0], [j * 1.961, 12, 0], 0.132, cast, 18)
  }
  const hy = 3.941
  g.box(0, hy, -1.292, 4.518, 0.148, 0.126, oxide, 0.019)
  signed(g, 0, hy, -1.432, 2.241, 0.806, up ? P.key02 : P.back02, PI)
  strip(g, 0, hy + 0.629, -1.621, 1.997, 0, up ? white : gold, 1.12)
  g.pop()
}
function island(g: Stage, x: number, y: number, z: number, width: number, depth: number) {
  deck(g, x, y, z, width, depth, { m: tide, tag: 'wet', edgePaint: 3, surface: 'plate' })
  g.push(x, y, z).detail(11)
  const r = Math.min(width * 0.469, depth * 0.472)
  g.cyl(0, -3.026, 0, r, 5.677, cast, 93, 0.138)
  for (let h of [-0.373, -0.691, -1.419, -2.17, -3.831]) {
    g.cyl(0, h, 0, r + 0.08, 0.169, h === -0.691 ? copper : hull, 85, 0.031)
    g.ring(0, h, 0, r + 0.093, 0.029, ink, 82, 9)
  }
  for (let i = 0; i < 9; i++) {
    g.push(0, 0, 0, (TAU * i) / 9)
    g.rod([0, -0.15, r - 0.418], [0, -0.681, r + 0.114], 0.054, gun, 13)
    g.rod([0, -0.671, r + 0.126], [0, -3.781, r + 0.126], 0.064, copper, 13)
    g.pop()
  }
  g.pop()
}
function causeway(g: Stage) {
  island(g, 0, 0.012, 7.214, 3.416, 3.711)
  for (let k of [-1, 1]) rails(g, k * 1.612, 0.012, 7.4, 2.813, half, 1.03)
  g.safe(0, 0.012, 7.572, 0, 1.163, 12.89, 1.452, '青い胴車')
  g.lesson(0, 7.523, 3.521, 3.653, '電話線をつなぐと、青い台が上がる', '!threaded02')
  g.lesson(0, 7.523, 3.521, 3.653, '<kbd>Q</kbd> 呼び直して、青い台を上げる', 'threaded02 !linked')
  g.lesson(0, 7.523, 3.521, 3.653, '<kbd>Shift</kbd> 走る　<kbd>Space</kbd> 縁で跳ぶ', 'threaded02 linked')
  ladderGate(g, 12.942, cradleTop, true)
  island(g, 0, 0.778, 18.701, 4.109, 4.392)
  g.safe(0, 0.778, 18.841, 0, 2.154, 24.531, 1.621, '対向盤')
  g.lesson(0, 18.844, 4.161, 4.499, '<kbd>Q</kbd> 台の上で電話を切る', 'linked')
  g.lesson(0, 18.844, 4.161, 4.499, '赤い台が止まったら跳ぶ', '!linked')
  for (let k of [-1, 1]) rails(g, 1.983 * k, 0.778, 18.681, 3.973, half, 1.024)
  ladderGate(g, 24.641, 1.037, false)
  island(g, 0, 1.437, 30.413, 3.82, 4.488)
  g.safe(0, 1.437, 30.367, 0, 2.721, 36.2, 1.674, '巻き取り口')
  deck(g, 0, 1.437, 34.072, 3.155, 2.894, { surface: 'plate', m: tide, support: 5, edgePaint: 1 })
  shutter(g, 0, 1.437, 33.357, 3, 2.954, 1.173, PI)
  g.lesson(0, 31.432, 3.816, 4.275, '<kbd>C</kbd> しゃがんで通る　抜けたら立って走る')
  g.safe(0, 1.437, 34.731, 0, 3.367, 40.431, 0.814, '制動室の手前')
  g.safe(0.0, 2.038, 39.424, -0.5, 3.677, 46.733, 1.962, '当直席')
  g.push(0, 2.038, 39.424)
  for (let k of [-1, 1]) {
    g.light(k * 1.831, 1.394, -1.441, teal, 2.603, 0.326)
    g.box(k * 1.831, 0.38, -1.507, 0.261, 0.968, 0.337, greenCopper, 0.041)
    g.cyl(k * 1.831, 0.914, -1.507, 0.131, 0.178, flare, 29, 0.026)
  }
  g.pop()
  arrow(g, 0, 0.012, 8.349, PI)
  arrow(g, 0, 0.778, 19.824, PI)
  arrow(g, 0, 1.437, 31.723, PI)
}

// The two positions use identical switchboard hardware. Only the jack field
// and the hands that have polished the front of the oak ever changed.
function switchboard(g: Stage, x: number, y: number, z: number, second: boolean) {
  g.push(x, y, z, PI)
  g.block(0, 0.046, 2.786, 1.189, 2.136)
  if (!g.layoutOnly) {
    g.push().detail(28)
    g.box(0, 0.554, 0, 2.718, 1.108, 0.914, maroon, 0.066)
    g.box(0, 0.662, 0.431, 2.524, 0.693, 0.107, bark, 0.013)
    for (let k of [-1, 1]) {
      g.box(1.04 * k, 0.664, 0.516, 0.317, 0.652, 0.127, walnut, 0.036)
      for (let x of [-1, 1]) for (let y of [-1, 1]) bolt(g, 1.04 * k + 0.092 * x, 0.664 + 0.238 * y, 0.594, 0.014, bronze)
      g.box(0.987 * k, 0.663, 0.594, 0.173, 0.077, 0.021, brass, 0.011)
      g.box(1.286 * k, 1.511, -0.26, 0.087, 1.226, 0.441, bark, 0.023)
      g.box(k * 1.307, 1.519, -0.26, 0.064, 1.306, 0.487, bronze, 0.027)
      g.rod([1.29 * k, 1.18, -0.031], [1.29 * k, 1.741, -0.12], 0.026, gun, 18)
    }
    g.box(0, 1.056, 0.014, 2.72, 0.101, 1.118, walnut, 0.026)
    g.box(0, 1.11, 0.116, 2.676, 0.028, 0.926, darkPanel, 0.016)
    g.box(0, 1.548, -0.268, 2.551, 1.136, 0.37, jade, 0.049)
    g.box(0, 1.969, -0.063, 2.539, 0.281, 0.053, bronze, 0.011)
    for (let b of [-1, 0, 1]) {
      const q = 0.837 * b
      panel(g, q, 1.502, -0.06, 0.756, 0.643, 0.061, oil, 0.013)
      g.box(q, 1.961, -0.016, 0.713, 0.178, 0.045, ink, 0.013)
      const id = b < 0 ? P.key02 : b > 0 ? P.back02 : second ? P.south02 : P.line02
      g.print(q, 1.959, 0.008, 0.671, 0.159, id)
      for (let k = 0; k < 6; k++)
        for (let j = 0; j < 4; j++) {
          const u = q + (k - 2.5) * 0.109,
            v = 1.508 + (j - 1.5) * 0.132
          g.push(0, 0, -0.023)
          const active = j === 3 ? (k + b) % 3 === 0 : k === 2 && b === 0 && j === 1
          jack(g, u, v, 0.035, active)
          if (!active && ((k + 2 * j + b + 6) % 5 === 0 || (k === 4 && j === 0))) {
            const m = b === 0 ? creamCord : k === 4 ? cordRed : cordSky
            plug(g, u, v, 0, 0.029, m)
            lead(g, [u, v, 0.104], [u, v, 0.354], [u + 0.107, v - 0.06, 0.301], [u + 0.081, 1.122, 0.193], m, 0.011, 24, 9)
          }
          g.pop()
        }
      for (let j = 0; j < 6; j++) {
        const u = q + (j - 2.5) * 0.107
        g.box(u, 1.139, 0.454, 0.076, 0.036, 0.134, bronze, 0.008)
        const front = j % 4 === 2
        g.push(u, 1.16, 0.453, 0, front ? 0.449 : -0.336)
        g.cyl(0, 0.032, 0, 0.009, 0.078, chrome, 16)
        g.ball(0, 0.079, 0, 0.021, 0.029, 0.021, front ? red : oil, 18, 9)
        g.pop()
      }
    }
    g.box(0, 2.125, -0.257, 2.716, 0.064, 0.521, maroon, 0.031)
    g.box(0, 2.166, -0.229, 2.694, 0.043, 0.632, walnut, 0.018)
    for (let k of [-1, 1]) g.rod([k * 0.632, 2.137, -0.181], [k * 0.632, 2.708, -0.181], 0.0185, brass, 12)
    signed(g, 0, 2.487, -0.111, 1.431, 0.481, second ? P.chair02 : P.line02)
    strip(g, 0, 2.856, -0.047, 1.573, 0, gold, 2.182)
    g.rod([0, 2.17, -0.386], [0, 2.861, -0.386], 0.042, gun, 19)
    g.rod([0, 2.861, -0.386], [0, 2.861, -0.047], 0.027, gun, 16)
    g.pop()
    g.light(0, 1.587, 0.756, second ? 0xff713c : white, 0.612, [0.541, 0.171, 0.271])
    for (let k of [-1, 1]) g.light(k * 1.036, 1.624, 0.361, k > 0 ? 0xff5e26 : teal, 0.351, [0.184, 0.212, 0.119])
  }
  g.item(second ? 'hold02' : 'knots02', 0.0, 1.543, 0.17, 0.693, 2.353)
  g.pin(second ? 'far02' : 'near02', 0.0, 1.617, 0.126)
  g.pop()
}
function deskLog(g: Stage, x: number, y: number, z: number, angle: number) {
  g.push(x, y, z, angle)
  g.block(0, 0, 1.348, 0.86, 0.995)
  g.box(0, 0.871, 0, 1.376, 0.091, 0.811, walnut, 0.028)
  for (let i of [-1, 1])
    for (let j of [-1, 1]) {
      g.box(i * 0.574, 0.42, j * 0.307, 0.073, 0.814, 0.068, bark, 0.014)
      g.box(i * 0.574, 0.059, j * 0.307, 0.091, 0.101, 0.082, bronze, 0.012)
    }
  g.push(-0.032, 0.918, 0.0, 0.111)
  g.box(0, 0.008, 0, 0.529, 0.023, 0.474, bark, 0.011)
  g.box(0, 0.024, 0, 0.47, 0.016, 0.394, paper, 0.0021)
  g.print(0, 0.0327, 0, 0.469, 0.394, P.tally02, X, [0, 0, -1])
  g.box(0, 0.037, -0.199, 0.181, 0.011, 0.057, brass, 0.004)
  g.rod([0.251, 0.031, -0.116], [0.27, 0.031, 0.137], 0.009, oil, 14)
  g.pop()
  deskLamp(g, -0.436, 0.915, -0.203, 0.374)
  book(g, 0.434, 0.917, -0.051, 0.214, 0.038, 0.26, greenCopper, -0.097)
  mug(g, 0.421, 0.917, 0.243)
  g.item('log02', 0, 0.961, 0, 0.339, 2.132)
  g.pop()
}
function fore(g: Stage) {
  deck(g, 0, 0, 2.72, 25.794, 5.443, { m: tide, surface: 'quay', support: 4.271 })
  g.safe(0, 0, 1.673, -2.417, 1.42, 5.13, 1.451, '交換室　入口')
  toll(g, 2.807, 0, 0.791, -0.182, P.two02)
  switchboard(g, -3.17, 0, 4.698, false)
  deskLog(g, -5.622, 0, 1.154, 0.294)
  g.pin('cables02', 0, 6.558, 23.11)
  g.pin('cup02', 2.81, 1.261, 0.827)
  signed(g, 0, 3.149, 0.137, 3.66, 0.851, P.master02)
  g.box(0, 3.871, 0.671, 24.991, 0.274, 0.498, cast, 0.041)
  strip(g, 0, 3.691, 0.782, 2.176, 0, white, 4.292)
  for (let k of [-1, 1]) {
    rails(g, 4.061 * k, 0, 5.371, 4.423, PI)
    g.push(k * 5.847, 0, 0.0)
    for (let j = 0; j < 5; j++) {
      const x = (j + 0.5) * 1.219 * k
      g.box(x, 2.074, 0.081, 1.177, 4.302, 0.077, tank, 0.068)
      panel(g, x, 2.041, 0.152, 0.827, 2.873, 0.084, greenCopper, 0.058)
      for (let i = -3; i < 4; i++) g.box(x, 2.649 + i * 0.093, 0.207, 0.582, 0.056, 0.058, oxide, 0.015)
      g.box(x, 1.864, 0.221, 0.624, 0.47, 0.044, ink, 0.026)
      dial(g, x, 1.864, 0.287, 0.174, gun, P.bowl02, 63)
      g.box(x, 1.181, 0.262, 0.068, 0.276, 0.107, brass, 0.018)
    }
    cage(g, 2.91 * k, 2.973, 0.506, gold, 1.132, 1.247)
    g.pop()
  }
  rails(g, 9.632, 0, 5.371, 6.598, PI)
  rails(g, -11.298, 0, 5.371, 3.217, PI)
  g.cyl(5.974, 1.877, 3.507, 0.274, 3.748, cast, 53, 0.036).block(5.974, 3.507, 0.527, 0.527, 3.747)
  g.cyl(-6.273, 1.877, 3.814, 0.274, 3.748, cast, 53, 0.036).block(-6.273, 3.814, 0.527, 0.527, 3.747)
  signed(g, 5.958, 1.926, 3.861, 1.27, 0.521, P.two02)
  g.box(0, 3.994, 1.997, 25.779, 0.221, 4.011, tank, 0.063)
  for (let k of [-1, 1]) strip(g, k * 4.293, 3.763, 2.613, 2.639, 0, 0xffe0bd, 4.161)
  strip(g, 0, 3.741, 3.587, 1.773, 0, gold, 2.372)
  g.light(0, 2.443, 5.012, white, 2.179, [0.796, 0.913, 0.417])
}
function aft(g: Stage) {
  const y = 2.038
  deck(g, 0, y, 43.313, 25.846, 11.646, { m: tide, surface: 'quay', support: 6.841 })
  switchboard(g, 0.043, y, 44.813, true)
  for (let k of [-1, 1]) {
    rails(g, k * 4.157, y, 37.579, 4.436)
    for (let j = 0; j < 5; j++) {
      const x = k * (j + 0.68) * 2.217
      if (!g.layoutOnly) {
        g.push(x, y, 48.873, PI)
        g.box(0, 2.773, 0, 2.162, 7.341, 0.438, j % 2 === 0 ? cast : plaster, 0.056)
        g.box(0, 1.173, 0.391, 1.872, 2.412, 0.44, maroon, 0.019)
        g.box(0, 1.279, 0.619, 1.766, 1.76, 0.062, bronze, 0.014)
        g.box(0, 1.279, 0.685, 1.695, 1.697, 0.093, oil, 0.038)
        for (let i = -3; i < 4; i++)
          for (let l = 0; l < 7; l++) {
            g.push(0, 0, 0.743)
            jack(g, i * 0.208, 0.523 + 0.242 * l, 0.059, (i + j + l) % 6 === 0)
            g.pop()
          }
        if (j % 2 === 1) porthole(g, 0, 3.937, 0.223, 0.716)
        g.pop()
      }
      g.block(x, 48.555, 2.141, 0.941, 7.78, y)
    }
    g.box(k * 7.636, 6.411, 44.469, 0.376, 8.921, 0.376, tank, 0.044).block(k * 7.636, 44.469, 0.413, 0.426, 8.918, y)
    g.light(k * 3.344, 5.962, 44.478, gold, 14.249, [1.618, 0.531, 1.571])
    g.light(k * 6.611, 4.918, 39.634, white, 8.386, [1.438, 1.611, 0.823])
    g.shaft([k * 4.321, 9.466, 46.811], [k * 1.783, 2.061, 39.271], 0.423, 2.026, white, 0.087, 0.041)
  }
  signed(g, 0, y + 5.291, 48.564, 4.731, 1.215, P.south02, PI)
  g.box(0, y + 5.294, 48.842, 5.1, 1.541, 0.498, tank, 0.091)
  strip(g, 0, y + 6.194, 48.192, 3.61, 0, 0xffc692, 5.773)
  rails(g, 9.66, y, 37.579, 6.513)
  rails(g, -11.332, y, 37.579, 3.138)
  g.light(0, 4.64, 40.186, teal, 3.464, 0.932)
  g.pin('back02', -8.41, y + 1.84, 36.48)
}
export function exchange02(g: Stage) {
  vault(g)
  g.pin('bowl02', 0, 7.306, 23.03)
  g.pin('son02', 0, 7.306, 26.65)
  if (!g.layoutOnly) {
    for (let k of [-1, 1]) for (let i = 0; i < 6; i++) phoneBank(g, k * 11.664, 9.602 + i * 6.046, k, i)
    operator(g)
  }
  fore(g)
  causeway(g)
  aft(g)
  lateShift(g)
  equipment02(g)
  slipway(g)
}

// The one occupied chair. From the bridge the vertical springs of the headset
// form the outline of a head. Close up there is only the night uniform.
const navy = M(17, 0x164951, 0.348, 0.614)
const trim = M(17, 0x9aa18b, 0.343, 0.535)
function listener(g: Mesh) {
  g.cyl(0, 0.349, 0, 0.038, 0.161, contact, 29, 0.005)
  g.cyl(0, 0.409, 0, 0.144, 0.042, gun, 48, 0.009)
  g.box(0, 0.446, 0.014, 0.516, 0.072, 0.479, walnut, 0.029, 4)
  g.box(0, 0.494, 0.014, 0.525, 0.081, 0.491, maroon, 0.041, 5)
  for (let d of [-1, 1]) {
    g.push(d * 0.239, 0.461, -0.119)
    g.tube(
      [
        [0, 0, -0.066],
        [0, 0.157, -0.082],
        [0, 0.369, -0.133],
        [0, 0.489, -0.137]
      ],
      0.018,
      bronze,
      13
    )
    g.rod([d * 0.024, 0, 0.247], [d * 0.024, 0.239, 0.169], 0.0153, chrome, 14)
    g.box(d * 0.024, 0.227, 0.065, 0.063, 0.055, 0.394, walnut, 0.02, 3)
    g.pop()
  }
  g.box(0, 0.89, -0.239, 0.501, 0.377, 0.086, maroon, 0.041, 6)
  // An open-necked shirt, drying over the chair back. Creases fan from
  // the ends of the hanger. The wet hem has slipped down one side.
  const pt = (u: number, v: number): V3 => {
    const a = (u - 0.5) * 2,
      h = 1 - v,
      c = cos(u * 29 + v * 2) * 0.014 * h
    const x = a * (0.269 + 0.062 * h - 0.013 * sin(v * 7.83)) + 0.02 * h
    const y = 1.128 - 0.081 * a * a - h * (0.764 + 0.096 * u + 0.032 * sin(7 * u)) + 0.012 * sin(u * 14 + v) * h
    const z =
      -0.316 -
      0.132 * h -
      0.036 * sin(h * PI) +
      c +
      0.0031 * sin(u * 83 + v * 11) +
      0.023 * sin(u * 14 - v * 6.06) +
      0.132 * a * a
    return [x, y, z]
  }
  for (let side of [-1, 1]) {
    g.grid(111, 61, 0.662, 0.878, navy, (u, v) => {
      const a = side < 0 ? 1 - u : u
      const p = pt(a, v),
        n = norm(cross(sub(pt(a + 0.0002, v), p), sub(pt(a, v + 0.0002), p)))
      return [...p, ...mul(n, side), a, v]
    })
  }
  for (let v of [0.0, 0.022, 0.831, 0.847, 0.857, 1])
    g.tube(
      Array.from({ length: 82 }, (_, i) => pt(i / 81, v)),
      v === 1 ? 0.007 : 0.003,
      v > 0.84 && v < 1 ? trim : navy,
      8
    )
  for (let k of [-1, 1]) {
    const path: Path = []
    for (let i = 0; i <= 39; i++) {
      const u = i / 39
      path.push([
        k * (0.203 + 0.171 * sin(u * 2.18) + 0.03 * u),
        1.016 - 0.693 * u,
        -0.245 + 0.272 * u - 0.156 * sin(u * 4.918),
        0.079 - 0.031 * u + 0.007 * sin(u * 39.77)
      ])
    }
    g.tube(path, 0.061, navy, 19)
    g.push(k * 0.373, 0.329, 0.181, 0.012, -0.166, -k * 0.249)
    g.cyl(0, 0, 0, 0.053, 0.077, navy, 29, 0.004, 2)
    g.cyl(0, -0.002, 0, 0.049, 0.067, oil, 28, 0.004)
    g.ring(0, -0.0385, 0, 0.049, 0.004, navy, 32, 7)
    g.ball(-k * 0.012, 0.002, -0.05, 0.008, 0.008, 0.004, creamCord, 16, 8)
    g.ring(0, -0.026, 0, 0.053, 0.0026, trim, 27, 7)
    g.pop()
  }
  g.ball(0, 1.053, -0.26, 0.283, 0.074, 0.091, navy, 41, 21)
  for (let d of [-1, 1]) {
    g.push(d * 0.072, 1.112, -0.296, 0.116 * d, 0.433, -0.19 * d, [1, 1, 1])
    g.box(0, -0.007, 0, 0.157, 0.077, 0.034, navy, 0.012, 3)
    g.box(0, -0.046, -0.016, 0.144, 0.003, 0.006, trim, 0.001)
    g.pop()
  }
  // Sew the label to the same height field as the shirt. A rigid plane
  // slides through the pleats as the player walks round the seat.
  g.grid(39, 15, 0.172, 0.054, decal(P.coatDuty, 0.68, 0.21), (u, v) => {
    const a = 0.729 - u * 0.291,
      b = 0.708 + v * 0.066
    const p = pt(a, b),
      n = norm(cross(sub(pt(a - 0.0002, b), p), sub(pt(a, b + 0.0002), p)))
    return [...mad(p, n, 0.0028), ...n, u, v]
  })
  // Two flat spring bands, replaceable bakelite receivers and a cloth lead.
  g.push(-0.004, 1.161, -0.241, 0.287, 0, -0.076)
  for (let j of [-1, 1]) {
    const p: Path = []
    for (let i = 0; i <= 40; i++) {
      const a = (PI * i) / 40
      p.push([cos(a) * 0.131, sin(a) * 0.179, 0.026 * j])
    }
    g.tube(p, 0.0042, bronze, 11)
    g.push(0.131 * j, -0.016, 0, 0, 0, half * j)
    g.cyl(0, 0.0, 0, 0.069, 0.057, oil, 37, 0.013)
    g.ring(0, -0.026, 0, 0.053, 0.004, contact, 41, 8)
    g.cyl(0, -0.032, 0, 0.041, 0.014, brass, 34, 0.007)
    g.ring(0, 0.037, 0, 0.052, 0.017, rubber, 36, 13)
    g.cyl(0, 0.023, 0, 0.034, 0.012, oil, 29, 0.005)
    for (let i = 0; i < 6; i++) g.cyl(0.019 * cos((i * PI) / 3), 0.03, 0.019 * sin((i * PI) / 3), 0.003, 0.002, coal, 9)
    g.pop()
  }
  const top: Path = []
  for (let j = -18; j <= 18; j++) {
    const a = j / 26
    top.push([0.128 * sin(a), 0.166 * cos(a), 0])
  }
  g.push(0, 0, 0, 0, 0, 0, [1, 0.42, 1])
    .tube(
      top.map((p) => [p[0], p[1] / 0.42, p[2]]),
      0.033,
      maroon,
      15
    )
    .pop()
  lead(
    g,
    [-0.141, -0.029, 0],
    [-0.442, -0.286, -0.286],
    [-0.147, -0.714, -0.21],
    [0.233, -0.673, 0.085],
    cable,
    0.0061,
    47,
    10
  )
  g.pop()
}
function lateShift(g: Stage) {
  const y = 2.038
  const x = 0.82,
    z = 43.165
  g.block(x, z, 0.82, 0.813, 1.396, y)
  g.actor('deskChair02', 'watch02', x, y, z, 0.326)
  g.pin('coat02', x, y + 1.214, z - 0.218)
  g.item('headphones02', x, y + 1.22, z - 0.188, 0.269, 1.621)
  g.push(x, y, z)
  g.cyl(0, 0.199, 0, 0.062, 0.287, gun, 38, 0.018)
  g.ring(0, 0.277, 0, 0.078, 0.017, bronze, 37, 10)
  for (let i = 0; i < 5; i++) {
    g.push(0, 0, 0, (i * TAU) / 5 + 0.106)
    g.beam([0, 0.157, 0], [0, 0.081, 0.35], 0.067, 0.042, cast, 0.014)
    g.cyl(0, 0.061, 0.349, 0.019, 0.086, bronze, 15)
    g.push(0, 0.041, 0.351, 0, 0, half).cyl(0, 0, 0, 0.042, 0.027, oil, 27, 0.006).pop().pop()
  }
  g.pop()
  g.light(1.572, y + 1.796, 42.273, white, 1.098, [0.412, 0.546, 0.317])
  g.light(0.541, y + 1.708, 43.934, 0xff8a49, 0.774, [0.582, 0.351, 0.224])
}

// The original training stations are now used to store annual magnetic
// backups. The patch cords disappear under removable boards in the floor.
function writingBench(g: Stage, x: number, y: number, z: number, a: number, old: boolean) {
  g.push(x, y, z, a)
  g.block(-0.017, 0, 2.264, 0.939, 1.482)
  if (!g.layoutOnly) {
    g.push().detail(24)
    for (let k of [-1, 1]) {
      g.box(k * 0.816, 0.416, 0.0, 0.494, 0.83, 0.731, jade, 0.028)
      for (let i = 0; i < 4; i++) {
        g.box(k * 0.816, 0.185 + 0.181 * i, 0.372, 0.439, 0.163, 0.036, cast, 0.018)
        g.box(k * 0.816, 0.173 + 0.181 * i, 0.395, 0.166, 0.072, 0.022, brass, 0.003)
        g.box(k * 0.816, 0.168 + 0.181 * i, 0.407, 0.148, 0.053, 0.006, paper)
        g.rod([k * 0.816 - 0.101, 0.213 + 0.181 * i, 0.422], [k * 0.816 + 0.101, 0.213 + 0.181 * i, 0.422], 0.011, zinc, 11)
      }
      g.box(k * 0.813, 0.038, 0, 0.576, 0.076, 0.774, gun, 0.018)
    }
    g.box(0, 0.841, 0, 2.216, 0.093, 0.913, walnut, 0.026, 4)
    g.box(0, 0.89, 0, 2.134, 0.021, 0.873, hull, 0.008)
    g.box(0, 0.914, -0.438, 2.19, 0.077, 0.046, bark, 0.016)
    rack(g, 0.516, 0.903, -0.105, 0.749, 0.421, 0.285, old ? 0 : 2, tin)
    book(g, -0.495, 0.905, 0.193, 0.327, 0.034, 0.393, maroon, 0.081, true)
    book(g, 0.167, 0.903, 0.216, 0.271, 0.024, 0.337, jade, -0.246)
    for (let i = 0; i < (old ? 2 : 6); i++) cassette(g, 0.553, 0.909 + i * 0.019, 0.126, 0.029 * i, i % 2)
    deskLamp(g, -0.863, 0.901, -0.233, 0.419)
    mug(g, 0.926, 0.906, 0.233, 0.052, old ? jade : cream)
    if (old) toolbox(g, -0.274, 0.909, -0.233, -0.098, red, 1.219)
    else {
      photo(g, -0.267, 0.907, -0.158, P.sunset, -0.28, 0.224)
      glassBottle(g, -0.577, 0.901, -0.21, jar, 1.07)
    }
    for (let k of [-1, 1]) {
      lead(
        g,
        [k * 0.977, 1.497, -0.417],
        [k * 1.371, 1.482, -0.496],
        [k * 1.126, 0.328, -0.386],
        [k * 1.258, 0.036, -0.263],
        k > 0 ? cordRed : cable,
        0.014
      )
      g.rod([k * 0.979, 0.882, -0.41], [k * 0.979, 1.556, -0.41], 0.022, zinc)
    }
    g.box(0, 1.532, -0.412, 2.048, 0.074, 0.071, cast, 0.02)
    signed(g, 0, 1.676, -0.423, 1.191, 0.339, old ? P.trunkWarn : P.tapeLocker)
    g.pop()
  }
  g.pop()
}
function equipment02(g: Stage) {
  const y = 2.038
  const rng = rand(7884)
  writingBench(g, 4.831, y, 44.549, 2.862, false)
  writingBench(g, -4.383, y, 44.942, 3.236, true)
  chair(g, -4.16, y, 43.97, -0.52, walnut, jade)
  shipLocker(g, 10.948, y, 42.349, -half, 7, 2, '', cast)
  shipLocker(g, -11.047, y, 43.271, half, 8, 4, '', greenCopper)
  shipLocker(g, 11.843, 0, 2.872, -half, 6, 1, '', tank)
  writingBench(g, 7.842, 0, 1.221, -0.061, true)
  chair(g, 7.298, 0, 2.377, -2.904, walnut, jade)
  g.block(-10.97, 1.698, 1.321, 1.211, 1.146)
  g.block(9.281, 4.341, 1.677, 0.933, 1.131)
  if (!g.layoutOnly) {
    boots(g, -10.133, y, 43.618, half - 0.159, 1.031)
    boots(g, 9.986, y, 43.168, -half, 0.98)
    toolbox(g, 9.842, y, 42.046, 0.16)
    g.push(0, y, 0).detail(17)
    for (let k of [-1, 1]) {
      g.push(k * 7.64, 0, 44.45, PI)
      g.box(0, 1.114, 0.0, 0.456, 0.128, 0.463, gun, 0.025)
      g.box(0, 1.972, 0.0, 0.438, 0.089, 0.451, brass, 0.017)
      g.box(0, 0.218, 0.0, 0.588, 0.452, 0.566, bronze, 0.033)
      coil(g, 0, 0.881, 0.223, 0.406, cable, -0.01)
      cage(g, 0, 2.724, 0.311, k < 0 ? teal : gold, 1.938, 1.543)
      g.pop()
    }
    for (let x of [-6.141, -3.437, 3.362, 6.047]) {
      const z = 45.743
      g.box(x, 1.918, z, 0.197, 3.84, 0.221, cast, 0.022)
      g.cyl(x, 0.136, z, 0.196, 0.269, gun, 32, 0.036)
      g.box(x, 3.928, z, 0.288, 0.614, 0.238, bronze, 0.025)
      g.push(x, 0, z, PI)
      for (let i = 0; i < 3; i++) coil(g, 0, 1.05 + i * 0.62, 0.111, 0.257, i === 1 ? cordRed : cable, 0.017, 4)
      g.pop()
    }
    for (let k of [-1, 1]) {
      signed(g, k * 4.734, 2.72, 45.442, 2.812, 0.934, k > 0 ? P.tapeLocker : P.officeStrings, PI)
      g.box(k * 4.734, 3.421, 45.68, 3.037, 0.226, 0.294, bronze, 0.024)
      g.box(k * 4.734, 3.731, 45.68, 3.032, 0.379, 0.247, tank, 0.033)
      strip(g, k * 4.743, 3.345, 45.213, 2.347, PI, k > 0 ? teal : gold, 2.036)
      g.box(k * 3.917, 4.08, 45.673, 7.627, 0.296, 0.358, cast, 0.017)
      for (let j = 0; j < 10; j++) {
        const z = 45.66 + rng(-0.278, 0.093)
        const start: V3 = [k * (1.261 + j * 0.428), 4.091, z]
        const end: V3 = [k * (2.263 + j * 0.763), 7.112 + rng(0.02, 3.162), 48.737]
        lead(
          g,
          start,
          add(start, [k * 0.171, 3.837, -1.139]),
          add(end, [k * 0.17, -3.781, -5.142]),
          end,
          colorLoop[j % 8],
          rng(0.018, 0.042),
          28,
          8
        )
      }
      for (let j = 0; j < 4; j++)
        festoon(g, [k * 7.636, 4.062 - j * 0.091, 44.469], [k * 1.524, 4.053, 45.712], 0.467 + j * 0.148, 1)
      for (let j = 0; j < 6; j++) {
        const u = k * (1.779 + 0.069 * j)
        const z = 44.544 + j * 0.051
        lead(
          g,
          [k * 1.178, 0.053, 44.832 + j * 0.044],
          [u, 0.04, z],
          [u, 0.028, z - 1.693],
          [k * (2.6 + 0.091 * j), 0.031, z - 1.702],
          colorLoop[j],
          0.022,
          27
        )
        lead(
          g,
          [k * (2.6 + 0.091 * j), 0.031, z - 1.702],
          [k * 4.442, 0.028, z - 1.692],
          [k * 2.667, 0.028, z + 2.32],
          [k * 5.611, 0.041, z + 1.051],
          colorLoop[j],
          0.022,
          28
        )
      }
    }
    for (let j = 0; j < 15; j++) {
      const u = rng(1.71, 5.043) * (j % 2 ? 1 : -1),
        z = rng(40.381, 43.981)
      g.push(u, 0.0045 + j * 0.00034, z, rng(-PI, PI))
      g.print(0, 0, 0, rng(0.143, 0.292), 0.341, j % 3 === 1 ? P.tally02 : P.ledger, X, back)
      g.pop()
    }
    g.pop()
    for (let x of [-11.364, -10.77, -10.536, 8.883, 9.483, 9.954]) {
      const z = x < 0 ? (x > -10.65 ? 2.112 : 1.426) : rng(4.054, 4.672)
      drum(g, x, 0, z, x < 0 ? jade : maroon, 0.283, rng(0.812, 1.124))
    }
    for (let k of [-1, 1]) {
      const x = k < 0 ? -6.273 : 5.974,
        z = k < 0 ? 3.814 : 3.507
      g.cyl(x, 0.211, z, 0.326, 0.471, tank, 34, 0.024)
      for (let i = 0; i < 2; i++) g.cyl(x, 2.443 + i * 0.227, z, 0.29, 0.127, ochre, 38, 0.01)
      coil(g, x, 0.769, z - 0.247, 0.406, k > 0 ? creamCord : cable, PI, 7)
      for (let i = 0; i < 3; i++) festoon(g, [x, 3.381, 0.321], [x, 3.581, z], 0.331 + i * 0.106, 2)
      g.push(0, y + 0.008, 40.046).detail(32)
      g.box(k * 1.484, -0.006, 0.676, 0.059, 0.011, 5.167, ochre)
      g.box(k * 1.927, -0.006, 3.439, 0.066, 0.011, 3.058, gun)
      for (let i = 0; i < 7; i++) {
        const z = 1.774 + i * 0.485
        g.box(k * 1.731, 0.001, z, 0.297, 0.006, 0.441, cast, 0.003)
        for (let j of [-1, 1]) g.cyl(k * 1.731, 0.006, z + 0.164 * j, 0.013, 0.008, contact, 8)
      }
      g.pop()
    }
    for (let j = 0; j < 4; j++) {
      const x = -(j + 1) * 1.639
      for (let k of [-1, 1]) g.box(x, y + 0.003, 40.112 + 0.961 * k, 1.487, 0.005, 0.058, ochre)
    }
  }
}

// Service return, seen end-on in the main room. Hoist shoes retract beneath
// the water. The fixed bells, the brake and the phone remain above it.
function mobileGrid(g: Mesh) {
  for (let d of [-1, 1]) {
    g.box(d * 1.103, -0.152, 0, 0.167, 0.271, 3.963, cordSky, 0.02)
    g.box(d * 1.103, -0.226, 0, 0.188, 0.022, 3.96, silverJoint, 0.007)
    g.box(0, -0.134, d * 1.886, 2.208, 0.191, 0.17, gun, 0.023)
    g.push(0, 0, d * 1.91, d === 1 ? 0 : PI)
    edge(g, 0, 0, 0, 2.231)
    warn(g, 0, -0.101, 0.075, 2.086)
    g.pop()
    for (let j of [-1, 1]) {
      g.box(d * 1.23, 0.012, 1.437 * j, 0.267, 0.442, 0.241, cast, 0.054)
      g.cyl(d * 1.23, 0.244, 1.437 * j, 0.083, 0.201, flare, 34, 0.036)
      g.ring(d * 1.23, 0.168, 1.437 * j, 0.094, 0.017, chrome, 31, 8)
    }
  }
  for (let i = -5; i <= 5; i++) g.box(i * 0.193, -0.051, 0, 0.156, 0.103, 3.792, i % 2 ? zinc : tin, 0.009)
  for (let j = -6; j <= 6; j++) g.box(0, -0.111, 0.267 * j, 2.126, 0.128, 0.062, gun, 0.009)
  for (let k of [-1, 1])
    for (let i = -4; i <= 4; i++) {
      g.cyl(i * 0.193, 0.001, 1.666 * k, 0.013, 0.006, silverJoint, 9)
    }
  arrow(g, 0, 0.006, 0.418, 0, 0.764)
}
const silverJoint = M(1, 0x9ec5c4, 0.638, 0.25, 0.597)
const offset02 = 0.246
// The free end follows the centre of the moving clevis; it can swing but
// never detach. This local frame has its origin at the fixed pin.
function brakeLever(g: Mesh) {
  g.push(0, 0, 0.0, 0, half)
  g.cyl(0, 0.123, 0, 0.039, 0.248, contact, 41, 0.009)
  for (let h of [0.047, 0.165, 0.202]) g.ring(0, h, 0, 0.043, 0.006, bronze, 37, 8)
  g.ball(0, offset02, 0, 0.056, 0.068, 0.056, brass, 33, 21)
  g.pop()
  g.push(0, 0, offset02, 0, 0, half)
  g.cyl(0, 0, 0, 0.031, 0.143, zinc, 29, 0.008)
  for (let i of [-1, 1]) g.ball(0, 0.067 * i, 0, 0.03, 0.009, 0.03, contact, 26, 13)
  g.pop()
}
function brakeCord(g: Mesh) {
  for (let i of [-1, 1]) {
    g.box(0.052 * i, -0.036, 0, 0.013, 0.107, 0.039, gun, 0.006)
    g.push(0.064 * i, 0, 0, 0, 0, half)
      .ring(0, 0, 0, 0.029, 0.006, chrome, 27, 9)
      .pop()
  }
  g.rod([-0.053, -0.087, 0], [0.053, -0.087, 0], 0.017, bronze, 15)
  for (let j = 0; j < 3; j++) {
    const path: Path = []
    for (let i = 0; i <= 121; i++) {
      const a = i * 0.236 + (TAU * j) / 3
      path.push([0.011 * cos(a), -0.084 - (0.324 * i) / 121, 0.011 * sin(a)])
    }
    g.tube(path, 0.01, j === 1 ? red : cordRed, 9)
  }
  for (let h of [-0.113, -0.398]) {
    g.cyl(0, h, 0, 0.024, 0.061, bronze, 19, 0.005)
    for (let k of [-0.02, 0.02]) g.ring(0, h + k, 0, 0.024, 0.004, contact, 24, 9)
  }
  g.push(0, -0.548, 0, 0, half)
  g.ring(0.0, 0, 0, 0.137, 0.023, red, 57, 15)
  for (let k of [-1, 1]) g.ring(0, 0, 0, 0.137, 0.024, chrome, 15, 9, 0.093, 0.685 + k * 0.521)
  g.pop()
}
function slipway(g: Stage) {
  const x = returnX
  const y = 2.038
  g.safe(x, y, 39.464, x, 2.838, 31.092, 1.712, '保守員通路')
  g.lesson(x, 38.938, 4.061, 3.509, '<kbd>Q</kbd> 通話中に跳ぶ　向こうの赤い引き手まで', 'heard02 !released02 !linked')
  g.lesson(x, 38.938, 4.061, 3.509, '<kbd>Shift</kbd> 走る　<kbd>Space</kbd> 縁で跳ぶ', 'heard02 !released02 linked')
  for (let d of [-1, 1]) {
    g.box(x + 1.604 * d, y + 1.94, 37.871, 0.191, 4.352, 0.297, greenCopper, 0.027)
    g.block(x + 1.604 * d, 37.871, 0.221, 0.294, 4.42, y)
    cage(g, x + 1.604 * d, y + 1.648, 38.059, teal, 1.447, 0.931)
  }
  g.box(x, y + 3.598, 37.871, 3.403, 0.521, 0.272, cast, 0.038)
  signed(g, x, y + 3.312, 38.116, 2.685, 0.917, P.trunkDoor)
  strip(g, x, y + 3.932, 38.227, 2.663, 0, white, 2.779)
  for (let i = 0; i < 2; i++) {
    const z = i ? 17.121 : 33.24,
      h = i ? 0.964 : 1.691
    g.phase(
      (i ? 'released02' : 'heard02') + ' linked',
      'liveCord02',
      [x, h, z],
      0,
      (p) => p.floor(0, 0, 2.364, 3.963, 0, 'wet').block(0, 0, 2.364, 3.962, 0.318, -0.318, 'climb'),
      [0, -5.88, 0]
    )
    for (let k of [-1, 1]) {
      const u = x + 1.393 * k
      g.push(u, h, z)
      for (let j of [-1, 1]) {
        g.box(0, -2.766, j * 1.434, 0.152, 6.008, 0.319, tank, 0.031)
        g.cyl(-0.033 * k, 1.922, 1.434 * j, 0.034, 9.972, zinc, 16)
        g.cyl(-0.033 * k, 2.638, 1.434 * j, 0.062, 0.534, copper, 14, 0.024)
        g.box(0, 0.046, j * 1.434, 0.247, 0.266, 0.431, bronze, 0.019)
      }
      g.box(0, 5.921, 0.0, 0.192, 0.232, 3.524, cast, 0.031)
      g.box(0, -1.128, 0.0, 0.231, 0.154, 3.349, cordSky, 0.021)
      g.rod([0.533 * k, 9.716, 0], [0, 5.916, 0], 0.076, oxide, 22)
      g.light(0, 1.759, 0.071, teal, 3.416, [0.117, 0.218, 0.819])
      g.pop()
    }
    g.push(x, h, z)
    g.box(0, 5.925, 0, 3.234, 0.269, 0.21, bronze, 0.041)
    signed(g, 0, 4.733, 0.19, 1.963, 0.729, P.key02)
    for (let k of [-1, 1]) g.rod([k * 0.793, 5.921, 0], [k * 0.793, 4.86, 0.089], 0.023, copper)
    strip(g, 0, 5.408, 0.319, 2.136, 0, teal, 2.815)
    g.pop()
  }
  island(g, x, 1.384, 26.957, 3.36, 4.136)
  deck(g, x, 1.384, 23.091, 3.052, 3.763, { surface: 'plate', m: tide, edgePaint: 2, support: 6.12 })
  for (let d of [-1, 1]) {
    rails(g, x + 1.587 * d, 1.384, 26.96, 3.749, half)
    rails(g, x + 1.437 * d, 1.384, 23.014, 3.177, half)
  }
  shutter(g, x, 1.384, 24.347, 2.901, 2.714, 1.191)
  g.safe(x, 1.384, 27.213, x + 0.922, 2.677, 26.118, 1.569, '回線停止器')
  g.safe(x, 1.384, 22.586, x, 2.198, 15.693, 1.006, '第二返線')
  g.lesson(x, 27.116, 3.217, 3.613, '<kbd>Q</kbd> 接続を切る　右の赤い引き手を下げる', 'heard02 !released02 linked')
  g.lesson(x, 27.116, 3.217, 3.613, '赤い引き手を下げる', 'heard02 !released02 !linked')
  g.lesson(x, 25.561, 3.131, 3.926, '<kbd>C</kbd> 低い扉を抜けたら立ち上がる', 'released02')
  g.lesson(x, 22.376, 3.24, 2.12, '<kbd>Q</kbd> つないだら、丸い台まで続けて跳ぶ', 'released02 !linked')
  g.push(x + 1.057, 1.384, 26.165, -0.514)
  g.box(0, 1.167, 0.0, 0.477, 2.361, 0.221, cast, 0.053).block(0.0, 0.03, 0.507, 0.301, 2.364)
  panel(g, 0.0, 1.662, 0.13, 0.576, 0.862, 0.211, greenCopper, 0.042)
  signed(g, 0, 1.846, 0.25, 0.511, 0.183, P.run02)
  g.push(0, 1.483, 0.237, 0, half)
  g.cyl(0, 0, 0, 0.083, 0.062, brass, 34, 0.008)
  g.cyl(0, 0.034, 0, 0.063, 0.043, gun, 31, 0.009)
  g.ring(0, 0.038, 0, 0.082, 0.0051, chrome, 43, 8)
  for (let i = 0; i < 4; i++) g.cyl(0.065 * cos(i * half), 0.041, 0.065 * sin(i * half), 0.008, 0.014, zinc, 7)
  g.pop()
  g.actor('handle02', 'ratchet02', 0, 1.483, 0.266)
  g.actor('pull02', 'ripCord02', 0, 1.483, 0.266)
  cage(g, 0, 2.318, 0.241, 0xff5524, 2.631, 1.292)
  g.item('release02', 0.0, 1.121, 0.472, 0.391, 2.191)
  g.pin('loop02', 0.0, 1.047, 0.478)
  g.pop()
  signed(g, x, 1.384 + 2.909, 24.571, 2.347, 0.708, P.bank02)
  g.pin('cross02', x, 2.74, 23.358)
  island(g, x, 0.536, 11.198, 3.11, 3.547)
  g.safe(x, 0.536, 11.222, x, 1.173, 5.091, 1.364, '乾いた継ぎ目')
  g.lesson(x, 11.2, 3.276, 3.537, '<kbd>Q</kbd> 切ってから、最後のひと跳び', 'released02 linked')
  g.lesson(x, 11.2, 3.276, 3.537, '<kbd>Shift</kbd> 走る　<kbd>Space</kbd> 入口まで跳ぶ', 'released02 !linked')
  deck(g, x, 0, 6.403, 3.06, 2.129, { m: tide, surface: 'plate', edgePaint: 1, support: 4.178 })
  g.safe(x, 0, 4.794, x + 6.324, 1.263, 1.428, 1.626, '交換室　帰路')
  for (let d of [-1, 1]) {
    rails(g, x + d * 1.467, 0.536, 11.219, 3.212, half)
    g.box(x + d * 1.491, 0.985, 11.411, 0.117, 1.44, 0.117, cast, 0.02)
    cage(g, x + d * 1.491, 1.849, 11.469, gold, 1.437)
  }
  arrow(g, x, y, 38.661, 0, 0.741)
  arrow(g, x, 1.384, 22.071, 0, 0.721)
  arrow(g, x, 0.536, 10.68, 0, 0.716)
  arrow(g, x, 0.0, 6.237, 0, 0.611)
  arrow(g, x, 0.0, 3.191, -half, 0.824)
}

// A column of braided wire ends in a suspended earpiece. Either side of
// that one, hooks bent from tungsten hold teeth tied there by the children.
function hangingEar(g: Mesh, s: number) {
  const middle = s === 0
  const d = middle ? 1 : s
  const random = rand(1636 + d * 2 + (middle ? 5 : 0))
  const path = (r: number, a: number, y: number): V3 => {
    const k = a + d * min(8.9, y) * 3.16
    const b = sin(y * 4.613 + a * 2.04)
    const shake = 1 - smooth(1.4, 5, y)
    const reach = r + 0.012 * b * shake + 0.091 * shake * sin(y * 1.957 + a) * smooth(0.0, 0.718, y)
    return [reach * cos(k) + 0.054 * sin(0.717 * y + d), y, reach * sin(k) + 0.018 * sin(y * 2.15)]
  }
  const m = middle ? oil : cable
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU
    const p: Path = []
    const count = middle ? 89 : 73
    for (let j = 0; j <= count; j++) p.push(path(0.064, a, (j / count) ** 1.413 * 15.45))
    g.tube(p, 0.0365, i === 4 ? cordRed : i === 2 ? creamCord : m, 10)
    if (i % 2 === 1) continue
    g.push(0.053 * d, 0.25, 0, a)
    lead(
      g,
      [0.041, 0, 0],
      [0.317, -0.114, -0.148],
      [0.061, -0.4, 0.142],
      [0.178, -0.58, 0],
      i === 4 ? cordRed : boot,
      0.018,
      23
    )
    lead(g, [0.178, -0.58, 0.0], [0.211, -0.71, -0.014], [0.176, -0.769, -0.012], [0.118, -0.68, 0], brass, 0.012, 14, 9)
    for (let j of [-1, 1]) {
      g.push(0.14 + j * 0.017, -0.716, 0.0, 0.741, j * 0.36, random(-0.194, 0.493))
      g.ball(0, -0.016, 0, 0.015, 0.023, 0.021, ivory, 13, 9)
      g.box(0, 0.002, 0.0, 0.026, 0.014, 0.028, cream, 0.006)
      g.pop()
    }
    g.pop()
  }
  g.push(0.054 * sin(d), 0, 0)
  g.cyl(0, 0.066, 0, 0.138, 0.191, m, 43, 0.02)
  for (let h of [-0.034, 0.071, 0.139]) g.ring(0, h, 0, 0.137, 0.017, bronze, 44, 9)
  if (middle) {
    g.push(0, -0.074, 0, -0.371, -0.674, -0.581, 2.394)
    receiver(g, bakelite, true)
    g.pop()
  } else {
    g.push(0, -0.064, 0, 0, PI)
    g.cyl(0, 0.051, 0, 0.109, 0.097, cordRed, 31, 0.01)
    g.cyl(0, 0.117, 0, 0.074, 0.096, bronze, 34, 0.012)
    g.ball(0, 0.168, 0, 0.084, 0.061, 0.081, ruby, 28, 15)
    g.pop()
  }
  g.pop()
}
