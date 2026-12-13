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
import { pillow, blanket, privacy } from './bunks.js'
import { floodTube, batten, signal } from './lamps.ts'
import { mic } from './studio.js'
import { boarding } from './surfaces.ts'

const back: V3 = [0, 0, -1],
  left: V3 = [-1, 0, 0]
const earl = M(2, [0.56, 0.843, 0.81], 1.426, 0.38, 0.073)
const wash = M(12, [1.276, 1.19, 1.043], 1.963, 0.644)
const high = M(10, [1.17, 1.073, 0.912], 1.675, 0.409, 0.11)
const white = M(1, 0xe2ddc5, 0.158, 0.309, 0.21)
const pine = M(14, [1.309, 1.044, 0.814], 1.916, 0.444)
const chestnut = M(6, [0.931, 0.659, 0.447], 0.72, 0.31)
const moss = M(2, [0.261, 0.46, 0.399], 2.114, 0.44, 0.08)
const slip = M(11, [1.1, 1.124, 1.029], 1.158, 0.294, 0.143)
const gloss = M(2, [1.191, 1.202, 1.009], 1.016, 0.231, 0.214)
const asphalt = M(8, [0.426, 0.481, 0.493], 1.141, 0.613, 0.113)
const leafy = M(1, 0x205748, 0.261, 0.29, 0.271)
const orange = M(1, 0xc6492c, 0.397, 0.21, 0.191)
const marble = M(10, [1.123, 1.079, 1.114], 1.232, 0.311, 0.186)
const silk = M(17, [0.957, 0.992, 0.828], 0.68, 0.871, 0.014, 0, 34)
const thistle = M(17, [0.601, 0.694, 0.731], 0.56, 0.861, 0.014, 0, 34)
const tag = M(18, [1.269, 1.124, 0.764], 0.212, 0.537)
const H = 4.159,
  E = 8.714,
  line = 4.428,
  end = 12.983,
  retreat = 32.681,
  loft = 2.382,
  length = 61.198
const whiteSky = 0xb6eeff,
  clockLight = 0xffcd8c,
  redLight = 0xff4929,
  morning = 0x94efc4
const greenGlass = M(5, [0.521, 0.833, 0.644], 0.71, 0.181, 0.237, 0.156)
const cushion = M(17, [0.222, 0.482, 0.371], 0.377, 0.672, 0.074)
const nickel = M(3, [1.162, 1.214, 1.209], 0.33, 0.243, 0.654)
const ivoryTube = M(1, 0xc8c6b3, 0.335, 0.23, 0.14)
const low = M(1, 0x1a2f35, 0.371, 0.249, 0.272)

export function ward(g: Stage) {
  const out = line,
    home = -line
  const cp = (x: number, y: number, z: number, dir: number, name: string, r = 1.533) =>
    g.safe(x, y, z, x, y + 1.455, z + 5.08 * dir, r, name)
  cp(0, 0, 2.56, 1, '夜間受付', 1.833)
  cp(line, 0, 11.681, 1, '連絡通路')
  cp(line, 0.385, 21.442, 1, '配膳室の前', 1.356)
  cp(line, 0.922, 29.223, 1, '渡り廊下')
  cp(line, loft, 34.296, 1, 'しいの実病棟')
  cp(line, loft, 52.174, 1, '病室', 2.125)
  cp(-line, loft, 53.136, -1, '面会室', 2.111)
  cp(-line, loft, 34.531, -1, '非常口')
  // A retractable bed cannot host a checkpoint. Recover to the exit.
  cp(-line, 0.226, 17.418, -1, '車寄せ')
  cp(-line, 0, 11.526, -1, '外来窓口')
  g.box(0, -0.19, end * 0.5, 2 * E, 0.361, end, moss, 0.037)
  g.floor(0, end * 0.5, 2 * E, end, 0, 'vinyl').block(0, end * 0.5, 2 * E, end, 0.386, -0.388, 'climb')
  g.box(0, loft - 0.19, (length + retreat) * 0.5, 2 * E, 0.361, length - retreat, moss, 0.037)
  g.floor(0, (length + retreat) * 0.5, 2 * E, length - retreat, loft, 'wood').block(
    0,
    (length + retreat) * 0.5,
    2 * E,
    length - retreat,
    0.383,
    loft - 0.388,
    'climb'
  )
  // The lift exists only in a call. The other remnant has no safety rail.
  g.phase(
    'wardOn linked',
    'linenLift',
    [line, 0.178, 16.783],
    0,
    (a) => a.floor(0, 0, 2.621, 3.765, 0, 'rim').block(0, 0, 2.621, 3.765, 0.378, -0.381, 'climb'),
    [0, -4.183, 0]
  )
  deck(g, out, 0.385, 22.816, 3.366, 5.928, { curb: false, thick: 0.451, support: 3.79, m: slip, tag: 'vinyl' })
  deck(g, out, 0.922, 29.086, 3.261, 3.636, {
    curb: false,
    thick: 0.37,
    support: 4.211,
    m: earl,
    tag: 'wood',
    surface: 'wood'
  })
  rails(g, out, 0.385, 22.786, 3.103, PI, 0.827, 'vault', green)
  g.phase(
    'wardReturn !linked',
    'linenLift',
    [home, 0.914, 28.827],
    0,
    (a) => a.floor(0, 0, 2.621, 3.765, 0, 'rim').block(0, 0, 2.621, 3.765, 0.378, -0.381, 'climb'),
    [0, -5.119, 0]
  )
  deck(g, home, 0.226, 17.576, 3.316, 4.413, { curb: false, thick: 0.391, support: 3.972, m: slip, tag: 'vinyl' })
  g.lineset('castIron', [home, 8.381, 23.37], -1)
  shutter(g, home, loft, 40.871, 3.821, 3.273, 1.182, 0.0)
  for (let k of [-1, 1]) {
    const x = line * k
    g.push(x, 0, 0)
    arrow(g, 0, 0, 11.662, k > 0 ? PI : 0, 0.71)
    arrow(g, 0, loft, 34.182, k > 0 ? PI : 0, 0.74)
    edge(g, 0, 0, end - 0.034, 3.211, 0)
    edge(g, 0, loft, retreat + 0.046, 3.145, PI)
    g.pop()
  }
  g.lesson(out, 11.586, 4.136, 3.745, '<kbd>Q</kbd> で電話をかけ、配膳台を上げる', 'wardOn !linked')
  g.lesson(out, 21.171, 3.482, 2.64, '<kbd>Space</kbd> で柵を跳び越える')
  g.lesson(out, 29.342, 3.652, 3.161, '窓の下まで走って <kbd>Space</kbd> 長押し')
  g.lesson(home, 42.361, 4.731, 4.423, '<kbd>Shift</kbd> で走りながら <kbd>C</kbd> で滑る')
  g.lesson(home, 34.411, 4.181, 4.421, '<kbd>Q</kbd> で通話を切り、寝台を上げる', 'wardReturn linked')
  g.lesson(home, 29.287, 3.944, 4.43, '黄色い棒へ走って <kbd>Space</kbd> 長押し')
  threshold(g, -E, E, H, false, wash, chestnut)
  g.block(0, length, 2 * E, 0.338, 6, loft - 0.1)
  for (let side of [-1, 1]) g.block((E + 0.127) * side, length / 2, 0.319, length, 12, -3)
  hall(g)
  crosslink(g)
  branch(g)
  g.pin('trolley', line, 0.391, 16.75)
  g.pin('portrait', -line, loft + 1.726, 55.086)
  g.pin('coat', -line, 4.127, 22.069)
  g.pin('head', line, loft + 1.481, 49.644)
  g.pin('wardWall', 0, loft + 1.148, 54.947)
  g.pin('deskLamp', 0.193, 1.407, 8.54)
}
function linenLift(g: Mesh) {
  g.box(0, -0.208, 0, 2.643, 0.361, 3.788, moss, 0.056)
  g.box(0, -0.037, 0, 2.621, 0.077, 3.765, gloss, 0.022)
  for (let k of [-1, 1]) {
    g.box(0, -0.06, k * 1.862, 2.649, 0.106, 0.113, yellow, 0.016)
    g.box(1.278 * k, 0.0, 0, 0.061, 0.028, 3.684, brass, 0.008)
    g.box(1.292 * k, 0.037, 0, 0.081, 0.064, 3.684, low, 0.008)
    g.box(1.292 * k, 0.08, 0, 0.05, 0.027, 3.697, nickel, 0.011)
    for (let j of [-1, 0, 1]) {
      let z = j * 1.732
      g.cyl(k * 1.262, 0.481, z, 0.026, 0.952, white, 18)
      g.cyl(k * 1.262, 0.117, z, 0.063, 0.173, leafy, 18, 0.009)
      g.ring(k * 1.262, 0.84, z, 0.027, 0.007, nickel, 29)
    }
    for (let y of [0.481, 0.922]) g.rod([k * 1.262, y, -1.753], [k * 1.262, y, 1.753], 0.032, white, 18)
    for (let j of [-1, 1]) {
      g.cyl(1.367 * k, 0.084, 1.638 * j, 0.091, 0.618, brass, 27, 0.016)
      g.cyl(1.367 * k, 0.276, 1.638 * j, 0.116, 0.073, low, 31, 0.007)
    }
  }
  for (let j = -3; j <= 3; j++) g.box(0, 0.0028, j * 0.446, 2.478, 0.008, 0.0038, rubber, 0.001)
  g.print(0, 0.011, 0, 1.632, 0.467, P.stripe, X, back)
}
export const wardParts = { linenLift }

// Windows have an inner set of stops, an outer drip edge, and handle the
// sliding direction of the two panes separately. Their rough side faces in.
function glazed(
  g: Stage,
  x: number,
  y: number,
  z: number,
  angle: number,
  width: number,
  height: number,
  col: Color,
  light: number,
  tall = false
) {
  const h = height,
    w = width
  const cell = M(-1, col, 1, 0.19, 0.27, 0.773 * light, 33)
  const edge = chestnut
  g.push(x, y, z, angle)
  g.box(0, 0, -0.079, w, h, 0.096, edge, 0.019)
  g.plane(0, 0, -0.021, w - 0.124, h - 0.115, cell)
  for (const j of [-1, 1]) {
    g.box(j * (w * 0.5 - 0.046), 0.002, 0.013, 0.095, h, 0.141, edge, 0.016)
    g.box(j * (w * 0.5 - 0.094), 0.002, 0.032, 0.013, h - 0.128, 0.047, brass, 0.003)
    g.box(0, j * (h * 0.5 - 0.036), 0.017, w + 0.036, 0.076, 0.13, edge, 0.009)
    g.box(0, j * (h * 0.5 - 0.078), 0.031, w - 0.135, 0.014, 0.054, cream, 0.004)
  }
  for (let i of [-1, 1]) {
    g.push(i * w * 0.24, 0, i * 0.014)
    const X = w * 0.239
    for (let j of [-1, 1]) {
      g.box(X * j, 0, 0.019, 0.043, h - 0.156, 0.048, pine, 0.006)
      g.box(0, j * (h * 0.5 - 0.093), 0.024, X * 2, 0.044, 0.047, pine, 0.005)
    }
    g.box(0, tall ? 0.23 : 0.044, 0.036, X * 2, 0.043, 0.041, edge, 0.007)
    if (tall) g.box(0, -0.549, 0.041, X * 2, 0.044, 0.041, pine, 0.007)
    g.box(0.012, -0.01, 0.031, 0.027, h - 0.196, 0.043, pine, 0.004)
    const u = X * i * 0.839
    g.push(u, -0.241, 0.078).detail(14)
    g.box(0, 0, 0.0, 0.057, 0.194, 0.017, brass, 0.006)
    g.box(0, 0, 0.007, 0.043, 0.143, 0.015, ink, 0.004)
    for (let k of [-1, 1]) g.rod([0, k * 0.068, 0.013], [0, k * 0.068, 0.056], 0.007, brass, 9)
    g.rod([0, -0.068, 0.056], [0, 0.068, 0.056], 0.0095, nickel, 13)
    g.pop().pop()
  }
  g.box(0, -h * 0.5 - 0.026, 0.107, w + 0.208, 0.074, 0.323, pine, 0.016)
  if (light > 0.311) {
    g.light(0, 0.147, 0.299, col, 0.686 * light, [0.063, 0.416, 0.432], 0.437)
    g.shaft([0.015, 0.383, 0.131], [0.406, -1.61, 3.446], 0.341, 1.336, col, 0.024 * light, 0.132)
  }
  g.pop()
}
function wall(g: Stage, x: number, z: number, angle: number, w: number, h: number, shade = moss, solid = true) {
  g.push(x, 0, z, angle)
  g.box(0, h * 0.5, -0.094, w, h, 0.194, wash, 0.014)
  g.box(0, 0.595, 0.013, w, 1.192, 0.079, shade, 0.012)
  g.box(0, 0.107, 0.064, w, 0.208, 0.094, asphalt, 0.019)
  g.box(0, 1.211, 0.072, w, 0.081, 0.103, walnut, 0.012)
  g.box(0, 1.248, 0.078, w, 0.021, 0.077, pine, 0.006)
  g.box(0, h - 0.108, 0.021, w, 0.193, 0.179, chestnut, 0.022)
  if (solid) g.block(0, -0.044, w, 0.188, h)
  g.pop()
}
function grip(g: Stage, x: number, z: number, y: number, angle: number, w: number) {
  g.push(x, y, z, angle).detail(15)
  g.rod([-w * 0.5, 0, 0.153], [w * 0.5, 0, 0.153], 0.038, pine, 18)
  const n = ceil(w / 1.315)
  for (let j = 0; j <= n; j++) {
    const c = (j * w) / n - w * 0.5
    g.box(c, -0.107, 0.066, 0.08, 0.19, 0.057, nickel, 0.019)
    g.tube(
      [
        [c, -0.146, 0.082],
        [c, -0.146, 0.134],
        [c, -0.131, 0.159],
        [c, -0.003, 0.159]
      ],
      0.0167,
      brass,
      14
    )
    g.push(c, 0, 0.153, 0, 0, half)
    g.cyl(0, 0, 0, 0.042, 0.062, nickel, 19, 0.004)
    g.pop()
    if (j === 0 || j === n) g.ball(c, 0, 0.153, 0.042, 0.041, 0.042, low, 17)
  }
  g.pop()
}
function roof(g: Stage, w: number, z: number, d: number, h: number) {
  const n = ceil(d / 1.581)
  const p = d / n
  g.box(0, h + 0.181, z, w + 0.012, 0.362, d + 0.076, wash, 0.012)
  for (let i = 0; i < n; i++) {
    const a = z + (i - n * 0.5) * p
    g.box(0, h - 0.031, a, w + 0.027, 0.077, 0.042, chestnut, 0.009)
    if (i % 2 === 0) g.box(0, h - 0.103, a, w + 0.021, 0.192, 0.166, pine, 0.013)
    for (let k of [-1, 0, 1]) g.box(k * w * 0.234, h - 0.038, a + p * 0.5, 0.056, 0.074, p, walnut, 0.008)
  }
  for (let k of [-1, 1]) {
    const v = w * 0.36 * k
    g.rod([v, h - 0.281, z - d / 2], [v, h - 0.281, z + d / 2], 0.041, ivoryTube, 19)
    g.rod([v + 0.132, h - 0.271, z - d / 2], [v + 0.132, h - 0.271, z + d / 2], 0.029, low, 17)
    for (let i = 0; i < n; i += 2) {
      let a = z + (i - n * 0.5) * p
      g.rod([v - 0.079, h - 0.331, a], [v + 0.193, h - 0.331, a], 0.019, nickel, 12)
      g.rod([v - 0.079, h - 0.331, a], [v - 0.079, h - 0.061, a], 0.014, smokeBar, 12)
      g.rod([v + 0.191, h - 0.331, a], [v + 0.191, h - 0.061, a], 0.014, smokeBar, 12)
    }
  }
}
const smokeBar = M(3, [0.511, 0.518, 0.551], 1.23, 0.261, 0.247)
function ceilingLight(g: Stage, x: number, y: number, z: number, a: number, c: Color = whiteSky, b = 1) {
  g.push(x, y, z, a)
  for (let k of [-1, 1]) g.cyl(k * 0.573, 0.225, 0, 0.012, 0.503, nickel, 11)
  batten(g, 1.536, c, b)
  if (b > 0) {
    g.light(0, -0.159, -0.047, c, b, [0.627, 0.033, 0.111])
    g.glow(0, -0.177, -0.016, c, 0.619, 0.238 * b)
  }
  g.pop()
}
function hung(
  g: Stage,
  x: number,
  y: number,
  z: number,
  angle: number,
  w: number,
  h: number,
  id: number,
  c: Color,
  front = 1,
  second = id
) {
  g.push(x, y, z, angle)
  for (let k of [-1, 1]) {
    g.cyl(k * w * 0.391, 0.56, 0, 0.013, 1.07, nickel, 11)
    g.cyl(k * w * 0.391, h * 0.5 + 0.036, 0, 0.056, 0.064, chestnut, 24, 0.007)
    g.box(k * (w * 0.5 - 0.018), 0, 0, 0.063, h + 0.027, 0.143, brass, 0.011)
  }
  g.box(0, 0, 0, w, h, 0.124, low, 0.023)
  g.box(0, 0, 0, w - 0.053, h - 0.046, 0.142, lamp(c, front * 0.866), 0.028)
  for (let k of [0, 1]) {
    g.push(0, 0, 0, k * PI)
    g.print(0, 0, 0.0721, w - 0.071, h - 0.057, k ? second : id, X, Y, 0.391 + 0.514 * front)
    g.pop()
  }
  if (front > 0.071) g.light(0, -h * 0.58, 0.119, c, 0.404 * front, [0.534, 0.083, 0.145], 0.277)
  g.pop()
}
function passageDoor(g: Stage, x: number, z: number, a: number, width: number, height: number, id: number) {
  g.push(x, 0, z, a)
  const W = width * 0.5,
    H = z > 12 && z < 13 && x < 0 ? 3.42 : 2.737
  g.box(0, (H + height) * 0.5, 0, width + 0.11, height - H, 0.197, wash, 0.012)
  g.box(0, H, 0, width + 0.12, 0.164, 0.243, walnut, 0.017)
  for (let k of [-1, 1]) {
    const X = k * (W - 0.151)
    g.box(k * W, H * 0.5, 0, 0.157, H, 0.23, pine, 0.014)
    g.box(X, H * 0.5, 0, 0.168, H, 0.155, moss, 0.011)
    for (let f of [-1, 1]) {
      g.box(X, 0.246, f * 0.091, 0.174, 0.438, 0.039, nickel, 0.004)
      g.box(X, 1.136, f * 0.102, 0.092, 0.342, 0.061, brass, 0.009)
      g.rod([X, 1.028, f * 0.198], [X, 1.26, f * 0.198], 0.019, ivoryTube, 16)
      for (let y of [1.026, 1.26]) g.rod([X, y, f * 0.111], [X, y, f * 0.211], 0.014, nickel, 11)
    }
    g.block(X, 0, 0.18, 0.22, H)
  }
  signed(g, 0, H + 0.352, 0.132, 1.979, 0.592, id, 0, walnut)
  g.pop()
}
function floorTiles(g: Stage, x: number, z: number, w: number, d: number) {
  g.push(x, 0, z)
  g.plane(0, 0, 0, w, d, slip, X, back)
  for (let i of [-1, 1])
    for (let j of [0, 1]) {
      const a = i * (w * 0.5 - 1.173 + 0.16 * j),
        b = i * (d * 0.5 - 1.173 + 0.16 * j)
      g.box(a, 0.002, 0, j ? 0.023 : 0.086, 0.006, d - 2.325 + 0.32 * j, leafy, 0.001)
      g.box(0, 0.002, b, w - 2.324 + 0.32 * j, 0.006, j ? 0.023 : 0.086, leafy, 0.001)
    }
  for (let k of [-1, 1]) g.box(line * k, 0.003, 0, 0.066, 0.008, d, ochre, 0.001)
  g.pop()
}

// Her old step-through bicycle. A bent spoke, a rear rack, dents in the
// cane basket, an almost unwound elastic strap and one pale child's shoe.
export function bicycle(g: Stage, x: number, z: number, angle: number, waiting = true) {
  g.push(x, 0, z, angle)
  g.block(0, 0, 1.949, 0.535, 1.293)
  const spoke = M(1, 0x9c9b91, 0.242, 0.159, 0.641)
  const shoe = M(17, [1.279, 1.201, 1.179], 0.051, 0.774)
  const frame = M(1, 0x9c3425, 0.211, 0.257, 0.412)
  const cane = M(17, [1.434, 1.103, 0.732], 0.357, 0.844)
  const road = M(8, 0x272725, 0.287, 0.541)
  const R = 0.333,
    back = -0.523,
    front = 0.56
  g.push(0, 0.002, 0, 0, -0.107)
  for (const u of [-1, 1]) {
    let X = u < 0 ? back : front
    g.push(X, R, 0, u < 0 ? 0 : -0.118, half)
    g.ring(0, 0, 0, R - 0.02, 0.019, road, 87, 17)
    g.ring(0, 0, 0, R - 0.034, 0.014, cream, 87, 13)
    g.ring(0, 0, 0, R - 0.047, 0.0125, nickel, 81, 11)
    g.cyl(0, 0, 0, 0.032, 0.13, nickel, 33, 0.007)
    for (let k of [-1, 1]) {
      g.cyl(0, k * 0.069, 0, 0.014, 0.043, gun, 6, 0.002)
      g.cyl(0, k * 0.045, 0, 0.044, 0.01, chrome, 33, 0.002)
      for (let j = 0; j < 14; j++) {
        const a = (TAU * (j + (k + 1) * 0.25)) / 14,
          b = a + (j % 2 ? 0.61 : -0.61)
        g.rod([cos(a) * 0.286, 0.001, sin(a) * 0.286], [cos(b) * 0.038, 0.043 * k, sin(b) * 0.038], 0.00141, spoke, 6)
      }
    }
    for (let q = 0; q < 3; q++)
      g.ring(0, -0.015 + 0.014 * q, 0, 0.357, 0.012, pearlFender, 72, 9, u < 0 ? 3.014 : 2.577, u < 0 ? 0.183 : 0.263)
    if (u < 0) g.push(-0.329, -0.009, -0.14, 0.374).ball(0, 0, 0, 0.024, 0.026, 0.033, orange, 24).pop()
    g.pop()
    for (let k of [-1, 1]) {
      let b: V3 = [X, R, k * 0.069]
      let q: V3 = [X + 0.118 * k * 0.113, 0.327, 0.068 * k]
      g.rod(b, [X + 0.305 * u, 0.528, 0.043 * k], 0.006, chrome, 9)
      g.rod(b, [u < 0 ? -0.226 : 0.384, u < 0 ? 0.71 : 0.827, k * 0.016], 0.013, frame, 14)
      if (u < 0) {
        g.rod(q, [-0.076, 0.282, 0.037 * k], 0.013, frame, 14)
        g.rod(q, [-0.618, 0.748, 0.083 * k], 0.008, nickel, 9)
        g.rod([-0.852, 0.754, 0.107 * k], [-0.293, 0.754, 0.107 * k], 0.009, chrome, 9)
        g.rod(q, [-0.692, 0.006, 0.142 * k], 0.008, rubber, 9)
      }
    }
  }
  for (let j = 0; j < 6; j++) g.rod([-0.85 + j * 0.108, 0.75, -0.11], [-0.85 + j * 0.108, 0.75, 0.11], 0.008, nickel, 10)
  g.tube(
    [
      [-0.076, 0.283, 0],
      [0.131, 0.443, 0],
      [0.293, 0.53, 0],
      [0.368, 0.639, 0],
      [0.424, 0.807, 0]
    ],
    0.027,
    frame,
    19
  )
  g.tube(
    [
      [-0.14, 0.516, 0],
      [0.159, 0.567, 0],
      [0.313, 0.641, 0],
      [0.416, 0.791, 0]
    ],
    0.017,
    frame,
    16
  )
  g.rod([-0.072, 0.278, 0], [-0.223, 0.77, 0], 0.024, frame, 18)
  g.rod([-0.223, 0.719, 0], [-0.253, 0.878, 0], 0.016, chrome, 16)
  g.ball(-0.238, 0.886, 0, 0.139, 0.031, 0.104, walnut, 38, 16)
  g.ball(-0.138, 0.88, 0, 0.098, 0.024, 0.057, walnut, 27, 12)
  g.ball(-0.287, 0.883, 0, 0.087, 0.046, 0.126, walnut, 32, 14)
  for (let k of [-1, 1]) {
    g.cyl(-0.29, 0.832, 0.071 * k, 0.034, 0.064, gun, 14, 0.009)
    for (let i = 0; i < 4; i++) g.ring(-0.29, 0.801 + 0.015 * i, 0.071 * k, 0.032, 0.002, nickel, 21, 7)
  }
  g.push(-0.08, 0.303, 0.061, 0, half)
  g.ring(0, 0, 0, 0.101, 0.008, nickel, 36, 8)
  g.cyl(0, 0.006, 0, 0.086, 0.006, gun, 32)
  g.push(0, 0, 0, -0.064).box(-0.216, 0.002, 0.038, 0.524, 0.029, 0.103, moss, 0.014).pop()
  for (let k of [-1, 1]) {
    g.rod([0, 0.061 * k, 0], [0.121 * k, k * 0.068, 0.063 * k], 0.008, nickel, 11)
    g.box(0.121 * k, 0.106 * k, 0.063 * k, 0.073, 0.114, 0.027, low, 0.006)
  }
  g.pop()
  g.rod([0.436, 0.727, 0], [0.355, 0.986, 0], 0.022, nickel, 18)
  g.tube(
    [
      [0.355, 0.946, 0],
      [0.35, 1.026, 0],
      [0.4, 1.074, 0],
      [0.462, 1.079, 0]
    ],
    0.018,
    nickel,
    18
  )
  for (let k of [-1, 1]) {
    g.tube(
      [
        [0.459, 1.076, 0],
        [0.442, 1.075, 0.086 * k],
        [0.423, 1.061, 0.146 * k],
        [0.388, 1.05, 0.216 * k],
        [0.217, 1.111, 0.273 * k]
      ],
      0.014,
      chrome,
      15
    )
    g.rod([0.324, 1.069, 0.233 * k], [0.206, 1.118, 0.281 * k], 0.023, walnut, 17)
    g.tube(
      [
        [0.334, 1.063, 0.221 * k],
        [0.368, 1.004, 0.269 * k],
        [0.281, 0.993, 0.332 * k]
      ],
      0.007,
      chrome,
      12
    )
    g.tube(
      [
        [0.353, 1.03, 0.232 * k],
        [0.487, 0.996, 0.271 * k],
        [0.508, 0.838, 0.223 * k],
        [0.495, 0.669, 0.076 * k],
        [0.479, 0.602, 0.039 * k]
      ],
      0.005,
      ink,
      7
    )
    g.rod([front, 0.331, k * 0.051], [0.702, 0.75, k * 0.148], 0.007, nickel, 10)
  }
  g.cyl(0.348, 1.086, 0.227, 0.034, 0.017, nickel, 24, 0.006)
  g.ball(0.348, 1.117, 0.227, 0.037, 0.034, 0.037, brass, 25, 15)
  g.cyl(0.351, 1.151, 0.227, 0.005, 0.007, copper, 9)
  // Cloth strap over the front fender.
  g.push(0.698, 0.748, -0.006, -0.113, 0.0, 0.071)
  const cell = (s: number, v: number, k = 0): V3 => [
    (0.129 + 0.051 * v + k) * cos(s) + 0.006 * sin(5 * s + 4 * v),
    v * 0.267,
    (0.178 + 0.063 * v + k) * sin(s) + 0.004 * cos(3 * s + 2 * v)
  ]
  for (let j = 0; j < 38; j++) g.rod(cell((j * TAU) / 38, 0), cell((j * TAU) / 38, 1), 0.0037, cane, 7)
  for (let j = 0; j < 17; j++) {
    const v = j / 16
    g.tube(
      Array.from({ length: 77 }, (_, n) => cell((n * TAU) / 76, v, 0.0033 * cos(n * PI * 0.5 + j * PI))),
      j % 16 === 0 ? 0.007 : 0.0036,
      cane,
      9
    )
  }
  g.push(0, 0, 0.0, 0, 0, 0, [0.13, 0.011, 0.178]).cyl(0, 0, 0, 1, 1, cane, 39).pop()
  g.push(0.017, 0.209, 0.013, 0.44, 0.12, 0.237)
  for (let k of [-1, 1]) g.ball(0.011, 0.023, k * 0.056, 0.078, 0.048, 0.039, shoe, 18)
  g.ball(0, -0.034, 0, 0.12, 0.067, 0.096, thistle, 21, 13)
  g.tube(
    [
      [-0.073, 0.039, -0.012],
      [-0.13, 0.152, 0.071],
      [-0.109, 0.207, 0.039],
      [0.003, 0.209, 0.066],
      [0.084, 0.146, 0.029],
      [0.049, 0.03, 0.005]
    ],
    0.011,
    cane,
    11
  )
  g.pop()
  g.pop()
  g.pop()
  if (waiting) g.item('ringBike', 0.343, 1.116, 0.147, 0.133, 2.113)
  if (waiting) g.item('basketCloth', 0.693, 0.908, -0.127, 0.207, 2.152)
  g.pop()
}
const pearlFender = M(1, 0xc5bda1, 0.381, 0.145, 0.438)
function waiting(g: Stage, x: number, z: number, a: number, n: number) {
  const w = n * 0.573
  g.push(x, 0, z, a)
  g.block(0, -0.066, w + 0.011, 0.657, 0.821)
  for (let j of [-1, 1]) {
    g.rod([-0.5 * w, 0.318, 0.137 * j], [0.5 * w, 0.318, 0.137 * j], 0.026, nickel, 18)
    for (let u of [-1, 1]) {
      const b = (w * 0.5 - 0.219) * u
      g.rod([b, 0.048, j * 0.21], [b, 0.33, j * 0.145], 0.021, smokeBar, 14)
      g.cyl(b, 0.032, j * 0.21, 0.038, 0.046, rubber, 14, 0.008)
    }
  }
  for (let j = 0; j < n; j++) {
    const m = j % 4 === 2 ? M(17, [0.411, 0.278, 0.143], 0.211, 0.449) : cushion
    g.push((j + 0.5 - n / 2) * 0.573, 0, 0).detail(27)
    g.box(0, 0.399, 0, 0.566, 0.111, 0.556, m, 0.051, 5)
    g.push(0, 0.651, -0.283, 0, -0.116)
    g.box(0, 0, 0, 0.569, 0.496, 0.087, m, 0.038, 5)
    for (let k of [-1, 1]) {
      g.rod([k * 0.198, 0.161, -0.04], [k * 0.198, -0.313, -0.04], 0.0174, nickel, 15)
      g.box(k * 0.198, -0.094, -0.058, 0.047, 0.114, 0.016, nickel, 0.004)
      g.ball(k * 0.198, -0.094, -0.068, 0.007, 0.007, 0.007, brass, 12, 6)
    }
    g.pop()
    g.box(0, 0.356, 0, 0.532, 0.032, 0.564, low, 0.015)
    g.tube(
      [
        [-0.201, 0.441, 0.272],
        [-0.237, 0.434, 0.263],
        [-0.276, 0.432, 0.216],
        [-0.277, 0.432, -0.213],
        [-0.238, 0.43, -0.26]
      ],
      0.0027,
      creamCord,
      7
    )
    g.pop()
  }
  g.pop()
}

import { fan } from './post.js'
function chartFolder(g: Mesh, x: number, y: number, z: number, a: number, width = 0.283, id = P.wetDetails, b = 0.0) {
  g.push(x, y, z, a, b)
  g.box(0, 0.008, 0, width + 0.021, 0.017, width / 0.731 + 0.034, moss, 0.004)
  g.box(0, 0.023, 0.003, width, 0.014, width / 0.732, tag, 0.002)
  g.print(0, 0.0306, 0.003, width, width / 0.73, id, X, back, 0.064)
  g.box(0, 0.035, -width * 0.681, 0.131, 0.012, 0.043, chrome, 0.004)
  for (let j of [-1, 1]) g.cyl(j * 0.047, 0.046, -width * 0.681, 0.008, 0.017, brass, 12, 0.003)
  g.pop()
}
function roundPillar(g: Stage, x: number, z: number, h: number, k = 0) {
  g.push(x, 0, z)
  g.cyl(0, h * 0.5, 0, 0.201, h, wash, 54, 0.007)
  g.cyl(0, 0.588, 0, 0.213, 1.173, earl, 54, 0.017)
  for (let [y, r, m] of [
    [0.059, 0.236, asphalt],
    [1.18, 0.229, chestnut],
    [h - 0.144, 0.263, moss],
    [h - 0.05, 0.288, ivoryTube]
  ] as const) {
    g.cyl(0, y, 0, r, 0.124, m, 45, 0.012)
    g.ring(0, y + 0.052, 0, r, 0.009, brass, 51, 8)
  }
  g.block(0, 0, 0.371, 0.371, h)
  if (k) {
    g.push(0, 1.91, 0, k === 1 ? PI : 0)
    g.box(0, 0, 0.221, 0.246, 0.299, 0.07, ivoryTube, 0.012)
    g.box(0, 0, 0.255, 0.213, 0.258, 0.02, low, 0.007)
    g.push(0, 0, 0.266, 0, half)
    g.cyl(0, 0, 0, 0.077, 0.066, orange, 24, 0.009)
    g.cyl(0, 0.044, 0, 0.066, 0.041, lamp(redLight, 1.631), 29, 0.012)
    g.pop()
    g.glow(0, 0, 0.361, redLight, 0.171, 0.571)
    g.light(0, 0, 0.445, redLight, 0.176, 0.051)
    g.pop()
  }
  g.pop()
}
function entrance(g: Stage, home = false) {
  // Interior facing the player. The window is open; halfway through the
  // scene it will be the only source of a human voice in the building.
  g.push(0, 0, 9.449, PI)
  g.box(0, 0.465, 0, 4.551, 0.918, 1.116, moss, 0.051)
  g.box(0, 0.943, 0, 4.863, 0.101, 1.297, pine, 0.042)
  g.box(0, 0.891, 0.556, 4.574, 0.052, 0.151, ivoryTube, 0.019)
  for (let j = -3; j <= 3; j++) {
    g.box(j * 0.627, 0.51, 0.566, 0.55, 0.597, 0.056, earl, 0.006)
    g.box(j * 0.627, 0.51, 0.591, 0.492, 0.543, 0.026, moss, 0.008)
  }
  g.box(0, 0.106, 0.609, 4.689, 0.192, 0.056, low, 0.012)
  g.block(0, -0.074, 4.871, 1.488, 1.063)
  for (let k of [-1, 1]) {
    g.box(2.161 * k, 2.026, 0.009, 0.129, 2.081, 0.162, pine, 0.016)
    g.box(1.814 * k, 1.846, 0.014, 0.663, 1.781, 0.082, earl, 0.007)
    g.box(1.47 * k, 1.817, 0.021, 0.051, 1.699, 0.141, walnut, 0.009)
    for (let h of [1.07, 1.262, 1.501, 2.274, 2.636]) g.box(1.802 * k, h, 0.055, 0.631, 0.043, 0.063, chestnut, 0.007)
    g.box(k * 1.219, 2.159, 0.013, 0.528, 1.123, 0.053, chestnut, 0.007)
    g.plane(k * 1.219, 2.158, 0.044, 0.48, 1.023, M(-1, 0xffda93, 1, 0.14, 0.14, 0.411, 33))
    for (let j of [-1, 1]) g.box(k * 1.217, 2.158 + j * 0.211, 0.064, 0.492, 0.056, 0.031, pine, 0.006)
    g.box(k * 0.991, 2.159, 0.082, 0.051, 1.103, 0.044, walnut, 0.009)
    g.box(0, 2.693 + k * 0.01, 0.128, 4.61, 0.219, 0.256, chestnut, 0.015)
  }
  // Bell is small compared to the sign; the lens is sized to the thumb.
  g.push(0.617, 0.99, 0.369)
  g.cyl(0, 0.023, 0, 0.102, 0.043, low, 47, 0.011)
  g.lathe(
    0,
    0.041,
    0,
    [
      [0.087, 0.0],
      [0.095, 0.007],
      [0.091, 0.043],
      [0.083, 0.054],
      [0.063, 0.072],
      [0.031, 0.084],
      [0, 0.087]
    ],
    brass,
    46
  )
  g.ring(0, 0.057, 0, 0.094, 0.004, chrome, 44)
  g.cyl(0, 0.14, 0, 0.007, 0.05, smokeBar, 22)
  g.cyl(0.0, 0.167, 0, 0.031, 0.016, nickel, 39, 0.007)
  g.item('serviceBell', 0, 0.13, 0, 0.143, 2.12)
  g.pop()
  chartFolder(g, -0.166, 0.993, 0.304, -0.277, 0.347)
  g.item('register', -0.151, 1.041, 0.307, 0.252, 2.091)
  book(g, -0.644, 0.993, 0.237, 0.291, 0.073, 0.379, walnut, 0.041, true)
  g.item('blueFile', -0.654, 1.094, 0.203, 0.224, 2.031)
  g.rod([-0.238, 1.031, 0.499], [-0.121, 1.032, 0.387], 0.007, blue, 10)
  g.tube(
    [
      [0.203, 0.994, 0.313],
      [0.256, 1.008, 0.36],
      [0.257, 1.011, 0.303],
      [0.291, 1.008, 0.27],
      [0.373, 1.025, 0.197]
    ],
    0.004,
    copper,
    6
  )
  plant(g, -1.957, 1.0, 0.321, 0.153, 26, 0.018)
  fan(g, 1.936, 0.995, 0.292, 0.194)
  g.box(0, 3.437, 0.011, 4.648, 1.43, 0.164, wash, 0.021)
  signed(g, 0, 3.021, 0.163, 1.812, 0.531, P.window81, 0, walnut)
  for (let k of [-1, 1]) {
    g.box(2.539 * k, H * 0.5, -0.979, 0.601, H, 2.316, chestnut, 0.037)
    g.block(2.539 * k, -0.96, 0.609, 2.515, H)
    g.box(1.144 * k, 1.374, -2.824, 2.197, 2.748, 0.443, walnut, 0.028)
    g.box(0, 1.022, -3.141, 1.811, 2.029, 0.09, earl, 0.006)
    g.box(1.118 * k, 1.53, -2.539, 2.187, 1.91, 0.107, moss, 0.016)
    // Numbered card drawers, some still hanging open.
    g.push(1.127 * k, 1.499, -2.431).detail(17)
    for (let n = -2; n <= 2; n++)
      for (let m = -3; m <= 3; m++) {
        let a = n * 0.411,
          b = m * 0.217,
          c = n === -2 && m === -1 ? 0.273 : 0.072
        g.box(a, b, c * 0.5, 0.394, 0.208, c + 0.021, pine, 0.006)
        g.box(a, b + 0.023, c + 0.011, 0.126, 0.062, 0.015, brass, 0.004)
        g.box(a, b + 0.023, c + 0.02, 0.101, 0.039, 0.008, paper, 0.002)
        g.ball(a, b - 0.043, c + 0.033, 0.024, 0.019, 0.023, brass, 14, 7)
      }
    g.pop()
  }
  chair(g, -0.137, 0.0, -1.229, 2.78, chestnut, cushion, false)
  ceilingLight(g, 0, 3.357, -1.444, 0, clockLight, 0.366)
  g.light(0.462, 1.757, -0.081, clockLight, 0.513, 0.311)
  g.light(-1.04, 1.843, 0.44, clockLight, 0.307, 0.083)
  g.shaft([0.287, 1.562, -0.668], [-0.441, 0.581, 2.856], 0.123, 1.13, clockLight, 0.029, 0.293)
  g.pop()
}
function hall(g: Stage) {
  floorTiles(g, 0, end * 0.5, 2 * E, end)
  roof(g, 2 * E, end * 0.5, end, H)
  wall(g, 0, end - 0.077, PI, 5.43, H, moss, false)
  for (let k of [-1, 1]) {
    const a = -k * half
    wall(g, E * k, end * 0.5, a, end, H, earl, false)
    grip(g, E * k, 6.39, 0.944, a, 11.312)
    for (let j = 0; j < 3; j++) {
      let z = 2.46 + 4.171 * j
      const brightness = k > 0 ? [0.683, 0.271, 0.921][j] : [0.284, 0.159, 0.173][j]
      glazed(g, k * (E - 0.097), 2.248, z, a, 3.432, 1.731, k > 0 ? whiteSky : 0xdbf1c7, brightness)
      if (k > 0 && j === 1) g.light(k * (E - 1), 1.241, z, 0xff7241, 0.618, 0.238)
    }
    roundPillar(g, 2.756 * k, 6.382, H, k)
    waiting(g, k * 6.897, 3.92, a, 5)
    waiting(g, k * 6.913, 8.482, a, 3)
    g.push(k * 6.746, 0, 6.504, a)
    plant(g, 0, 0, 0, 0.199, 37)
    g.block(0.02, 0, 0.421, 0.491, 1.281)
    g.pop()
    wall(g, 7.354 * k, end - 0.058, PI, 2.751, H)
    passageDoor(g, k * line, 12.761, PI, 3.521, H, k === 1 ? P.pass81 : P.out81)
    g.push(k * 7.21, 0, end - 0.391, PI)
    shipLocker(g, 0.017, 0.0, -0.089, 0.0, 4, k === 1 ? 1 : -1, '', earl)
    g.pop()
    signed(g, 7.283 * k, 2.513, end - 0.394, 2.211, 0.63, k === 1 ? P.dorm81 : P.medicine81, PI, chestnut)
    ceilingLight(g, k * line, H - 0.521, 3.512, half, k > 0 ? whiteSky : 0xa2ebcc, k === 1 ? 0.608 : 0)
    ceilingLight(g, k * line, H - 0.52, 10.528, half, whiteSky, k === 1 ? 0.371 : 0.0)
    ceilingLight(g, k * 6.067, H - 0.523, 7.231, half, whiteSky, 0.0)
    wall(g, k * 5.128, 0.054, 0, 6.997, H, moss, false)
    signed(g, 4.37 * k, 2.751, 0.269, 2.404, 0.611, k === 1 ? P.wardCall : P.chair81, 0, chestnut)
  }
  entrance(g)
  // Only the evening entrance has the lady's bicycle.
  bicycle(g, -2.617, 2.411, 0.479)
  hung(g, 0.0, 3.153, 5.787, PI, 3.461, 0.846, P.health81, 0xffdead, 0.641, P.wait81)
  g.light(-2.103, 1.541, 2.947, 0x89caff, 0.33, 0.283)
  g.light(-3.649, 0.496, 1.68, 0xffbc7a, 0.689, 0.111)
  g.shaft([-2.47, 0.981, 1.291], [-0.987, 0.079, 3.776], 0.069, 0.617, 0xffcf92, 0.033, 0.423)
  g.push(4.021, 0, 0.733)
  desk(g, 0, 0.847, 0.035, 2.527, 0.931, walnut)
  g.push(0.198, 0.86, 0.048, 0.147)
  phone(g)
  g.item('phone', 0.014, 0.137, 0, 0.3, 2.428)
  g.pop()
  deskLamp(g, -0.947, 0.852, -0.113, -0.276, true)
  cassette(g, -0.371, 0.851, 0.199, -0.061)
  g.item('lastTrain', -0.377, 0.891, 0.182, 0.14, 2.271)
  rack(g, 0.841, 0.864, 0.014, 0.511, 0.307, 0.372, 2, moss)
  g.item('outside', 0.857, 1.043, 0.196, 0.229, 2.117)
  g.pop()
  signed(g, 0, 2.972, 0.211, 1.461, 0.404, P.wardCall, 0, moss)
  g.push(-6.252, 0, 0.217)
  signed(g, 0, 1.631, 0.061, 1.008, 1.37, P.sleepless, 0.012, walnut)
  g.item('smallPrint', 0, 1.463, 0.179, 0.511, 2.417)
  g.pop()
  breaker(g, 5.896, 1.217, 11.904, PI, P.porter81, 'wardBreaker', earl)
  g.light(5.794, 1.523, 11.136, redLight, 0.249, 0.068)
  g.pin('oldBike', -2.519, 0.883, 2.297)
  g.pin('toGate', 4.174, 2.381, 12.337)
}

// The vanished ground floor is one continuous space. Service lifts ran in
// cages on either side of the flooded laundry, now exposed by the collapse.
function crosslink(g: Stage) {
  const d = retreat - end,
    z = end + d * 0.5
  g.box(0, 4.672, end + 0.062, E * 2, 1.096, 0.481, pine, 0.029)
  g.box(0, -1.379, end - 0.21, E * 2, 2.74, 0.35, moss, 0.018)
  g.box(0, 0.0, retreat + 0.311, E * 2, 4.449, 0.533, wash, 0.027)
  g.box(0, 1.994, retreat + 0.073, E * 2, 0.688, 0.099, moss, 0.028)
  g.plane(0.0, -1.341, z, 2 * E + 0.369, d + 0.16, pool, X, back)
  g.box(0, -2.444, z, 2 * E, 0.11, d + 0.67, green, 0.006)
  g.push(0, 8.287, z, 0, PI)
    .plane(0, 0, 0, 2 * E, d, smokeBar, X, back)
    .pop()
  for (let j = 0; j <= 6; j++) {
    const Z = end + (d * j) / 6
    g.box(0, 7.864, Z, E * 2, 0.184, 0.128, low, 0.021)
    g.box(0, 7.661, Z, E * 2, 0.092, 0.16, earl, 0.021)
    for (let s of [-1, 1]) {
      g.box(8.553 * s, 2.92, Z, 0.247, 10.574, 0.271, smokeBar, 0.028)
      g.beam([7.514 * s, 7.897, Z], [8.51 * s, 6.031, Z], 0.134, 0.154, smokeBar, 0.008)
      g.beam([2.493 * s, 7.831, Z], [2.71 * s, 6.839, Z], 0.09, 0.128, copper, 0.014)
      g.box(2.661 * s, 2.218, Z, 0.133, 9.746, 0.172, earl, 0.018)
      g.box(2.661 * s, 2.489, Z, 0.213, 0.376, 0.214, chestnut, 0.027)
      g.box(2.661 * s, 2.494, Z, 0.221, 0.199, 0.227, ivoryTube, 0.027)
      if (j > 0 && j < 6 && j % 2) {
        const c = s > 0 ? whiteSky : clockLight
        g.light(2.471 * s, 3.319, Z - 0.239, c, 1.346, 0.249)
        g.glow(2.471 * s, 3.297, Z - 0.237, c, 0.459, 0.22)
        g.push(2.389 * s, 3.195, Z, 0, 0, half).detail(11)
        batten(g, 1.482, c, 1)
        g.pop()
      }
    }
  }
  for (let k of [-1, 1]) {
    const a = -k * half
    g.box(k * 8.781, 2.81, z, 0.158, 11.283, d + 0.14, smokeBar, 0.021)
    for (let n = 0; n < 4; n++) {
      const b = end + (d * (n + 0.5)) / 4
      glazed(g, k * 8.582, 4.59, b, a, 4.531, 5.746, 0x9ccee6, n % 3 ? 0.674 : 0.164, true)
      for (let j = 0; j < 3; j++) {
        let i = 1.8 + k * 0.12
        g.rod([k * 8.238, i + 0.71 * j, b - 2.517], [k * 8.238, i + 0.71 * j, b + 2.518], 0.064, copper, 17)
      }
      if ((k < 0 && n % 2 === 1) || (k > 0 && n === 1)) {
        g.light(k * 7.28, 4.178, b, whiteSky, 5.41, [0.158, 1.381, 1.673])
        g.shaft([7.37 * k, 4.64, b], [0.48 * k, -1.071, b - 2.375], 1.258, 2.893, whiteSky, 0.043, 0.377)
      }
      g.box(k * 7.988, 2.166, b, 0.137, 8.764, 0.211, moss, 0.019)
      g.box(k * 7.98, 2.38, b, 0.227, 0.481, 0.278, ochre, 0.023)
      for (let i of [-1, 1]) {
        g.push(k * 7.109, 4.133, b + i * 1.615, k * half).detail(10)
        g.beam([0, 2.988, 0.36], [0, -0.321, -1.194], 0.108, 0.093, low, 0.012)
        g.beam([0, -0.319, 0.36], [0, 2.989, -1.194], 0.126, 0.12, ivoryTube, 0.012)
        g.pop()
      }
    }
    g.box(2.461 * k, 6.86, z, 0.431, 0.528, d + 0.223, earl, 0.026)
    for (let y of [1.371, 2.938]) {
      g.rod([1.893 * k, y, end], [1.893 * k, y, retreat], 0.093, smokeBar, 21)
      g.rod([2.147 * k, y + 0.071, end], [2.147 * k, y + 0.071, retreat], 0.049, copper, 14)
    }
    // Chain guides do not travel with the car; these catch the warning lamp.
    const X = k * line,
      Z = k === 1 ? 16.783 : 28.827
    for (let j of [-1, 1])
      for (let f of [-1, 1]) {
        const x = X + 1.367 * j,
          q = Z + 1.638 * f
        g.cyl(x, 2.629, q, 0.029, 10.746, chrome, 19)
        g.cyl(x + j * 0.18, 2.629, q, 0.049, 10.746, chestnut, 19)
        g.cyl(x + j * 0.18, 3.942, q, 0.061, 0.227, cream, 19)
        g.box(x, 5.686 + k * 0.42, q, 0.267, 0.404, 0.264, leafy, 0.02)
        g.box(x, 5.711 + k * 0.42, q, 0.269, 0.071, 0.269, brass, 0.009)
      }
    g.box(X, 5.771, Z, 3.31, 0.307, 3.786, smokeBar, 0.031)
    g.box(X, 5.527, Z, 3.26, 0.207, 3.75, moss, 0.024)
    ceilingLight(g, X, 5.329, Z, 0, k < 0 ? 0xff7362 : whiteSky, 1.159)
    const q = k > 0 ? P.warning81 : P.porter81
    signed(g, X, 5.689, Z - 1.933 * k, 2.137, 0.623, q, k > 0 ? PI : 0, oxidized)
    for (let j of [-1, 1]) g.box(X + 1.571 * j, 2.4, retreat + 0.074, 0.176, 5.09, 0.202, chestnut, 0.028)
    if (k > 0) {
      g.box(X, 0.682, retreat - 0.091, 2.866, 0.206, 0.099, pine, 0.021)
      g.box(X, 1.938, retreat - 0.043, 2.982, 0.186, 0.089, ochre, 0.021)
      for (let j of [-1, 1]) {
        rails(g, X + j * 1.629, 0.385, 22.771, 5.883, j * half, 0.996, 'rail', earl)
        rails(g, X + j * 1.577, 0.922, 29.086, 3.337, j * half, 0.961, 'rail', earl)
      }
      for (let [x, y, z] of [
        [X, 0.385, 20.727],
        [X, 0.385, 24.757],
        [X, 0.922, 29.792]
      ])
        arrow(g, x, y, z, PI, 0.69)
      edge(g, X, 0.385, 25.716, 3.231, 0)
      edge(g, X, 0.922, 30.833, 3.118, 0)
    } else {
      for (let j of [-1, 1]) rails(g, X + j * 1.567, 0.226, 17.791, 3.681, j * half, 0.931, 'rail', white)
      arrow(g, X, 0.226, 16.716, 0, 0.721)
      hung(g, X, 3.833, 18.167, 0, 2.467, 0.698, P.out81, 0xd9fff3, 0.92)
      g.light(X, 2.971, 16.783, 0xb4ebe3, 0.561, 0.486)
    }
  }
  // The old hoist has one crossbar left. Its radius is the same as the one
  // the runner grips. The lower portion moves as the player swings.
  g.box(-line, 8.316, 23.367, 4.621, 0.284, 0.261, ochre, 0.029)
  for (let k of [-1, 1]) g.rod([-line + k * 1.916, 4.993, 23.367], [-line + k * 1.916, 8.34, 23.367], 0.041, chrome, 13)
  // Tall industrial washers and overhead steam feed in the drowned centre.
  for (let i = 0; i < 5; i++) {
    const a = 15.613 + 3.524 * i
    g.push(0.067, -1.937, a, i % 2 === 0 ? half : -half)
    g.box(0, 0.988, 0.0, 2.288, 1.937, 3.218, moss, 0.164, 4)
    g.box(0, 1.784, 0.0, 2.193, 0.381, 3.228, earl, 0.068)
    g.push(0, 1.023, 1.612, 0, half)
    g.cyl(0, 0, 0, 0.691, 0.211, low, 54, 0.051)
    g.ring(0, 0.141, 0, 0.602, 0.063, nickel, 66, 14)
    g.cyl(0, 0.109, 0, 0.554, 0.083, greenGlass, 65, 0.033)
    g.pop()
    g.box(0, 2.026, 0, 2.369, 0.096, 3.371, ivoryTube, 0.024)
    g.pop()
    if (i % 2 === 0) {
      cage(g, 0.252, 6.279, a, 0xffbd68, 1.38, 1.41)
      g.rod([0.251, 6.431, a], [0.251, 7.812, a], 0.019, chrome, 14)
      chain(g, 1.011, 7.614, a, 5.922, 0.034, oxide)
    }
  }
}
const oxidized = M(2, [0.732, 0.483, 0.23], 1.729, 0.284, 0.177)
// The wards are long enough to make a run for the shutters. Seen end-on,
// the beds should read from the number boards and the knuckled enamel frame.
const redTin = M(1, 0x962721, 0.342, 0.247, 0.261)
const bleached = M(1, 0xf1efdc, 0.367, 0.314, 0.18)
const pad = M(17, [1.284, 1.241, 1.104], 0.418, 0.757, 0, 0, 17)
const bedNos = [P.bed40, P.bed41, P.bed42, P.bed43]
function runner(g: Mesh, x: number, z: number, a: number) {
  g.push(x, 0, z, a).detail(8)
  g.cyl(0, 0.184, 0, 0.023, 0.096, chrome, 14)
  g.cyl(0, 0.15, 0, 0.036, 0.026, low, 15, 0.006)
  g.push(-0.038, 0.071, 0.002, 0, half)
  g.cyl(0, 0, 0, 0.072, 0.052, rubber, 23, 0.019)
  g.cyl(0, 0, 0, 0.051, 0.057, nickel, 21, 0.008)
  g.cyl(0, 0, 0, 0.027, 0.066, low, 17, 0.006)
  for (const k of [-1, 1]) {
    g.beam([0, k * 0.037, 0], [0.038, k * 0.033, -0.072], 0.021, 0.018, nickel, 0.004)
    g.cyl(0, k * 0.042, 0, 0.016, 0.011, brass, 10, 0.003)
  }
  g.pop().pop()
}
function cot(g: Stage, x: number, z: number, a: number, i: number) {
  g.push(x, 0, z, a)
  g.block(0, 0, 2.263, 1.046, 1.003)
  g.box(0, 0.408, 0, 2.149, 0.16, 0.929, smokeBar, 0.03)
  g.box(-0.27, 0.307, 0.063, 1.448, 0.078, 0.451, earl, 0.025)
  g.box(0.0, 0.54, 0.0, 2.085, 0.158, 0.907, pad, 0.067, 5)
  for (let k of [-1, 1]) {
    const X = k * 1.061,
      H = k === -1 ? 1.179 : 1.053
    g.rod([-0.829, 0.299, k * 0.32], [0.82, 0.299, k * 0.32], 0.017, pine, 12)
    g.rod([-1.067, 0.376, k * 0.456], [1.067, 0.376, k * 0.456], 0.028, nickel, 17)
    g.push(X, 0, 0)
    for (let r of [-1, 1]) {
      runner(g, 0, 0.465 * r, i * 2.73 + k * r)
      g.cyl(0, 0.241, 0.465 * r, 0.034, 0.083, low, 20, 0.012)
      g.cyl(0, 0.256, 0.465 * r, 0.036, 0.041, white, 21, 0.011)
      g.cyl(0, 0.459, 0.465 * r, 0.038, 0.172, moss, 22, 0.008)
      g.cyl(0, 0.481, 0.465 * r, 0.039, 0.041, bleached, 19, 0.009)
      g.rod([0.001, 0.248, 0.465 * r], [-0.277 * k, 0.404, 0.448 * r], 0.021, white, 14)
    }
    g.tube(
      [
        [0, 0.255, -0.465],
        [0, H - 0.096, -0.465],
        ...Array.from({ length: 9 }, (_, j): V3 => [
          0,
          H - 0.091 + 0.091 * sin((half * j) / 8),
          -0.374 - 0.091 * cos((half * j) / 8)
        ]),
        ...Array.from({ length: 9 }, (_, j): V3 => [
          0,
          H - 0.091 + 0.091 * cos((half * j) / 8),
          0.374 + 0.091 * sin((half * j) / 8)
        ]),
        [0, 0.257, 0.465]
      ],
      0.026,
      white,
      21
    )
    g.rod([0, 0.491, -0.465], [0, 0.491, 0.465], 0.023, bleached, 16)
    g.rod([0, H - 0.133, -0.465], [0, H - 0.133, 0.465], 0.017, white, 16)
    for (let j = -3; j <= 3; j++) {
      g.cyl(0.0, 0.5 * (H + 0.355), 0.119 * j, 0.012, H - 0.625, white, 14)
      g.cyl(0, H - 0.157, 0.119 * j, 0.017, 0.023, brass, 14)
    }
    if (k === 1) {
      g.box(0.034, 0.814, 0, 0.043, 0.328, 0.723, earl, 0.021)
      signed(g, 0.071, 0.822, 0, 0.331, 0.203, bedNos[i], half, chestnut)
      for (let side of [-1, 1]) {
        g.push(0, 0, side * 0.272)
        g.tube(
          [
            [0.047, 0.911, 0],
            [0.047, 1.032, 0.0],
            [0.033, 1.082, 0],
            [0.013, 1.097, 0],
            [-0.021, 1.094, 0.0],
            [-0.044, 1.069, 0],
            [-0.044, 1.009, 0]
          ],
          0.0085,
          nickel,
          14
        )
        g.ball(0.063, 0.876, 0, 0.006, 0.013, 0.013, brass, 10)
        g.pop()
      }
      g.item('crib' + (40 + i), 0.108, 0.813, 0, 0.271, 2.199)
    }
    g.pop()
    if ((k === 1 && i === 1) || (k < 0 && i === 2)) continue
    g.push(-0.183, 0, 0.482 * k)
    g.rod([-0.816, 0.769, 0], [0.72, 0.769, 0.0], 0.018, white, 13)
    g.rod([-0.843, 0.928, 0], [0.689, 0.928, 0], 0.021, bleached, 15)
    for (const x of [-0.813, -0.066, 0.671]) {
      g.cyl(x, 0.693, 0, 0.013, 0.48, chrome, 14)
      g.cyl(x, 0.527, 0, 0.018, 0.209, nickel, 14)
      g.cyl(x, 0.636, 0, 0.022, 0.017, brass, 15)
      g.ball(x, 0.927, 0, 0.026, 0.023, 0.023, white, 11)
    }
    g.pop()
  }
  g.push(0, 0.62, 0)
  pillow(g, -0.784, 0.097, 0, 0.047, i === 3 ? 0.052 : 0.016)
  blanket(g, i === 3 ? 14 : 6 + i, 0, 0.72)
  g.pop()
  g.pop()
}
function drip(g: Stage, x: number, z: number, a: number) {
  g.push(x, 0, z, a).detail(15)
  g.block(0, 0, 0.415, 0.418, 1.93)
  for (let j = 0; j < 4; j++) {
    g.push(0, 0, 0, j * half)
    g.rod([0, 0.211, 0], [0.233, 0.153, 0], 0.018, nickel, 12)
    g.push(0.227, 0.0, 0, 0, 0, 0, [0.711, 0.758, 0.711])
    runner(g, 0, 0, 0)
    g.pop()
    g.pop()
  }
  g.cyl(0, 0.747, 0, 0.022, 1.116, white, 21)
  g.cyl(0, 1.364, 0, 0.033, 0.193, smokeBar, 19, 0.008)
  g.cyl(0, 1.774, 0, 0.013, 0.921, nickel, 14)
  for (let k of [-1, 1])
    g.tube(
      [
        [0, 2.202, 0],
        [0.146 * k, 2.202, 0],
        [0.169 * k, 2.184, 0],
        [0.178 * k, 2.131, 0],
        [0.194 * k, 2.115, 0],
        [0.211 * k, 2.129, 0],
        [0.212 * k, 2.157, 0]
      ],
      0.0067,
      chrome,
      14
    )
  g.ball(0, 2.237, 0, 0.022, 0.021, 0.021, low, 11)
  for (let k of [-1, 1]) g.rod([-0.187, 2.129, 0], [-0.186, 2.048, 0.042 * k], 0.003, brass, 7)
  g.push(-0.187, 1.917, 0)
  g.lathe(
    0,
    0,
    0,
    [
      [0.018, -0.13],
      [0.021, -0.111],
      [0.034, -0.093],
      [0.049, -0.069],
      [0.055, -0.031],
      [0.055, 0.081],
      [0.052, 0.108],
      [0.037, 0.118],
      [0.002, 0.117]
    ],
    greenGlass,
    37
  )
  g.cyl(0, 0.017, 0, 0.056, 0.071, paper, 37, 0.004)
  g.cyl(0, -0.128, 0, 0.022, 0.023, nickel, 25, 0.006)
  g.cyl(0, -0.173, 0, 0.011, 0.054, bleached, 17, 0.003)
  g.pop()
  g.tube(
    [
      [-0.187, 1.724, 0.0],
      [-0.186, 1.667, 0.0],
      [-0.151, 1.342, 0.037],
      [-0.18, 1.111, 0.104],
      [-0.213, 0.992, 0.148],
      [-0.249, 0.941, 0.179],
      [-0.313, 0.919, 0.191],
      [-0.452, 0.974, 0.217],
      [-0.663, 0.986, 0.248],
      [-0.757, 0.769, 0.227],
      [-0.74, 0.522, 0.225],
      [-0.808, 0.405, 0.253]
    ],
    0.0046,
    creamCord,
    10
  )
  g.pop()
}
function wristlet(g: Mesh, x: number, y: number, z: number, a: number, c: Material, n: number, d = 0.137) {
  g.push(x, y, z, a).detail(21)
  g.box(0, 0, 0, d, 0.004, 0.026, c, 0.0019)
  g.box(0, 0.003, 0, 0.073, 0.005, 0.038, white, 0.002)
  g.print(0, 0.0059, 0, 0.052, 0.032, bedNos[n], X, back, 0.419)
  g.cyl(-0.054, 0.003, 0, 0.006, 0.005, nickel, 14, 0.0008)
  for (let i = 0; i < 4; i++) g.cyl(0.046 + i * 0.008, 0.0022, 0, 0.0019, 0.0007, low, 9)
  g.pop()
}
function switchRail(g: Stage, x: number, y: number, z: number, a: number) {
  g.push(x, y, z, a)
  g.box(0, 0, -0.058, 1.37, 0.659, 0.163, chestnut, 0.043)
  g.box(0, 0, 0.037, 1.332, 0.61, 0.067, earl, 0.029)
  g.box(0, 0.0, 0.075, 1.266, 0.553, 0.022, low, 0.008)
  for (let i = 0; i < 4; i++) {
    const dx = (i - 1.5) * 0.302
    g.push(dx, 0.099, 0.098)
    g.box(0, -0.106, 0, 0.293, 0.532, 0.019, white, 0.008)
    g.box(0, 0.051, 0.017, 0.263, 0.176, 0.014, chestnut, 0.008)
    g.print(0, 0.051, 0.027, 0.242, 0.15, bedNos[i], X, Y, 0.426)
    const hot = i > 1
    for (let j of [-1, 1]) {
      g.push(0.066 * j, -0.142, 0.013, 0, half)
      g.cyl(0, 0, 0, 0.042, 0.039, brass, 21, 0.011)
      g.cyl(0, 0.018, 0, 0.032, 0.037, low, 25, 0.005)
      g.cyl(0, 0.041, 0, 0.03, 0.027, hot && j === 1 ? lamp(0xff6538, 1.037) : greenGlass, 29, 0.011)
      g.pop()
    }
    if (hot) g.glow(0.066, -0.142, 0.078, redLight, 0.104, 0.22)
    g.rod([0, -0.269, 0.013], [0, -0.291, 0.074], 0.012, nickel, 14)
    g.ball(0, -0.291, 0.074, 0.019, 0.019, 0.019, redTin, 14)
    g.pop()
  }
  g.pop()
}
function nurses(g: Stage) {
  // A recessed window with a brass gallery, a low rail for the children
  // and two vacant seats. The clerk's job is possible from either side.
  g.push(0, 0, 57.581, PI)
  for (let k of [-1, 1]) {
    g.push(k * 2.836, 0, -1.435, k * half)
    g.box(0, 1.082, 0, 3.691, 2.164, 0.175, chestnut, 0.017)
    g.box(0, 1.939, 0, 3.522, 1.779, 0.181, moss, 0.021)
    g.box(0, 0.033, 0, 3.728, 0.065, 0.216, low, 0.011)
    g.box(0, 1.153, 0, 3.746, 0.042, 0.249, pine, 0.012)
    g.box(0, 3.774, 0, 3.68, 1.524, 0.178, wash, 0.023)
    g.block(0.0, 0, 3.806, 0.185, 4.311)
    glazed(g, 0, 2.112, 0.183, 0, 3.429, 1.701, k < 0 ? 0xffce91 : 0x8bb1ce, k < 0 ? 0.54 : 0.134)
    g.pop()
    g.box(2.721 * k, 2.159, 0.229, 0.239, 4.382, 0.267, pine, 0.027)
    g.box(k * 2.328, 1.939, 0.221, 0.604, 1.878, 0.114, slip, 0.024)
    chair(g, 1.46 * k, 0, -0.919, k * 0.49, walnut, cushion)
    chair(g, 4.351 * k, 0, 0.183, k * 2.664, earl, cushion)
    g.box(2.531 * k, 2.812, 0.473, 0.73, 0.396, 0.219, chestnut, 0.027)
    g.push(2.531 * k, 0.0, 0.62)
    g.block(0, 0.07, 0.593, 0.613, 1.227)
    g.lathe(
      0,
      0,
      0,
      [
        [0.202, 0],
        [0.244, 0.031],
        [0.26, 0.129],
        [0.281, 0.488],
        [0.279, 0.517]
      ],
      earl,
      28
    )
    plant(g, 0, 0.467, 0, 0.261, 28, 0.078)
    g.pop()
  }
  g.box(0, 3.586, 0.187, 5.442, 1.719, 0.316, wash, 0.016)
  g.box(0, 2.741, 0.261, 5.621, 0.193, 0.461, pine, 0.024)
  hung(g, 0, 3.318, 1.354, 0, 2.776, 0.774, P.desk81, 0xffe7c1, 0.88)
  g.box(0.0, 0.466, 0.22, 5.326, 0.921, 0.596, chestnut, 0.023)
  g.block(0, 0.174, 5.438, 0.921, 1.01)
  g.box(0.0, 0.064, 0.522, 5.31, 0.111, 0.088, low, 0.019)
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 0.743
    g.box(x, 0.497, 0.526, 0.713, 0.708, 0.064, pine, 0.021)
    g.box(x, 0.491, 0.561, 0.613, 0.614, 0.036, chestnut, 0.021)
    if (i % 2 === 1) g.cyl(x, 0.471, 0.721, 0.024, 0.528, chrome, 19, 0.007)
  }
  g.rod([-2.618, 0.252, 0.722], [2.618, 0.252, 0.722], 0.026, brass, 20)
  g.box(0, 0.928, 0.217, 5.338, 0.072, 0.956, pine, 0.022)
  g.box(0, 0.948, 0.209, 5.337, 0.043, 0.943, marble, 0.016)
  g.box(0.0, 1.01, 0.665, 5.293, 0.091, 0.04, chestnut, 0.009)
  g.box(0.0, 0.966, 0.714, 5.298, 0.037, 0.064, brass, 0.006)
  // Intercom, receiver, and two white flags still up on the call panel.
  g.push(1.151, 0.971, 0.359, -0.237)
  phone(g, true, false, false, earl)
  g.item('nurseCall', 0.0, 0.156, 0.012, 0.192, 2.432)
  g.pop()
  deskLamp(g, -0.81, 0.97, -0.048, 0.61)
  plant(g, -2.297, 0.971, 0.466, 0.119, 22, 0.019)
  g.push(0.067, 0.974, 0.297, 0.03)
  g.box(0, 0.022, 0, 0.947, 0.026, 0.554, moss, 0.013)
  g.box(0, 0.041, 0, 0.91, 0.021, 0.511, low, 0.009)
  g.box(0.0, 0.052, 0.0, 0.873, 0.013, 0.464, earl, 0.005)
  for (let k of [-1, 1]) {
    g.box(0.462 * k, 0.045, 0, 0.033, 0.072, 0.552, nickel, 0.013)
    g.box(0.0, 0.045, 0.258 * k, 0.92, 0.068, 0.023, nickel, 0.009)
    for (let j of [-1, 1])
      wristlet(
        g,
        k * 0.157,
        0.063,
        j * 0.071,
        0.122 * j + 0.07 * k,
        k > 0 ? redTin : cushion,
        (k > 0 ? 2 : 0) + (j > 0 ? 1 : 0),
        0.202
      )
  }
  g.item('bands', 0, 0.091, 0.0, 0.331, 2.468)
  g.pop()
  chartFolder(g, -1.461, 0.977, 0.314, 0.07, 0.328)
  g.item('pinkFile', -1.442, 1.048, 0.329, 0.252, 2.246)
  mug(g, 1.776, 0.971, 0.25, 0.054, earl)
  book(g, 2.199, 0.971, 0.421, 0.391, 0.076, 0.246, chestnut, -0.052, true)
  g.item('roundBook', 2.202, 1.039, 0.507, 0.278, 2.3)
  g.box(0, 1.891, -3.021, 5.758, 3.799, 0.396, moss, 0.018)
  switchRail(g, 0, 1.81, -2.678, 0)
  signed(g, 0, 2.411, -2.731, 1.191, 0.363, P.switch81, 0, pine)
  for (let k of [-1, 1]) {
    g.box(1.843 * k, 1.131, -2.412, 1.72, 2.239, 0.48, walnut, 0.034)
    g.box(1.843 * k, 1.512, -2.198, 1.593, 1.235, 0.079, asphalt, 0.016)
    for (let i = 0; i < 4; i++) g.box(1.843 * k, 0.908 + i * 0.362, -2.146, 1.717, 0.044, 0.127, pine, 0.009)
    for (let i = 0; i < 9; i++) {
      const x = 1.843 * k - 0.693 + 0.112 * i
      g.box(x, 1.431, -2.079, 0.106, 0.299, 0.216, i % 4 ? earl : gloss, 0.009)
      g.box(x, 1.478, -1.966, 0.072, 0.083, 0.011, paper, 0.003)
    }
  }
  g.light(0, 1.834, -0.871, clockLight, 0.639, [1.559, 0.417, 0.617])
  g.light(0.375, 1.734, -2.132, redLight, 0.38, 0.17)
  g.pin('idLight', 0.07, 1.114, 0.298)
  g.pop()
}
function branch(g: Stage) {
  const T = 4.516,
    z = (length + retreat) * 0.5,
    d = length - retreat
  g.push(0, loft, 0)
  g.box(0, 4.9, 32.948, E * 2 + 0.24, 1.133, 0.42, wash, 0.041)
  g.box(0, 5.378, 32.914, E * 2 + 0.24, 0.18, 0.468, chestnut, 0.023)
  g.push(0, 0, z)
  boarding(g, E * 2, d, 837, 94)
  g.pop()
  roof(g, E * 2, z, d, T)
  wall(g, 0, 32.693, PI, 5.182, T)
  wall(g, 0, length - 0.119, PI, 2 * E, T)
  // A T-shaped nursing core. The transept permits a look straight down
  // all four rows of beds, before the player steps behind their curtains.
  wall(g, 0, 51.375, 0, 5.09, T, earl)
  grip(g, 0, 51.383, 0.964, 0, 4.991)
  glazed(g, 0.0, 2.346, 51.557, 0, 4.45, 1.751, 0xffd391, 0.482)
  signed(g, 0.0, 3.748, 51.513, 2.113, 0.577, P.pin81, 0, walnut)
  g.box(0, 2.088, 41.917, 4.89, 4.352, 18.662, chestnut, 0.029)
  for (let k of [-1, 1]) {
    const y = -k * half,
      X = line * k,
      W = E - (line + 1.841),
      far = E - W * 0.5
    wall(g, k * E, z, y, d, T, earl)
    wall(g, far * k, 32.696, PI, W, T)
    wall(g, far * k, 32.887, 0, W, T)
    wall(g, k * 2.524, 42.045, -y, 18.622, T, moss)
    grip(g, k * 2.531, 42.167, 0.917, -y, 17.815)
    passageDoor(g, X, 32.831, PI, 3.711, T, k > 0 ? P.patient81 : P.porter81)
    signed(g, X, 3.196, 32.963, 1.959, 0.584, k > 0 ? P.dorm81 : P.out81, 0, walnut)
    glazed(g, far * k, 2.374, 32.544, PI, W - 0.368, 2.084, 0xffdec4, k > 0 ? 0.938 : 0.157)
    g.box(6.425 * k, 2.195, 32.738, 0.146, 4.41, 0.33, chestnut, 0.023)
    g.box(6.4 * k, 2.685, 32.519, 0.39, 0.517, 0.133, moss, 0.022)
    for (let j = 0; j < 4; j++) g.box(6.397 * k, 2.596 + 0.052 * j, 32.441, 0.286, 0.022, 0.059, nickel, 0.004)
    bulb(g, 6.388 * k, 2.8, 32.422, 0.104, k > 0 ? 0xacecb8 : redLight, 1.661)
    g.glow(6.388 * k, 2.801, 32.305, k > 0 ? 0xacecb8 : redLight, 0.493, 0.382)
    g.light(X, loft * 0.411, 32.217, k > 0 ? 0xffc58d : whiteSky, 0.933, [1.197, 0.619, 0.488])
    g.light(X, 2.751, 31.942, k > 0 ? 0xffe2b4 : redLight, 0.541, [0.709, 0.292, 0.13])
    for (let j = 0; j < 6; j++) {
      const q = 35.217 + 4.64 * j
      const L = (j === 3 && k > 0) || (j === 1 && k < 0) || (j === 5 && k < 0)
      glazed(g, k * (E - 0.188), 2.586, q, y, 4.315, 2.309, 0xb1dcfe, L ? 1.226 : 0.394, j % 2 === 1)
      for (let s of [-1, 1]) g.box(k * 8.507, 2.13, q + 2.283 * s, 0.231, 4.28, 0.147, chestnut, 0.021)
      if (L) {
        g.light(k * 6.773, 2.63, q, whiteSky, 3.722, [0.412, 0.491, 1.059])
        g.shaft([8.128 * k, 2.93, q], [1.883 * k, -0.516, q - 1.227 * k], 0.856, 1.77, whiteSky, 0.063, 0.214)
      }
      if (j === 4) continue
      const h = j === 5 ? clockLight : j % 2 === 0 ? 0x9fc6c0 : whiteSky
      ceilingLight(g, X, 4.037, q, half, h, j === 2 || j === 5 ? 0.915 : j === 0 && k === 1 ? 0.851 : 0)
      if (j < 4) {
        g.push(k * 2.536, 0, q, -y)
        g.box(0, 2.127, 0.067, 3.37, 1.531, 0.123, chestnut, 0.019)
        g.box(0, 2.117, 0.129, 3.251, 1.437, 0.072, earl, 0.012)
        if (j === 0 || j === 3) {
          glazed(g, 0, 2.128, 0.31, 0, 3.172, 1.378, k === 1 ? 0xe6c39a : 0xb7d2cb, j === 0 ? 0.538 : 0.138)
        } else {
          for (let s of [-1, 1]) {
            g.box(s * 0.783, 2.124, 0.168, 1.557, 1.371, 0.087, high, 0.006)
            for (let a of [0, 1, 2]) g.box(s * 0.783, 2.385 + a * 0.107, 0.221, 1.371, 0.062, 0.066, moss, 0.007)
            g.box(s * 0.103, 1.738, 0.233, 0.068, 0.263, 0.097, brass, 0.011)
          }
          if (j === 2) signed(g, 0, 2.008, 0.251, 1.714, 0.536, k < 0 ? P.switch81 : P.keys81, 0, chestnut)
        }
        g.pop()
        g.box(2.518 * k, 2.216, q + 2.261, 0.319, 4.447, 0.204, pine, 0.024)
      }
    }
    hung(
      g,
      X,
      3.351,
      k === 1 ? 45.834 : 47.783,
      PI,
      2.303,
      0.644,
      k === 1 ? P.mast81 : P.line81,
      k === 1 ? 0xffdaa1 : 0x92ead2,
      k === 1 ? 0.756 : 0.261,
      k === 1 ? P.patient81 : P.out81
    )
    if (k > 0) {
      g.light(X, 1.771, 49.099, clockLight, 0.57, [0.7, 1.26, 0.645])
      plant(g, 3.22, 0, 50.773, 0.261, 29, 0.081)
      g.block(3.22, 50.773, 0.631, 0.68, 0.953)
    } else {
      g.light(X, 1.939, 41.478, redLight, 0.659, 0.296)
      signed(g, X, 2.386, 41.132, 1.583, 0.443, P.dorm81, 0, low)
      arrow(g, X, 0.019, 43.086, 0, 0.747)
      g.box(-6.437, 1.611, 40.87, 0.253, 3.228, 0.261, earl, 0.031)
      g.block(-6.437, 40.87, 0.27, 0.277, 3.537)
    }
    g.push(6.916 * k, 0, 57.286, PI)
    signed(g, 0.0, 2.696, -3.538, 1.928, 0.519, k > 0 ? P.chair81 : P.behind81, 0, chestnut)
    waiting(g, 0, -2.513, 0, 3)
    g.pop()
    const x = k * 7.131
    for (let i = 0; i < 4; i++) {
      const Z = 36.781 + 4.149 * i
      g.push(x, 0, Z, 0)
      g.rod([-1.413, 2.477, -1.312], [1.413, 2.477, -1.312], 0.016, nickel, 13)
      for (let side of [-1, 1]) {
        g.cyl(side * 1.329, 3.466, -1.312, 0.014, 2.013, chrome, 12)
        g.cyl(side * 1.329, 2.51, -1.312, 0.024, 0.127, pine, 16)
      }
      if (i !== 2 || k === 1)
        privacy(
          g,
          -0.169 * k,
          1.408,
          -1.312,
          i === 0 ? 1.787 : 2.317,
          2.056,
          (i + k) % 2 ? thistle : silk,
          23.098 * k + i,
          i !== 1,
          1
        )
      g.pop()
      const index = k === 1 ? i : 3 - i
      // One side has shrouded slings. The opposite side still has number cards.
      if (k > 0) {
        cot(g, x, Z, PI + 0.063 * sin(i * 6.792) - 0.006 * i, index)
        if (i === 1 || i === 3) drip(g, x - 0.219, Z + 0.813, half - 0.312)
        if (i === 3) {
          g.push(x - 1.117, 0.0, Z + 0.883, -0.417)
          stool(g)
          g.item('tinyBell', 0.0, 0.257, 0.019, 0.22, 2.362)
          g.pop()
        }
      } else {
        g.push(x, 0, Z, 0.03 * sin(i))
        g.rod([-1.379, 2.469, 1.17], [1.379, 2.469, 1.17], 0.021, ivoryTube, 18)
        for (let s of [-1, 1]) g.rod([1.367 * s, 2.462, -1.32], [1.367 * s, 2.462, 1.174], 0.017, nickel, 14)
        g.push(1.374, 0, -0.093, half)
        privacy(g, 0.0, 1.406, 0.0, 2.45, 2.063, i % 2 ? thistle : silk, 3.486 + i, i === 2 || i === 0, 1)
        g.pop()
        if (i % 2 === 1) privacy(g, 0.0, 1.409, 1.171, 2.56, 2.055, thistle, 1.47 + i, false, 1)
        g.block(0.0, 0, 2.719, 2.393, 2.468)
        g.push(-0.667, 0, 0.489, -0.511)
        chair(g, 0, 0, 0, 0.0, white, cushion, false)
        g.pop()
        if (i === 2) {
          g.push(1.47, 0.0, 0.445)
          g.block(0, 0.0, 0.832, 0.469, 0.83)
          g.box(0.0, 0.389, 0.0, 0.848, 0.772, 0.47, moss, 0.024)
          g.box(0, 0.802, 0.0, 0.89, 0.068, 0.46, marble, 0.018)
          book(g, 0, 0.842, 0, 0.241, 0.062, 0.373, walnut, 0.189, true)
          g.item('shadowLog', 0.0, 0.93, 0.0, 0.292, 2.784)
          g.pop()
        }
        g.pop()
      }
    }
  }
  nurses(g)
  g.light(0, 1.773, 54.192, clockLight, 1.879, [1.727, 0.521, 1.261])
  g.pop()
}
