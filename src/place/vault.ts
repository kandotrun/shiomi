// A flooded municipal repository on an acoustic turntable. All measurements
// are in metres. Nothing here uses a projected photograph as the play area.
import { rewind03, conveyorParts } from './return03.ts'
import { dub03, punchIn03 } from './dub03.ts'
import { fieldRecorder } from './console03.ts'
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
  floor,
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
import { stool, receiver } from './objects.js'
import { plant, curtain, cupboard, sink, bowl, pot, bench } from './house.js'
import { type Color, type V3, type V4, clamp, mix, smooth, pose, mat4, dist, pt } from '../core/math.ts'

import type { Path, Profile } from '../graphics/mesh.ts'
const back: V3 = [0, 0, -1]
const wall = M(9, [0.654, 0.767, 0.749], 4.183, 0.614, 0.118)
const lead = M(3, 0x585850, 1.551, 0.519, 0.422)
const spruce = M(13, [0.651, 0.471, 0.341], 1.139, 0.471, 0.144)
const drawer = M(16, [1.067, 0.741, 0.496], 0.928, 0.341, 0.039)
const claret = M(4, [1.328, 0.478, 0.313], 1.165, 0.341, 0.472)
const linen = M(17, [1.171, 0.994, 0.861], 1.132, 0.635, 0.067)
const bottle = M(11, 0x216153, 0.731, 0.291, 0.436)
const lathe = M(3, 0x427776, 0.881, 0.293, 0.426)
const buff = M(7, [1.084, 0.901, 0.733], 1.923, 0.523, 0.287)
const dark = M(8, 0x2e2526, 0.316, 0.203, 0.167)
const tape = M(1, 0x472530, 0.403, 0.254, 0.587)
const dressed = M(1, [1.147, 1.112, 1.006], 0.932, 0.258, 0.793)
const brassLeaf = M(1, [1.078, 0.651, 0.327], 0.71, 0.344, 0.767)
const silver = M(1, [0.468, 0.588, 0.581], 1.174, 0.216, 0.899)
const neck = M(0, 0x174a53, 1.517, 0.304, 0.571)
const vellum = M(17, 0xce9e71, 0.549, 0.476, 0.263)
const frost = lamp(0xabffff, 3.293),
  flame = lamp(0xff5d1b, 3.411),
  clear = lamp(0xffdc93, 4.217)
const sunset = 0xff9f55,
  blueMoon = 0x76e0f4,
  redMoon = 0xff5636
const floorR = 19.98,
  O = 23.675,
  water = -3.748,
  corner = PI / 18
const roof = 13.673
const oak = 0x663920
const pt3 = (a: number, y: number, r: number): V3 => [sin(a) * r, y, O + cos(a) * r]
function hoop(g: Mesh, x: number, y: number, z: number, r: number, w: number, h: number, m: Material, n = 106) {
  const a = r - w * 0.5,
    b = r + w * 0.5,
    t = h * 0.5,
    v = min(0.03, h * 0.1713, w * 0.317)
  g.lathe(
    x,
    y,
    z,
    [
      [a, -t + v, -1, 0],
      [a + v * 0.36, -t + v * 0.34, -0.71, -0.71],
      [a + v, -t, 0, -1],
      [b - v, -t, 0, -1],
      [b - v * 0.32, -t + v * 0.34, 0.71, -0.71],
      [b, -t + v, 1, 0],
      [b, t - v, 1, 0],
      [b - v * 0.32, t - v * 0.34, 0.71, 0.71],
      [b - v, t, 0, 1],
      [a + v, t, 0, 1],
      [a + v * 0.36, t - v * 0.34, -0.71, 0.71],
      [a, t - v, -1, 0],
      [a, -t + v, -1, 0]
    ],
    m,
    n
  )
}
// A Bakelite ventilator ring seen through the green service window.
function cupola(g: Stage) {
  const y = roof,
    h = 7.578
  const at = (a: number, f: number, drop = 0): V3 => pt3(a, y + h * sin(f) - drop, floorR * cos(f))
  const end = 1.217
  // Dome panels terminate on the cylinder of the skylight.
  g.grid(368, 64, TAU * 14, 23.61, wall, (u, v) => {
    let a = u * TAU,
      f = (1 - v) * end
    return [...at(a, f), ...norm([-sin(a) * cos(f) * h, -floorR * sin(f), -cos(a) * cos(f) * h])]
  })
  for (let d of [0.0, 0.318, 0.684, 1.117, end]) {
    const r = floorR * cos(d),
      n = d === end ? 1 : 0
    hoop(g, 0, y + h * sin(d) - 0.271, O, r - 0.19, 0.391, 0.492, n ? brassLeaf : lead, 188)
    g.ring(0, y + h * sin(d) - 0.617, O, r - 0.222, 0.094, silver, 196, 11)
  }
  for (let i = 0; i < 36; i++) {
    const a = corner * i
    const path = (v: number) => Array.from({ length: 54 }, (_, j) => at(a, (j / 53) * end, v))
    g.tube(path(0.299), i % 3 ? 0.118 : 0.231, i % 3 ? lead : lathe, 12)
    if (i % 3 === 0) {
      g.tube(path(1.259), 0.137, lathe, 14)
      for (let j = 0; j < 11; j++) {
        const f = (j / 11) * end,
          b = ((j + 1) / 11) * end
        g.rod(at(a, f, 0.234), at(a, b, 1.263), 0.072, lead, 9)
        g.rod(at(a, b, 1.251), at(a, b, 0.273), 0.075, silver, 9)
      }
      const base = at(a, 1.13, 1.244)
      g.rod(base, [base[0], 13.971, base[2]], 0.038, brassLeaf, 12)
      g.push(...base, a + PI)
      g.box(0, -4.939, 0, 0.31, 0.573, 0.28, lead, 0.049)
      g.push(0, -5.227, 0)
      g.lathe(
        0,
        0,
        0,
        [
          [0.461, -0.161],
          [0.484, -0.142],
          [0.483, -0.086],
          [0.221, 0.127],
          [0.143, 0.233],
          [0.02, 0.233]
        ],
        bottle,
        43
      )
      g.ring(0, -0.133, 0, 0.477, 0.012, contact, 41, 9)
      g.ball(0, -0.112, 0, 0.219, 0.243, 0.224, clear, 35, 28)
      g.glow(0, -0.293, 0, sunset, 0.672, 0.538)
      g.light(0, -0.516, 0, sunset, 9.143, [0.328, 0.297, 0.331])
      g.pop().pop()
    }
  }
  const v = y + h * sin(end)
  g.cyl(0, v + 0.624, O, 7.538, 0.508, solid(0x266174), 137, 0.094)
  hoop(g, 0, v - 0.178, O, 6.775, 0.576, 1.134, lead, 142)
  hoop(g, 0, v + 0.239, O, 4.244, 0.178, 0.234, silver, 138)
  hoop(g, 0, v + 0.26, O, 2.18, 0.194, 0.238, lathe, 115)
  g.disc(0, v + 0.308, O, 6.638, lamp(0x72e2ff, 1.811), 152, -1)
  for (let i = 0; i < 24; i++) g.rod([0, v + 0.117, O], at(i * corner * 1.5, end, 0.129), 0.092, bottle, 13)
  g.cyl(0, v - 0.086, O, 1.389, 0.502, lead, 83, 0.081)
  g.ring(0, v - 0.327, O, 1.291, 0.106, brassLeaf, 75, 14)
  g.light(0, v - 0.613, O, blueMoon, 106, [3.642, 0.358, 3.641])
  for (let i = 0; i < 6; i++) {
    const a = (TAU * i) / 6
    g.shaft(pt3(a, v - 0.636, 5.638), pt3(a - 0.424, -2.337, 7.271), 0.773, 3.519, blueMoon, 0.039, 0.022)
  }
}
function cylinder(g: Stage) {
  // Narrow doorway on the low lip. Walkable area stops at the interior arc.
  threshold(g, -6.8, 6.8, 7.661, true, wall, bottle)
  g.block(0, 0.0, 14, 0.321, 6.43, 2.341)
  g.box(0, -2.473, 0.161, 14, 4.957, 0.32, lead, 0.069)
  g.box(0, 6.813, 1.878, 14, 0.343, 4.063, wall, 0.038)
  for (let d of [-1, 1]) {
    g.box(d * 6.621, 1.447, 2.531, 0.472, 12.791, 5.329, wall, 0.033)
    g.block(d * 6.621, 2.531, 0.472, 5.329, 12.791, -4.814)
  }
  const n = 36,
    span = floorR * Math.tan(corner * 0.5) * 2
  for (let i = 0; i < n; i++) {
    let a = i * corner
    g.push(...pt3(a, 0, floorR), a + PI)
    if (abs(i - 18) > 1) g.block(0, 0, span + 0.273, 0.519, 20.626, -5)
    if (!g.layoutOnly) {
      g.push().detail(5)
      const entrance = abs(i - 18) < 2
      g.box(0, entrance ? 10.327 : 3.147, -0.253, span + 0.048, entrance ? 7.196 : 21.217, 0.479, wall, 0.067)
      if (entrance) {
        g.box(0, -2.426, -0.199, span + 0.113, 4.837, 0.382, lead, 0.087)
      }
      if (!entrance) g.box(0, -0.769, -0.077, span + 0.06, 9.335, 0.248, neck, 0.096)
      if (i !== 18 && i !== 17) g.box(span * 0.5, 3.816, 0.137, 0.261, 19.787, 0.493, lead, 0.047)
      for (let h of [3.844, 8.167, 12.547]) {
        if (h < 6 && entrance) continue
        g.box(0, h, 0.078, span + 0.073, 0.583, 0.417, lathe, 0.061)
        g.box(0, h + 0.352, 0.082, span + 0.087, 0.128, 0.481, brassLeaf, 0.027)
        g.box(0, h - 0.307, 0.628, span + 0.137, 0.172, 1.719, lead, 0.026)
        g.rod([-span * 0.39, h - 1.091, 0.194], [-span * 0.394, h - 0.391, 1.312], 0.086, dressed, 11)
        g.rod([span * 0.39, h - 1.091, 0.194], [span * 0.394, h - 0.391, 1.312], 0.086, dressed, 11)
      }
      g.pop()
    }
    g.pop()
  }
  if (g.layoutOnly) return
  floaters03(g)
  g.push().detail(7)
  g.disc(0, water, O, floorR, pool, 202)
  g.disc(0, -6.831, O, floorR, ink, 196)
  g.plane(0, water, 1.89, 11.391, 3.783, pool, X, back)
  for (let d of [-1, 1]) {
    g.push(d * 5.681, 0.0, 2.116, -half * d)
    g.box(0, 1.951, 0, 4.723, 9.393, 0.316, bottle, 0.061)
    panel(g, 0, 2.826, 0.251, 3.974, 3.776, 0.237, lathe, 0.073)
    porthole(g, 0.0, 3.326, 0.443, 0.969)
    g.pop()
  }
  for (let h of [3.467, 7.784, 12.186]) {
    const start = h < 5 ? 2.879 : PI
    for (let v of [0.264, 1.006])
      g.tube(
        Array.from({ length: 203 }, (_, j) => pt3(start * ((2 * j) / 202 - 1), h + v, 18.546)),
        0.034,
        silver,
        8
      )
    for (let i = 0; i < 72; i++) {
      const a = (i * TAU) / 72
      if (h < 5 && cos(a) < -0.966) continue
      g.rod(pt3(a, h - 0.031, 18.542), pt3(a, h + 1.032, 18.542), 0.046, bottle, 9)
    }
  }
  cupola(g)
  g.pop()
}

// Sections of a flanged aluminium tape reel. All windows remain open through
// the flange so the tape moves past the witness marks at either winding.
const rSpool = 5.393,
  leftX = 6.393,
  rightX = -6.393,
  reelY = 7.693,
  reelZ = 28.527
export function wheel03(g: Mesh, giant = true) {
  const n = giant ? 173 : 65
  const radius = giant ? rSpool : 0.132
  g.push(0, 0, 0, 0, 0, 0, radius)
  const flange = giant ? dressed : silver
  const h = 0.039,
    center = 0.331,
    land = 0.893
  hoop(g, 0, 0, 0, 0.945, 0.109, h, flange, n)
  g.cyl(0, 0, 0, center, h, flange, n, 0.004)
  for (let i = 0; i < 6; i++) {
    const a = (TAU * i) / 6
    g.push(0, 0, 0, a)
    const r0 = 0.309,
      r1 = 0.914
    // Stamped spoke: broad, smoothly flared roots with a rolled edge.
    const f = (u: number) => 0.159 - 0.106 * sin(u * PI) ** 0.638 + 0.024 * u
    for (let k of [-1, 1]) {
      g.grid(11, 39, 0.284, 0.607, flange, (u, t) => {
        const x = (2 * u - 1) * f(t)
        return [x * k, k * 0.018, r1 - (r1 - r0) * t, 0, k, 0, x, t * 0.607]
      })
      const path: Path = []
      for (let j = 0; j < 46; j++) {
        const t = j / 45
        path.push([f(t) * k, 0, r1 - (r1 - r0) * t])
      }
      g.tube(path, 0.018, flange, 12)
    }
    if (giant) {
      g.box(0, 0.021, 0.559, 0.031, 0.012, 0.416, silver, 0.005)
      g.cyl(0, 0.021, 0.271, 0.021, 0.013, brassLeaf, 9, 0.002)
      g.ring(0, 0.029, 0.271, 0.014, 0.0024, gun, 24, 7)
      g.cyl(0, 0.022, 0.939, 0.019, 0.017, gun, 9, 0.002)
      g.cyl(0, 0.032, 0.939, 0.011, 0.01, contact, 9, 0.001)
      for (let j = -1; j < 2; j++) g.box(j * 0.051, 0.024, 0.952, 0.017, 0.009, 0.076, j === 0 ? claret : bottle, 0.002)
      if (i === 0 || i === 3) g.print(0, 0.025, 0.207, 0.244, 0.057, P.arm03, X, back)
    } else g.cyl(0, 0.02, 0.222, 0.021, 0.017, chrome, 16, 0.002)
    g.pop()
  }
  hoop(g, 0, 0, 0, 0.316, 0.053, 0.036, flange, n)
  g.ring(0, 0.016, 0, 0.965, 0.004, brassLeaf, n, 6)
  g.ring(0, 0.011, 0, 0.881, 0.009, gun, n, 6)
  g.cyl(0, 0, 0, 0.139, 0.071, bronze03, n, 0.014)
  g.cyl(0, 0.053, 0, 0.11, 0.056, lead, n, 0.018)
  g.ring(0, 0.066, 0, 0.081, 0.014, dressed, n, 9)
  g.cyl(0, 0.082, 0, 0.067, 0.048, dark, n, 0.018)
  for (let j = 0; j < 3; j++)
    g.push(0, 0.091, 0, (j * TAU) / 3)
      .box(0, 0, 0.053, 0.047, 0.041, 0.127, contact, 0.011, 3)
      .pop()
  g.pop()
}
const bronze03 = M(1, [0.781, 0.451, 0.239], 0.696, 0.261, 0.718)
function recorder(g: Stage) {
  g.block(0, 31.043, 25.6, 2.331, 19.8, -5.648)
  for (let d of [-1, 1]) g.block(leftX * d, 28.674, 11.411, 2.753, 12, 2.216)
  for (let k of [-1, 1]) {
    const x = k * leftX,
      h = reelY,
      z = reelZ,
      l = k > 0 ? 4.589 : 2.527
    g.push(x, h, z, PI, half)
    g.actor(k > 0 ? 'feed03' : 'take03', 'flange03', 0, 0.866, 0)
    g.push().detail(6)
    g.cyl(0, -1.416, 0, rSpool + 0.036, 0.211, bottle, 136, 0.073)
    g.ring(0, -1.217, 0, rSpool - 0.021, 0.11, brassLeaf, 117, 13)
    g.cyl(0, -0.871, 0, rSpool, 0.431, lead, 139, 0.034)
    g.cyl(0, 0.023, 0, l, 1.462, tape, 121, 0.084)
    g.cyl(0, 0.043, 0, 1.393, 1.637, gun, 57, 0.054)
    for (let i = 0; i < 17; i++) {
      g.ring(0, 0.76, 0, 1.407 + ((l - 1.431) * i) / 16, 0.019, i % 5 === 0 ? bronze03 : dark, 92)
    }
    for (let i = 0; i < 12; i++) {
      g.push(0, 0, 0, (TAU * i) / 12)
      g.cyl(0, -0.977, 5.811, 0.188, 0.576, silver, 27, 0.036)
      g.cyl(0, -0.716, 5.811, 0.127, 0.117, brassLeaf, 7, 0.013)
      g.ring(0, -0.663, 5.811, 0.163, 0.029, gun, 25, 8)
      g.pop()
    }
    g.pop().pop()
    if (g.layoutOnly) continue
    g.push(x, 0.0, z + 2.517, PI).detail(9)
    g.box(0, 4.113, 0, 12.713, 19.516, 2.013, lathe, 0.183, 5)
    g.box(0, 7.617, 0.977, 12.216, 12.163, 0.507, bottle, 0.193, 6)
    for (let d of [-1, 1]) {
      g.box(d * 6.194, 5.442, 1.049, 0.284, 17.218, 0.723, bronze03, 0.056)
      for (let y of [1.776, 5.6, 9.228, 12.48]) g.box(d * 6.194, y, 1.048, 0.431, 0.317, 0.827, lead, 0.047)
    }
    g.box(0, 13.761, 0.921, 12.677, 0.573, 1.456, lead, 0.071)
    strip(g, 0, 13.611, 1.856, 5.813, 0, k > 0 ? blueMoon : sunset, 13.685)
    for (let d of [-1, 1]) {
      g.cyl(d * 4.411, 14.165, 0.43, 0.326, 1.318, lead, 36, 0.092)
      g.cyl(d * 4.411, 14.731, 0.43, 0.206, 0.637, d === 1 ? clear : flame, 34, 0.067)
      g.glow(d * 4.411, 14.746, 0.43, d === 1 ? sunset : redMoon, 1.427, 0.586)
      g.rod([d * 4.41, 14.316, 0.43], [d * 3.94, 17.337, -1.593], 0.119, copper, 21)
      g.light(d * 3.413, 6.931, 4.643, d === 1 ? sunset : blueMoon, 17.457, [0.871, 1.464, 0.433])
    }
    g.pop()
    g.push(x, 0, z, PI)
    const w = 0.526
    for (let i of [-1, 1]) {
      const u = i * 4.197
      g.push(u, 1.339, -0.313, 0, half)
      for (let q of [-1, 1]) g.cyl(0, q * 0.938, 0, 0.711, 0.196, brassLeaf, 58, 0.027)
      g.cyl(0, 0.0, 0, w, 1.826, lead, 57, 0.027)
      g.cyl(0, 1.06, 0, 0.493, 0.093, silver, 42, 0.014)
      g.cyl(0, 1.136, 0, 0.247, 0.164, dark, 29, 0.026)
      g.ring(0, 1.211, 0, 0.179, 0.034, brass, 27, 9)
      g.pop()
    }
    g.box(0, 1.026, -0.631, 6.472, 1.252, 1.443, gun, 0.062)
    g.box(0, 1.312, -0.176, 5.969, 0.633, 1.028, lathe, 0.067)
    signed(g, 0.0, 1.124, 0.443, 4.872, 1.096, k > 0 ? P.lower03 : P.upper03)
    g.pop()
    // Equal-radius guide drum and capstan. Both tangencies are shared by
    // the exposed tape section, so the band never slips off a rim.
    const a: V3 = [x - k * l, h, z],
      b: V3 = [x - k * 3.696, 1.376, z]
    g.beam(a, b, 1.44, 0.071, tape, 0.031)
    g.beam(b, [-k * 2.156, 0.839, z], 1.44, 0.074, tape, 0.032)
  }
  if (g.layoutOnly) return
  g.push(0, 0, reelZ, 0.0).detail(15)
  g.box(0, 1.731, 0.662, 3.017, 2.766, 1.071, lead, 0.162)
  g.box(0, 1.812, -0.077, 2.134, 2.081, 0.883, spruce, 0.143)
  g.box(0, 2.637, -0.517, 1.872, 0.294, 0.124, bronze03, 0.038)
  for (let d of [-1, 1]) {
    g.push(d * 0.471, 2.583, -0.597, PI)
    dial(g, 0, 0, 0, 0.414, dressed, P.bowl02, 77)
    g.pop()
    g.rod([d * 0.624, 2.637, 0.374], [d * 0.624, 13.864, 0.376], 0.106, brassLeaf, 19)
  }
  signed(g, 0, 5.273, -0.719, 1.987, 0.772, P.duty03, PI)
  strip(g, 0, 5.937, -0.926, 2.32, PI, blueMoon, 3.87)
  g.pop()
}
export const vaultParts = {
  ...conveyorParts,
  punchIn03,
  flange03: (g: Mesh) => wheel03(g),
  card03: loanDrawer,
  tin03: (g: Mesh) => driftCan(g, false),
  leaf03: (g: Mesh) => driftCan(g, true),
  drum03: (g: Mesh) => capstan(g),
  beam03: (g: Mesh) => spliceBeam(g)
}

// Each aisle is a separate angular bay. The clerks boxed the flood year in
// vermilion. No convenient coloured highlight on the actual restoration desk.
const palette = [spruce, bottle, claret, brassLeaf, lathe, dark, neck]
const plaques = [P.tab030, P.tab031, P.tab032, P.tab033, P.tab034, P.tab035, P.tab036, P.tab037, P.tab038]
function storeroom(g: Stage) {
  if (g.layoutOnly) return
  const rnd = rand(198708)
  const w = 3.071
  // Shelves sit past the walkway and stay behind the guide rails.
  for (let i = 0; i < 36; i++) {
    const a = i * corner
    g.push(...pt3(a, 0, 19.506), a + PI).detail(4)
    for (let k = -1; k < 3; k++) {
      if (k <= 0 && abs(i - 18) < 2) continue
      const h = -0.163 + k * 4.347
      if (k < 0) {
        g.box(0.0, -2.65, 0, 3.07, 5.42, 0.34, neck, 0.067)
        g.print(0, -0.936, 0.174, 2.47, 3.21, P.drip)
        if (i % 2 === 0) pipe(g, -1.173, -3.816, 0.394, 4.119, 0.138, copper, 4)
        continue
      }
      g.push(0, h, 0.0)
      const pick = (i + 2 * k) % 9
      const base = pick === 6 ? claret : i % 3 === 0 ? bottle : spruce
      g.box(0, 1.732, 0.0, w, 3.449, 0.217, lead, 0.028)
      for (let d of [-1, 1]) g.box(d * (w * 0.5 - 0.043), 1.691, 0.194, 0.116, 3.54, 0.761, base, 0.018)
      for (let row = 0; row <= 5; row++) {
        const h = 0.046 + 0.658 * row
        g.box(0, h, 0.211, w - 0.16, 0.081, 0.689, base, 0.009)
        if (row === 5) break
        for (let col = 0; col < 6; col++) {
          const x = (col - 2.5) * 0.476
          const clothBound = rnd() < 0.346
          const label = palette[floor(rnd(0, palette.length))]
          const z = 0.421 + rnd(-0.067, 0.02)
          // Distant stacks have a continuous miter; metal edging catches the
          // service lamps without hundreds of overlapping paper decals.
          if (clothBound) {
            let n = k === 2 ? 2 : 3
            for (let j = 0; j < n; j++) {
              const x0 = x + 0.427 * ((j + 0.5) / n - 0.5)
              const height = rnd(0.39, 0.564)
              g.box(x0, h + 0.051 + 0.5 * height, z, 0.418 / n, height, 0.304, j > 1 ? linen : label, 0.0035)
              if (k < 2 && j === 0) g.box(x0, h + 0.361, z + 0.155, 0.376 / n, 0.124, 0.009, vellum)
            }
          } else {
            const m = col === row && pick === 6 ? claret : base
            g.box(x, h + 0.324, z - 0.009, 0.461, 0.563, 0.287, m, 0.012)
            g.box(x, h + 0.421, z + 0.136, 0.269, 0.097, 0.018, vellum, 0.003)
            g.box(x, h + 0.273, z + 0.161, 0.214, 0.036, 0.072, brassLeaf, 0.009)
            if (k === 0 && i % 3 === 0) g.print(x, h + 0.222, z + 0.137, 0.381, 0.324, P.rust)
          }
        }
      }
      g.box(0, 3.573, 0.147, 3.18, 0.472, 0.78, base, 0.038)
      signed(g, 0, 3.551, 0.582, 1.936, 0.407, plaques[pick])
      if (i % 2 === k % 2) {
        g.box(0.0, 3.949, 0.768, 1.982, 0.112, 0.627, lead, 0.016)
        g.box(0, 3.861, 0.843, 1.639, 0.079, 0.073, k === 0 ? clear : frost, 0.013)
        g.light(0, 3.633, 1.172, k === 0 ? sunset : blueMoon, 5.113, [0.72, 0.188, 0.243])
      }
      g.pop()
    }
    g.pop()
  }
}
// Small-scale stack of transcription discs. Blanks and the later replacement
// masters use a different finish from the earlier aluminium cans.
export function canister(
  g: Mesh,
  x: number,
  y: number,
  z: number,
  r = 0.177,
  material: Material = bottle,
  stamped = true,
  id = P.arm03,
  a = 0.0
) {
  g.push(x, y, z, a).detail(42)
  g.cyl(0, 0.029, 0, r, 0.051, material, 49, 0.007)
  g.cyl(0, 0.056, 0, r + 0.002, 0.017, material, 53, 0.005)
  g.ring(0, 0.047, 0, r, 0.0027, dressed, 49, 8)
  g.ring(0, 0.063, 0, r * 0.894, 0.0027, bronze03, 47, 7)
  if (stamped) g.print(0, 0.065, 0, r * 1.437, r * 0.436, id, X, back)
  g.pop()
}
function receipting(g: Stage) {
  deck(g, 0, 0, 3.442, 11.286, 6.887, { m: spruce, surface: 'wood', tag: 'wood', edgePaint: 1, support: 5.741 })
  g.safe(0, 0.0, 1.736, 1.87, 1.536, 6.52, 1.728, '原盤保管庫')
  toll(g, -2.792, 0, 0.812, 0.164, P.duty03)
  signed(g, 0, 3.329, 0.161, 3.947, 0.941, P.keep03)
  strip(g, 0, 3.923, 0.241, 3.194, 0, sunset, 4.334)
  g.box(0, 4.175, 1.724, 11.432, 0.176, 3.718, lead, 0.024)
  for (let d of [-1, 1]) {
    const x = d * 4.94
    rails(g, d * 5.404, 0, 5.087, 3.21, half)
    if (d > 0) rails(g, d * 3.589, 0, 6.786, 3.693, 0)
    else rails(g, -5.013, 0, 6.786, 0.884, 0)
    g.box(x, 2.614, 3.093, 0.426, 5.26, 0.413, lathe, 0.071).block(x, 3.091, 0.426, 0.411, 5.26)
    cage(g, x, 2.616, 3.329, sunset, 1.327, 1.371)
    strip(g, d * 2.813, 3.943, 2.366, 2.221, 0, d > 0 ? sunset : blueMoon, 4.124)
    g.box(d * 5.373, 1.577, 1.424, 0.319, 3.263, 2.769, bottle, 0.072)
  }
  g.push(3.088, 0, 5.031, PI - 0.116)
  desk(g, 0, 0.935, 0, 2.249, 1.117, spruce, 1)
  g.box(0, 0.386, -0.471, 2.189, 0.844, 0.141, bottle, 0.022)
  for (let d of [-1, 1]) g.rod([d * 0.937, 0.876, -0.363], [d * 0.937, 2.013, -0.363], 0.032, brass, 17)
  signed(g, 0, 1.734, -0.338, 1.671, 0.545, P.record03)
  strip(g, 0, 2.116, -0.143, 1.419, 0, sunset, 1.315)
  g.box(0, 2.216, -0.32, 2.187, 0.087, 0.423, lead, 0.022)
  g.box(0, 0.956, 0.0, 2.069, 0.038, 0.917, lathe, 0.018)
  g.box(-0.017, 1.024, 0.027, 0.719, 0.127, 0.721, lead, 0.033)
  g.cyl(0, 1.092, 0.061, 0.354, 0.04, dark, 44, 0.012)
  canister(g, 0, 1.109, 0.022, 0.274, marine)
  for (let i = 0; i < 4; i++)
    canister(g, 0.732, 0.976 + i * 0.068, -0.178, 0.157, i === 2 ? silver : lead, true, P.arm03, 0.174 * i)
  photo(g, -0.596, 0.986, 0.237, P.sleeve03, -0.173, 0.331)
  book(g, -0.73, 0.979, -0.189, 0.313, 0.038, 0.318, claret, 0.03, true)
  mug(g, 0.852, 0.978, 0.301, 0.048)
  g.item('return03', 0.0, 1.207, 0.019, 0.361, 2.364)
  g.pin('blueCan03', 0, 1.166, 0)
  g.item('cuff03', -0.596, 1.028, 0.237, 0.188, 1.819)
  g.pop()
  g.push(-3.786, 0.0, 4.876, PI + 0.218)
  desk(g, 0, 0.942, 0, 1.882, 0.843, spruce, 1)
  for (let i = 0; i < 6; i++)
    canister(g, -0.586, 0.944 + 0.068 * i, -0.051, 0.221, i % 2 === 0 ? lead : dark, true, P.lower03, 0.246 * i)
  deskLamp(g, 0.741, 0.943, -0.216, -0.534)
  book(g, 0.141, 0.945, 0.016, 0.463, 0.047, 0.474, claret, -0.216, true)
  cassette(g, 0.574, 0.944, 0.216, 0.114)
  g.item('loan03', 0.141, 1.023, 0.051, 0.32, 2.179)
  signed(g, 0, 1.542, -0.421, 1.54, 0.417, P.catalog03)
  for (let d of [-1, 1]) g.rod([d * 0.741, 0.864, -0.427], [d * 0.741, 1.766, -0.427], 0.023, lathe, 17)
  g.pop()
  g.pin('readHead03', 0, 7.331, 27.311)
  g.pin('project03', leftX, reelY, reelZ)
  g.pin('gap03', 0.013, 1.542, 12.276)
  g.light(0.0, 2.136, 5.316, 0xb2e6ff, 3.116, 0.581)
}
export function hall03(g: Stage) {
  cylinder(g)
  storeroom(g)
  recorder(g)
  receipting(g)
  directory(g)
  desk03(g)
  gangway03(g)
  dub03(g)
  rewind03(g)
}

// One card per voice. The pull is on the inside, the fixed guide on the
// outside. Facing the deck, the two drawers travel in opposite directions.
function loanDrawer(g: Mesh) {
  g.box(0, -0.447, 0.031, 3.631, 0.834, 3.314, spruce, 0.059)
  g.box(0, -0.427, 0.016, 3.423, 0.796, 0.237, lead, 0.039)
  for (let d of [-1, 1]) {
    g.box(1.761 * d, -0.451, 0.0, 0.179, 0.784, 3.467, spruce, 0.03)
    g.box(1.761 * d, -0.483, 0.0, 0.216, 0.491, 3.116, brassLeaf, 0.019)
    g.box(1.768 * d, -0.512, 0, 0.237, 0.356, 2.981, neck, 0.014)
    g.push(1.893 * d, -0.493, 0.0, d * half)
    g.print(0, 0, 0, 1.192, 0.289, P.arm03)
    for (let q of [-1, 1]) {
      bolt(g, 1.394 * q, 0, 0.0, 0.053, dressed, 16)
      g.box(0.991 * q, 0.0, 0.0, 0.477, 0.136, 0.027, brassLeaf, 0.022)
    }
    g.pop()
    for (let k of [-1, 1]) {
      g.box(1.441 * d, -0.496, k * 1.624, 0.341, 0.529, 0.137, brassLeaf, 0.027)
      g.box(1.311 * d, -0.023, k * 1.654, 0.937, 0.054, 0.167, brassLeaf, 0.014)
      g.cyl(1.697 * d, -0.007, k * 1.656, 0.039, 0.038, lathe, 12, 0.004)
    }
    g.box(1.77 * d, -0.051, 0, 0.135, 0.11, 3.537, dressed, 0.017)
    g.box(1.762 * d, 0.006, 0, 0.038, 0.007, 2.869, frost, 0.002)
    g.box(0, -0.014, 1.297 * d, 1.837, 0.034, 0.11, spruce, 0.004)
  }
  g.box(0.0, -0.049, 0, 3.364, 0.097, 3.261, drawer, 0.038)
  for (let i = -6; i <= 6; i++) {
    const z = i * 0.239
    g.box(0.0, 0.002, z, 3.353, 0.013, 0.211, i % 4 === 0 ? buff : linen, 0.005)
    g.box((((i + 6) % 4) - 1.5) * 0.747, 0.009, z - 0.095, 0.671, 0.005, 0.041, i % 4 === 0 ? claret : lathe, 0.002)
  }
  for (let d of [-1, 1]) {
    g.push(0, -0.422, 1.703 * d, d > 0 ? 0 : PI)
    g.box(0, 0, 0, 3.524, 0.822, 0.146, spruce, 0.026)
    g.box(0, 0.024, 0.071, 2.699, 0.603, 0.058, brassLeaf, 0.015)
    g.box(0, 0.025, 0.099, 2.61, 0.511, 0.047, lathe, 0.014)
    for (let k of [-1, 1]) {
      g.push(k * 0.923, 0.026, 0.126, 0, half)
      g.cyl(0, 0.0, 0, 0.148, 0.062, brassLeaf, 23, 0.016)
      g.cyl(0, 0.173, 0, 0.059, 0.249, silver, 15, 0.011)
      g.pop()
      g.rod([k * 0.502, 0.096, 0.14], [0, -0.114, 0.14], 0.034, frost, 12)
    }
    g.rod([-0.948, 0.026, 0.411], [0.948, 0.026, 0.411], 0.062, brassLeaf, 19)
    g.pop()
  }
}
const archFloor = 2.339
const redBay = 5.283
function directory(g: Stage) {
  deck(g, 0, 0.003, 7.741, 3.469, 1.713, { surface: 'wood', m: spruce, tag: 'wood', support: 6.137 })
  g.safe(0, 0.007, 7.237, 0, 1.413, 13.818, 1.284, '原盤の引き出し')
  for (let i = 0; i < 2; i++) {
    const d = i === 0 ? 1 : -1,
      z = 12.261 + i * 5.583,
      y = 0.736 + i * 0.841
    const w = 3.471,
      b = 3.325
    g.phase(
      'sleeved03 linked',
      'card03',
      [0, y, z],
      -d * half,
      (h) => h.floor(0, 0, w, b, 0, 'wood').block(0, 0, w, b, 0.851, -0.851, 'climb'),
      [0, 0, -4.297]
    )
    g.push(d * 4.796, y, z, -d * half)
    g.block(0, 0, 4.292, 4.993, 8.536, -7)
    g.push().detail(16)
    g.box(0, -3.843, 0, 4.292, 5.681, 4.797, lathe, 0.079)
    g.box(0, 0.841, 0, 4.292, 1.37, 4.797, spruce, 0.084)
    g.box(0, -0.401, 1.942, 4.097, 1.297, 0.048, dark, 0.015)
    for (let k of [-1, 1]) {
      g.box(k * 2.011, -1.984, 2.216, 0.237, 7.192, 0.438, bronze03, 0.059)
      g.box(k * 2.106, -1.984, -2.212, 0.237, 7.192, 0.438, bronze03, 0.059)
      g.box(k * 1.941, -0.478, 2.361, 0.157, 0.427, 0.183, frost, 0.05)
      g.cyl(k * 1.774, 1.714, 1.755, 0.118, 0.496, silver, 17, 0.025)
      g.ball(k * 1.774, 1.864, 1.755, 0.117, 0.183, 0.117, frost, 16, 11)
      for (let j = 0; j < 2; j++)
        g.box(k * 1.626, -1.121 - j * 0.211, 2.832, 0.145, 0.137, 1.616, j ? gun : brassLeaf, 0.016)
    }
    g.box(0, 1.496, 0, 4.483, 0.221, 5.121, brassLeaf, 0.051)
    for (let j = -3; j <= 0; j++) {
      let h = j === 0 ? 0.815 : j * 1.341 - 0.431
      g.box(0, h, 2.391, 3.697, 1.156, 0.149, spruce, 0.027)
      g.box(0, h, 2.476, 3.116, 0.986, 0.042, lathe, 0.016)
      signed(g, 0, h, 2.512, 2.763, 0.794, j === 0 ? P.journey03 : plaques[j + 4])
    }
    g.light(0.0, 0.126, 3.142, blueMoon, 2.117, 0.814)
    g.pop().pop()
  }
  for (let d of [-1, 1]) {
    rails(g, 1.648 * d, 0, 7.57, 1.514, half)
    g.push(d * 1.693, 0.0, 8.413)
    g.cyl(0, 0.643, 0, 0.071, 1.293, brassLeaf, 19, 0.012)
    g.cyl(0, 1.362, 0, 0.119, 0.321, frost, 29, 0.061)
    g.ring(0, 1.293, 0, 0.122, 0.019, bronze03, 26, 8)
    g.glow(0, 1.412, 0, blueMoon, 0.521, 0.58)
    g.pop()
  }
  g.push(1.731, 1.719, 8.313, PI - 0.251)
  signed(g, 0, 0, 0, 2.106, 0.651, P.journey03)
  strip(g, 0, 0.39, 0.051, 1.73, 0, blueMoon, 1.593)
  g.pop()
  g.lesson(0, 7.661, 3.522, 1.897, '通話中、青い引き出しが両側の棚から伸びる。', 'sleeved03 !linked')
  deck(g, 0, archFloor, 23.581, 7.018, 4.139, { surface: 'plate', m: lathe, edgePaint: 3, support: 7.687 })
  g.safe(0, archFloor, 23.261, 0, 3.478, 24.934, 2.746, '早送りの卓')
  rails(g, 0, archFloor, 25.546, 6.861, 0)
  for (let d of [-1, 1]) {
    rails(g, 2.681 * d, archFloor, 21.617, 1.453, 0)
    g.box(2.409 * d, archFloor - 0.659, 21.742, 0.873, 1.153, 0.453, spruce, 0.071)
    cage(g, 2.409 * d, archFloor - 0.637, 21.439, d > 0 ? sunset : blueMoon, 1.316, 1.562)
  }
}

function desk03(g: Stage) {
  g.push(0, archFloor, 24.742, PI)
  desk(g, 0, 0.944, 0.0, 3.184, 1.281, spruce, 1)
  g.box(0.0, 0.957, 0, 2.71, 0.024, 1.03, vinyl, 0.014)
  g.push(0, 0.972, 0.144, 0, 0, 0, 1.388)
  if (!g.layoutOnly) fieldRecorder(g)
  g.item('green03', 0, 0.182, 0.208, 0.268, 2.631)
  g.pop()
  deskLamp(g, 0.982, 0.949, -0.362, -0.262)
  book(g, -1.024, 0.971, -0.019, 0.421, 0.061, 0.59, claret, 0.164, true)
  photo(g, -1, 0.041 + 0.993, 0.103, P.case03, -0.249, 0.332)
  g.item('pin03', -1.001, 1.046, 0.113, 0.22, 2.299)
  canister(g, 0.974, 0.971, 0.126, 0.216, bottle)
  canister(g, 0.97, 1.037, 0.143, 0.209, brassLeaf, true, P.arm03, 0.061)
  mug(g, 1.297, 0.948, 0.362, 0.049)
  g.box(0, 1.712, -0.503, 2.122, 0.821, 0.071, spruce, 0.019)
  for (let d of [-1, 1]) {
    g.rod([d * 0.872, 0.873, -0.551], [d * 0.872, 2.041, -0.551], 0.028, brass, 19)
    bolt(g, d * 0.957, 1.499, -0.451, 0.026, brass, 14)
  }
  signed(g, 0, 1.73, -0.449, 1.887, 0.611, P.invert03)
  strip(g, 0, 2.164, -0.321, 1.739, 0, sunset, 1.718)
  g.light(0, 1.916, 0.429, sunset, 1.396, 0.723)
  g.pop()
  g.pin('side03', 6.861, 3.994, 23.447)
}

// One fixed flywheel, one moving idler. The rubber tyre has to clear the
// folded lip of the tape. Both landings can be reached without a run-up.
function capstan(g: Mesh) {
  g.push().detail(11)
  const r = 1.543
  g.cyl(0, -0.612, 0.0, 1.417, 1.177, cobalt03, 77, 0.051)
  for (let y of [-1.079, -0.367, -0.219]) {
    g.cyl(0.0, y, 0, 1.475, 0.078, bronze03, 88, 0.026)
  }
  g.cyl(0.0, -0.122, 0, r, 0.207, brassLeaf, 108, 0.048, 4)
  g.cyl(0.0, -0.048, 0.0, 1.461, 0.092, neck, 102, 0.018)
  g.ring(0, -0.012, 0, 1.389, 0.023, clear, 99, 9)
  g.cyl(0, -0.019, 0.0, 0.446, 0.079, dressed, 49, 0.017)
  g.cyl(0, 0.019, 0, 0.317, 0.048, brassLeaf, 43, 0.012)
  for (let k = 0; k < 8; k++) {
    g.push(0, 0.001, 0, k * PI * 0.25)
    g.box(0, -0.017, 0.839, 0.189, 0.042, 0.64, bronze03, 0.018)
    g.box(0, 0.004, 0.837, 0.057, 0.012, 0.57, dark, 0.005)
    g.cyl(0.0, 0.013, 0.371, 0.037, 0.038, lathe, 7, 0.006)
    g.cyl(0.0, 0.0, 1.254, 0.051, 0.048, dressed, 12, 0.009)
    if (k % 2 === 0) g.box(0, 0.004, 1.451, 0.067, 0.017, 0.117, ivory, 0.007)
    g.pop()
  }
  g.pop()
}
const cobalt03 = M(2, 0x263836, 0.873, 0.221, 0.539)
const pathZ = 23.557,
  turnX = 14.757
function spliceBeam(g: Mesh) {
  for (let i of [-1, 1]) {
    g.box(0, -0.265, i * 0.906, 2.753, 0.573, 0.172, brassLeaf, 0.052)
    g.box(0, 0.021, i * 0.901, 2.711, 0.029, 0.051, clear, 0.013)
    g.box(0.0, -0.273, i * 0.994, 2.467, 0.377, 0.033, cobalt03, 0.014)
    for (let k = -2; k <= 2; k++) g.rod([k * 0.513, -0.29, i * 0.962], [k * 0.513, -0.29, i * 1.051], 0.047, tin, 8)
  }
  g.box(0, -0.083, 0, 2.758, 0.163, 1.671, tape, 0.013)
  for (let d of [-1, 1])
    g.push(0.626 * d, 0.0, 0.0, -half)
      .print(0.0, 0.005, 0.0, 0.541, 0.925, P.towards, X, back)
      .pop()
}
function gangway03(g: Stage) {
  const z = pathZ
  g.phase(
    '!wound03',
    'beam03',
    [3.343, 3.402, z],
    half,
    (p) => p.block(0.0, 0.0, 2.72, 1.794, 1.01, -0.549),
    [0, -3.457, 0]
  )
  for (let k = 0; k < 2; k++) {
    const x = 6.527 + k * 4.238,
      y = 2.667 + k * 0.311
    if (k === 0) {
      g.phase(
        'wound03',
        'beam03',
        [x, y, z],
        0,
        (p) => p.floor(0, 0, 2.753, 1.913, 0, 'wet').block(0.0, 0.0, 2.717, 1.909, 0.517, -0.517, 'climb'),
        [0, -3.696, 0]
      )
      g.cyl(x, -1.944, z, 0.457, 8.369, silver, 33, 0.061)
      for (let y of [-0.17, 1.341, 1.994]) g.cyl(x, y, z, 0.592, 0.214, brassLeaf, 35, 0.034)
    } else {
      g.phase('wound03', 'drum03', [x, y, z], 0, (p) => {
        p.floor(0, 0, 2.661, 1.438, 0, 'wet').block(0, 0, 2.661, 1.438, 1.03, -1.03, 'climb')
        p.floor(0, 0.0, 1.671, 2.467, 0, 'wet').block(0, 0, 1.671, 2.467, 1.03, -1.03, 'climb')
      })
      g.cyl(x, -1.849, z, 0.837, 7.416, silver, 39, 0.053)
      g.cyl(x, 1.771, z, 1.314, 0.169, brassLeaf, 49, 0.031)
    }
    for (let d of [-1, 1]) {
      g.push(x, y, z + d * 1.946).detail(12)
      g.cyl(0.0, -3.638, 0, 0.167, 8.321, lead, 26, 0.037)
      g.cyl(0.0, 0.476, 0, 0.236, 0.137, brass, 19, 0.016)
      g.cyl(0.0, 0.639, 0, 0.127, 0.229, clear, 26, 0.033)
      g.cyl(0.0, 0.776, 0, 0.197, 0.082, bronze03, 25, 0.031)
      g.glow(0, 0.618, 0, sunset, 0.64, 0.71)
      g.light(0, 0.792, 0, sunset, 1.819, 0.473)
      g.pop()
    }
  }
  g.push(3.231, archFloor, 25.337, -half)
  g.rod([0, 0.0, -0.149], [0, 2.423, -0.149], 0.052, lead, 17)
  g.box(0.0, 2.046, -0.084, 1.111, 0.389, 0.129, bronze03, 0.026)
  signed(g, 0, 1.936, 0.01, 2.121, 0.666, P.copy03)
  strip(g, 0, 2.352, 0.124, 1.682, 0, sunset, 1.57)
  g.pop()
  const x = turnX
  deck(g, x, 3.308, z, 3.357, 4.026, { surface: 'plate', m: neck, edgePaint: 3, support: 9.373 })
  g.safe(x, 3.308, z, x, 4.591, 30.394, 1.818, '原盤の外周')
  rails(g, x, 3.308, z - 1.897, 3.228, 0)
  rails(g, x + 1.563, 3.308, z, 3.906, half)
  arrow(g, x, 3.316, z - 0.17, PI, 0.74)
  // A real vault and land. The crosspiece retains 60 cm of runway on either side.
  deck(g, x, 3.547, 27.669, 2.669, 4.196, { surface: 'plate', m: neck, support: 9.817 })
  rails(g, x, 3.547, 27.844, 2.539, 0, 0.791, 'vault')
  g.box(x, 3.975, 27.839, 2.561, 0.447, 0.059, tape, 0.021)
  for (let i = -5; i < 6; i++) {
    g.push(x + 0.195 * i, 3.975, 27.839, 0, 0, 0.045 - 0.092 * cos(i * 7.413))
    g.box(0, 0, 0, 0.024, 0.451, 0.0612, ivory, 0.003)
    g.pop()
  }
  for (let k of [-1, 1]) {
    g.push(x + 1.213 * k, 3.547, 27.848)
    g.cyl(0, 0.437, 0, 0.113, 0.821, bronze03, 31, 0.017)
    g.cyl(0, 0.856, 0, 0.143, 0.036, dressed, 34, 0.011)
    g.cyl(0, 0.868, 0, 0.047, 0.057, brassLeaf, 15, 0.014)
    g.pop()
  }
  g.pin('roller03', x, 4.232, 27.846)
  g.lesson(x, 25.041, 3.74, 2.038, '低いテープは、走りながら Space を長押しして越える。', 'wound03')
  deck(g, x, 4.081, 32.441, 3.261, 3.439, { surface: 'plate', m: lathe, support: 9.816, edgePaint: 2 })
  rails(g, x + 1.487, 4.081, 32.347, 3.118, half)
  rails(g, x + 0.491, 4.081, 34.012, 1.691, 0)
  g.safe(x, 4.081, 32.441, 10.913, 5.431, 35.477, 1.539, '試聴室の手前')
  g.push(x + 1.582, 4.081, 32.449, -half)
  cage(g, 0, 2.267, 0.026, sunset, 1.872, 1.72)
  g.cyl(0.0, 1.718, -0.183, 0.059, 3.416, bronze03, 15, 0.014)
  signed(g, 0.0, 1.361, 0.0, 1.842, 0.541, P.splice03)
  g.pop()
  deck(g, 10.777, 4.693, 34.861, 3.326, 3.101, { surface: 'plate', m: spruce, edgePaint: 3, support: 10.137 })
  rails(g, 10.73, 4.693, 36.311, 3.037, 0)
  g.pin('next03', 10.771, 5.391, 34.844)
  deck(g, 0.0, redBay, 35.652, 14.988, 6.792, { surface: 'wood', m: spruce, tag: 'wood', support: 11.363 })
  rails(g, 0, redBay, 38.921, 14.67, 0)
  g.safe(5.733, redBay, 35.153, 0, 6.423, 33.673, 2.165, '試聴室')
  g.safe(-0.391, redBay, 37.022, -0.231, 6.691, 35.129, 2.281, '録音灯')
}

// The lowest shelves were underwater long before the player came on duty.
function driftCan(g: Mesh, card: boolean) {
  if (card) {
    g.box(0.0, 0, 0, 0.341, 0.011, 0.216, linen, 0.004)
    g.print(0, 0.006, 0, 0.331, 0.207, P.ledger, X, back)
    g.box(0.0, -0.004, 0.092, 0.341, 0.008, 0.041, claret, 0.002)
    g.box(-0.11, 0.006, 0.109, 0.109, 0.007, 0.029, claret, 0.002)
  } else {
    canister(g, 0.0, -0.043, 0, 0.257, bottle)
    let points: V3[] = []
    for (let j = 0; j < 39; j++)
      points.push([0.19 + 0.03 * j, 0.007 + 0.012 * sin(j * 0.622), sin(j * 0.361) * 0.206 - 0.024 * j])
    g.tube(points, 0.014, tape, 6)
  }
}
function floaters03(g: Stage) {
  const random = rand(123941)
  for (let i = 0; i < 61; i++) {
    const a = random(-PI, PI),
      r = random(3.37, 17.914)
    const x = r * sin(a),
      z = O + r * cos(a)
    if (
      z > 27.1 ||
      z < 6.744 ||
      (abs(x) < 2.16 && z > 20.09) ||
      (abs(x) > 1.486 && abs(x) < 7.173 && abs(z - (x > 0 ? 12 : 17.9)) < 2.713)
    )
      continue
    g.actor('water' + i, i % 3 === 2 ? 'tin03' : 'leaf03', x, water + 0.004, z, a + 0.314 * i, 0, 0, random(0.79, 1.627))
  }
  if (g.layoutOnly) return
  for (let d of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      let x = d * (k === 0 ? 4.771 : k === 1 ? 11.986 : 16.923),
        z = 8.339 + 6.039 * k
      g.push(x, water + 1.269, z, d * half)
      g.cyl(0, 0, 0, 0.116, 6.54, lathe, 21, 0.021)
      g.box(0, 0.027, 0.261, 1.731, 0.388, 0.412, cobalt03, 0.058)
      strip(g, 0, 0.047, 0.456, 1.361, 0, k === 1 ? sunset : blueMoon, 4.47)
      g.light(0, 0.31, 0.981, k === 1 ? sunset : blueMoon, 9.816, [0.916, 0.146, 0.317])
      g.shaft([0.0, 0.0, 0.471], [0.0, -1.296, 3.487], 0.496, 1.653, k === 1 ? sunset : blueMoon, 0.074, 0.148)
      g.pop()
    }
  }
}
