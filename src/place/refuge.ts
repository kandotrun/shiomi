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

import { torii, stoneLight, chochin, wire, shimenawa } from './festival.ts'
import { skyLights, rooftop, aerial, drops, earth, plank, post } from './town.js'
import { point } from './bay.js'
import { shojiDoor, houseWall } from './house.js'
const back: V3 = [0, 0, -1],
  left: V3 = [-1, 0, 0]
const moss = M(23, 0x859067, 1.848, 0.579),
  pale = M(23, 0x888780, 0.908, 0.422),
  jade = M(9, 0x879272, 0.924, 0.657, 0.031, 0, 1)
const timber = M(14, 0xc99071, 1.317, 0.438, 0.044),
  blackOak = M(13, 0x805746, 1.033, 0.496, 0.038),
  coalTar = M(13, 0x30292a, 0.517, 0.391, 0.133)
const wet = M(23, 0xc9bbad, 1.668, 0.491, 0.051, 0, 1),
  brick = M(21, 0xcab9a0, 1.861, 0.471, 0.057, 0, 1)
const crimson = M(2, 0xbf4432, 0.729, 0.414, 0.159),
  mercury = M(1, 0x647b89, 0.619, 0.345, 0.654)
const granite = M(11, 0xbaa794, 1.351, 0.462, 0.164, 0, 1),
  wicker = M(17, 0xdeb67b, 0.087, 0.753)
const redThread = M(17, 0xf83d14, 0.072, 0.592, 0.022, 0.028)
const gravel = M(20, 0xdac3a8, 0.738, 0.626, 0.036, 0, 1),
  tatami = M(17, 0xeace93, 0.328, 0.788),
  border = M(17, 0x3a4b38, 0.276, 0.743)
const straw = 0xffb75d,
  ice = 0x81c9fb,
  candle = 0xff8d3c
const bamboo = M(13, 0x85995d, 0.429, 0.317),
  wash = M(11, 0xede3ca, 2.31, 0.817),
  sumi = M(13, 0x674839, 0.267, 0.522)
const backlight = M(18, 0xffd380, 0.432, 0.918, 0.022, 0.822)
const pineLeaf = M(32 + P.stormPine, 0x647763, 1, 0.819, 0, 0, 35)
const leaves = M(32 + P.cryptomeria, 0x51655f, 1, 0.817, 0, 0, 35)
const greenLeaf = M(32 + P.bambooLeaf, 0x8e985f, 1, 0.873, 0, 0, 35)
const root = M(14, 0x744d3c, 0.552, 0.511),
  heart = M(13, 0xd2a17b, 0.434, 0.552)
const roof = M(1, 0x334955, 0.57, 0.398, 0.463)
const darkSlate = M(8, 0x424041, 1.221, 0.485, 0.082)
const redGate = M(14, 0xdd562a, 1.627, 0.427)
const creamLine = M(17, 0xf7d8a4, 0.067, 0.67)
const shell = 0xffe5ba

// A bough curves under its own weight, then reaches for the light.
// Blend leaf normals across sprays so that a whole crown catches the squall.
function spray(g: Mesh, p: V3, end: V3, w: number, angle: number, m: Material, detail = 1, sag = 0.091) {
  const d = sub(end, p),
    t = norm(d)
  let u = norm(cross(t, abs(t[1]) < 0.94 ? Y : Z))
  u = blend(u, cross(t, u), 0.5)
  const a = norm(add(mul(u, cos(angle)), mul(cross(t, u), sin(angle)))),
    n = norm(cross(a, t))
  const h = dist(p, end)
  g.grid(detail, detail + 1, w, h, m, (x, y) => {
    let v = y * (1 - y),
      edge = x - 0.5
    let b = mad(mad(p, d, y), a, edge * w)
    let normal = norm(add(n, add(mul(a, 0.761 * edge), mul(t, sag * (1 - 2 * y)))))
    return [b[0], b[1] - h * v * sag - edge * edge * 0.129 * w, b[2], ...normal, x, y]
  })
}
function cedar(g: Mesh, x: number, y: number, z: number, h: number, seed: number, hero = false, pine = false, lean = 0) {
  const r = rand(seed),
    a = r() * TAU,
    rootR = h * (pine ? 0.029 : hero ? 0.051 : 0.018),
    k = pine ? 0.626 : 0.933
  const axis = (t: number): V3 => [
    lean * t * t + h * (sin(7 * t + a) - sin(a)) * (pine ? 0.032 : 0.0065),
    h * t,
    h * (cos(a + 6 * t) - cos(a)) * (pine ? 0.024 : 0.0044)
  ]
  const radius = (t: number, angle: number) =>
    rootR *
    (1 + 0.14 * sin(9 * angle + t * 2) + 0.106 * sin(16 * angle - t * 4) + 0.086 * sin(3 * angle + t)) *
    (1 - 0.99 * t + 1.012 * Math.exp(-16 * t))
  g.push(x, y, z, a).detail(hero ? 6 : 1)
  g.grid(hero ? 74 : 22, hero ? 48 : 15, TAU * rootR, h, root, (u, v) => {
    let t = v * v,
      ang = u * TAU,
      rad = radius(t, ang),
      p = axis(t),
      a = ang + 0.114 * sin(9 * ang + t * 2) + 0.113 * sin(16 * ang - t * 4)
    return [
      p[0] + sin(ang) * rad,
      p[1],
      p[2] + cos(ang) * rad,
      sin(a),
      0.059 + 0.351 * Math.exp(-22 * t),
      cos(a),
      u * TAU * rootR,
      t * h * 0.377
    ]
  })
  const depth = hero ? 22 : 7
  for (let j = 0; j < depth; j++) {
    let yaw = (j * TAU) / depth + 0.271 * r(),
      dx = sin(yaw),
      dz = cos(yaw),
      l = (2.18 + 3.625 * r()) * rootR,
      rr = (0.22 + r() * 0.44) * rootR
    let pts: V4[] = []
    for (let i = 0; i < 9; i++) {
      const t = i / 8
      const d = rootR * 0.744 + t * l * 0.722
      const q = t * t * rr * sin(yaw * 7 + 4 * t) * 1.932
      pts.push([
        dx * d + dz * q,
        rr * (6.2 * Math.exp(-7.61 * t) - 0.442 * t),
        dz * d - dx * q,
        rr * (1 - t) * 1.335 + 0.023
      ])
    }
    g.tube(pts, rr, root, hero ? 10 : 5)
  }
  const tiers = hero ? 36 : pine ? 11 : 15,
    sprays = hero ? 19 : pine ? 5 : 6
  for (let i = 0; i < tiers; i++) {
    let angle = 2.39996 * i + 0.39 * r(),
      p = (i + 0.912) / tiers,
      t = (pine ? 0.424 : 0.361) + k * p * (pine ? 0.841 : 0.687)
    const dx = sin(angle),
      dz = cos(angle),
      v = axis(t)
    const l = (pine ? 0.249 : 0.166) * h * (0.699 + 0.39 * r()) * (pine ? 1 - p * 0.528 : 1 - p * 0.913)
    let rr = rootR * (pine ? 0.28 : 0.236) * (1 - p * 0.841)
    const limb = (u: number): V3 => {
      let warp = sin(4.75 * u + i) * u * l * 0.123
      return [
        v[0] + u * l * dx + dz * warp,
        v[1] + l * ((pine ? 0.35 : -0.121) * u + 0.219 * u * u - 0.22 * sin(PI * u)) + 0.125 * u * p * p * h,
        v[2] + u * l * dz - dx * warp
      ]
    }
    if (hero || pine)
      g.tube(
        Array.from({ length: 6 }, (_, j): V4 => [...limb(j * 0.2), rr * (1.012 - 0.988 * j * 0.2)]),
        rr,
        root,
        hero ? 7 : 5
      )
    else g.rod(v, limb(0.82), 0.027, root, 4)
    g.push()
      .nocast()
      .detail(hero ? 3 : 1)
    const col = tint(pine ? pineLeaf : leaves, 0xffffff, 0.56 + r() * 0.571 + p * 0.166)
    for (let j = 0; j < sprays; j++) {
      let t = 0.051 + (0.91 * (j + 0.56)) / sprays
      let base = limb(t),
        forward = limb(t + 0.286),
        toSide = (j % 2 ? 1 : -1) * (0.262 + r() * 0.191) * l * (1.061 - 0.47 * t)
      let end: V3 = [
        forward[0] + toSide * dz,
        base[1] + l * ((pine ? 0.216 : -0.146) + 0.267 * r() + 0.177 * p) + 0.162,
        forward[2] - toSide * dx
      ]
      const yaw = 1.17 * (r() - 0.55) + 0.661
      spray(g, base, end, (0.43 + 0.181 * r()) * l + 0.216, yaw, col, hero ? 3 : 1, pine ? 0.331 : 0.664)
      spray(g, base, end, (0.426 + 0.163 * r()) * l + 0.198, yaw + half, col, hero ? 2 : 1, pine ? 0.372 : 0.69)
    }
    g.pop()
  }
  g.pop()
}

// The original stone causeway has gone. Only the two points of land
// are permanent. A phone restores the festival float between them.
const lip = 1.404,
  base = 2.511,
  branch = 6.002,
  other = branch - 9.56,
  barX = branch - 4.78,
  barZ = 28.437
const crest = 4.56,
  low = 3.61,
  home = -10.82
function landing(g: Stage, x: number, y: number, z: number, w: number, d: number, m: Material, finish = 'wet') {
  g.push(x, y, z)
  g.floor(0, 0, w, d, 0, finish === 'wood' ? 'wood' : 'wet')
  g.block(0, 0, w, d, 4.88, -4.891, 'climb')
  g.box(0, -3.761, 0, w - 0.036, 7.151, d - 0.021, moss, 0.037)
  const h = finish === 'wood' ? 0.531 : 1.472
  const rows = ceil(d / h),
    cols = ceil(w / (finish === 'wood' ? 4.61 : 1.859)),
    r = rand(23477)
  for (let k = 0; k < rows; k++) {
    let p = -w * 0.5
    for (let j = 0; j < cols; j++) {
      const a = j === cols - 1 ? w * 0.5 : w * ((j + 1 + ((k % 2) - 0.5) * 0.515) / cols - 0.5)
      const cm = tint(m, 0xffffff, 0.843 + 0.29 * r())
      g.box(
        (p + a) / 2,
        -0.135 + r() * 0.007,
        d * ((k + 0.5) / rows - 0.5),
        a - p - 0.005,
        0.263,
        d / rows - 0.004,
        cm,
        0.015
      )
      p = a
    }
  }
  g.pop()
}
function veranda(g: Mesh, w: number, d: number, m: Material = timber) {
  const n = ceil(d / 0.262)
  for (let j = 0; j < n; j++) {
    let z = d * ((j + 0.5) / n - 0.5)
    g.box(0, -0.071, z, w, 0.142, d / n - 0.005, m, 0.012)
    for (let a of [-1, 1]) g.cyl(a * (w / 2 - 0.146), 0.001, z, 0.014, 0.006, brass, 10)
  }
  for (let sign of [-1, 1]) {
    const x = sign * (w * 0.5 - 0.134)
    g.box(x, -0.244, 0, 0.219, 0.227, d + 0.023, coalTar, 0.015)
    g.box(x, -0.327, 0, 0.267, 0.107, d + 0.067, sumi, 0.012)
  }
}
function deck78(g: Stage, x: number, y: number, z: number, w: number, d: number, m: Material = timber, post = true) {
  g.push(x, y, z)
  g.floor(0, 0, w, d, 0, 'wood').block(0, 0, w, d, 0.39, -0.398, 'climb')
  veranda(g, w, d, trace(m, 1))
  if (post)
    for (let sign of [-1, 1])
      for (let n of [-1, 1]) {
        let dx = sign * (w * 0.5 - 0.18),
          dz = n * (d * 0.5 - 0.226)
        g.box(dx, -6.1, dz, 0.262, 11.76, 0.292, coalTar, 0.024)
        g.beam([dx, -2.548, dz], [dx, -0.276, dz * 0.157], 0.213, 0.173, blackOak, 0.015)
        g.box(dx, -0.755, dz, 0.292, 0.119, 0.328, brass, 0.009)
      }
  g.pop()
}
function rail78(g: Stage, x: number, y: number, z: number, w: number, angle: number, h = 0.92, crossable = false) {
  g.push(x, y, z, angle)
  const n = crossable ? 1 : ceil(w / 1.82)
  for (let j = 0; j <= n; j++) {
    let dx = w * (j / n - 0.5)
    g.box(dx, h * 0.47, 0, 0.17, h * 1.17, 0.17, redGate, 0.017)
    g.box(dx, 0.068, 0, 0.211, 0.133, 0.211, coalTar, 0.013)
    g.box(dx, h * 1.11, 0, 0.19, 0.146, 0.194, coalTar, 0.016)
    g.cyl(dx, h * 1.215, 0, 0.083, 0.061, brass, 28, 0.008)
    g.ball(dx, h * 1.292, 0, 0.078, 0.091, 0.078, brass, 14, 10)
  }
  for (let j of [h * 0.243, h * 0.536, h])
    g.box(0, j, 0, w + 0.155, 0.106, j === h ? 0.156 : 0.069, j === h ? coalTar : crimson, 0.016)
  g.block(0, 0, w + 0.141, 0.16, h + 0.059, 0, crossable ? 'vault' : 'rail')
  g.pop()
}
function palanquin(g: Mesh) {
  veranda(g, 2.836, 3.471, redGate)
  for (let sign of [-1, 1]) {
    for (let j of [-1, 1]) {
      g.box(sign * 1.188, -0.583, j * 1.231, 0.252, 1.249, 0.262, crimson, 0.017)
      g.ball(sign * 1.188, 0.031, j * 1.231, 0.128, 0.161, 0.13, brass, 16, 8)
      g.box(sign * 1.221, -0.413, j * 1.23, 0.33, 0.175, 0.358, zinc, 0.024)
      g.cyl(sign * 1.359, 0.131, j * 1.281, 0.037, 0.526, brass, 16)
      g.ball(sign * 1.359, 0.413, j * 1.281, 0.071, 0.128, 0.071, lamp(0xffb251, 2.124), 11, 9)
    }
    g.box(sign * 1.267, -0.812, 0, 0.172, 0.182, 3.836, coalTar, 0.013)
    g.box(0, -0.24, sign * 1.674, 2.962, 0.197, 0.153, crimson, 0.023)
    g.box(0, -0.21, sign * 1.762, 2.814, 0.072, 0.021, lamp(0xffb241, 0.784), 0.007)
    const z = 1.823 * sign
    g.push(0, -0.189, z, sign === 1 ? 0 : PI)
    for (let j = 0; j < 7; j++) {
      g.push(0.317 * (j - 3), -0.281, 0, 0, 0, PI * 0.25)
      g.box(0, 0, 0, 0.217, 0.217, 0.078, j % 2 ? redGate : brass, 0.022)
      g.box(0, 0, 0.044, 0.116, 0.116, 0.039, j % 2 ? brass : redGate, 0.011)
      g.pop()
    }
    g.pop()
  }
}
export const refugeParts = {
  palanquin,
  redBraid,
  shelterStep,
  lockedShutter,
  stormLamp: paperLamp,
  outLamp: (g: Mesh) => paperLamp(g, true)
}
function firstPath(g: Stage) {
  landing(g, 0, 0, 3.062, 12.142, 6.126, brick)
  g.push()
  threshold(g, -6.148, 6.148, 3.441, false, sumi, redGate)
  g.pop()
  g.box(0, 3.36, 1.81, 12.351, 0.211, 3.787, blackOak, 0.018)
  rooftop(g, 0, 3.634, 1.781, 12.434, 3.497, 1.418, 0, true, roof)
  for (let n of [-1, 1]) {
    g.block(n * 6.04, 3.1, 0.215, 6.25, 3.8)
    g.box(n * 6.022, 1.67, 3.011, 0.154, 3.541, 6.031, wash, 0.015)
    g.box(n * 5.961, 0.516, 2.964, 0.121, 1.056, 5.981, sumi, 0.014)
    for (let p of [0, 1.728, 3.431, 5.82]) {
      g.box(n * 5.874, 1.693, p, 0.261, 3.693, 0.288, redGate, 0.021)
      g.box(n * 5.843, 0.341, p, 0.344, 0.751, 0.316, coalTar, 0.017)
    }
    g.box(n * 2.893, 1.694, 3.541, 0.291, 3.576, 0.272, redGate, 0.023)
    g.block(n * 2.893, 3.541, 0.309, 0.295, 3.576)
    g.box(n * 2.893, 2.94, 3.541, 0.365, 0.19, 0.397, coalTar, 0.019)
    chochin(g, n * 2.281, 2.693, 3.517, 1.279, 1, 0, 1.316)
    g.rod([n * 2.281, 3.07, 3.517], [n * 2.281, 3.398, 3.517], 0.012, wicker, 6)
    g.light(n * 2.238, 2.678, 3.227, candle, 1.857, 0.239)
    stoneLight(g, n * 2.581, 0.0, 5.457, n === 1, 1.038)
    if (n === 1) {
      rail78(g, n * 4.224, 0, 5.923, 3.401, 0)
      rail78(g, 3.97, lip, 10.531, 2.43, 0)
    }
    for (let i = 0; i < 16; i++) {
      const x = n * (0.598 + 0.284 * i)
      g.box(x, 3.197, 1.842, 0.103, 0.137, 3.816, timber, 0.009)
    }
  }
  g.box(0, 3.126, 3.531, 12.623, 0.206, 0.294, redGate, 0.022)
  g.box(0, 3.081, 3.536, 4.062, 0.115, 0.373, blackOak, 0.011)
  g.safe(0, 0, 2.387, 0, 2.341, 10.445, 1.848, '社務所の山門')
  toll(g, 4.707, 0, 2.048, -0.68, P.entrance78, 'phone', true)
  for (let k = 0; k < 8; k++) {
    const h = lip * ((k + 1) / 8),
      z = 6.271 + k * 0.329
    g.floor(0, z, 4.428, 0.343, h)
    g.block(0, z, 4.448, 0.322, 3.27, h - 3.278, 'climb')
    g.box(0, h - 0.419, z, 4.482, 0.843, 0.328, wet, 0.016)
    g.box(0, h - 0.047, z - 0.143, 4.487, 0.076, 0.092, granite, 0.009)
  }
  for (let n of [-1, 1]) {
    g.beam([2.227 * n, 0.112, 6.1], [2.227 * n, 1.566, 8.781], 0.281, 0.247, jade, 0.028)
    g.beam([2.324 * n, 0.954, 6.1], [2.324 * n, 2.396, 8.781], 0.107, 0.112, coalTar, 0.018)
    g.block(2.278 * n, 7.379, 0.161, 2.664, 2.313)
    for (let j = 0; j < 3; j++) g.box(n * 2.311, 0.441 + 0.707 * j, 6.193 + 1.217 * j, 0.114, 1.364, 0.153, redGate, 0.015)
  }
  landing(g, 0, lip, 10.223, 6.472, 3.02, granite)
  torii(g, 0, lip, 9.734, 0.86)
  for (let n of [-1, 1]) {
    g.beam([n * 2.312, lip + 3.392, 9.717], [n * 1.883, lip + 3.36, 10.408], 0.112, 0.148, coalTar, 0.013)
    g.cyl(n * 1.883, lip + 3.329, 10.357, 0.035, 0.268, polished78, 13, 0.005)
  }
  wire(g, [-1.883, lip + 3.327, 10.357], [1.883, lip + 3.327, 10.357], 0.379, 7, 0.792, 0)
  g.light(0, lip + 2.261, 10.154, straw, 3.977, [1.248, 0.171, 0.293])
  g.safe(0, lip, 10.282, 0, lip + 1.436, 19.071, 1.32, '石段')
  edge(g, 0, lip, 11.637, 4.11)
  g.phase(
    'over78 linked',
    'palanquin',
    [0, lip + 0.261, 15.143],
    0,
    (a) => a.floor(0, 0, 2.836, 3.471, 0, 'wood').block(0, 0, 2.836, 3.471, 0.393, -0.399, 'climb'),
    [0, -6.246, 0]
  )
  deck78(g, 0, base, 19.982, 4.116, 3.209)
  edge(g, 0, base, 18.461, 3.911)
  edge(g, 1.948, base, 19.962, 3.081, half)
  g.phase(
    '!dance78',
    'redBraid',
    [1.996, base, 19.984],
    -half,
    (a) => a.block(0, 0, 3.479, 0.146, 3.453, -0.041),
    [0, 3.551, 0]
  )
  rail78(g, -1.978, base, 19.981, 2.899, half)
  rail78(g, 0, base, 21.483, 3.713, 0)
  g.safe(0, base, 19.891, branch, base + 1.399, 19.811, 1.286, '回り廊下')
  g.lesson(0, 10.283, 4.519, 3.181, '赤い糸が巻かれた白い札を調べる', '!over78')
  g.lesson(0, 10.283, 4.519, 3.181, '<kbd>Q</kbd> で診療所にかけ直し、神輿を戻す', 'over78 !linked')
  g.lesson(0, 10.283, 4.519, 3.181, '<kbd>Shift</kbd> で走って <kbd>Space</kbd> で神輿に跳ぶ', 'over78 linked')
  deck78(g, branch, base, 23.977, 2.872, 11.913, blackOak)
  edge(g, branch - 1.344, base, 19.997, 3.197, half)
  rail78(g, branch + 1.338, base, 23.659, 10.912, half)
  rail78(g, branch, base, 18.101, 2.572, 0)
  g.safe(branch, base, 19.918, branch, base + 1.258, barZ, 1.296, '杉の廊下')
  g.safe(branch, base, barZ, other, base + 1.817, barZ, 1.696, '神楽殿')
  g.lineset('festivalRope', [barX, base + 7.904, barZ], -1, 5.48, -0.351, 0.417, 0.737, true)
  g.lesson(branch, barZ, 3.01, 2.824, '向かいへ　走って跳び、<kbd>Space</kbd> 長押し')
  deck78(g, other, base, 29.365, 2.87, 5.059)
  g.safe(other, base, barZ, other, base + 1.711, 36.152, 1.663, '松の下')
  g.lesson(other, 30.573, 3.271, 3.721, '<kbd>Q</kbd> で通話を切って、神輿の屋根に跳ぶ', 'linked')
  g.phase(
    'dance78 !linked',
    'palanquin',
    [other, base + 0.439, 35.243],
    0,
    (a) => a.floor(0, 0, 2.836, 3.471, 0, 'wood').block(0, 0, 2.836, 3.471, 0.393, -0.399, 'climb'),
    [0, -7.448, 0]
  )
  landing(g, -2.063, low, 40.428, 7.589, 3.568, brick)
  g.safe(other, low, 40.372, 0, crest + 0.83, 45.774, 1.383, '古い石垣')
  landing(g, 0, crest, 45.371, 4.316, 3.378, wet)
  g.safe(0, crest, 45.348, 0, crest + 1.419, 54.337, 1.442, '御神木')
  landing(g, 0, crest, 50.329, 16.081, 3.848, granite)
  g.safe(0, crest, 50.428, 0, crest + 1.444, 56.897, 1.774, '社務所の前')
  landing(g, 0, crest, 59.176, 16.071, 13.946, timber, 'wood')
  g.safe(0, crest, 56.219, 0, crest + 1.297, 61.381, 2.183, '聞き取りの間')
}

export function sanctuary(g: Stage) {
  skyLights(g, -0.483, 0.841, 0.562, 0.325, 0xc1dbfb)
  firstPath(g)
  if (!g.layoutOnly) garden(g)
  bridge(g)
  backWay(g)
  lodge(g)
  testimony(g)
}

// The headland is a ridge of split granite, not an invisible floor.
// Tend the near stones individually, then soften the profile with bamboo.
function ridge(
  g: Mesh,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  m: Material,
  seed: number,
  a = 0
) {
  const phase = seed * 1.379
  g.push(x, y - h * 0.641, z, a).detail(w > 8 ? 1 : 5)
  const warp = (t: number, q: number) => {
    let v = q * PI - 1.499
    const f = TAU * t,
      rf = 1 + 0.197 * sin(3 * f + phase + 0.64 * q) + 0.084 * sin(9 * f - phase) + 0.067 * sin(6 * f + 3 * q)
    let rr = Math.pow(abs(cos(v)), 0.65) * rf
    return [
      sin(f) * rr * w + 0.138 * q * w,
      (sin(v) * 0.579 + 0.062 * rr * cos(3 * f + q * 4.39)) * h,
      cos(f) * rr * d + 0.083 * w * q
    ] as V3
  }
  const quality = w > 3 ? 56 : 26
  g.grid(quality, w > 3 ? 25 : 14, 5.1 * w, h * 1.61, m, (u, v) => {
    let p = warp(u, v)
    let n = norm(cross(sub(warp(u + 0.0002, v), warp(u - 0.0002, v)), sub(warp(u, v + 0.0002), warp(u, v - 0.0002))))
    return [...p, ...n, u * w * 4.976, v * h * 1.618]
  })
  g.pop()
}
function clump(g: Mesh, x: number, y: number, z: number, n: number, seed: number, scale = 1) {
  const r = rand(seed)
  g.push(x, y, z).nocast().detail(3)
  for (let j = 0; j < n; j++) {
    let a = r() * TAU,
      h = (0.213 + 0.94 * r()) * scale,
      l = (0.581 + 0.211 * r()) * scale,
      d = (0.194 + 1.073 * r()) * scale
    let b: V3 = [sin(a) * d, -r() * 0.211, cos(a) * d]
    const mat = tint(greenLeaf, r() > 0.462 ? 0xa9d782 : 0xe4cd81, 0.66 + r())
    spray(g, b, [b[0] + sin(a) * l, h, b[2] + cos(a) * l], h * 0.921, r() * PI, mat, 3, 0.611)
  }
  g.pop()
}
function garden(g: Stage) {
  const r = rand(2153)
  g.push().detail(1)
  const flank = M(23, 0x50605c, 5.638, 0.773),
    valley = M(20, 0x2a413d, 4.361, 0.625, 0.058)
  g.plane(0, -11.39, 31, 188, 179, valley, X, back)
  for (let n = 0; n < 15; n++) {
    let a = (TAU * n) / 15,
      q = 89 + 11 * r()
    ridge(g, q * sin(a), 3 + 28 * r(), 30 + q * cos(a), 36, 55, 21, flank, 178 + n, a)
  }
  g.pop()
  for (let n of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const z = j * 9 + 2.517 * r(),
        x = n * (20 + 7 * r())
      const h = n > 0 ? 10.8 * r() + 3.162 : 6 * r() - 3
      ridge(g, x, h, z, 7.31, 27.11, 10.442, j % 2 ? moss : flank, 7813 + j * n)
      cedar(g, x, h - 5, z, 11.827 + 6.334 * r(), 999 + j * n, false, j % 3 === 1, r() * 4)
      for (let i = 0; i < 2; i++)
        cedar(
          g,
          x + n * (5.5 + 4 * r()),
          h - 7.068,
          z - 2.678 + 4.224 * i,
          13.553 + 5 * r(),
          2217 + j + 11 * i + 33 * n,
          false,
          j % 4 === 1
        )
    }
    ridge(g, n * 8, 0.927, 2.231, 4.921, 11.331, 7.12, moss, 123 + 7 * n)
    ridge(g, n * 4.43, n === 1 ? lip + 0.161 : -0.54, 8.238, 2.009, 9.133, 2.341, moss, 441 + n)
    ridge(g, n * 6.571, crest + 0.614, 59.173, 5.092, 19.028, 14.048, moss, 59 + n)
    ridge(g, n * 3.211, crest + 0.39, 50.129, 3.116, 17.314, 2.33, pale, 101 + n)
    ridge(g, n * 4.862, low + 0.348, 40.58, 2.031, 13.219, 2.09, pale, 60 + n)
    for (let j = 0; j < 6; j++) {
      const x = n * (0.718 + 1.247 * j)
      if (j > 1) clump(g, x, -0.081, 6.531 + 0.027 * sin(j), 14, 63 + j * n, 0.43)
      if (j >= 2) clump(g, x, crest - 0.131, 47.919 + 0.067 * sin(j), 14, 76 + j * n, 0.42)
    }
  }
  for (let i = 0; i < 13; i++) {
    let x = -4.82 + r() * 12.616,
      z = 14.264 + 28.068 * r(),
      h = -4.31 + r() * 2.514
    ridge(g, x, h, z, 0.94 + 1.7 * r(), 9.311, 0.933 + r(), i % 3 ? pale : moss, i + 12)
    clump(g, x, h - 0.471, z, 21, 71 + i, 1.274)
  }
  for (let i = 0; i < 40; i++) {
    let x = 3.531 + 10 * r(),
      z = 1.44 + 45.67 * r(),
      h = -3.89 + r() * 1.116
    let p = i % 3 ? x : -x
    clump(g, p, h, z, 10, 1871 + i, 2.764)
  }
  // Local orientation comes from the white tower. Same alternating red/white
  // daymark as the one seen from the hospital pier.
  g.push(-46.79, -6.578, 31.19)
  ridge(g, 0, 0.827, 0, 7.488, 14.93, 9.843, flank, 374)
  point(g, 0, 0, 0, 14.73, 1.92, 0xff9278)
  g.glow(0, 13.39, 0, 0xffd79b, 4.912, 1.55)
  g.pop()
  // The old tree grew through part of the roof long before the memorial was built.
  cedar(g, 4.925, 0.071, 8.057, 17.312, 781, true, false, 0.679)
  cedar(g, -6.925, -0.57, 14.932, 18.66, 782, true, true, 1.781)
  cedar(g, 5.834, -5.27, 14.071, 20.221, 423, true, false, 2.113)
  cedar(g, -5.816, -4.633, 19.164, 16.056, 785, false, true, 0.574)
  ridge(g, 10.511, 2.371, 23.98, 2.433, 14.72, 4.654, moss, 4781)
  cedar(g, 9.976, 0.421, 23.983, 21.685, 633, true, true, 3.924)
  ridge(g, -7.132, 1.973, 33.957, 1.614, 13.312, 1.924, moss, 4178)
  cedar(g, -7.139, 1.453, 33.953, 16.356, 675, true, true, 1.785)
  cedar(g, 7.812, -5.575, 35.982, 22.124, 499, false, false)
  cedar(g, -5.681, 1.623, 43.911, 20.328, 437, true, false, -0.74)
  ridge(g, 4.483, crest + 0.486, 44.375, 2.409, 12.384, 2.574, moss, 138)
  cedar(g, 4.052, crest - 0.447, 44.753, 22.175, 313, true, false, 1.15)
  g.push(4.052, crest - 0.447, 44.753)
  for (let k = 0; k < 3; k++) {
    let V: V3[] = []
    for (let i = 0; i <= 180; i++) {
      let a = (i * TAU) / 180,
        b = 18 * a + (k * TAU) / 3,
        R = 1.749 + 0.059 * cos(b)
      V.push([R * sin(a), 2.437 - 0.327 * cos(3 * a + 0.31) + 0.058 * sin(b), R * cos(a)])
    }
    g.tube(V, 0.063, wicker, 8)
  }
  for (let k = 0; k < 19; k++) {
    let a = (TAU * k) / 19
    g.push(0, 2.39 - 0.327 * cos(3 * a + 0.31), 0, a)
    for (let i = 0; i < 4; i++) {
      g.push(0.034 * (i % 2), -0.123 * i, 1.845 + 0.041 * i, 0.066, 0.318, i % 2 ? 0.559 : -0.39)
      g.box(0, 0, 0, 0.141, 0.203, 0.006, paper)
      g.pop()
    }
    g.pop()
  }
  g.pop()
  clump(g, 3.594, crest - 0.15, 44.583, 42, 1787, 0.69)
  clump(g, -2.979, crest - 0.573, 45.371, 48, 776, 0.85)
  g.light(2.861, crest + 0.593, 44.04, straw, 6.477, 0.179)
  g.light(-5.19, 7.433, 32.34, ice, 22.091, 1.52)
  g.light(6.782, 6.37, 11.018, ice, 13.223, 1.418)
  g.light(-7.793, 3.133, 17.813, 0x7ab6cb, 22.396, 1.834)
  for (let p of [
    [-0.19, 13.442, 9.081],
    [14.76, 13.002, 19.831],
    [-2.233, 16.926, 41.796]
  ] as V3[])
    g.shaft(p, [p[0] - 4.246, 1.141, p[2] - 3.141], 0.93, 2.913, ice, 0.035, 0.112)
}

function notice(
  g: Stage,
  x: number,
  y: number,
  z: number,
  a: number,
  id: number,
  w: number,
  h: number,
  stakes = true,
  twist = 0
) {
  g.push(x, y, z, a, 0, twist)
  g.box(0, 0, 0, w + 0.043, h + 0.048, 0.066, blackOak, 0.009)
  g.print(0, 0, 0.0346, w, h, decal(id, 0.461, 0.191))
  for (let p of [-1, 1]) {
    for (let q of [-1, 1]) bolt(g, p * w * 0.468, q * h * 0.416, 0.038, 0.012, gun)
    if (stakes) g.box(p * w * 0.337, -0.569, -0.071, 0.073, 1.571, 0.094, sumi, 0.009)
  }
  if (stakes) g.block(0, 0, w + 0.06, 0.166, 1.751, -1.343)
  g.pop()
}
function paintedPost(g: Mesh, x: number, y: number, z: number, h: number, t = 0.235) {
  g.push(x, y, z)
  g.cyl(0, h / 2, 0, t, h, redGate, 24, 0.014)
  g.cyl(0, 0.643, 0, t + 0.027, 1.342, coalTar, 24, 0.022)
  for (let k of [0.011, 0.121, 1.287, h - 0.131, h - 0.443]) g.cyl(0, k, 0, t + 0.033, 0.043, brass, 24, 0.004)
  g.cyl(0, h - 0.33, 0, t + 0.009, 0.242, coalTar, 24, 0.01)
  g.pop()
}
function bridge(g: Stage) {
  const h = base + 7.904
  for (let n of [-1, 1]) {
    const x = barX + 6.482 * n
    paintedPost(g, x, -6.721, barZ, h + 7.021, 0.183)
    g.box(x, h + 0.153, barZ, 0.654, 0.476, 0.554, brass, 0.019)
    g.beam([x, h - 2.551, barZ], [barX + n * 4.08, h + 0.056, barZ], 0.29, 0.279, redGate, 0.027)
    g.rod([barX, h, barZ], [barX, h, barZ + n * 1.251], 0.113, blackOak, 19)
    g.box(barX + 3.671 * n, base + 0.019, barZ, 0.098, 0.051, 2.026, lamp(0xffc164, 0.84), 0.011)
    for (let k of [-1, 1]) {
      const p = barX + n * 4.718,
        z = barZ + 1.179 * k
      if ((n === 1 && k === 1) || (n === -1 && k === -1)) {
        rail78(g, p, base, z, 2.423, 0)
        continue
      }
      for (let l of [-1, 1]) {
        const u = p + 1.264 * l
        paintedPost(g, u, base, z, 3.037, 0.081)
        g.block(u, z, 0.151, 0.151, 3.052, base)
      }
      g.box(p, base + 3.061, z, 2.978, 0.141, 0.243, redGate, 0.013)
      for (let j = 0; j < 3; j++) {
        let u = p + (j - 1) * 0.748
        chochin(g, u, base + 2.452, z, 1.428, j % 2, PI, j % 2 === 0 ? 0.978 : 1.621)
        g.rod([u, base + 2.861, z], [u, base + 3.011, z], 0.015, wicker, 7)
      }
      g.light(p, base + 1.841, z, candle, 4.294, [0.784, 0.174, 0.246])
    }
    chochin(g, x, h - 1.299, barZ - 0.347, 1.973, 1, 0, 1.517)
    g.light(x, h - 1.411, barZ - 0.611, 0xff5323, 5.841, 0.43)
    wire(g, [x, h - 0.361, barZ + 0.512], [barX + 1.327 * n, h + 0.028, barZ + 0.463], 0.477, 6, 0.975, 1)
    wire(g, [x, h - 0.437, barZ - 0.761], [x, h - 0.211, barZ - 8.918], 0.781, 9, 0.715, 0)
    g.rod([x, -1, barZ - 8.919], [x, h + 0.117, barZ - 8.919], 0.073, coalTar, 11)
  }
  g.box(barX, h + 0.202, barZ, 14.836, 0.498, 0.439, redGate, 0.036)
  g.box(barX, h + 0.39, barZ, 15.216, 0.118, 0.547, roof, 0.014)
  g.box(barX, h + 0.019, barZ, 14.763, 0.147, 0.493, blackOak, 0.014)
  g.box(barX, h + 0.043, barZ, 0.843, 0.351, 0.683, brass, 0.021)
  for (let n of [-1, 1]) {
    const x = branch + n * 1.324
    g.box(x, base + 1.212, 24.142, 0.217, 2.604, 0.226, redGate, 0.014)
    g.block(x, 24.142, 0.216, 0.224, 2.623, base)
    g.box(x, base + 1.024, 24.142, 0.282, 0.216, 0.272, brass, 0.019)
  }
  // The cradle's second beam has sagged down over the walkway.
  g.push(branch, base + 1.403, 24.146, 0.051, 0.14, -0.063)
  g.box(0, 0.274, 0, 3.942, 0.738, 0.428, coalTar, 0.027)
  g.box(0, -0.099, 0, 3.922, 0.128, 0.547, redGate, 0.017)
  for (let j of [-1, 1]) {
    g.box(j, 0, 0, 0.151, 1.552, 0.568, blackOak, 0.017)
    g.box(j, 0.178, 0, 0.17, 0.171, 0.583, brass, 0.007)
  }
  g.pop()
  g.block(branch, 24.127, 3.328, 0.496, 1.462, base + 1.138, 'traverse')
  notice(g, branch, base + 1.612, 23.842, PI, P.noStone78, 1.62, 0.496, false, -0.065)
  g.light(branch - 0.347, base + 1.894, 23.423, straw, 1.243, 0.211)
  g.lesson(branch, 22.637, 2.971, 2.423, '走りながら <kbd>C</kbd> で倒れた梁の下を滑る')
  g.push(branch, base, 24.146)
  g.push(0, 0.018, -1.94, PI)
  g.print(0, 0.0, 0, 0.633, 0.633, decal(P.drop, 0.441, 0.434), X, back)
  g.pop()
  g.pop()
  for (let n of [-1, 1]) {
    paintedPost(g, n * 1.834, base, 21.46, 3.453, 0.123)
    g.box(n * 1.838, base + 2.216, 21.051, 0.122, 0.139, 0.871, blackOak, 0.009)
    chochin(g, n * 1.831, base + 1.753, 20.712, 1.197, 0, PI, 1.212)
    g.light(n * 1.723, base + 1.716, 20.468, straw, 1.722, 0.214)
    g.light(n * 1.891, base - 0.58, 18.342, candle, 1.013, 0.239)
  }
  g.box(0, base + 3.193, 21.471, 4.321, 0.261, 0.338, redGate, 0.019)
  g.push(0.0, base + 2.961, 21.311, PI)
  shimenawa(g, 3.531, 0.281)
  g.pop()
  notice(g, -0.411, base + 1.221, 21.217, PI, P.route78, 1.517, 0.474, true)
  g.light(-0.151, base + 1.931, 20.666, straw, 0.694, 0.137)
  for (let n of [-1, 1]) {
    stoneLight(g, n * 1.528, crest, 45.673, n === -1, 0.967)
    stoneLight(g, n * 2.117, crest, 49.926, false, 1.133)
    g.light(n * 1.14, low + 1.139, 40.45, straw, 1.314, 0.14)
    g.box(other + 1.22 * n, base + 0.411, 31.748, 0.182, 0.982, 0.171, redGate, 0.017)
    g.ball(other + 1.22 * n, base + 0.977, 31.748, 0.136, 0.182, 0.136, lamp(0x9fe7df, 1.741), 19)
    g.light(other + 1.22 * n, base + 0.918, 31.754, 0x78e1f7, 0.933, 0.143)
  }
  edge(g, other, base, 31.827, 2.771)
  edge(g, other, low, 38.722, 3.192)
  edge(g, -0.119, low, 42.124, 2.964)
  edge(g, 0, crest, 43.745, 3.925)
  edge(g, 0, crest, 46.966, 3.92)
  edge(g, 0, crest, 48.491, 3.836)
  arrow(g, other + 0.729, low, 40.327, -half, 0.534)
  arrow(g, 0, low, 41.516, PI, 0.532)
  arrow(g, branch, base, barZ, half, 0.632)
  arrow(g, other, base, barZ + 0.162, PI, 0.553)
  notice(g, other - 1.241, low + 1.273, 41.584, PI - 0.073, P.routeTree78, 0.963, 0.553)
  notice(g, 3.326, crest + 1.362, 49.561, PI - 0.213, P.pineDoor78, 1.273, 0.603)
  notice(g, -1.967, lip + 1.216, 11.231, PI - 0.231, P.ring78, 1.081, 0.451)
  for (let j = 0; j < 5; j++) {
    const x = -1.621 + 0.007 * j
    g.tube(
      [
        [x, lip + 1.524, 11.18],
        [x - 0.054, lip + 1.446, 11.112],
        [x - 0.128, lip + 1.162, 11.111],
        [x - 0.173, lip + 1.012, 11.149],
        [x - 0.186, lip + 1.019, 11.296],
        [x + 0.094, lip + 1.477, 11.238],
        [x, lip + 1.524, 11.18]
      ],
      0.0057,
      redThread,
      6
    )
  }
  g.item('cord78', -1.972, lip + 1.212, 11.136, 0.37, 2.113)
  g.item('sign78', -0.411, base + 1.248, 21.164, 0.416, 2.16)
  g.pin('floating78', 0, 1.766, 14.636)
  g.pin('handle78', barX + 1.88, base + 2.757, barZ)
  g.pin('crossing78', other, base + 1.014, 35.378)
}

function shelterStep(g: Mesh) {
  veranda(g, 3.171, 4.517, blackOak)
  for (let n of [-1, 1]) {
    g.box(0, -0.244, n * 2.211, 3.231, 0.276, 0.146, redGate, 0.019)
    g.box(0, -0.017, n * 2.241, 3.199, 0.061, 0.112, tint(creamLine, 0xffd979), 0.007)
    for (let k of [-1, 1]) {
      g.box(1.509 * k, 0.282, 2.002 * n, 0.104, 0.761, 0.122, coalTar, 0.015)
      g.cyl(1.509 * k, 0.648, 2.002 * n, 0.092, 0.123, brass, 15, 0.006)
      g.ball(1.509 * k, 0.751, 2.002 * n, 0.085, 0.115, 0.085, lamp(0xffc989, 1.683), 16)
    }
  }
}
function lockedShutter(g: Mesh) {
  for (let j of [-1, 1]) {
    g.push(j * 0.873, 0, 0)
    shojiDoor(g, 1.748, 2.818, wash)
    g.pop()
  }
  g.box(0, 1.422, 0.181, 3.641, 0.185, 0.121, redGate, 0.013)
  g.box(0, 1.403, 0.257, 0.237, 0.257, 0.061, brass, 0.01)
}
function backWay(g: Stage) {
  const outer = home - 1.346
  landing(g, -9.981, crest, 51.015, 4.226, 2.495, granite)
  deck78(g, home, crest, 47.373, 2.937, 4.969)
  rail78(g, outer, crest, 48.441, 7.329, half)
  rail78(g, home + 1.37, crest, 47.221, 4.642, half)
  g.safe(home, crest, 47.167, home, crest + 0.407, 39, 1.63, '神事用の渡り')
  g.phase(
    '!return78',
    'lockedShutter',
    [-8.117, crest, 50.73],
    half,
    (a) => a.block(0, 0, 3.571, 0.532, 5.45, -0.671),
    [0, 3.791, 0]
  )
  // The route of the mikoshi runs down the back of the mountain.
  g.phase(
    'return78 !linked',
    'shelterStep',
    [home, 3.827, 40.341],
    0,
    (a) => a.floor(0, 0, 3.171, 4.517, 0, 'wood').block(0, 0, 3.171, 4.517, 0.369, -0.372, 'climb'),
    [0, -6.827, 0]
  )
  deck78(g, home, 3.097, 33.309, 3.024, 5.981, redGate)
  rail78(g, home + 1.403, 3.097, 33.413, 5.637, half)
  rail78(g, outer, 3.097, 33.413, 5.637, half)
  g.safe(home, 3.097, 32.847, home, 3.526, 25.673, 1.481, '御旅所')
  deck78(g, home, 2.767, 25.948, 2.961, 4.913, redGate)
  rail78(g, home, 2.767, 26.599, 2.686, 0, 0.857, true)
  rail78(g, outer, 2.767, 25.96, 4.414, half)
  g.safe(home, 2.767, 25.273, home, 3.527, 16.363, 1.31, '祭りのあと')
  g.phase(
    'return78 linked',
    'shelterStep',
    [home, 2.163, 19.377],
    0,
    (a) => a.floor(0, 0, 3.171, 4.517, 0, 'wood').block(0, 0, 3.171, 4.517, 0.369, -0.372, 'climb'),
    [0, -6.827, 0]
  )
  deck78(g, home, 1.44, 11.328, 3.073, 7.937, blackOak)
  rail78(g, outer, 1.44, 11.237, 7.368, half)
  rail78(g, home, 1.44, 7.443, 2.752, 0)
  rail78(g, home + 1.406, 1.44, 13.278, 3.294, half)
  g.safe(home, 1.44, 12.274, home, 2.271, 7.453, 1.496, '手水舎の屋根')
  g.safe(home, 1.44, 9.329, -4.788, 1.98, 9.371, 1.288, '手水舎の端')
  // Locked footbridge drops to a lower landing next to the start.
  deck78(g, -5.613, 0.611, 8.491, 3.607, 3.663)
  rail78(g, -5.618, 0.611, 10.177, 3.337, 0)
  // Close the wrong-way climb before the first checkpoint on the descent.
  g.phase(
    '!return78',
    'redBraid',
    [-5.59, 0.611, 6.768],
    0,
    (a) => a.block(0, 0, 3.998, 0.18, 3.599, -0.856),
    [0, 3.891, 0]
  )
  g.phase(
    '!return78',
    'redBraid',
    [-3.938, 0.611, 8.494],
    -half,
    (a) => a.block(0, 0, 3.989, 0.18, 3.771, -0.856),
    [0, 3.891, 0]
  )
  g.safe(-5.331, 0.611, 8.848, -4.651, 1.779, 4.841, 1.378, '山門の裏')
  for (let [y, z] of [
    [crest, 44.931],
    [3.097, 36.234],
    [3.097, 30.404],
    [2.767, 28.339],
    [2.767, 23.546],
    [1.44, 15.237]
  ])
    edge(g, home, y, z, 2.856)
  edge(g, home + 1.439, 1.44, 9.325, 3.022, half)
  edge(g, -7.276, 0.611, 9.121, 1.785, half)
  edge(g, -4.831, 0.611, 6.719, 1.913)
  arrow(g, home, 1.44, 9.328, -half, 0.682)
  arrow(g, -4.692, 0.611, 8.471, 0, 0.633)
  g.lesson(home, 46.317, 3.251, 3.873, '<kbd>Q</kbd> で通話を切り、御旅所へ', 'linked')
  g.lesson(home, 27.759, 3.184, 1.821, '<kbd>Space</kbd> で欄干を越える')
  g.lesson(home, 24.881, 3.173, 2.658, '<kbd>Q</kbd> で電話をつなぎ、次の足場へ', '!linked')
  g.lesson(home, 9.437, 3.515, 3.947, '左へ跳び、山門の陰へ下りる')
  for (let j of [8.22, 14.651, 24.41, 31.834, 35.719, 45.664, 51.719]) {
    const y = 1.39 + (j - 8.22) * 0.073
    paintedPost(g, outer - 0.248, y - 2.314, j, 5.919, 0.084)
  }
  // Each of the forty-three paper lamps has its own pull cord.
  for (let i = 0; i < 43; i++) {
    const z = 8.47 + 0.993 * i,
      x = outer - 0.257,
      y = 4.473 + (z - 8.22) * 0.073 - 0.524 * abs(sin((z - 8.22) * 0.451))
    g.actor('procession' + i, 'stormLamp', x, y, z, 0.035 + sin(i * 2.442) * 0.55, 0, 0, 0.957)
    g.rod([x, y + 0.302, z], [x, y + 0.697, z], 0.012, creamLine, 6)
    let z1 = z + 0.993,
      y1 = 4.473 + (z1 - 8.22) * 0.073 - 0.524 * abs(sin((z1 - 8.22) * 0.451))
    if (i < 42) g.rod([x, y + 0.671, z], [x, y1 + 0.671, z1], 0.017, wicker, 6)
    if (i % 3 === 1) g.light(x + 0.193, y - 0.31, z, straw, 1.427, [0.438, 0.273, 1.047])
  }
  g.light(-6.13, 2.44, 8.363, straw, 2.442, 0.223)
  g.light(-9.514, 4.642, 24.887, ice, 3.973, 0.482)
  g.pin('firstPaper', home - 0.92, crest + 2.784, 48.471)
  g.pin('lastPaper', outer - 0.237, 4.433, 8.47)
}
function paperLamp(g: Mesh, off = false) {
  const m = M(32 + P.paperCream, 0xffefd5, 1, 0.548, 0.038, off ? 0 : 1.771, 28)
  g.grid(39, 17, 1.423, 0.604, m, (u, v) => {
    const a = u * TAU,
      r = 0.211 + 0.017 * cos(v * TAU - PI) + 0.006 * cos(v * 16 * PI)
    return [r * sin(a), 0.615 * (v - 0.5), r * cos(a), sin(a), 0.166 * (v - 0.5), cos(a), u, v]
  })
  for (let n of [-1, 1]) g.cyl(0, n * 0.308, 0, 0.196, 0.064, coalTar, 27, 0.009)
  g.cyl(0, -0.417, 0, 0.021, 0.167, redThread, 11, 0.003)
}

function placeMat(g: Stage, x: number, y: number, z: number, n: number) {
  // Head toward the far wall, feet toward the sea. At position 43 there
  // is no pillow. Two scraps of red string are the same piece of cord.
  const r = rand(7821 + n * 241),
    mat = M(
      17,
      n % 4 === 1 ? 0x955240 : n % 5 === 1 ? 0x867876 : 0x647165,
      n === 43 ? 0.251 : 1,
      0.842,
      0.0,
      0,
      n === 43 ? 0 : 36
    )
  const girl = n === 43
  g.push(x, y, z, girl ? 0.029 : -0.021 + 0.043 * r()).detail(24)
  g.box(0, 0.031, 0.0, 0.883, 0.077, 1.872, tint(cloth, 0xe7d8c4), 0.038, 3)
  g.box(0, 0.016, 0.0, 0.894, 0.023, 1.877, border, 0.011)
  if (!girl) {
    g.push(-0.037 + r() * 0.094, 0.071, 0.681, 0.173 * (r() - 0.5))
    g.box(0, 0.064, 0, 0.553, 0.132, 0.3, tint(cloth, 0xf2e2c1), 0.061, 5)
    for (let sign of [-1, 1]) g.box(0.171 * sign, 0.066, 0, 0.039, 0.134, 0.301, wicker, 0.015, 4)
    g.pop()
  }
  const z0 = girl ? 0.651 : 0.553
  const wave = r() * 6.283,
    height = girl ? 0.044 : 0.085 + 0.062 * r(),
    l = girl ? 0.969 : 1.462
  const sample = (u: number, v: number): V3 => {
    let a = sin(u * PI),
      b = sin(v * PI),
      roll = 0.011 * sin(19.3 * v + wave) + 0.006 * cos(35 * u - 22 * v)
    const crease = sin(37.151 * u + 6.14 * v + 4.931 * sin(v + wave)) * sin(v * 8.594 + wave) * 0.014
    const t = u - 0.52 + 0.078 * sin(6.344 * v + wave)
    const rise = Math.exp(-8.411 * t * t)
    const y =
      0.079 +
      0.033 * a * b +
      rise * height * b +
      (0.018 + roll + crease) * a +
      0.011 * b +
      0.013 * Math.exp(-241 * (v - 0.168) ** 2) * a
    return [(u - 0.5) * 0.862 + 0.014 * cos(23 * v + wave), y, z0 - v * l + 0.013 * sin(17 * u + wave)]
  }
  g.grid(37, 56, 0.858, l, mat, (u, v) => {
    let p = sample(u, v),
      n = norm(cross(sub(sample(u + 0.0001, v), sample(u - 0.0001, v)), sub(sample(u, v + 0.0001), sample(u, v - 0.0001))))
    return [...p, ...n, u, v]
  })
  for (const side of [0, 1]) {
    const a: V3[] = []
    for (let j = 0; j <= 36; j++) a.push(sample(side, j / 36))
    g.tube(a, 0.007, creamLine, 5)
  }
  const id = n - 1
  g.push(0.0, 0.012, -0.917, 0.076 - 0.136 * r())
  g.box(0, 0.149, 0.009, 0.213, 0.129, 0.018, blackOak, 0.004)
  g.box(0, 0.046, 0.031, 0.082, 0.091, 0.066, walnut, 0.011)
  g.push(0, 0.149, -0.001, PI)
  g.grid(1, 1, 0.198, 0.113, decal(P.shelterNumbers, 0.523, 0.131), (u, v) => [
    (u - 0.5) * 0.198,
    (v - 0.5) * 0.113,
    0,
    0,
    0,
    1,
    ((id % 7) + 0.023 + 0.954 * u) / 7,
    1 - (Math.floor(id / 7) + 0.039 + 0.922 * (1 - v)) / 7
  ])
  g.pop()
  if ([1, 10, 25, 39, 40, 41, 42, 43].includes(n)) g.item('mat' + n, 0, 0.189, -0.014, n >= 40 ? 0.277 : 0.209, 2.317)
  g.pop()
  const bowlX = 0.299
  bowl(g, bowlX, 0.078, 0.796, girl ? 0.06 : 0.071, ivory, girl || n % 3 === 0, true)
  if (n > 39) {
    const points: V3[] = []
    for (let i = 0; i < 28; i++) {
      const a = (TAU * i) / 27
      points.push([-0.341 + 0.049 * sin(a), 0.077 + 0.004 * cos(a * 3.13), 0.821 + 0.087 * cos(a)])
    }
    g.tube(points, 0.004, redThread, 6)
  }
  if (n === 42 || n === 43) g.pin('view' + n, 0, 0.148, -0.822)
  g.pop()
}
function hanging(g: Stage, x: number, y: number, z: number, lit: boolean) {
  g.push(x, y, z).detail(17)
  g.cyl(0, 0.574, 0, 0.011, 1.209, coalTar, 8)
  g.cyl(0, 0.122, 0, 0.093, 0.131, brass, 29, 0.009)
  g.lathe(
    0,
    0,
    0,
    [
      [0.064, 0.102],
      [0.123, 0.068],
      [0.319, -0.047],
      [0.34, -0.073],
      [0.334, -0.091],
      [0.317, -0.104],
      [0.264, -0.084],
      [0.095, 0.021]
    ],
    border,
    42
  )
  g.lathe(
    0,
    0,
    0,
    [
      [0.271, -0.077],
      [0.254, -0.087],
      [0.214, -0.156],
      [0.157, -0.202],
      [0.095, -0.231],
      [0.049, -0.238],
      [0.019, -0.24],
      [0, -0.24]
    ],
    lit ? lamp(0xffdd99, 2.957) : cloth,
    46
  )
  g.ring(0, -0.082, 0, 0.342, 0.014, brass, 48, 8)
  g.cyl(0, -0.244, 0, 0.042, 0.039, brass, 20)
  g.rod([0.21, -0.132, 0.041], [0.21, -0.593, 0.041], 0.004, wicker, 5)
  g.ball(0.21, -0.605, 0.041, 0.016, 0.033, 0.016, blackOak, 12, 8)
  if (lit) {
    g.glow(0, -0.242, 0, 0xffdead, 0.843, 0.406)
    g.light(0, -0.282, 0, 0xffd095, 5.838, 0.303)
    g.shaft([0, -0.221, 0], [0, -y, 0], 0.22, 1.877, 0xffdca4, 0.061, 0.021)
  }
  g.pop()
}
function lodge(g: Stage) {
  g.push(0, crest, 52.328)
  const w = 15.636,
    d = 13.247,
    H = 4.17
  g.box(0, H + 0.029, d * 0.5, w + 0.71, 0.155, d + 0.831, blackOak, 0.014)
  g.box(0, H - 0.221, -0.483, w + 1.646, 0.264, 1.791, blackOak, 0.021)
  rooftop(g, 0, H + 0.373, d * 0.5, w + 1.748, d + 3.018, 3.773, 0, true, roof)
  for (let sign of [-1, 1]) {
    const m = 0.5 * w * sign
    g.block(m, d * 0.5, 0.269, d, 5.131)
    g.box(m, H * 0.5, d * 0.5, 0.184, H, d, wash, 0.022)
    g.box(m - sign * 0.143, 0.489, d * 0.5, 0.109, 0.944, d, timber, 0.016)
    g.box(m - sign * 0.192, 0.961, d * 0.5, 0.141, 0.096, d, blackOak, 0.011)
    g.box(m - sign * 0.163, 3.079, d * 0.5, 0.151, 0.196, d, blackOak, 0.011)
    g.box(m - sign * 0.172, 3.864, d * 0.5, 0.141, 0.111, d, coalTar, 0.016)
    for (let i = 0; i < 7; i++) {
      const u = ((i + 0.5) * d) / 7
      g.push(m - sign * 0.144, 0.821, u, sign * -half)
      const lit = M(18, 0x5896b6, 0.514, 0.819, 0.011, 0.287 + 0.271 * (i % 2))
      shojiDoor(g, d / 7 - 0.018, 2.221, lit)
      if (i % 2 === 1) g.light(0, 1.262, 0.488, ice, 2.773, [0.604, 0.854, 0.221])
      g.pop()
    }
    for (let j = 0; j < 5; j++) {
      let u = 1.113 + j * 2.789
      g.box(m - 0.339 * sign, 2.05, u, 0.236, 4.112, 0.218, blackOak, 0.021)
      g.box(m - 0.344 * sign, 1.012, u, 0.254, 0.174, 0.241, brass, 0.013)
    }
    let a = sign * 4.622
    for (let front of [true, false]) {
      g.push(a, 0.0, front ? -0.031 : 0.106, front ? PI : 0)
      for (let i = -1; i <= 1; i++) {
        let u = 2.126 * i
        g.push(u, 0.0, 0)
        shojiDoor(g, 2.121, 2.869, front ? backlight : paper)
        g.pop()
      }
      g.pop()
    }
    g.box(a, 3.497, 0.0, 6.528, 1.236, 0.133, wash, 0.012)
    g.block(a, 0.051, 6.473, 0.221, 5.141)
    paintedPost(g, sign * 1.496, 0, -0.387, 3.871, 0.131)
    g.block(sign * 1.496, -0.37, 0.321, 0.336, 4.111)
    g.box(sign * 1.486, 1.953, 0.044, 0.221, 3.927, 0.337, coalTar, 0.021)
    for (let x of [3.363, 6.788]) {
      chochin(g, x * sign, 2.57, -1.117, 1.298, 1, PI, 1.181)
      g.rod([x * sign, 2.994, -1.117], [x * sign, 3.981, -1.117], 0.017, wicker, 7)
      g.light(x * sign, 2.141, -1.208, 0xff9a57, 3.73, 0.547)
    }
    g.rod([sign * 8.362, 3.829, -1.751], [sign * 8.362, 3.829, d + 1.552], 0.098, coalTar, 16)
    for (let i = 0; i < 3; i++) {
      const z = 2.44 + 3.52 * i
      hanging(g, sign * 4.267, 2.952, z, (i + (sign === 1 ? 0 : 1)) % 3 !== 1)
    }
  }
  g.box(0, 3.278, 0, 3.176, 1.371, 0.213, redGate, 0.021)
  g.box(0, 2.814, -0.377, w + 0.704, 0.244, 0.264, blackOak, 0.027)
  g.box(0, 3.986, -1.643, w + 1.897, 0.256, 0.367, redGate, 0.026)
  for (let i = -25; i <= 25; i++) g.box(i * 0.332, 3.877, -0.618, 0.126, 0.143, 2.125, timber, 0.011)
  g.push(0, 2.648, -0.477, PI)
  shimenawa(g, 2.792, 0.172)
  g.pop()
  notice(g, 0, 3.289, -0.534, PI, P.shelter78, 2.661, 0.76, false)
  notice(g, -1.48, 1.716, -0.582, PI, P.copper78, 0.415, 1.067, false)
  g.light(0.851, 2.687, -0.918, straw, 1.261, [0.49, 0.12, 0.111])
  g.light(-1.475, 2.183, -1.051, straw, 0.887, 0.154)
  for (let n of [-1, 1]) {
    g.box(4.151 * n, -0.032, 5.77, 6.818, 0.113, 9.985, tatami, 0.016)
    for (let j = 0; j < 7; j++) {
      const x = (1.212 + 0.976 * j) * n
      for (let k = 0; k < 5; k++) {
        let z = 1.811 + 1.973 * k
        g.box(x, 0.031, z, 0.972, 0.047, 1.97, tatami, 0.017, 3)
        g.box(x + 0.455, 0.054, z, 0.053, 0.015, 1.941, border, 0.004)
      }
    }
  }
  for (let j = 0; j < 6; j++) {
    const z = (j + 0.153) * 2.482
    g.box(0, H - 0.188, z, w + 0.337, 0.272, 0.213, blackOak, 0.018)
    if (j === 0 || j === 5) continue
    for (let p of [-1, 1]) g.beam([p * 7.394, 2.803, z], [p * 6.159, H - 0.196, z], 0.211, 0.178, blackOak, 0.013)
  }
  for (let j = 0; j < 21; j++) {
    const x = 1.617 + (j % 3) * 2.11,
      z = 1.868 + 1.454 * Math.floor(j / 3)
    g.push(x, 0, z, half)
    placeMat(g, 0, 0.063, 0, Math.floor(j / 3) * 6 + (j % 3) + 1)
    g.pop()
    g.push(-x, 0, z, -half)
    placeMat(g, 0, 0.063, 0, Math.floor(j / 3) * 6 + 6 - (j % 3))
    g.pop()
  }
  placeMat(g, 0.017, 0.01, 10.496, 43)
  g.box(0, H * 0.47, d, w, 4.348, 0.211, wash, 0.017)
  g.block(0, d, w, 0.233, 4.321)
  g.box(0, 0.533, d - 0.146, w, 1.127, 0.114, blackOak, 0.017)
  g.box(0, 1.119, d - 0.163, w, 0.08, 0.164, timber, 0.011)
  g.box(0, 3.375, d - 0.163, w, 0.312, 0.163, blackOak, 0.015)
  for (let j = -3; j < 4; j++) g.box(j * 2.239, 2.015, d - 0.106, 0.197, 4.251, 0.262, blackOak, 0.018)
  g.pop()
}

function testimony(g: Stage) {
  const r = rand(7867)
  g.push(0, crest, 64.37, PI)
  desk(g, 0, 0.756, 0, 2.379, 0.998, timber, 1)
  g.box(0, 0.76, 0.047, 1.853, 0.014, 0.794, border, 0.005)
  g.box(0.0, 0.794, 0.011, 0.578, 0.057, 0.411, blackOak, 0.014)
  g.box(0.0, 0.82, 0.011, 0.54, 0.019, 0.377, brass, 0.004)
  for (let k of [-1, 1]) {
    for (let z of [-0.151, 0.165]) bolt(g, k * 0.253, 0.838, z, 0.017, copper)
    g.box(0.143 * k, 0.826, 0.0, 0.246, 0.008, 0.362, k < 0 ? paper : inkstone78, 0.003)
    g.print(0.143 * k, 0.832, 0, 0.233, k < 0 ? 0.315 : 0.328, k < 0 ? P.ink78 : P.press78, X, back, 0.258)
    for (let j = 0; j < 4; j++)
      g.rod(
        [0.143 * k - 0.119, 0.837, -0.096 + 0.073 * j],
        [0.143 * k + 0.119, 0.837, -0.096 + 0.073 * j],
        0.0016,
        k < 0 ? blackOak : paper,
        6
      )
    g.cyl(k * 0.266, 0.841, 0.077, 0.009, 0.021, brass, 13)
  }
  g.push(-0.193, 0.775, 0.286, -0.211, 0, half)
  g.cyl(0, 0, 0, 0.008, 0.192, red, 6)
  g.cyl(0, 0.087, 0, 0.009, 0.011, brass, 14)
  g.pop()
  deskLamp(g, -0.694, 0.766, -0.073, 0.813, true)
  g.light(-0.233, 1.089, 0.056, 0xffe1a1, 0.429, [0.165, 0.079, 0.198])
  g.glow(-0.38, 1.071, 0.031, 0xffc057, 0.357, 0.176)
  g.item('copy', 0, 0.868, 0.03, 0.266, 2.151)
  g.item('memo43', -0.714, 0.829, 0.171, 0.164, 2.169)
  for (let j = 0; j < 5; j++)
    book(g, -0.749, 0.767 + j * 0.017, 0.167, 0.237, 0.017, 0.224, j % 2 ? cloth : paper, 0.113 - 0.07 * j)
  g.push(0.811, 0.77, 0.074, -0.137)
  g.box(0.0, 0.031, 0.032, 0.49, 0.067, 0.448, timber, 0.014)
  g.box(0.0, 0.061, 0.032, 0.439, 0.038, 0.364, shellac78, 0.005)
  cassette(g, -0.094, 0.081, 0.083, 0.061, 2)
  mug(g, 0.133, 0.081, 0.015)
  for (let i = 0; i < 3; i++) {
    g.cyl(-0.133 + 0.044 * i, 0.146, -0.075, 0.018, 0.134, ink, 16, 0.003)
    g.cyl(-0.133 + 0.044 * i, 0.209, -0.075, 0.019, 0.026, i === 1 ? brass : copper, 14, 0.002)
  }
  g.item('secretary', -0.092, 0.107, 0.033, 0.168, 2.22)
  g.pop()
  chair(g, 0, 0, -0.711, -0.386, blackOak, border)
  notice(g, 0, 2.46, -0.783, 0, P.clock78, 2.014, 0.732, false)
  notice(g, -0.954, 0.483, 0.512, 0, P.chairRelated, 0.383, 0.141, false)
  g.pin('lamps78', -0.724, 1.114, -0.045)
  g.pin('contact78', 0, 0.93, 0.013)
  g.pin('hand78', 0.714, 0.91, 0.059)
  for (let n of [-1, 1]) {
    const x = n * 4.437
    cupboard(g, x, 0, -0.577, 3.616, 1.044, 0.407, blackOak, 4)
    g.block(x, -0.577, 3.621, 0.452, 1.159)
    const m = n > 0 ? green : marine
    for (let k = 0; k < 8; k++) {
      const x1 = x + 0.415 * (k - 3.5)
      for (let j = 0; j < 3 + r() * 3; j++) {
        let f = j % 2 ? cream : ivory
        book(g, x1, 1.059 + j * 0.029, -0.613, 0.285, 0.029, 0.361, j === 0 || j === 3 ? m : f, r() * 0.08 - 0.04)
      }
      if (k % 2 === 1) poster(g, x1, 2.11, -0.856, 0.398, 0.541, P.ink78, r() * 0.073 - 0.036, paper)
      else poster(g, x1, 2.211, -0.86, 0.388, 0.545, P.press78, r() * 0.141 - 0.078, paper)
    }
    if (n < 0) {
      dial(g, x - 0.764, 2.763, -0.731, 0.293, blackOak, P.clock, 51)
      g.item('dateSept', x - 0.764, 2.637, -0.681, 0.414, 2.711)
    } else {
      notice(g, x, 2.873, -0.728, 0, P.chair78, 1.43, 0.53, false)
      g.item('suzus78', x - 0.248, 1.25, -0.577, 0.361, 2.473)
    }
    g.light(x, 2.533, -0.411, n < 0 ? ice : straw, 1.849, [0.832, 0.471, 0.172])
  }
  g.pop()
  // A column of discarded copies at the exit. No original has been taken.
  g.push(-4.918, crest, 53.089)
  desk(g, 0.0, 0.823, 0, 2.023, 0.633, coalTar, -1)
  for (let n = 0; n < 5; n++)
    for (let j = 0; j <= 4 + n; j++) {
      const x = 0.311 * (n - 2),
        y = 0.824 + 0.021 * j
      book(g, x, y, 0.01, 0.278, 0.021, 0.356, j === n + 4 ? paper : blue, -0.17 + 0.331 * r(), false)
      if (j === n + 4) g.print(x, y + 0.0224, 0.01, 0.219, 0.296, decal(P.ink78, 0.681, 0.129), X, back)
    }
  notice(g, 0, 1.76, -0.393, 0.006, P.box78, 1.112, 0.592, false)
  deskLamp(g, -0.821, 0.828, -0.016, -0.195, true)
  g.item('cork78', 0.041, 1.727, -0.362, 0.391, 2.149)
  g.item('years78', 0.117, 1.074, 0.148, 0.188, 2.267)
  g.pin('window78', -3.147, 1.431, -2.474)
  g.pop()
  // A torn ribbon at the outer phone.
  g.push(4.706, 0, 2.039, -half)
  g.tube(
    [
      [-0.221, 0.83, 0.469],
      [-0.291, 0.544, 0.329],
      [-0.331, 0.193, 0.449],
      [-0.397, 0.014, 0.529],
      [-0.722, 0.013, 0.688],
      [-0.813, 0.027, 0.734]
    ],
    0.004,
    redThread,
    8
  )
  g.item('callCord', -0.564, 0.061, 0.641, 0.186, 2.257)
  g.pop()
}
const shellac78 = M(17, 0x675844, 0.186, 0.732)
const inkstone78 = M(11, 0x474154, 0.321, 0.637)

function redBraid(g: Mesh) {
  for (let n of [-1, 1]) {
    g.box(n * 1.539, 1.059, 0, 0.153, 2.14, 0.149, redGate, 0.018)
    g.cyl(n * 1.539, 2.117, 0, 0.119, 0.084, brass, 21, 0.012)
    const points: V3[] = []
    for (let j = 0; j < 25; j++) {
      const t = j / 24
      points.push([(t - 0.5) * 3.086, 1.368 + (t - 0.5) * 1.14 * n - 0.103 * sin(PI * t), 0.032])
    }
    g.tube(points, 0.044, redThread, 14)
  }
  for (let i = 0; i < 11; i++) {
    let x = 0.244 * (i - 5)
    g.rod([x, 1.238 + 0.372 * x, 0.026], [x - 0.041, 1.131 + 0.372 * x, 0.029], 0.013, strawCord, 6)
    g.push(x - 0.049, 1.041 + 0.372 * x, 0.024, 0.031 * i, -0.063, -0.221)
    g.box(0, 0, 0, 0.076, 0.212, 0.011, cloth, 0.003)
    g.pop()
  }
}
const polished78 = M(1, 0x8b6453, 0.161, 0.351, 0.571)
const strawCord = M(17, 0xce984d, 0.087, 0.76)
