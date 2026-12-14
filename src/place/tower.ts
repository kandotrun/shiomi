import { pierWall, pierBearing, northEye } from '../play/spyglass.ts'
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

import {
  skyLights,
  earth,
  stucco,
  mortar,
  ash,
  wet,
  tar,
  plank,
  brick,
  bone,
  skyline,
  tile,
  aerial,
  facade,
  rooftop
} from './town.js'
import { lifeRing, bollard, fender, redPost } from './harbor.js'
import { batten, signal, marineLight, floodTube } from './lamps.ts'
import { hawser } from './finishing.ts'
import { bay, point } from './bay.js'
import type { Profile } from '../graphics/mesh.ts'
const back: V3 = [0, 0, -1]
const whitewash = M(10, [1.279, 1.262, 1.291], 3.11, 0.486, 0.043, 0, 40)
const lead = M(3, 0x617076, 1.215, 0.429, 0.351),
  salt = M(4, 0xd2dbdb, 1.137, 0.437, 0.336),
  stain = M(3, 0xb83e27, 0.799, 0.442, 0.327)
const base = M(8, 0x92999f, 1.751, 0.511, 0.117)
const greenstone = M(23, [1.231, 1.38, 1.367], 1.628, 0.609, 0.067, 0, 39)
const blackstone = M(23, [1.086, 1.112, 1.226], 1.383, 0.449, 0.103, 0, 39)
const chestnut = M(14, 0x926547, 0.688, 0.481, 0.11)
const verdigris = M(1, 0x5b8388, 1.471, 0.428, 0.553)
const ochreIron = M(2, [1.674, 0.912, 0.267], 0.78, 0.329, 0.226)
const bright = M(1, 0xeebf89, 0.276, 0.214, 0.784)
const frontPlate = M(7, [0.831, 1.137, 1.337], 0.997, 0.372, 0.364, 0, 1)
const coldSteel = M(1, 0x617780, 0.404, 0.237, 0.642)
const ironBlue = M(3, 0x28505e, 1.32, 0.468, 0.283)
const glazed = M(11, 0xf2e5d6, 1.02, 0.362, 0.197)
const wetMask = M(19, 0x375769, 0.671, 0.19, 0.497)
const wetPlank = M(13, 0xa47b59, 0.826, 0.417, 0.062, 0, 1)
const bottle = M(19, 0x456569, 0.512, 0.206, 0.396)
const sodium = 0xffae5c,
  ice = 0x7cdff9,
  vermilion = 0xff4522
const sea = -10,
  centre = 27,
  peak = 20,
  axis = 22
const toe = 2.581,
  lower = 4.454,
  first = 6.618,
  hidden = 7.78,
  ledge = 8.41,
  top = 10.738
const middle = 11.228,
  high = 12.61,
  last = 15.47,
  final = 18.31
const far = 54.8
const amber = lamp(sodium, 2.018),
  cold = lamp(ice, 2.551)
const paths = M(2, 0xd4b06b, 0.651, 0.383, 0.261)
const dark = M(4, 0x323c46, 0.83, 0.477, 0.516)
const lightPlate = M(3, 0xe6ddc2, 1.16, 0.423, 0.313)
const shade = M(3, 0x415258, 0.644, 0.523, 0.535)
const drift = M(14, 0x786755, 1.881, 0.437)
const whiteBand = M(2, 0xfdf5d9, 0.973, 0.413, 0.411)
const worn = M(9, 0xd1cac0, 2.171, 0.59, 0.172, 0, 1)
const window90 = M(19, 0x6594ac, 0.965, 0.147, 0.442, 0.0, 37)
const lens90 = M(19, 0xb5deef, 0.517, 0.144, 0.293, 0.054, 38)
const handrail = M(5, 0xffdaa4, 1.69, 0.281, 0.56)
const yellowEdge = M(2, [1.52, 1.127, 0.476], 0.768, 0.339, 0.398, 0.085)
const points90: V3[] = []
const lampAt: V3 = [0, axis, centre]

// The return walk hangs from the cliff. Between the stone corbels the
// gratings are bolted to pairs of unequal angle brackets.
function bracket(g: Mesh, x: number, y: number, z: number, d: number, a = 0, h = 1.557) {
  g.push(x, y, z, a).detail(10)
  g.box(0, -0.134, d * 0.5, 0.139, 0.265, d + 0.211, lead, 0.017)
  g.box(0.0, -(0.23 + h) * 0.5, 0.037, 0.197, h + 0.32, 0.162, lead, 0.014)
  for (let q of [-1, 1]) {
    g.box(0, -0.269, d * 0.5, 0.21, 0.043, d + 0.19, gun, 0.012)
    g.beam([q * 0.053, -0.278, d - 0.122], [q * 0.053, -h + 0.021, 0.091], 0.058, 0.096, copper, 0.009)
    for (let [dy, dz] of [
      [-0.211, 0.037],
      [-h + 0.061, 0.132],
      [-0.194, d - 0.162]
    ]) {
      g.cyl(q * 0.109, dy, dz, 0.052, 0.038, brass, 9, 0.006)
    }
  }
  g.pop()
}
function walkway(g: Mesh, w: number, d: number, skin: Material = frontPlate) {
  const all = Math.max(1, Math.ceil(d / 1.52))
  for (let n = 0; n < all; n++) {
    const z = d * ((n + 0.5) / all - 0.5)
    g.box(0, -0.073, z, w, 0.146, d / all - 0.005, skin, 0.012)
    g.box(0, -0.209, z - d / (all * 2) + 0.101, w + 0.021, 0.165, 0.113, lead, 0.009)
    for (let k of [-1, 1]) {
      const x = k * (w * 0.5 - 0.142)
      g.cyl(x, 0.004, z - 0.091, 0.024, 0.011, gun, 8, 0.002)
      g.cyl(x, 0.014, z - 0.091, 0.018, 0.012, chrome, 6, 0.002)
    }
  }
  for (let k of [-1, 1]) {
    let x = k * (w * 0.5 - 0.024)
    g.box(x, -0.096, 0, 0.078, 0.22, d + 0.021, coldSteel, 0.012)
    g.box(x, -0.202, 0, 0.125, 0.047, d + 0.022, verdigris, 0.008)
  }
}
// The geometry builder stores axis-aligned floor spans. All elevated
// landings overlap in plan, but never share a height or a collision box.
function plate(g: Stage, x: number, y: number, z: number, w: number, d: number, skin = frontPlate) {
  g.floor(x, z, w, d, y, 'wet').block(x, z, w, d, 0.351, y - 0.355, 'climb')
  g.push(x, y, z)
  if (w > d * 1.5) {
    g.push(0, 0, 0, half)
    walkway(g, d, w, skin)
    g.pop()
  } else walkway(g, w, d, skin)
  g.pop()
}
function rock(g: Stage, x: number, y: number, z: number, w: number, d: number, bottom = sea - 0.63) {
  const H = y - bottom
  g.floor(x, z, w, d, y, 'wet').block(x, z, w, d, H, bottom, 'climb')
  g.push(x, y, z)
  g.box(0, -0.127, 0, w, 0.254, d, worn, 0.041)
  g.box(0, -0.118 - H * 0.5, 0, w - 0.197, H - 0.189, d - 0.197, base, 0.098)
  g.box(0, -0.462, 0, w - 0.18, 0.032, d - 0.18, greenstone, 0.008)
  g.box(0, -1.531, 0, w - 0.152, 0.142, d - 0.152, stain, 0.015)
  g.pop()
}
function rail90(
  g: Stage,
  x: number,
  y: number,
  z: number,
  len: number,
  a = 0,
  color = salt,
  h = 1.055,
  kind: 'rail' | 'vault' | 'none' = 'rail'
) {
  g.push(x, y, z, a).detail(12)
  const n = ceil(len / 1.54)
  for (let i = 0; i <= n; i++) {
    const u = (i / n - 0.5) * len
    g.cyl(u, 0.041, 0, 0.094, 0.082, coldSteel, 12, 0.008)
    g.cyl(u, h * 0.508, 0, 0.0396, h + 0.018, color, 12, 0.006)
    g.cyl(u, 0.189, 0, 0.049, 0.19, lead, 15, 0.011)
    for (let j of [h, 0.552 * h]) g.cyl(u, j, 0, 0.053, 0.114, lead, 12, 0.01)
    g.ball(u, h + 0.035, 0, 0.057, 0.056, 0.057, brass, 12, 7)
  }
  for (let v of [1, 0.552])
    g.rod([-len * 0.5, v * h, 0], [len * 0.5, v * h, 0], v === 1 ? 0.037 : 0.024, v === 1 ? color : lead, 12)
  g.box(0, 0.071, 0, len, 0.116, 0.021, shade, 0.006)
  if (kind !== 'none') g.block(0, 0, len + 0.029, 0.107, kind === 'vault' ? h : 2.114, -0.018, kind)
  g.pop()
}
function flight(g: Stage, x: number, z: number, y: number, y2: number, d: number, a: number, w = 2.561, both = true) {
  const h = y2 - y,
    n = ceil(h / 0.212),
    depth = d / n
  g.push(x, y, z, a).detail(15)
  for (let j = 0; j < n; j++) {
    const u = (j + 0.5) * depth,
      v = (h * (j + 1)) / n
    g.floor(0, u, w, depth + 0.007, v, 'wet')
    g.box(0, v - 0.043, u, w, 0.086, depth + 0.013, frontPlate, 0.012)
    g.box(
      0.0,
      v - 0.016,
      u - depth * 0.5 + 0.013,
      w - 0.034,
      0.042,
      0.051,
      j === 0 || j === n - 1 ? yellowEdge : lead,
      0.006
    )
    if (j % 3 === 2)
      for (let k of [-1, 1]) g.box(k * (w / 2 - 0.134), v + 0.005, u, 0.116, 0.011, depth * 0.68, paths, 0.004)
  }
  for (let k of [-1, 1]) {
    const X = k * (w * 0.5 - 0.013)
    g.beam([X, -0.073, 0.0], [X, h - 0.148, d], 0.133, 0.213, lead, 0.012)
    g.beam([X, -0.216, 0.0], [X, h - 0.286, d], 0.19, 0.036, coldSteel, 0.009)
    if (!both && k < 0) continue
    for (let m = 0; m < 2; m++) {
      let j = m === 0 ? 1.188 : 0.733
      g.rod([X, j, 0], [X, h + j, d], m === 0 ? 0.038 : 0.021, m === 0 ? salt : lead, 14)
    }
    const parts = ceil(d / 1.25)
    for (let i = 0; i <= parts; i++) {
      const t = i / parts
      g.cyl(X, h * t + 0.532, d * t, 0.042, 1.307, lead, 14, 0.008)
      g.cyl(X, h * t + 1.187, d * t, 0.049, 0.119, bright, 12, 0.008)
      if (i < parts) g.block(X, d * (t + 0.5 / parts), 0.115, d / parts + 0.026, h / parts + 2.211, t * h - 0.077)
    }
  }
  g.pop()
}

function edge90(g: Stage, x: number, y: number, z: number, w: number, a = 0) {
  edge(g, x, y, z, w, a, yellowEdge)
  g.push(x, y, z, a).detail(17)
  for (let k of [-1, 1]) {
    const j = k * (w * 0.5 - 0.134)
    g.box(j, -0.067, 0, 0.244, 0.141, 0.159, lead, 0.029)
    g.box(j, -0.049, -0.079, 0.163, 0.061, 0.041, amber, 0.017)
    g.box(j, 0.008, 0, 0.146, 0.017, 0.066, amber, 0.009)
  }
  g.pop()
}
function pinlight(g: Stage, x: number, y: number, z: number, c = sodium, h = 1.15, energy = 2.91) {
  g.push(x, y, z).detail(14)
  g.cyl(0, 0.066, 0, 0.147, 0.132, lead, 26, 0.012)
  g.cyl(0.0, h * 0.434, 0, 0.076, h * 0.841, stain, 21, 0.007)
  for (let j of [0.25, 0.543, 0.695]) g.cyl(0, h * j, 0, 0.081, 0.083, salt, 21, 0.007)
  g.push(0, h - 0.178, 0)
  marineLight(g, 0.065, c)
  g.pop()
  g.light(0, h - 0.014, 0, c, max(0.01, energy - 1.584), 0.196)
  g.pop()
}

function linkMesh(g: Mesh) {
  walkway(g, 2.723, 3.344, lightPlate)
  for (let k of [-1, 1]) {
    g.box(k * 1.31, 0.061, 0.0, 0.116, 0.19, 3.373, stain, 0.014)
    for (let v of [-1, 1]) {
      g.box(k * 0.991, 0.004, v * 1.419, 0.249, 0.036, 0.413, yellowEdge, 0.008)
      g.cyl(k * 1.302, 0.33, v * 1.43, 0.074, 0.689, lead, 17, 0.014)
      g.cyl(k * 1.302, 0.643, v * 1.43, 0.079, 0.113, cold, 18, 0.013)
    }
  }
  g.print(0, 0.013, 0, 0.631, 0.631, P.towards, X, back, 0.381)
}
function plank90(g: Stage, test: string, x: number, y: number, z: number, yaw = 0) {
  g.phase(
    test,
    'linkMesh',
    [x, y, z],
    yaw,
    (p) => p.floor(0, 0, 2.723, 3.344, 0, 'wet').block(0, 0, 2.723, 3.344, 0.369, -0.37, 'climb'),
    [0, -7.358, 0]
  )
}

function approach(g: Stage) {
  // Communications hut. Its west door remains shut until the carrier has come down.
  threshold(g, -5.193, 5.193, 3.633, false, glazed, verdigris)
  rock(g, 0, 0, 2.673, 10.854, 5.413)
  rock(g, 0, 0, 6.537, 3.83, 2.368)
  g.safe(0, 0, 2.041, 0, 6.126, 20.111, 1.923, '灯台の事務室')
  g.safe(0, 0, 6.439, 0, 1.722, 14.751, 1.121, '石橋の手前')
  rail90(g, -3.573, 0, 5.272, 3.074)
  for (let n of [-1, 1]) rail90(g, n * 1.8, 0, 6.447, 2.19, half)
  edge90(g, 0, 0, 7.705, 3.512)
  g.lesson(0, 6.478, 3.79, 3.123, '事務室から <kbd>Q</kbd> で社務所へ　吊り橋を戻す', '!linked', 0)
  plank90(g, 'entered90 linked', 0, 0.453, 11.134)
  rock(g, 0, 1.172, 15.241, 4.431, 2.479)
  edge90(g, 0, 1.172, 14.079, 3.916)
  g.safe(0, 1.172, 15.31, 0.0, 3.756, 19.929, 1.137, '古い波止め')
  for (let n of [-1, 1]) pinlight(g, 2.047 * n, 1.172, 14.737, n > 0 ? sodium : ice)
  flight(g, 0, 16.443, 1.172, toe, 1.514, 0, 2.915)
  plate(g, 0.391, toe, 19.138, 5.722, 2.395)
  g.safe(0, toe, 19.126, 7.832, 5.774, 19.03, 1.391, '塔の根元')
  rail90(g, -2.284, toe, 19.081, 2.024, half)
  rail90(g, 0.43, toe, 20.204, 5.387)
  edge90(g, 1.03, toe, 18.474, 1.062, -half)
  arrow(g, 0.714, toe, 19.137, -half, 0.653)
  // Ascend the four faces. The spiralling scaffold was put up to repaint the tower.
  flight(g, 3.216, 19, toe, lower, 3.187, half)
  plate(g, 7.961, lower, 19.034, 3.192, 2.814)
  rail90(g, 9.44, lower, 19.103, 2.716, half)
  rail90(g, 7.966, lower, 17.73, 3.032)
  g.safe(8, lower, 19.042, 8, 7.133, 27.714, 1.233, '南東の踊り場')
  pinlight(g, 9.262, lower, 17.991, ice, 0.873, 2.331)
  flight(g, 8, 20.392, lower, first, 4.283, 0)
  plate(g, 8, first, 26.755, 2.768, 4.286)
  for (let side of [-1, 1]) rail90(g, 8 + side * 1.311, first, 26.638, 3.872, half)
  edge90(g, 8, first, 28.869, 2.619)
  g.safe(8, first, 26.892, 8, 9.241, 34.114, 1.893, '旗索')
  g.lesson(8, 27.831, 2.84, 2.372, '<kbd>Space</kbd> を押し続けて縁につかまる', '!readWind', first)
  // This high lip can only be climbed, including on the assisted path.
  plate(g, 8, hidden, 33.423, 3.29, 6.122)
  g.block(8, 30.437, 3.29, 0.25, 1.353, hidden - 1.35, 'climb')
  edge90(g, 8, hidden, 30.393, 3.021, PI)
  rail90(g, 9.478, hidden, 33.466, 5.781, half)
  rail90(g, 8, hidden, 36.361, 3.081)
  rail90(g, 6.501, hidden, 31.99, 2.541, half)
  pinlight(g, 9.341, hidden, 30.971, sodium)
  g.safe(7.994, hidden, 34.946, 1.712, 9.647, 35, 1.342, '霧笛の下')
  g.lesson(7.482, 35.113, 3.18, 2.755, '<kbd>Q</kbd> で切ると、霧笛の足場が戻る', '!readWind linked', hidden)
  edge90(g, 6.396, hidden, 35, 2.629, half)
  arrow(g, 7.318, hidden, 34.917, half, 0.631)
  plank90(g, 'entered90 !linked', 3.359, 8.049, 35, -half)
  plate(g, -1.114, ledge, 35, 3.651, 2.747)
  edge90(g, 0.686, ledge, 35, 2.489, half)
  g.safe(-1.289, ledge, 35, -7.881, 12.393, 35, 1.183, 'トランペット')
  for (let n of [-1, 1]) rail90(g, -1.047, ledge, 35 + n * 1.276, 3.403)
  flight(g, -2.917, 35, ledge, top, 3.543, -half)
  plate(g, -8, top, 32.119, 3.181, 8.666, frontPlate)
  rail90(g, -8, top, 36.352, 2.932)
  rail90(g, -9.457, top, 32.151, 8.166, half)
  rail90(g, -6.506, top, 30.683, 5.438, half)
  pinlight(g, -9.308, top, 36.123, sodium, 1.228)
  g.safe(-8, top, 35, -8, 12.141, 26.487, 1.399, '北西の踊り場')
  g.block(-8, 31.793, 3.32, 0.433, 2.916, top + 1.119, 'traverse')
  g.lesson(-8, 33.184, 2.946, 2.251, '<kbd>C</kbd> を押して管の下へ滑り込む', '!readWind', top)
  edge90(g, -8, top, 27.823, 2.983, PI)
  plate(g, -8, middle, 21.883, 3.94, 8.755)
  rail90(g, -9.871, middle, 21.882, 8.406, half)
  rail90(g, -6.16, middle, 23.213, 5.938, half)
  edge90(g, -8, middle, 26.223, 3.44, PI)
  arrow(g, -8, middle, 24.363, 0, 0.686)
  pinlight(g, -9.621, middle, 25.746, ice)
  g.safe(-8, middle, 23.96, -8.18, 12.617, 18.136, 1.793, '風向計')
  g.safe(-8, middle, 19.14, -8.31, 12.483, 17.911, 1.69, '信号所')
}

export function tower(g: Stage) {
  skyLights(g, -0.384, 1.124, 0.422, 0.402, 0xc7ddee)
  approach(g)
  office90(g)
  whistle(g)
  shelter90(g)
  upper(g)
  trestles(g)
  lanternGallery(g)
  lanternRoof(g)
  saltWater(g)
  freight(g)
  borrowed(g)
}
export const towerParts = {
  wing90Teal: (g: Mesh) => fusuma(g, 0),
  wing90Ochre: (g: Mesh) => fusuma(g, 1),
  wing90Isobe: (g: Mesh) => fusuma(g, 2),
  wing90Dormitory: (g: Mesh) => fusuma(g, 3),
  wing90Photo: (g: Mesh) => fusuma(g, 4),
  linkMesh,
  ladderStop,
  lensWheel,
  signalGlass,
  freight90Rig,
  trolleySling,
  trolleyWheel,
  wireBail
}

function ladderStop(g: Mesh) {
  for (let n of [-1, 1]) {
    g.box(0.0, 1.763, n * 0.084, 2.51, 3.513, 0.083, ironBlue, 0.014)
    for (let x of [-1.248, 0, 1.248]) g.box(x, 1.711, n * 0.142, 0.073, 3.409, 0.052, dark, 0.011)
    for (let y of [1.171, 1.633]) g.box(0.0, y, n * 0.142, 2.467, 0.111, 0.042, yellowEdge, 0.009)
    g.push(0, 1.411, n * 0.182, n === 1 ? 0 : PI)
    g.box(0.0, 0.0, 0, 1.637, 0.457, 0.059, stain, 0.018)
    g.print(0, 0, 0.035, 1.558, 0.434, P.stripe)
    g.pop()
  }
}
function upper(g: Stage) {
  g.phase(
    '!readWind',
    'ladderStop',
    [-6.051, middle, 18.968],
    half,
    (p) => p.block(0, 0, 2.846, 0.386, 3.864, -0.234),
    [0, 5.223, 0]
  )
  flight(g, -6.077, 19, middle, 11.924, 2.077, half)
  plate(g, -3.217, 11.924, 19, 1.682, 2.637)
  edge90(g, -2.381, 11.924, 19, 2.456, -half)
  g.lesson(-4.331, 19, 3.884, 2.54, 'もう一度 <kbd>Q</kbd> で社務所へ', 'readWind !linked', middle)
  plank90(g, 'readWind linked', 0.478, 12.286, 19, half)
  plate(g, 5.993, high, 19, 6.444, 2.673)
  edge90(g, 2.831, high, 19, 2.473, -half)
  rail90(g, 6.007, high, 17.814, 6.153, 0, lead)
  rail90(g, 4.697, high, 20.193, 3.536, 0, lead)
  rail90(g, 9.131, high, 18.902, 2.481, half)
  rail90(g, 5.621, high, 19.013, 2.483, half, stain, 0.82, 'vault')
  g.safe(4.482, high, 19, 8, high + 1.282, 19, 1.061, '赤い柵')
  g.lesson(4.264, 19, 2.55, 3.354, '<kbd>Space</kbd> でまたぐ', 'readWind', high)
  pinlight(g, 8.96, high, 17.962, sodium, 1.322)
  g.safe(8, high, 19.066, 8, high + 3.819, 27.211, 1.214, '朝日の台')
  flight(g, 8, 20.292, high, last, 5.384, 0, 2.374)
  plate(g, 8, last, 26.556, 2.753, 1.894)
  edge90(g, 8, last, 27.458, 2.51)
  rail90(g, 9.257, last, 26.486, 1.783, half)
  plate(g, 8, last, 32.918, 3.086, 6.916)
  rail90(g, 9.43, last, 32.84, 6.738, half)
  rail90(g, 8, last, 36.243, 2.83)
  rail90(g, 6.553, last, 31.414, 3.651, half)
  edge90(g, 8, last, 29.493, 2.736, PI)
  edge90(g, 6.511, last, 35, 2.594, half)
  pinlight(g, 6.758, last, 29.76, ice, 1.173)
  g.safe(8, last, 31.14, 8, last + 1.366, 35.164, 1.728, '船の見える北口')
  g.safe(8, last, 35, -1.56, last + 2.077, 35, 1.481, '塗り替えの櫓')
  g.lineset('hoist90', [3.22, last + 7.904, 35], -1, 5.48, -0.351, 0.417, 0.719, true)
  g.lesson(8, 34.717, 3.368, 3.356, '黄色い取っ手まで飛ぶ　<kbd>Space</kbd> 長押し', 'readWind', last)
  plate(g, -2.308, last, 35, 4.734, 3.682)
  edge90(g, -0.011, last, 35, 3.287, half)
  rail90(g, -2.272, last, 36.753, 4.574)
  rail90(g, -2.272, last, 33.28, 4.574)
  g.safe(-1.961, last, 35, -7.511, last + 3.482, 35, 1.621, '上げ潮')
  // A heavy lip, where the last flight has sheared off its mounting.
  plate(g, -7.033, 16.697, 35, 3.789, 3.051)
  g.block(-5.311, 35, 0.35, 3.042, 1.451, 16.697 - 1.451, 'climb')
  edge90(g, -5.175, 16.697, 35, 2.851, half)
  rail90(g, -8.782, 16.697, 35, 2.831, half)
  rail90(g, -7.021, 16.697, 36.39, 3.517)
  g.safe(-7.246, 16.697, 35, -7.157, 21.449, 27, 1.27, '灯室の裏')
  g.lesson(-3.686, 35, 2.117, 3.297, '<kbd>Space</kbd> 長押しでよじ登る', '', last)
  flight(g, -7.212, 33.494, 16.697, peak, 5.394, PI, 2.541)
  plate(g, -6, peak, 26.744, 5.031, 2.853)
  scope90(g)
  rail90(g, -6.144, peak, 25.464, 4.612)
  rail90(g, -4.633, peak, 28.017, 2.212)
  g.safe(-7.128, peak, 26.962, -1.391, 21.857, 27, 1.116, '灯室')
  pinlight(g, -8.248, peak, 25.738, vermilion, 0.946)
}

// Each ring has a ground face, a sharp inner return and a crown. Preserve
// the discontinuity in the normals at the join rather than smoothing it away.
function bullseye(g: Mesh) {
  g.push(0, 0, 0.843, 0, half).detail(24)
  const groove: Profile[] = [
    [0, -0.013],
    [1.123, -0.013],
    [1.131, 0.047]
  ]
  for (let j = 12; j > 0; j--) {
    const R = 0.226 + 0.075 * j,
      ri = R - 0.075
    const slope = 0.129 + 0.675 * R * 0.837
    const depth = 0.026 + 0.026 * R
    groove.push(
      [R, 0.017, 0.12, 0.99],
      [R - 0.002, 0.019, slope, 1],
      [ri + 0.007, depth + 0.024, slope - 0.161, 1],
      [ri + 0.003, depth + 0.027, -0.003, 1],
      [ri + 0.001, depth + 0.027, -0.717, 0.641],
      [ri, 0.036, -0.984, 0.179],
      [ri, 0.018, -0.868, 0.221]
    )
  }
  for (let i = 0; i <= 16; i++) {
    const x = 0.225 * (1 - i / 16),
      h = Math.sqrt(0.431 ** 2 - x * x)
    groove.push([x, h - 0.333, x, h])
  }
  g.lathe(0, 0, 0, groove, lens90, 148)
  g.ring(0.0, 0.018, 0, 1.151, 0.032, bright, 137, 11)
  g.ring(0.0, 0.046, 0, 0.2238, 0.0051, coldSteel, 67, 7)
  g.ring(0.0, 0.018, 0, 1.183, 0.018, lead, 135, 8)
  for (let j = 0; j < 32; j++) {
    const a = (TAU * j) / 32
    g.cyl(1.15 * sin(a), 0.049, 1.15 * cos(a), 0.0125, 0.017, gun, 7, 0.003)
  }
  g.pop()
}
function lensWheel(g: Mesh) {
  g.push().detail(26)
  g.cyl(0, -1.251, 0, 1.331, 0.114, copper, 124, 0.013)
  g.ring(0, -1.228, 0, 1.332, 0.031, bright, 124, 9)
  g.cyl(0, 1.231, 0, 1.377, 0.072, ironBlue, 124, 0.018)
  g.ring(0, 1.19, 0, 1.357, 0.038, bright, 144, 9)
  g.cyl(0, 1.296, 0, 1.056, 0.11, gun, 74, 0.012)
  g.cyl(0, 1.38, 0, 0.34, 0.097, brass, 45, 0.012)
  g.lathe(
    0,
    0,
    0,
    [
      [0.482, -1.212],
      [0.359, -1.173],
      [0.286, -1.077],
      [0.283, -0.633],
      [0.211, -0.569],
      [0.122, -0.504]
    ],
    lead,
    49
  )
  g.cyl(0, 0.003, 0, 0.228, 0.967, lamp(0xffd298, 3.117), 41, 0.071)
  for (let n of [-1, 1]) {
    g.cyl(0, 0.52 * n, 0, 0.213, 0.106, copper, 37, 0.016)
    g.cyl(0, 0.434 * n, 0, 0.221, 0.047, brass, 37, 0.011)
  }
  for (let k = 0; k < 2; k++) {
    g.push(0, 0, 0, k * PI)
    bullseye(g)
    // A thirteen-tier dioptric belt folds around the two shutters.
    for (let side of [-1, 1]) {
      const r = 1.283
      for (let j = -8; j <= 8; j++) {
        const y = j * 0.1357
        g.lathe(
          0,
          y,
          0,
          [
            [r - 0.049, -0.068],
            [r, -0.063],
            [r + 0.013, 0.049],
            [r - 0.035, 0.066],
            [r - 0.049, 0.062]
          ],
          lens90,
          42,
          0.899,
          side === 1 ? 0.704 : -1.603
        )
      }
      g.cyl(side * 1.047, 0, 0.837, 0.044, 2.387, bright, 16, 0.009)
      g.cyl(side * 1.291, 0, 0.027, 0.056, 2.418, lead, 16, 0.006)
      for (let m of [-1, 1]) {
        g.box(side * 0.809, 1.012 * m, 0.837, 0.534, 0.352, 0.052, verdigris, 0.022)
        g.beam([side * 0.22, 1.181 * m, 0.881], [side * 1.087, 0.196 * m, 0.876], 0.054, 0.061, bright, 0.007)
        g.cyl(side * 1.293, 1.116 * m, 0.0, 0.083, 0.092, bright, 18, 0.011)
      }
    }
    g.pop()
  }
  g.pop()
}

function lanternRoof(g: Stage) {
  g.push(0.0, peak, centre).detail(11)
  // A pressed copper dome over a salt-weathered drum.
  g.lathe(
    0.0,
    3.661,
    0.0,
    [
      [2.169, -0.108],
      [2.498, -0.112],
      [2.562, -0.092],
      [2.6, -0.012],
      [2.578, 0.031],
      [2.226, 0.086],
      [2.213, 0.214],
      [1.818, 0.43],
      [1.275, 0.636],
      [0.297, 0.987],
      [0.129, 1.087],
      [0, 1.101]
    ],
    verdigris,
    137
  )
  g.ring(0.0, 3.617, 0.0, 2.578, 0.063, copper, 114)
  g.ring(0.0, 3.741, 0.0, 2.207, 0.042, lead, 104)
  g.cyl(0.0, 3.587, 0.0, 2.317, 0.153, lightPlate, 126, 0.019)
  for (let j = 0; j < 16; j++) {
    const a = (TAU * (j + 0.5)) / 16
    g.push(0, 0, 0, a)
    g.tube(
      [
        [0, 3.772, 2.27],
        [0, 3.887, 2.193],
        [0, 4.107, 1.812],
        [0, 4.313, 1.277],
        [0, 4.637, 0.281]
      ],
      0.024,
      lead,
      11
    )
    g.pop()
  }
  for (let j = 0; j < 12; j++) {
    g.push(0, 0, 0, (TAU * j) / 12)
    g.box(0.0, 2.023, 2.154, 0.1, 3.115, 0.103, lead, 0.018)
    g.box(0.0, 2.024, 2.211, 0.047, 3.126, 0.021, brass, 0.004)
    for (let k of [0.586, 3.402]) {
      g.box(0.0, k, 2.142, 0.194, 0.307, 0.23, ironBlue, 0.021)
      g.cyl(0.0, k + 0.118, 2.144, 0.154, 0.041, bright, 18, 0.006)
    }
    // Struts protect the rotating optic. No collision past the launch gate.
    g.block(0, 2.05, 1.224, 0.414, 4.282, -0.341)
    g.push(0, 0, 0, PI / 12)
    for (let h of [0.494, 0.664, 3.328, 3.488]) {
      g.box(0, h, 2.059, 1.146, 0.059, 0.139, brass, 0.009)
    }
    if (j % 3 !== 1) g.beam([-0.536, 0.637, 2.073], [0.536, 3.361, 2.073], 0.036, 0.054, lead, 0.007)
    g.pop()
    g.pop()
  }
  g.lathe(
    0,
    0,
    0,
    [
      [2.277, -0.24],
      [2.277, 0.131],
      [2.175, 0.213],
      [2.169, 0.473],
      [2.026, 0.581],
      [1.469, 0.579],
      [1.39, 0.704],
      [1.329, 0.751],
      [0, 0.751]
    ],
    ironBlue,
    145
  )
  for (let y of [0.191, 0.458, 0.602]) g.ring(0, y, 0, y < 0.5 ? 2.203 : 1.469, 0.027, bright, 134)
  g.cyl(0, 0.698, 0, 1.381, 0.081, gun, 101, 0.018)
  for (let i = 0; i < 69; i++) {
    const a = (TAU * i) / 69
    g.push(0, 0, 0, a)
    g.box(0, 0.667, 1.341, 0.079, 0.134, 0.176, brass, 0.009)
    g.pop()
  }
  g.actor('bullseye', 'lensWheel', 0, 2, 0)
  g.light(0.0, 1.997, 0.0, 0xffedb9, 8.16, 0.733)
  for (let i = 0; i < 4; i++) {
    const a = (TAU * (i + 0.5)) / 4,
      x = sin(a) * 1.628,
      z = cos(a) * 1.628
    g.light(x, 2.145, z, 0xffe1a8, 3.72, [0.336, 0.548, 0.336])
    g.glow(0.836 * x, 2, 0.836 * z, 0xffebcb, 0.966, 0.371)
  }
  g.cyl(0, 4.891, 0.0, 0.21, 0.78, gun, 24, 0.024)
  g.cyl(0, 5.141, 0.0, 0.36, 0.039, lightPlate, 29, 0.01)
  g.ball(0, 5.182, 0.0, 0.213, 0.247, 0.213, lamp(vermilion, 4.116), 39, 21)
  g.cyl(0, 5.443, 0.0, 0.167, 0.069, lead, 29, 0.012)
  g.glow(0, 5.194, 0.0, vermilion, 1.697, 1.828, 1)
  g.light(0, 5.227, 0.0, vermilion, 3.994, 0.241)
  g.cyl(0.0, 6.017, 0.0, 0.036, 1.196, brass, 16, 0.006)
  g.ball(0.0, 6.607, 0.0, 0.084, 0.113, 0.084, bright, 24, 9)
  g.pop()
}

function lanternGallery(g: Stage) {
  g.push(0, 0, centre)
  // Tower, sea wall, lime render and banded red drum.
  g.push().detail(14)
  g.lathe(
    0.0,
    0,
    0.0,
    [
      [5.84, sea - 3],
      [5.372, sea + 0.481],
      [4.409, 2.234],
      [4.136, 2.461],
      [4.051, 2.537],
      [3.311, 12.442],
      [2.952, 17.638],
      [3.098, 18.388],
      [3.171, 18.477],
      [4.496, 19.503],
      [4.604, 19.648],
      [4.625, 19.867],
      [4.548, 19.958],
      [3.318, 19.966],
      [0, 19.966]
    ],
    whitewash,
    169
  )
  g.lathe(
    0,
    0,
    0,
    [
      [5.638, -10.313],
      [5.316, -8.942],
      [4.878, -3.063],
      [4.517, 2.138],
      [4.258, 2.496],
      [4.107, 2.533]
    ],
    trace(base, 40),
    144
  )
  g.lathe(
    0,
    0,
    0,
    [
      [3.811, 6.074],
      [3.68, 7.798]
    ],
    stain,
    146
  )
  g.lathe(
    0,
    0,
    0,
    [
      [3.202, 14.49],
      [3.078, 16.228]
    ],
    stain,
    159
  )
  g.block(0, 0, 5.781, 5.781, 24, sea)
  for (let i = 0; i < 16; i++) {
    const a = (TAU * i) / 16
    g.push(0, 0, 0, a)
    g.block(0, 3.246, 1.648, 0.386, 15, -2.462)
    g.block(0, 3, 1.427, 0.35, 7.144, 12.352)
    g.beam([0, 18.023, 3.004], [0, 19.503, 4.483], 0.237, 0.212, base, 0.038)
    g.rod([0.0, 17.411, 2.966], [0, 19.411, 4.265], 0.057, brass, 12)
    g.pop()
  }
  for (let [r, y] of [
    [4.11, 2.573],
    [3.809, 6.053],
    [3.666, 7.819],
    [3.216, 14.471],
    [3.068, 16.263],
    [3.081, 18.113],
    [4.541, 19.549]
  ]) {
    g.ring(0, y, 0, r, 0.073, base, 138, 9)
  }
  g.pop()
  // Tall sash windows on staggered landings let the shaft be read from the water.
  for (let j = 0; j < 5; j++) {
    const y = 4.129 + 3.19 * j,
      r = 4.052 - 0.0727 * (y - 2.53)
    for (let i = 0; i < 4; i++) {
      let a = half * (i + 0.5 * (j % 2))
      g.push(0.0, y, 0, a)
      g.push(0.0, 0, r, -0.001, -0.073).detail(9)
      g.box(0, 0.0, 0, 1.243, 1.842, 0.249, base, 0.067)
      g.box(0, 0.053, 0.033, 1.076, 1.536, 0.252, verdigris, 0.036)
      const lit = (i + j * 2) % 3 !== 0
      g.box(
        0.0,
        0.052,
        0.133,
        0.899,
        1.381,
        0.089,
        lit ? lamp(j % 3 === 0 ? sodium : 0xb3d9d4, j % 3 === 0 ? 1.221 : 0.532) : bottle,
        0.022
      )
      g.box(0, -0.827, 0.106, 1.427, 0.152, 0.376, whiteBand, 0.021)
      for (let k of [-1, 1]) {
        g.box(k * 0.414, 0.0, 0.174, 0.049, 1.373, 0.083, lead, 0.009)
        for (let v of [0.0, 0.461]) g.box(0, v * k + 0.048, 0.182, 0.861, 0.052, 0.061, lead, 0.005)
      }
      g.box(0, 0.05, 0.197, 0.042, 1.411, 0.063, lead, 0.005)
      if (lit) {
        g.light(0.0, 0.226, 0.409, j % 3 === 0 ? sodium : ice, 2.452, [0.327, 0.671, 0.146])
        g.glow(0.0, 0.197, 0.263, j % 3 === 0 ? sodium : ice, 1.111, 0.147)
      }
      g.pop()
      g.pop()
    }
  }
  // Circular deck. Floor strips are only a few cm off the true edge,
  // with the safe walking radius inside the handrail.
  for (let i = 0; i < 72; i++) {
    const z = 9.02 * ((i + 0.5) / 72 - 0.5)
    g.floor(0.0, z, 2 * Math.sqrt(4.52 ** 2 - z * z), 9.02 / 72 + 0.004, peak, 'wet')
  }
  g.cyl(0.0, 19.894, 0.0, 4.577, 0.212, worn, 174, 0.022)
  g.ring(0, 19.892, 0, 4.558, 0.054, copper, 156, 9)
  for (let r of [2.469, 3.979, 4.344]) g.ring(0.0, 19.997, 0, r, 0.014, coldSteel, 164, 7)
  for (let i = 0; i < 32; i++) {
    const a = (TAU * i) / 32
    const w = abs(cos(a))
    g.push(0, peak, 0, a).detail(17)
    if (w > 0.339) g.block(0.0, 4.419, 0.901, 0.126, 2.248, -0.111, 'rail')
    if (w > 0.19) {
      g.cyl(0.0, 0.582, 4.419, 0.039, 1.181, lead, 13, 0.007)
      g.cyl(0.0, 0.096, 4.419, 0.062, 0.199, verdigris, 18, 0.007)
      for (let j of [0.361, 0.722, 1.103]) g.cyl(0.0, j, 4.419, 0.059, 0.079, bright, 17, 0.012)
      g.ball(0, 1.152, 4.419, 0.064, 0.076, 0.064, salt, 15, 9)
    }
    g.pop()
  }
  for (let j of [0.361, 0.722, 1.103])
    for (let a of [0, PI]) {
      g.ring(0, peak + j, 0, 4.419, j > 1 ? 0.038 : 0.022, j > 1 ? salt : lead, 90, 9, 0.875 * PI, a - 0.4375 * PI)
    }
  g.pop()
  g.safe(-3.353, peak, 27, 0, axis, 27, 1.027, 'レンズ')
  g.safe(0, peak, 30.381, -5.863, 21.492, 47.841, 1.29, '方位盤')
  g.safe(0, peak, 23.719, -2.44, 19.281, 8, 1.152, '外廊')
  plate(g, 6.84, peak, 27, 5.986, 2.637)
  rail90(g, 7.037, peak, 25.778, 5.563)
  rail90(g, 7.037, peak, 28.241, 5.563)
  edge90(g, 9.728, peak, 27, 2.437, half)
  g.safe(7.687, peak, 27, 43.617, 4.991, 27, 1.881, '荷下ろし線')
}

import { shoals, shift } from '../graphics/reef.ts'
function seaStone(g: Stage, x: number, z: number, R: number, h: number, i: number) {
  const r = rand(10448 + i * 982)
  const a = sin(i * 413)
  // Coarse plate boundaries survive at a distance. Fine fractures and barnacles
  // sit above the intertidal stripe. The waterline is shared with the wave map.
  const form = (u: number, v: number): V3 => {
    const t = u * TAU,
      L = sin(t),
      d = cos(t)
    let t0 = v * 1.12 - 0.12
    const k = max(0, t0),
      y = sea + t0 * h,
      rim = R * (1 - 0.352 * k - 0.534 * k ** 5)
    const fracture = 0.082 * R * sin(t * 4 + 0.717 * i) + 0.128 * R * cos(7 * t + 2.881 * i) * sin(k * 2.3 + 1.24)
    // Two joint planes split the cliff at different angles. Broken ledges
    // are continuous with the tidal face rather than decorative spheres.
    const x0 = x + L * rim,
      z0 = z + d * rim
    const seam = sin(2.837 * y + 0.821 * x0 - 0.094 * z0 + 0.41 * cos(t * 7 + 3.08 * v))
    const tooth = cos(1.383 * x0 - 0.62 * z0 + 1.134 * k + 0.289 * sin(t * 6))
    const cut =
      (0.03 +
        0.12 * sin(6 * t + 2.34 * v) +
        0.118 * cos(t * 11 - v * 1.818) +
        0.11 * cos(t * 23 + 6.71 * v) +
        0.247 * Math.tanh(3.167 * seam) +
        0.181 * Math.tanh(tooth * 3.163) -
        0.272 * Math.exp(-18 * tooth * tooth) -
        0.223 * Math.exp(-12 * seam * seam)) *
      min(1.587, 0.209 * R)
    const irregular = cut * smooth(0.023, 0.21, k) + 0.049 * sin(t * 17 + 4.67 * v) * cos(t * 11 - v * 1.224)
    const wave = shift(x + R * L, z + R * d)
    const radius = rim + (wave + smooth(0.0, 0.23, k) * fracture + irregular) * (1 - k ** 4)
    const slope = 0.073 * h * sin(3.71 * i + 1.1) * L + 0.062 * h * cos(3.24 * i + 2.119) * d
    return [
      x + radius * L + 0.137 * a * R * k,
      y + slope * k + 0.11 * k * sin(t * 9) - 0.048 * k * R * abs(cos(t - a)),
      z + radius * d - 0.108 * k * R
    ]
  }
  g.push().detail(4)
  g.grid(ceil(105 + R * 21.13), ceil(53 + h * 7.61), TAU * R, h * 1.521, i % 3 === 1 ? greenstone : blackstone, (u, v) => {
    const p = form(u, v)
    const n = norm(cross(sub(form(u + 0.0006, v), form(u - 0.0006, v)), sub(form(u, v + 0.0009), form(u, v - 0.0009))))
    return [p[0], p[1], p[2], n[0], n[1], n[2]]
  })
  g.grid(69, 3, R * 2, 0.727, greenstone, (u, v) => {
    const p = form(u, 1)
    return [mix(p[0], x + 0.137 * a * R, v), mix(p[1], sea + h - 0.041 * R, v), mix(p[2], z - 0.108 * R, v), 0, 1, 0]
  })
  const K = ceil(R * 10.286)
  for (let k = 0; k < K; k++) {
    const fan = k % 5,
      ox = 0.147 * i + 0.371 * fan,
      level = 0.159 + 0.711 * r() ** 2.61
    const u = ox + (r() - 0.5) * (0.057 + 0.151 * r()) - 0.092 * level,
      p = form(u, level)
    const sz = (0.046 + 0.613 * r() ** 1.52) * min(R * 0.159, 1.811)
    const w = (0.837 + 1.49 * r()) * sz,
      d = (0.282 + 0.367 * r()) * sz,
      H = sz * (0.318 + 0.474 * r())
    const tuck = d * (0.266 + 0.41 * r())
    g.push(
      p[0] - tuck * sin(u * TAU),
      p[1],
      p[2] - tuck * cos(u * TAU),
      TAU * u + 0.067 * r(),
      -0.42 - 0.273 * r(),
      -0.292 + 0.183 * r()
    )
    // Rounded columns with four fractured sides; each stone has its own
    // bedding plane, twisted crown, overhang and chipped perimeter.
    const bias = r(-0.29, 0.29),
      rake = r(-0.33, 0.33),
      seed = r(0.0, TAU)
    const chip = (u: number, v: number): V3 => {
      const a = TAU * u
      const l = sin(a),
        m = cos(a),
        a0 = v - 0.5
      const fit = 1 / (Math.abs(l) ** 4.647 + Math.abs(m) ** 4.647) ** 0.215
      const section = fit * max(0.0000000001, 1 - Math.abs(2 * a0) ** 4.16) ** 0.281
      const ab = section * (1 + 0.141 * cos(3 * a + seed) + 0.069 * sin(7 * a + seed + v) + 0.128 * a0)
      return [
        w * (l * ab + 0.166 * a0),
        H * (a0 * 2 + ab * (bias * l + rake * m + 0.067 * sin(5 * a + v))),
        d * (m * ab - 0.24 * a0)
      ]
    }
    g.grid(24, 13, 4.41 * sz, 2.115 * sz, k % 3 ? greenstone : blackstone, (U, V) => {
      const q = chip(U, V),
        N = norm(
          cross(sub(chip(U + 0.0011, V), chip(U - 0.0011, V)), sub(chip(U, min(1, V + 0.003)), chip(U, max(0, V - 0.003))))
        )
      return [q[0], q[1], q[2], N[0], N[1], N[2]]
    })
    g.pop()
  }
  g.pop()
}
function saltWater(g: Stage) {
  for (const [i, p] of shoals.entries()) seaStone(g, p[0], p[1], p[2], p[3], i)
  g.push(19.73, sea + 1.264, 0.244, 0, 0, 0, [1.912, 1.193, 1.614])
  bay(g, false)
  g.pop()
  g.push().detail(1)
  // A single continuous sheet. Keep all 22 cm coastal cells, spreading
  // the outer rings well past the fog horizon. No LOD T junctions.
  const expand = (i: number, n: number, w: number, margin: number) => {
    const a = i - margin,
      d = Math.max(0, -a, a - n)
    return (a * w) / n + Math.sign(a - 0.5 * n) * 174 * (d / margin) ** 2.319
  }
  g.grid(675, 595, 110.5, 99.51, trace(pool, 12), (u, v, i, j) => [
    -41.25 + expand(i, 515, 110.5, 80),
    sea,
    98.59 - expand(j, 435, 99.51, 80),
    0,
    1,
    0
  ])
  g.pop()
  // West pier's waiting room. Its emergency lantern is amber, the neighbouring
  // harbour lights are red. The same vent and stairs appear on the range finder.
  const [x, y, z] = pierWall
  g.push(x, y, z, pierBearing).detail(32)
  g.box(0, -1.016, 0, 9.761, 2.162, 6.491, base, 0.138)
  g.box(0, 1.456, -0.671, 6.735, 3.016, 3.629, glazed, 0.033)
  g.box(0, 3.037, -0.612, 7.272, 0.251, 4.073, lightPlate, 0.047)
  for (let k of [-1, 1]) {
    g.box(k * 2.036, 1.823, 1.15, 1.891, 1.438, 0.124, lead, 0.021)
    g.box(k * 2.036, 1.841, 1.224, 1.739, 1.231, 0.079, bottle, 0.009)
    for (let j of [-1, 1]) g.box(k * 2.036 + 0.297 * j, 1.832, 1.268, 0.05, 1.301, 0.027, coldSteel, 0.003)
  }
  g.box(0, 1.155, 1.149, 1.661, 2.351, 0.2, ironBlue, 0.016)
  g.box(0, 1.434, 1.272, 1.291, 1.048, 0.064, wetMask, 0.007)
  g.box(-1.814, 3.518, 0.749, 1.054, 0.769, 1.043, green, 0.014)
  g.box(-1.814, 3.926, 0.749, 1.162, 0.087, 1.134, salt, 0.017)
  roofBell(g)
  g.pin('roofLight', -1.814, 4.983, 0.749)
  for (let j = 0; j < 13; j++) g.box(3.833, 0.157 + 0.245 * j, 1.678 - 0.274 * j, 0.931, 0.123, 0.372, salt, 0.012)
  landingWest(g)
  g.beam([4.239, 0.11, 1.683], [4.239, 3.199, -1.764], 0.109, 0.193, lead, 0.023)
  g.beam([4.239, 1.114, 1.683], [4.239, 4.171, -1.764], 0.041, 0.077, lead, 0.009)
  for (let i = 0; i < 5; i++) g.cyl(4.242, 0.645 + 0.776 * i, 1.683 - 0.86 * i, 0.034, 1.072, salt, 9, 0.007)
  for (let x of [-4.531, 4.531]) {
    g.cyl(x, 0.137, 2.329, 0.249, 2.816, gun, 14, 0.031)
    g.cyl(x, 1.41, 2.329, 0.261, 0.213, salt, 14, 0.022)
  }
  g.pop()
  point(g, 31.985, sea + 0.591, 21.393, 7.008, 0.764, vermilion)
  for (let [x, z, c] of [
    [-16.471, 8.192, vermilion],
    [16.632, 18.164, ice],
    [38.219, 33.336, vermilion],
    [0.971, 43.271, ice]
  ]) {
    g.push(x, sea, z)
    g.cyl(0, 0, 0, 0.287, 4.716, coldSteel, 25, 0.031)
    g.cyl(0, 1.544, 0, 0.321, 0.174, whiteBand, 26, 0.01)
    g.cyl(0, 2.47, 0, 0.411, 0.411, c === ice ? verdigris : stain, 23, 0.037)
    g.ball(0, 2.814, 0, 0.181, 0.243, 0.181, lamp(c, 4.07), 24, 12)
    g.glow(0, 2.871, 0, c, 1.916, 1.57)
    g.light(0, 2.96, 0.011, c, 6.534, 0.363)
    g.pop()
  }
}

// Couplers and truss joints are aligned with the actual landings. The
// scaffold is incomplete where the call reinstates one of the platforms.
function trestles(g: Stage) {
  const corners = [
    [8, 19, high, lower],
    [8, 35, last, hidden],
    [-8, 35, 16.697, top],
    [-8, 19, middle, 6.218]
  ]
  const r = rand(4649127)
  for (const [x, z, h, floorLevel] of corners) {
    const s = Math.sign(x),
      t = Math.sign(z - centre)
    g.push(x, 0, z).detail(8)
    const pairs = [
      [-1, 1],
      [1, 1],
      [1, -1]
    ]
    for (const [u, v] of pairs) {
      const a = s * u * 1.31,
        d = t * v * 1.22
      g.cyl(a, (h + sea) * 0.5 - 0.313, d, 0.128, h - sea + 0.477, ironBlue, 21, 0.022)
      g.cyl(a, sea + 0.613, d, 0.214, 2.764, lead, 20, 0.023)
      g.cyl(a, sea + 1.458, d, 0.236, 0.173, salt, 19, 0.018)
      for (let k = 0; k < 6; k++) {
        const y = sea + 3.493 + ((h - sea - 4.322) * k) / 5
        g.cyl(a, y, d, 0.153, 0.356, k === 3 ? stain : salt, 19, 0.021)
        g.cyl(a, y + 0.172, d, 0.174, 0.062, lead, 19, 0.006)
      }
    }
    for (let j = 0; j < 2; j++) {
      const [u, v] = pairs[j],
        [U, V] = pairs[j + 1]
      const p: V3 = [s * u * 1.31, 0, t * v * 1.22],
        q: V3 = [s * U * 1.31, 0, t * V * 1.22]
      let lower = sea + 0.315
      const m = ceil((h - lower) / 3.55)
      for (let i = 0; i < m; i++) {
        const y = mix(lower, h - 0.276, i / m),
          Y = mix(lower, h - 0.276, (i + 1) / m)
        let offset: V3 = j === 0 ? [0, 0, 0.09 * t] : [0.09 * s, 0, 0]
        g.rod([p[0], Y, p[2]], [q[0], Y, q[2]], 0.053, verdigris, 8)
        g.rod(add(p, [0, y, 0]), add(q, [0, Y, 0]), 0.047, lead, 9)
        g.rod(add(add(p, [0, Y, 0]), offset), add(add(q, [0, y, 0]), offset), 0.043, r() < 0.41 ? lead : rust, 8)
        for (let d of [p, q]) g.ball(d[0], Y, d[2], 0.172, 0.107, 0.17, ironBlue, 9, 7)
      }
    }
    // Tangential rods return to the concrete collar on the tower.
    for (let hh of [-1.321, floorLevel - 0.672, (floorLevel + h) * 0.5 + 0.247, h - 0.577]) {
      if (hh > h) continue
      let span = 5.493 + 0.0668 * hh
      const end: V3 = [-s * span, hh - 1.612, -t * span]
      g.rod([-1.117 * s, hh, 1.019 * t], end, 0.086, lead, 12)
      g.rod([1.196 * s, hh, -1.107 * t], end, 0.085, lead, 12)
    }
    g.pop()
  }
  // Tie the treads into the tower at each change of grade.
  for (let [x, y, z, a, d] of [
    [0, toe, 23, PI, 4.996],
    [2.17, toe, 23.89, PI, 5.886],
    [3.19, first, 25.339, half, 5.993],
    [3.223, first, 28.541, half, 6.122],
    [3.167, hidden, 31.763, half, 5.982],
    [-1.987, ledge, 30.04, 0.0, 5.974],
    [0.392, ledge, 30.557, 0.0, 5.532],
    [-3.51, top, 29.047, -half, 5.522],
    [-3.043, middle, 25.583, -half, 5.914],
    [-2.694, middle, 23.191, -half, 6.341],
    [-2.361, 11.924, 24.143, PI, 6.242],
    [2.953, high, 27.031, PI, 8.942],
    [2.887, last, 26.649, half, 6.186],
    [2.43, last, 29.461, half, 6.783],
    [-1.677, last, 29.27, 0, 7.338],
    [-2.987, last, 27.224, 0, 8.526],
    [-3.841, peak, 26.286, -half, 4.712],
    [-3.801, peak, 27.721, -half, 4.79],
    [3.836, peak, 26.339, half, 5.881],
    [3.843, peak, 27.781, half, 5.873]
  ]) {
    bracket(g, x, y - 0.076, z, d, a, 1.573 + d * 0.218)
  }
  // Structural shadow lines visible against the sky and below the first landing.
  for (let a of [0.406, 1.133, 1.986, 2.628, 3.692, 4.514, 5.272, 5.868]) {
    g.push(0, 0, centre, a).detail(9)
    for (let x of [-0.099, 0.094]) {
      g.rod([x, -2, 4.866], [x, 18.194, 3.092], 0.047, x > 0 ? lead : gun, 11)
      for (let p = 0; p < 11; p++) {
        const y = 1.183 + 1.651 * p
        g.box(0.0, y, 4.65 - 0.09 * y, 0.393, 0.073, 0.333, verdigris, 0.021)
        g.cyl(x, y, 4.731 - 0.09 * y, 0.071, 0.136, stain, 14, 0.011)
      }
    }
    g.pop()
  }
  // Truss carrying the suspended handles on the north-west side.
  const z = 35,
    H = last + 7.904,
    mid = 3.22
  g.push(0, 0, z)
  for (let n of [-1, 1]) {
    const x = n < 0 ? -3.941 : 8.488
    for (let k of [-1, 1]) {
      g.push(x, 0, k * 1.408).detail(9)
      g.cyl(0, (last + H) * 0.5, 0, 0.079, H - last + 0.48, ironBlue, 18, 0.011)
      for (let h of [last + 0.144, last + 1.33, H - 0.971, H - 0.155]) g.cyl(0, h, 0.0, 0.11, 0.24, stain, 16, 0.011)
      g.rod([-0.31 * n, H - 2.63, 0], [-1.317 * n, H, 0.0], 0.043, lead, 9)
      g.pop()
    }
    g.beam([x, H, -1.54], [x, H, 1.54], 0.16, 0.276, lead, 0.022)
    g.beam([x, H - 1.292, -1.437], [x, H, 1.437], 0.067, 0.073, copper, 0.007)
    g.push(x, H + 0.121, 0.0)
    signal(g, 0, 0.0, 0, 0.13, vermilion, 1.28)
    g.pop()
    for (let k of [-1, 1]) {
      g.rod([-4.396, H + 0.158 * k, n * 0.354], [8.799, H + 0.158 * k, n * 0.354], 0.067, lead, 11)
      for (let j = 0; j < 19; j++) {
        let u = -4.346 + 0.688 * j
        g.rod([u, H - 0.158, n * 0.354], [u + 0.687, H + 0.158, n * 0.354], 0.031, salt, 8)
      }
    }
  }
  g.box(mid, H, 0, 0.918, 0.477, 1.176, ironBlue, 0.069)
  for (let k of [-1, 1]) {
    g.box(mid + k * 0.267, H, 0, 0.104, 0.486, 1.204, yellowEdge, 0.019)
    g.rod([mid, H, 0.0], [0, axis + 1.851, -8], 0.039, gun, 8)
  }
  g.pop()
}

import { physical } from './type.ts'
function plaque(
  g: Stage,
  x: number,
  y: number,
  z: number,
  angle: number,
  id: number,
  w: number,
  stakes = false,
  tilt = 0,
  emit = 0.174
) {
  const h = w / ((physical as Record<number, number>)[id] || 1)
  g.push(x, y, z, angle, 0, tilt).detail(26)
  g.box(0, 0.0, 0.0, w + 0.042, h + 0.061, 0.062, ironBlue, 0.019)
  g.box(0.0, 0.0, 0.031, w + 0.021, h + 0.022, 0.027, lead, 0.011)
  g.print(0, 0.0, 0.046, w, h, id, X, Y, emit)
  for (let k of [-1, 1]) {
    for (let n of [-1, 1]) bolt(g, k * (w * 0.5 - 0.03), n * (h * 0.5 - 0.03), 0.041, 0.011, bright, 7)
    if (stakes) g.box(k * w * 0.396, -y * 0.513, -0.058, 0.049, y + 0.049, 0.071, lead, 0.007)
  }
  if (stakes) g.block(0, 0, w, 0.123, y + h * 0.5, -y)
  g.pop()
}
function conduit(g: Mesh, w: number, h: number, n = 4) {
  for (let i = 0; i < n; i++) {
    const y = h + 0.061 * i
    g.tube(
      [
        [-w / 2, y - 0.211, 0.082],
        [-w / 2, y - 0.13, 0.082],
        [-w * 0.5 + 0.129, y, 0.082],
        [w / 2 - 0.113, y, 0.082],
        [w / 2 + 0.01, y - 0.11, 0.082],
        [w / 2 + 0.01, y - 1.188, 0.082]
      ],
      0.021,
      i === 1 ? brass : lead,
      9
    )
  }
  for (let i = -3; i <= 3; i++) g.box(w * 0.139 * i, h + (n - 1) * 0.031, 0.121, 0.066, 0.068 * n, 0.031, salt, 0.008)
}
function office90(g: Stage) {
  for (let s of [-1, 1]) {
    g.push(s * 3.368, 0, 5.166, PI).detail(21)
    const w = 3.611
    g.block(0, 0, w, 0.189, 3.59)
    g.box(0, 0.564, 0, w, 1.128, 0.218, whitewash, 0.024)
    g.box(0, 2.999, 0, w, 1.072, 0.224, whitewash, 0.009)
    g.box(0, 1.157, 0.0, w + 0.074, 0.096, 0.493, verdigris, 0.021)
    for (let k = 0; k <= 4; k++) {
      const x = w * (k / 4 - 0.5)
      g.box(x, 1.898, 0.034, 0.109, 1.438, 0.192, ironBlue, 0.013)
      if (k < 4) g.box(x + w / 8, 2.246, 0.074, w / 4, 0.039, 0.066, coldSteel, 0.006)
    }
    for (let i of [-1, 1]) {
      g.box(-1.769 * s, 1.773, 0.123 * i, 0.212, 3.546, 0.193, ironBlue, 0.017)
      g.box(-1.769 * s, 0.316, 0.152 * i, 0.236, 0.633, 0.223, stain, 0.021)
      g.box(-1.769 * s, 0.521, 0.163 * i, 0.237, 0.061, 0.241, whiteBand, 0.003)
    }
    g.pop()
    g.box(s * 5.211, 3.011, 2.643, 0.227, 0.967, 5.167, glazed, 0.027)
    if (s < 0) g.box(s * 5.211, 1.216, 2.671, 0.237, 2.622, 5.157, whitewash, 0.021)
    g.box(s * 5.197, 0.342, s === 1 ? 3.774 : 2.668, 0.272, 0.712, s === 1 ? 2.815 : 5.121, ironBlue, 0.011)
  }
  g.block(-5.246, 2.656, 0.244, 5.249, 3.547)
  // Leave one complete service door on the east side for the lower path.
  g.box(5.214, 1.276, 3.899, 0.214, 2.517, 2.487, whitewash, 0.017)
  g.block(5.218, 3.78, 0.277, 2.838, 3.512)
  g.box(5.231, 1.211, 0.272, 0.212, 2.626, 0.424, base, 0.017)
  g.phase(
    '!homeward90',
    'ladderStop',
    [5.23, 0, 1.395],
    half,
    (p) => p.block(0, 0, 2.819, 0.336, 3.317, -0.031),
    [0, 4.241, 0],
    [0.863, 0.841, 1]
  )
  g.block(5.238, 0.274, 0.25, 0.442, 3.337)
  g.box(0, 3.459, 2.728, 10.828, 0.242, 5.581, lightPlate, 0.038)
  g.box(0, 2.983, 5.083, 3.714, 0.868, 0.237, green, 0.031)
  g.box(0.0, 2.493, 5.075, 3.738, 0.212, 0.456, ironBlue, 0.021)
  g.box(0.0, 3.412, 5.69, 11.184, 0.262, 0.769, verdigris, 0.025)
  for (let i = 0; i < 5; i++) {
    g.box(0.0, 3.283, 0.289 + 1.173 * i, 10.29, 0.191, 0.122, lead, 0.014)
  }
  for (let x of [-4.082, -0.001, 4.082]) {
    g.push(x, 0, 0.0)
    floodTube(g, 0, 3.082, x === 0 ? 4.691 : 1.437, x === 0 ? 1.838 : 1.489, x === 0 ? sodium : ice, 1.727)
    g.pop()
  }
  g.light(0.0, 3.016, 2.548, 0xffd8a2, 2.314, [1.146, 0.106, 1.163])
  g.shaft([-1.222, 2.769, 4.507], [-1.037, 0.037, 2.181], 0.1, 1.837, sodium, 0.0111, 0.391)
  plaque(g, 0, 2.945, 4.909, PI, P.keeper90, 2.426)
  plaque(g, 0.0, 2.916, 5.219, 0.0, P.keeper90, 2.563)
  plaque(g, 3.669, 1.392, 4.993, PI, P.repaint90, 1.594, false, 0.036)
  plaque(g, -3.182, 1.431, 4.921, PI, P.yellow90, 1.873)
  conduit(g, 9.833, 2.757)
  g.push(-5.036, 0.0, 2.373, half)
  conduit(g, 3.91, 2.656, 3)
  g.pop()
  toll(g, 2.658, 0, 0.469, 0, P.role90, 'phone', true)
  g.block(2.658, 0.461, 0.721, 0.662, 2.209)
  plaque(g, 2.649, 2.451, 0.131, 0, P.role90, 1.092)
  for (let j of [0, 1]) {
    g.push(-5.031, 1.802, 1.66 + 1.132 * j, half)
    electricBox(g, 0.0, 0.0, 0, 1.061, 1.306, j === 1 ? ironBlue : salt, j)
    g.pop()
  }
  g.block(-4.932, 2.22, 0.38, 2.641, 2.44)
  g.box(-3.391, 0.463, 0.144, 3.284, 0.936, 0.104, verdigris, 0.021)
  desk(g, -3.478, 0.846, 0.672, 2.865, 0.957, chestnut, 3)
  g.push(-2.677, 0.852, 0.851, 0.13)
  g.box(0, 0, 0, 0.197, 0.014, 0.269, paper, 0.004)
  g.print(0, 0.009, 0.0, 0.185, 0.262, P.shift90, X, back, 0.267)
  g.item('tideSheet', 0, 0.021, 0, 0.207, 2.26)
  g.pop()
  deskLamp(g, -3.212, 0.851, 0.452, -0.17)
  chair(g, -3.664, 0, 1.744, PI + 0.647, walnut, green)
  g.push(-3.837, 0.847, 0.419)
  rack(g, 0, 0, 0, 0.837, 0.477, 0.361, 2, ironBlue)
  g.item('speaker90', 0, 0.283, 0.243, 0.362, 2.438)
  g.pop()
  g.pin('voiceBox', -3.837, 1.091, 0.706)
  book(g, -3.481, 0.86, 0.931, 0.187, 0.063, 0.251, lead, -0.124)
  mug(g, -4.568, 0.852, 0.892)
  photo(g, -4.633, 0.844, 0.513, P.sunset, 0.283, 0.249)
  g.push(4.331, 0.0, 0.781, 0.312)
  drum(g, -0.181, 0, 0, ironBlue)
  drum(g, 0.435, 0, 0.04, stain, 0.257, 0.674)
  g.item('mailbag', -0.189, 0.877, 0, 0.241, 2.167)
  g.pop()
  g.pin('throughFrame', 0, 4.121, 20.431)
  g.pin('lensHalo', 0, axis, centre)
  g.pin('firstLink', 0, 0.693, 11.104)
}

function whistle(g: Stage) {
  g.push(-8, top, 31.793)
  // Pair of opposing foghorn bells fed by a low header. The nearest
  // flanged pipe is the visible obstacle in the slide.
  g.cyl(-1.327, 0.547, 0, 0.137, 1.229, lead, 22, 0.012)
  g.cyl(1.327, 0.547, 0, 0.137, 1.229, lead, 22, 0.012)
  for (let k of [1.334, 2.856]) {
    g.rod([-1.727, k, 0], [1.777, k, 0], k < 2 ? 0.216 : 0.146, stain, 42)
    for (let j of [-1, 1]) {
      for (let x of [1.01, 1.583]) {
        g.rod([j * x - 0.047, k, 0], [j * x + 0.047, k, 0], k < 2 ? 0.297 : 0.223, gun, 34)
        for (let w = 0; w < 9; w++) {
          const t = (w * TAU) / 9,
            R = k < 2 ? 0.247 : 0.184
          g.rod([j * x - 0.063, k + sin(t) * R, cos(t) * R], [j * x + 0.063, k + sin(t) * R, cos(t) * R], 0.013, brass, 6)
        }
      }
    }
  }
  for (let n of [-1, 1]) {
    g.cyl(n * 1.363, 2.361, 0.0, 0.166, 2.186, ironBlue, 34, 0.018)
    g.cyl(n * 1.363, 2.547, 0.0, 0.197, 0.124, coldSteel, 31, 0.021)
    g.cyl(n * 1.363, 2.441, 0.0, 0.197, 0.034, bright, 31, 0.012)
    g.box(n * 0.696, 3.417, 0, 1.882, 0.19, 0.353, lead, 0.021)
    g.push(n * 0.738, 3.957, 0.0, n < 0 ? 0.093 : -0.193, half - 0.11)
    g.lathe(
      0,
      0,
      0,
      [
        [0, -0.431],
        [0.185, -0.426],
        [0.182, -0.156],
        [0.142, 0.246],
        [0.187, 0.571],
        [0.267, 0.791],
        [0.349, 0.981],
        [0.51, 1.143],
        [0.646, 1.209],
        [0.681, 1.231],
        [0.676, 1.257],
        [0.646, 1.27],
        [0.593, 1.247],
        [0.45, 1.169],
        [0.271, 0.981],
        [0.191, 0.777],
        [0.074, 0.339],
        [0, 0.332]
      ],
      n < 0 ? ironBlue : salmon90,
      72
    )
    g.ring(0, 1.247, 0.0, 0.659, 0.039, lightPlate, 72, 12)
    g.cyl(0.0, -0.121, 0, 0.229, 0.132, brass, 32, 0.013)
    g.cyl(0.0, 0.81, 0, 0.191, 0.099, ink, 38, 0.011)
    g.pop()
  }
  plaque(g, 0, 2.139, 0.262, 0, P.under90, 2.113)
  for (let n of [-1, 1]) g.box(n * 0.941, 2.122, 0.191, 0.073, 1.426, 0.093, copper, 0.009)
  floodTube(g, 0, 2.819, 0.467, 1.248, sodium, 1.524)
  g.light(-0.681, 0.478, -0.363, sodium, 0.647, 0.313)
  g.pin('belowHorn', 0, 1.622, 0.326)
  g.pop()
  g.push(8, hidden, 36.348, PI)
  plaque(g, 0, 1.41, 0.144, 0, P.false90, 2.322, true)
  floodTube(g, 0.12, 1.971, 0.262, 1.073, ice, 0.746)
  g.item('fogSign', -0.064, 1.451, 0.196, 0.361, 2.211)
  g.pop()
  g.push(0, toe, 20.184, PI)
  plaque(g, 0.0, 1.35, 0.079, 0, P.yellow90, 1.924, true)
  g.item('workPass', 0, 1.366, 0.171, 0.339, 2.306)
  floodTube(g, 0, 1.811, 0.293, 1.63, sodium, 1.187)
  g.pop()
  g.pin('coveredEyes', -1.136, 10.012, 35)
  g.pin('tinyHand', -1.039, 10.112, 35)
  g.light(0.263, 10.65, 35.618, 0xffd48c, 4.312, 0.37)
  g.pin('fogValve', 3.359, 8.263, 35)
  g.pin('fore', 4.618, 19.76, 27)
}
const salmon90 = M(2, 0xb7653b, 1.07, 0.383, 0.426)
function gauge90(g: Mesh) {
  g.push(0.0, 0, 0, 0, half).detail(42)
  g.cyl(0, 0, 0.0, 0.361, 0.232, lead, 49, 0.028)
  g.cyl(0, 0.131, 0.0, 0.344, 0.071, bright, 57, 0.021)
  g.cyl(0, 0.19, 0.0, 0.332, 0.056, gun, 64, 0.011)
  g.ring(0, 0.232, 0.0, 0.332, 0.022, bright, 79, 10)
  g.disc(0, 0.216, 0, 0.313, ivory, 73, 1, true)
  g.pop()
  g.print(0, 0, 0.221, 0.496, 0.496, P.drum90, X, Y, 0.21)
  g.push(0.0, 0.0, 0.238, 0, 0, 1.47)
  g.box(0, 0.068, 0, 0.016, 0.266, 0.012, stain, 0.003)
  g.box(0.0, -0.049, 0.0, 0.031, 0.087, 0.017, ironBlue, 0.003)
  g.ball(0, 0, 0.011, 0.022, 0.022, 0.011, brass, 21, 12)
  g.pop()
}
function shelter90(g: Stage) {
  g.push(-8, middle, 17.32)
  // Sheet metal lean-to. The roof curls under like a rolled seam. Three
  // steel tabs hold the strip light clear of the damp edge.
  g.floor(0.0, -0.654, 3.868, 2.137, 0, 'wet')
  walkway(g, 3.847, 2.916)
  g.box(0.0, 1.578, -1.292, 4.031, 3.137, 0.233, ironBlue, 0.018)
  g.box(0.0, 1.693, -1.163, 3.747, 2.613, 0.117, glazed, 0.016)
  g.box(0.0, 3.127, 0.137, 4.139, 0.167, 3.684, verdigris, 0.019)
  g.block(0, -1.201, 4.181, 0.354, 3.326)
  for (let j = -11; j <= 11; j++) g.box(j * 0.18, 3.226, 0.137, 0.044, 0.089, 3.679, lead, 0.013)
  for (let i = 0; i < 4; i++) g.box(0.0, 3.04, 0.983 * i - 1.162, 4.031, 0.16, 0.117, lead, 0.012)
  for (let k of [-1, 1]) {
    g.box(k * 1.888, 0.617, 0.061, 0.191, 1.363, 2.868, whitewash, 0.028)
    g.box(k * 1.89, 2.811, 0.011, 0.167, 0.576, 2.861, ironBlue, 0.013)
    for (let z of [-1.272, 0.174, 1.414]) g.box(k * 1.878, 1.55, z, 0.186, 3.163, 0.159, z > 1.3 ? stain : gun, 0.021)
    g.block(k * 1.921, 0.0, 0.189, 3.122, 3.226)
    g.box(k * 1.878, 1.317, 0.062, 0.38, 0.137, 2.913, verdigris, 0.016)
    for (let z of [-1.27, 0.488, 1.296])
      g.beam([k * 1.893, -0.157, z], [k * 1.893, -2.121, z + 0.973], 0.194, 0.178, lead, 0.01)
  }
  plaque(g, 0, 2.866, 2.032, 0, P.rotor90, 2.293)
  g.box(0, 3.296, 2.049, 1.74, 0.097, 0.591, lead, 0.01)
  floodTube(g, 0.0, 3.256, 2.19, 1.236, ice, 0.823)
  g.light(-0.172, 2.764, 0.829, sodium, 2.992, [0.613, 0.119, 0.3])
  g.push(0, 2.717, 0.597)
  batten(g, 1.177, 0xffdbc1, 1.178)
  g.pop()
  g.shaft([-0.463, 2.653, 0.211], [0.13, 0.0, 1.779], 0.133, 1.972, sodium, 0.021, 0.163)
  desk(g, 0, 0.943, -0.41, 3.594, 1.124, lead, 3)
  g.push(-0.414, 1.618, -0.618, 0, -0.083).detail(32)
  panel(g, 0.0, 0, 0.0, 2.515, 1.117, 0.293, ironBlue, 0.036)
  g.push(0.011, 0.0, 0.137)
  gauge90(g)
  g.item('wind90', 0.041, 0.044, 0.252, 0.359, 2.361)
  g.pin('gauge90', 0.076, 0.133, 0.279)
  g.pop()
  g.pop()
  g.push(-1.256, 1.672, -0.401)
  for (let j of [-1, 1]) {
    g.cyl(0.0, 0.17 * j, 0.0, 0.073, 0.151, brass, 21, 0.013)
    signal(g, -0.139, 0.181 * j, 0.147, 0.086, j > 0 ? vermilion : sodium, 0.763)
  }
  g.pop()
  plaque(g, 0.488, 1.779, -0.37, 0, P.switch90, 0.493)
  g.push(0.489, 1.412, -0.317)
  valve(g, 0, 0.0, 0, 0.179, stain)
  g.pop()
  g.push(-0.463, 0.961, -0.007, 0.128)
  g.box(0, 0, 0, 0.272, 0.026, 0.364, ivory, 0.011)
  g.print(0, 0.017, 0, 0.247, 0.351, P.choice90, X, back, 0.268)
  g.item('ring90', 0, 0.026, 0, 0.194, 2.174)
  g.pin('windPaper', 0, 0.009, 0)
  g.pop()
  deskLamp(g, 1.442, 0.948, -0.579, 0.367)
  mug(g, 0.728, 0.952, -0.116, 0.042, enamel)
  rack(g, 1.061, 0.952, -0.084, 0.357, 0.323, 0.206, 2, verdigris)
  g.item('weather90', 1.082, 1.168, 0.01, 0.245, 1.964)
  g.item('air90', -1.113, 1.674, -0.291, 0.209, 1.876)
  g.actor('rotor90', 'rotor63', 1.021, 4.362, -0.639)
  g.cyl(1.021, 3.728, -0.639, 0.037, 1.338, whiteBand, 18, 0.008)
  g.cyl(1.021, 3.319, -0.639, 0.183, 0.254, stain, 24, 0.026)
  aerial(g, -1.187, 3.218, -0.114, 3.031, 0.615)
  g.pop()
}

// The objective centre is also the scope camera. A bolted observation
// platform sits just outside the landing so the truss is clear of both marks.
function scope90(g: Stage) {
  plate(g, -9.284, peak, 26.746, 1.545, 2.851)
  rail90(g, -9.24, peak, 25.456, 1.643)
  rail90(g, -9.24, peak, 28.017, 1.643, 0, salt, 0.438)
  rail90(g, -9.948, peak, 26.679, 2.542, half, salt, 0.477)
  g.push(-8.867, 20, 26.842).detail(47)
  g.block(0, 0, 0.751, 0.741, 1.822)
  g.lathe(
    0.0,
    0,
    0.0,
    [
      [0.344, 0.01],
      [0.344, 0.054],
      [0.31, 0.071],
      [0.193, 0.071],
      [0.176, 0.141],
      [0.138, 0.217],
      [0.14, 0.297],
      [0.112, 0.971],
      [0.145, 1.04],
      [0.145, 1.139],
      [0.151, 1.172],
      [0.18, 1.188],
      [0.178, 1.242],
      [0.141, 1.249]
    ],
    ironBlue,
    49
  )
  for (let n = 0; n < 8; n++) {
    const a = (TAU * n) / 8
    g.push(0.0, 0.0, 0.0, a)
    g.box(0.0, 0.106, 0.205, 0.037, 0.067, 0.117, lead, 0.007)
    g.cyl(0, 0.076, 0.294, 0.023, 0.032, stain, 8, 0.003)
    g.beam([0, 0.113, 0.247], [0, 0.378, 0.099], 0.03, 0.037, salt, 0.006)
    g.pop()
  }
  for (let y of [0.279, 0.971, 1.061, 1.118, 1.26, 1.29]) g.ring(0, y, 0, y < 1 ? 0.14 : 0.161, 0.014, brass, 61, 9)
  g.cyl(0, 1.291, 0, 0.146, 0.093, gun, 47, 0.017)
  g.cyl(0, 1.343, 0, 0.217, 0.061, verdigris, 63, 0.007)
  g.cyl(0, 1.398, 0.0, 0.202, 0.054, bright, 63, 0.006)
  for (let i = 0; i < 80; i++) {
    g.push(0, 1.397, 0.0, (TAU * i) / 80)
    g.box(0, i % 10 ? 0 : -0.007, 0.202, 0.004, i % 10 ? 0.014 : 0.034, 0.009, dark)
    g.pop()
  }
  g.push(0, 1.393, 0.0, -0.549)
  for (let k of [-1, 1]) {
    g.box(0.159 * k, 0.201, 0, 0.072, 0.471, 0.134, lead, 0.034)
    g.push(0.203 * k, 0.412, 0, 0, 0, -k * half)
    g.cyl(0, 0, 0, 0.091, 0.084, salt, 37, 0.017)
    g.cyl(0, 0.061, 0, 0.076, 0.068, bright, 41, 0.013)
    g.cyl(0, 0.095, 0, 0.063, 0.047, ironBlue, 38, 0.017)
    for (let j = 0; j < 24; j++) {
      g.push(0.0, 0.074, 0.0, (j * TAU) / 24)
      g.box(0, 0, 0.076, 0.011, 0.037, 0.009, brass, 0.002)
      g.pop()
    }
    g.pop()
    g.rod([0.172 * k, 0.317, -0.022], [0.219 * k, 0.163, -0.36], 0.021, brass, 18)
    g.rod([0.212 * k, 0.237, -0.212], [0.23 * k, 0.119, -0.471], 0.027, rubber, 21)
  }
  g.pop().pop()
  g.push(...northEye, -0.549, half + 0.148).detail(71)
  g.lathe(
    0,
    0,
    0.0,
    [
      [0.054, -1.361],
      [0.057, -1.294],
      [0.046, -1.203],
      [0.078, -1.165],
      [0.081, -1.094],
      [0.113, -1.024],
      [0.114, -0.895],
      [0.126, -0.771],
      [0.127, -0.502],
      [0.151, -0.457],
      [0.151, -0.398],
      [0.14, -0.374],
      [0.164, -0.251],
      [0.172, -0.217],
      [0.172, -0.148],
      [0.168, -0.121]
    ],
    salt,
    56
  )
  g.cyl(0, -0.138, 0, 0.157, 0.021, gun, 64, 0.004)
  g.ball(0.0, -0.131, 0.0, 0.133, 0.013, 0.133, lens90, 62, 13)
  for (const [y, r] of [
    [-1.294, 0.055],
    [-1.186, 0.067],
    [-1.078, 0.103],
    [-0.89, 0.115],
    [-0.518, 0.133],
    [-0.359, 0.143],
    [-0.17, 0.172],
    [-0.126, 0.167]
  ]) {
    g.cyl(0, y, 0.0, r, 0.026, lead, 56, 0.008)
    g.ring(0, y, 0.0, r, 0.006, bright, 52, 8)
  }
  g.cyl(0, -1.247, 0, 0.053, 0.062, bright, 53, 0.003)
  g.lathe(
    0.0,
    0.0,
    0.0,
    [
      [0.047, -1.299],
      [0.079, -1.37],
      [0.079, -1.383],
      [0.034, -1.381],
      [0.026, -1.36]
    ],
    rubber,
    54
  )
  g.ball(0, -1.35, 0, 0.034, 0.016, 0.034, wetMask, 36, 14)
  g.item('scope90', 0.0, -1.317, 0.0, 0.269, 2.436)
  g.pin('glass90', 0.0, -1.216, 0.0)
  g.pop()
  g.push(-8.977, 20, 25.473)
  plaque(g, 0.013, 1.313, 0.197, 0, P.sight90, 1.246, true)
  floodTube(g, 0.0, 1.651, 0.347, 0.817, sodium, 1.021)
  g.pop()
  g.light(-8.711, 22.045, 27.125, 0xffdc89, 1.894, 0.238)
  g.push(-9.103, 20, 27.699, PI - 0.611)
  rack(g, 0, 0, 0, 0.76, 0.524, 0.551, 3, verdigris)
  g.push(0.0, 0.539, 0.0, -0.133, 0.0, 0.031)
  g.box(0, 0, 0, 0.258, 0.036, 0.366, chestnut, 0.009)
  g.print(0, 0.021, 0, 0.234, 0.343, P.wake90, X, back, 0.243)
  g.item('nightWatch90', 0, 0.021, 0, 0.227, 2.241)
  g.pop()
  g.block(0.0, 0, 0.771, 0.559, 0.558)
  g.pop()
}
// An enclosed service lantern. The glowing core alone depends on the
// line, so the guard wires, lens and bracket stay after hanging up.
// Individual pressed-glass ribs with a narrow hot caustic at each
// shoulder. Aim the dark side up. Even with the bulb off the glass
// picks up a moving horizon between the brass stays.
function dioptric(g: Mesh, lit: boolean) {
  const lens = lit ? lamp(0xff9c39, 2.073) : M(11, 0xa75e26, 0.071, 0.095, 0.416)
  const lip = lit ? lamp(0xffdb91, 5.92) : M(11, 0xb68855, 0.117, 0.134, 0.314)
  const shade = lit ? lamp(0x983619, 0.799) : M(11, 0x694221, 0.113, 0.198, 0.416)
  for (let i = -4; i <= 4; i++) {
    const y = i * 0.02395,
      r = 0.12926 - 0.0047 * ((i * i) / 16)
    g.lathe(
      0,
      y,
      0,
      [
        [0.119, -0.012],
        [r - 0.001, -0.008],
        [r, -0.003],
        [r, 0.002],
        [r - 0.004, 0.009],
        [0.119, 0.012]
      ],
      Math.abs(i) === 4 ? shade : lens,
      72
    )
    g.ring(0, y - 0.0041, 0, r - 0.00243, 0.00285, lip, 68, 7)
  }
}
function signalGlass(g: Mesh) {
  dioptric(g, true)
}
export function roofBell(g: Stage, terminal = false) {
  g.push(-1.814, 3.948, 0.749).detail(38)
  g.cyl(0.0, 0.277, 0.0, 0.053, 0.686, coldSteel, 35, 0.006)
  g.cyl(0.0, 0.032, 0.0, 0.195, 0.061, verdigris, 43, 0.011)
  g.lathe(
    0,
    0.714,
    0,
    [
      [0.073, -0.166],
      [0.078, -0.089],
      [0.153, -0.071],
      [0.161, -0.014],
      [0.136, 0.013],
      [0.116, 0.023],
      [0.116, 0.226],
      [0.135, 0.236],
      [0.162, 0.245],
      [0.162, 0.291],
      [0.147, 0.298],
      [0.129, 0.369],
      [0.022, 0.415],
      [0, 0.415]
    ],
    wetMask,
    41
  )
  for (let h of [0.696, 0.969, 1.001]) g.ring(0, h, 0, 0.16, 0.012, brass, 41, 8)
  for (let j = 0; j < 8; j++) {
    let a = (j * TAU) / 8
    g.cyl(0.151 * sin(a), 0.837, 0.151 * cos(a), 0.012, 0.267, gun, 12)
  }
  g.push(0, 0.839, 0, 0, 0, 0, [1.091, 1.098, 1.091])
  dioptric(g, false)
  g.pop()
  g.actor('callSignal', 'signalGlass', 0, 0.839, 0, 0, 0, 0, [1.12, 1.098, 1.12])
  if (terminal) {
    g.pop()
    return
  }
  g.push(0.0, 0.359, 0.049, -0.294, -0.337)
  g.box(0, 0, 0, 0.774, 0.384, 0.064, lead, 0.012)
  g.box(0, 0, 0.035, 0.747, 0.353, 0.031, ironBlue, 0.008)
  g.push(0, 0.0, 0.053, 0, 0, -0.759, 1.062)
  g.tube(
    [
      [-0.181, 0.014, 0, 0.058],
      [-0.161, 0.093, 0, 0.045],
      [-0.078, 0.125, 0, 0.027],
      [0.01, 0.133, 0, 0.027],
      [0.093, 0.121, 0, 0.027],
      [0.164, 0.086, 0, 0.046],
      [0.175, 0.017, 0, 0.057]
    ],
    0.03,
    ivory,
    17
  )
  g.pop().pop()
  g.pop()
}

// A single child's rain boot, left on the first tread. The wet cuff is
// hollow; its reflection, sole and shadow remain visible from the gallery.
export function firstBoot(g: Mesh) {
  const lacquer = M(3, 0xffd43c, 0.117, 0.233, 0.103, 0.432),
    clay = M(17, 0xd49835, 0.074, 0.343, 0.088)
  g.push(0, 0, 0.031, -1.664, 0.0, 0.047, 1.031).detail(91)
  g.push(0.0, 0.0, -0.032, 0.0, 0.0, 0.0, [0.842, 1, 1.062])
  g.lathe(
    0,
    0,
    0,
    [
      [0.056, 0.033],
      [0.062, 0.072],
      [0.058, 0.092],
      [0.057, 0.114],
      [0.062, 0.142],
      [0.065, 0.189],
      [0.068, 0.221],
      [0.067, 0.237],
      [0.064, 0.245],
      [0.061, 0.244],
      [0.058, 0.238],
      [0.058, 0.221]
    ],
    lacquer,
    49
  )
  g.lathe(
    0,
    0,
    0,
    [
      [0.054, 0.081],
      [0.056, 0.132],
      [0.058, 0.221]
    ],
    clay,
    39
  )
  g.cyl(0, 0.145, 0, 0.056, 0.016, blackstone, 38)
  for (let [y, r] of [
    [0.197, 0.067],
    [0.202, 0.067],
    [0.237, 0.065]
  ])
    g.ring(0, y, 0, r, 0.0023, whiteBand, 42, 7)
  g.box(0.0, 0.212, -0.068, 0.017, 0.079, 0.007, stain, 0.003)
  g.pop()
  g.ball(0.0, 0.049, 0.016, 0.056, 0.047, 0.107, clay, 44, 22)
  g.ball(0.0, 0.062, 0.036, 0.055, 0.039, 0.086, lacquer, 41, 21)
  g.ball(0.0, 0.031, 0.014, 0.058, 0.025, 0.111, stain, 42, 14)
  g.ball(0.0, 0.051, 0.071, 0.055, 0.032, 0.052, lacquer, 28, 14)
  g.rod([0, 0.064, -0.011], [0.0, 0.147, -0.038], 0.049, lacquer, 26)
  for (let k = -8; k < 9; k++) {
    const z = k * 0.011
    g.box(0.0, 0.009, z + 0.016, 0.087 * (1 - 0.42 * (k / 8) ** 2), 0.014, 0.008, rubber, 0.003)
  }
  g.push(0.057, 0.146, -0.031, half, 0.073, 0.162)
  for (let j = 0; j < 5; j++) {
    g.push(0.0, 0.0, 0.0, 0, 0, (j * TAU) / 5)
    g.rod([0, 0.015, 0], [0, -0.004, 0.0], 0.00256, green, 8)
    g.pop()
  }
  g.pop().pop()
}
function landingWest(g: Stage) {
  // Window frames and station clock sit on the sea side of the upper span.
  g.push(0, 0, 0).detail(21)
  for (let k of [-1, 1]) {
    for (let x of [1.091, 2.978]) {
      g.box(k * x, 1.412, 1.263, 0.084, 2.887, 0.127, verdigris, 0.021)
      g.box(k * x, 0.573, 1.317, 0.103, 1.113, 0.052, lead, 0.009)
    }
    g.box(k * 2.041, 1.048, 1.353, 2.055, 0.104, 0.382, whiteBand, 0.026)
    g.box(k * 2.043, 2.761, 1.225, 2.102, 0.089, 0.139, salt, 0.01)
    g.box(k * 2.041, 1.686, 1.28, 1.839, 0.055, 0.026, salt, 0.007)
    g.rod([k * 3.181, 0.0, 1.36], [k * 3.181, 2.756, 1.36], 0.059, ironBlue, 14)
    for (let y of [0.379, 0.612, 1.474, 2.447]) g.cyl(k * 3.181, y, 1.36, 0.071, 0.039, bright, 21)
    for (let j = 0; j < 6; j++) g.box(3.624 * k, 2.964, -2.439 + 0.69 * j, 0.036, 0.096, 0.367, stain, 0.007)
  }
  for (let i = 0; i < 16; i++) g.box(0.0, 3.169, -2.413 + 0.241 * i, 7.237, 0.021, 0.029, worn, 0.007)
  g.box(0, 3.063, 1.439, 7.204, 0.192, 0.114, verdigris, 0.012)
  for (let i = -4; i <= 4; i++) {
    if (i === 0) continue
    const u = i * 0.704
    g.cyl(u, 3.579, -2.517, 0.036, 0.831, gun, 12)
    g.cyl(u, 3.62, -2.517, 0.052, 0.112, stain, 12)
  }
  g.rod([-2.822, 3.961, -2.517], [2.822, 3.961, -2.517], 0.041, salt, 18)
  g.rod([-2.822, 3.484, -2.517], [2.822, 3.484, -2.517], 0.026, gun, 14)
  plaque(g, -0.043, 2.574, 1.419, 0, P.finder90, 1.697, true)
  g.push(-1.814, 3.423, 1.298)
  for (let j = 0; j < 6; j++) g.box(0, 0.069 * j - 0.144, 0, 0.794, 0.026, 0.071, dark, 0.007)
  g.pop()
  for (let k of [-1, 1])
    for (let i = 0; i < 5; i++) {
      g.box(k * 0.574, 0.079, 0.4 + 0.461 * i, 0.052, 0.014, 0.367, whiteBand)
    }
  g.push(-1.939, 3.254, -0.153)
  g.tube(
    [
      [0, 0.236, 0.78],
      [0, 0.113, 0.072],
      [0.219, 0.027, 0.0],
      [1.193, 0.03, -0.142],
      [1.781, 0.026, 0.05],
      [2.118, 0.024, 0.529],
      [2.137, 0.021, 1.643],
      [2.145, -0.164, 1.693],
      [2.184, -0.473, 1.712]
    ],
    0.034,
    gun,
    11
  )
  g.pop()
  for (let j = 0; j < 13; j++) {
    const y = 0.219 + 0.245 * j,
      z = 1.85 - 0.274 * j
    g.box(3.833, y, z, 0.922, 0.025, 0.037, yellowEdge, 0.004)
    if (j % 3 === 0) g.box(3.381, y - 0.068, z - 0.1, 0.043, 0.147, 0.113, stain, 0.021)
  }
  g.beam([3.461, 0.03, 1.711], [3.461, 3.022, -1.831], 0.098, 0.152, ironBlue, 0.014)
  g.box(3.824, 0.086, 2.049, 1.171, 0.068, 0.419, lead, 0.011)
  g.push(3.819, 0.223, 1.622)
  g.ball(0.01, 0.001, 0.05, 0.097, 0.0024, 0.124, dark, 21, 14)
  firstBoot(g)
  g.pop()
  g.push(3.293, 0.079, 2.012, 0.408)
  g.box(0, 0.052, 0, 0.289, 0.07, 0.359, walnut, 0.013)
  g.print(0, 0.092, 0, 0.247, 0.336, P.shift90, X, back, 0.111)
  g.pop()
  g.light(0.091, 2.277, 2.881, 0xffecca, 4.192, 0.473)
  g.light(3.851, 1.445, 2.166, 0xffd087, 4.037, 0.412)
  g.light(2.465, 3.729, 1.981, 0x93c8ec, 5.718, 0.362)
  g.pin('shoreShoe', 3.819, 0.412, 1.678)
  g.pop()
}

import { wirePoint, freight90 as cable, axleHeight, sling } from '../play/trolley.ts'
const receiving = 0.428
function freight(g: Stage) {
  g.phase(
    '!putItOut90',
    'ladderStop',
    [5.244, peak, 27],
    half,
    (p) => p.block(0, 0, 2.846, 0.386, 3.864, -0.234),
    [0, 4.373, 0]
  )
  g.lines.push({
    id: 'truck90',
    at: cable.start,
    dir: 1,
    across: true,
    length: cable.length,
    rest: 0,
    end: 1,
    width: 0.646,
    cable
  })
  g.actor('truck90', 'freight90Rig', 0, 0, 0)
  g.item('coat90', 51.283, 2.618, 27, 0.548, 3.899)
  g.pin('something', 32.678, 7.719, 27)
  const track = Array.from({ length: 154 }, (_, i) => wirePoint(cable, -2.179 + (cable.length + 6.585) * (i / 153)))
  g.tube(track, 0.019, chrome, 16)
  g.lesson(7.74, 27, 4.697, 2.996, '走って跳び、<kbd>Space</kbd> 長押しで滑車へ', 'putItOut90', peak)
  rock(g, 55.228, receiving, 26.186, 7.037, 6.914)
  g.safe(54.837, receiving, 27, 55.058, 1.738, 20.621, 2.196, '荷受所')
  loading(g, track[0], false)
  loading(g, track[track.length - 1], true)
  depot(g)
}
function trolleySling(g: Mesh) {
  g.push(0, -sling, 0).detail(7)
  g.rod([0, 0, -0.619], [0, 0, 0.619], 0.035, paths, 32)
  for (let k of [-1, 1]) {
    const z = k * 0.535
    g.beam([-0.014, 0.041, z], [0, 0.443, z], 0.051, 0.069, lead, 0.011)
    g.rod([0, 0.424, z], [0.0, sling, 0.131 * k], 0.03, chrome, 18)
    g.rod([0, 0.014, z], [0, 0.437, z], 0.023, yellowEdge, 20)
    g.rod([0, 0, k * 0.089], [0, 0, k * 0.431], 0.042, rubber, 27)
    for (let i = 0; i < 9; i++) {
      const v = k * (0.136 + i * 0.032)
      g.rod([0, 0, v], [0, 0, v + 0.008], 0.0437, brass, 28)
    }
    for (let v of [0.073, 0.443, 0.584]) g.rod([0, 0, k * (v - 0.018)], [0, 0, k * (v + 0.018)], 0.046, amber, 26)
    g.rod([0, 0, k * 0.482], [0, 0, k * 0.569], 0.077, verdigris, 24)
    g.rod([0, 0, k * 0.569], [0, 0, k * 0.601], 0.056, brass, 8)
    g.ball(0.0, 0.423, z, 0.046, 0.049, 0.052, bright, 18, 12)
  }
  g.pop()
}
function trolleyWheel(g: Mesh) {
  g.push(0, 0, 0, 0, half).detail(7)
  g.lathe(
    0,
    0,
    0,
    [
      [0.014, -0.087],
      [0.05, -0.087],
      [0.055, -0.056],
      [0.106, -0.049],
      [0.134, -0.049],
      [0.142, -0.046],
      [0.142, -0.031],
      [0.124, -0.019],
      [0.118, 0],
      [0.124, 0.019],
      [0.142, 0.031],
      [0.142, 0.046],
      [0.133, 0.049],
      [0.107, 0.047],
      [0.063, 0.02],
      [0.053, 0.071],
      [0.045, 0.087],
      [0.014, 0.087]
    ],
    copper,
    44
  )
  g.cyl(0, 0, 0, 0.046, 0.217, gun, 34, 0.007)
  for (let i = 0; i < 8; i++) {
    g.push(0, 0, 0, (TAU * i) / 8)
    for (let k of [-1, 1]) g.cyl(0.087, k * 0.046, 0.0, 0.012, 0.022, bright, 10, 0.003)
    g.pop()
  }
  g.pop()
}
function freight90Rig(g: Mesh) {
  g.push().detail(9)
  for (let k of [-1, 1]) {
    g.box(0, 0.028, k * 0.117, 0.687, 0.202, 0.027, salmon90, 0.013)
    g.box(0, 0.023, k * 0.132, 0.667, 0.036, 0.004, whiteBand, 0.002)
    for (let x of [-0.189, 0.189]) {
      g.rod([x, axleHeight, -0.146], [x, axleHeight, 0.146], 0.034, chrome, 18)
      g.rod([x, axleHeight, k * 0.117], [x, axleHeight, k * 0.157], 0.048, lead, 8)
    }
  }
  g.box(0, 0.318, 0, 0.713, 0.039, 0.254, verdigris, 0.016)
  g.rod([0, 0, -0.172], [0, 0, 0.172], 0.056, gun, 18)
  for (let x of [-0.273, 0.273]) for (let k of [-1, 1]) g.box(x, 0.177, k * 0.109, 0.049, 0.259, 0.022, salmon90, 0.011)
  g.pop()
}
function loading(g: Stage, start: V3, end: boolean) {
  const y = end ? receiving : peak,
    h = start[1] - y
  g.push(start[0], y, centre, end ? -half : half)
  for (const k of [-1, 1]) {
    const x = k * 1.166
    g.box(x, h * 0.5, 0, 0.224, h + 0.604, 0.227, verdigris, 0.013)
    g.block(x, 0, 0.277, 0.254, h + 0.591)
  }
  g.box(0, h, 0, 2.709, 0.276, 0.278, lead, 0.028)
  g.box(0, h + 0.327, 0.045, 2.792, 0.059, 0.244, ironBlue, 0.012)
  const c = end ? vermilion : sodium
  for (const k of [-1, 1]) {
    const x = k * 1.166
    g.box(x, 0, 0, 0.451, 0.15, 0.517, lead, 0.017)
    for (let j of [-1, 1]) for (let l of [-1, 1]) g.cyl(x + j * 0.169, 0.094, 0.197 * l, 0.027, 0.093, bright, 6, 0.002)
    g.box(x, 0.68, 0, 0.237, 0.466, 0.237, whiteBand, 0.008)
    g.box(x, 0.884, 0, 0.244, 0.081, 0.241, stain, 0.007)
    g.box(x, h + 0.311, 0, 0.271, 0.226, 0.269, lead, 0.009)
    g.beam([x, h - 0.926, 0], [0.42 * k, h, 0], 0.122, 0.143, lead, 0.013)
    for (let f of [-1, 1]) {
      g.push(x * 0.895, h - 0.089, f * 0.154, f > 0 ? 0 : PI)
      g.box(0, 0, 0, 0.443, 0.399, 0.029, verdigris, 0.023)
      for (let i of [-1, 1]) for (let j of [-1, 1]) bolt(g, i * 0.136, j * 0.134, 0.024, 0.026, brass)
      g.pop()
    }
    g.push(x, h + 0.574, 0)
    marineLight(g, 0.0, c)
    g.pop()
    g.light(x, h + 0.636, -0.1, c, 1.512, 0.28)
    g.rod([k * 0.113, h, -0.139], [k * 0.113, h, 0.352], 0.042, brass, 20)
    g.beam([x * 1.034, 0.137, -0.817], [x, 0.991, -0.134], 0.084, 0.091, coldSteel, 0.016)
  }
  // Terminal capture spring, guard and pair of turnbuckles.
  g.rod([0, h, -0.342], [0, h, 0.52], 0.081, lead, 26)
  g.push(0.0, h, 0.397, 0, half).detail(12)
  g.cyl(0.0, 0.0, 0.0, 0.108, 0.49, gun, 24)
  for (let i = 0; i < 8; i++) g.ring(0, i * 0.052 - 0.191, 0, 0.109, 0.022, bright, 28, 9)
  g.cyl(0, 0.241, 0, 0.164, 0.068, rubber, 28, 0.017)
  g.pop()
  g.pop()
}
function depot(g: Stage) {
  const y = receiving
  // Retaining wall and timber cladding. Paired shunt warehouse, illuminated inside.
  g.push(54.829, y, 27)
  rail90(g, -1.942, 0, -1.704, 2.167)
  rail90(g, -3.006, 0, -2.949, 2.567, half)
  rail90(g, 0.414, 0, 2.443, 6.794)
  rail90(g, 3.688, 0, 0.064, 4.615, half)
  for (let x of [-3.116, -1.568, -0.07, 1.441, 2.932]) {
    g.box(x, -4.892, 2.633, 0.247, 9.725, 0.448, stain, 0.054)
    g.box(x, -2.148, 2.636, 0.289, 0.221, 0.497, verdigris, 0.012)
    g.box(x, -0.779, 2.634, 0.274, 0.181, 0.469, salt, 0.009)
  }
  g.push(2.86, 0.0, 0.02, -half)
  g.box(0, 3.569, 0, 5.471, 1.85, 1.966, glazed, 0.039)
  g.box(0, 4.421, 0, 5.897, 0.223, 2.421, ironBlue, 0.048)
  for (let k of [-1, 1]) {
    g.box(2.463 * k, 1.447, 0, 0.292, 2.9, 0.563, ironBlue, 0.017)
    g.box(2.463 * k, 2.022, 0.326, 0.299, 1.339, 0.172, whiteBand, 0.022)
    g.block(2.463 * k, 0, 0.282, 0.579, 4.295)
    g.rod([k * 2.463, 4.49, -0.771], [k * 2.463, 5.384, -0.771], 0.039, chrome, 20)
    g.cyl(2.463 * k, 4.548, -0.771, 0.079, 0.091, brass, 19, 0.012)
  }
  plaque(g, 0.0, 3.521, 1.033, 0, P.last90, 3.63)
  g.push(-1.839, 2.117, 1.087)
  g.box(0, 0.0, 0.0, 0.529, 0.766, 0.136, ironBlue, 0.046)
  g.push(0.0, 0.082, 0.073, 0, half)
  g.lathe(
    0,
    0,
    0,
    [
      [0, 0.184],
      [0.035, 0.184],
      [0.053, 0.163],
      [0.102, 0.155],
      [0.149, 0.123],
      [0.188, 0.069],
      [0.211, 0.016],
      [0.211, -0.04],
      [0.179, -0.021],
      [0.152, 0.02],
      [0.128, 0.076],
      [0, 0.105]
    ],
    copper,
    51
  )
  g.cyl(0, 0.191, 0.0, 0.031, 0.068, bright, 8, 0.005)
  g.pop()
  g.rod([0, -0.288, 0.098], [0.18, -0.087, 0.233], 0.017, brass, 21)
  g.ball(0.18, -0.087, 0.233, 0.031, 0.038, 0.041, salt, 23, 14)
  g.box(0.0, -0.292, 0.059, 0.23, 0.079, 0.046, brass, 0.009)
  g.pin('dockBell', 0.0, 0.071, 0.161)
  g.light(0.186, 0.112, 0.794, 0xffc270, 1.128, 0.2)
  g.pop()
  for (let i = -1; i <= 1; i++) {
    g.box(i * 1.448, 4.142, 1.243, 0.056, 0.071, 0.483, lead, 0.016)
    g.rod([i * 1.448, 4.135, 1.427], [i * 1.448, 4.013, 1.427], 0.031, bright, 17)
    g.cyl(i * 1.448, 4.018, 1.427, 0.151, 0.062, lead, 31, 0.016)
    g.ball(i * 1.448, 3.954, 1.427, 0.093, 0.081, 0.093, amber, 26, 15)
    g.light(i * 1.448, 3.933, 1.548, sodium, 0.619, 0.171)
  }
  for (let k of [4.762, 5.347]) g.rod([-2.453, k, -0.771], [2.453, k, -0.771], 0.031, lead, 16)
  g.pop()
  // Gantry and entry plate under the wire.
  g.push(-0.012, 0.0, -4.044)
  depotShed(g)
  g.pop()
  for (let x of [-2.869, -1.19, 1.67, 3.347]) {
    g.box(x, 0.011, 0.001, 0.093, 0.023, 2.995, yellowEdge, 0.006)
  }
  for (let k of [-1, 1])
    for (let i = 0; i < 9; i++) {
      g.push((i / 8 - 0.5) * 5.94, 0.016, 1.376 * k, 0.28 * k)
      g.box(0, 0, 0, 0.321, 0.019, 0.087, whiteBand, 0.003)
      g.pop()
    }
  g.light(1.116, 2.767, -0.139, 0xf4c397, 6.237, 0.591)
  g.glow(2.812, 3.733, -1.951, sodium, 1.421, 0.17)
  g.pop()
  // Signs straddle the first pylon, away from both of the other landings.
  g.push(5.09, peak, 27, -half)
  plaque(g, 0, 3.106, 0.061, 0, P.break90, 2.641)
  for (let k of [-1, 1]) {
    g.box(k * 1.228, 1.541, -0.046, 0.128, 3.252, 0.137, lead, 0.016)
    g.box(k * 1.229, 0.064, -0.046, 0.316, 0.155, 0.292, brass, 0.02)
  }
  g.box(0, 2.601, 0.288, 1.633, 0.132, 0.26, lead, 0.032)
  g.rod([-0.69, 2.58, 0.361], [0.69, 2.58, 0.361], 0.038, cold, 19)
  g.light(0, 2.457, 0.449, 0xb8edff, 2.327, 0.178)
  g.pop()
  for (let k of [-1, 1]) {
    g.push(3.461, peak, 27 + 2.681 * k, -half - 0.653 * k)
    plaque(g, 0.0, 1.162, 0.054, 0, P.launch90, 1.367, true)
    g.pop()
    g.beam([3.294, 18.252, 27 + k], [6.171, 19.743, 27 + k], 0.184, 0.246, lead, 0.013)
    g.beam([3.519, 16.264, 27 + k], [9.408, 19.743, 27 + k], 0.188, 0.211, lead, 0.013)
    g.beam([6.183, 18.02, 27 + k], [6.202, 19.733, 27 + k], 0.123, 0.176, salt, 0.01)
  }
  // Spool and brake housing on the outside face of the gantry.
  g.push(8.453, peak, 25.479, 0.0, 0.0, 0.0, 1)
  g.box(0, 0.587, -0.154, 1.122, 1.184, 0.501, ironBlue, 0.041)
  g.box(0, 0.398, -0.149, 1.151, 0.184, 0.519, stain, 0.008)
  coil(g, 0.424, 0.983, 0.087, 0.233, pedal, 0.037, 6)
  g.push(-0.164, 1.466, -0.156, 0, half)
  g.cyl(0.0, 0.0, 0.0, 0.291, 0.651, copper, 36, 0.021)
  for (let i = 0; i < 14; i++) g.ring(0, -0.237 + 0.035 * i, 0, 0.283, 0.017, lead, 28, 7)
  for (let i of [-1, 1]) g.cyl(0.0, i * 0.319, 0.0, 0.348, 0.068, salmon90, 34, 0.021)
  g.pop()
  g.pop()
}
function depotShed(g: Stage) {
  rock(g, 0, 0, 0, 5.746, 3.384)
  g.box(0, 3.784, 0.0, 6.694, 0.206, 4.393, base, 0.051)
  g.box(0, 3.907, 0.0, 6.756, 0.123, 4.397, ironBlue, 0.014)
  for (let k of [-1, 1]) {
    const x = 2.794 * k
    g.box(x, 1.861, 0.0, 0.157, 3.739, 3.409, glazed, 0.009)
    g.block(x, 0, 0.173, 3.488, 3.727)
    for (let z of [-1.649, 1.649]) {
      g.box(x, 1.869, z, 0.249, 3.794, 0.267, ironBlue, 0.013)
      g.box(x, 0.437, z, 0.279, 0.873, 0.299, stain, 0.023)
      g.box(x, 2.893, z, 0.263, 0.061, 0.287, salt, 0.005)
    }
    for (let i = 0; i < 8; i++) g.box(k * 2.893, 1.817, -1.383 + i * 0.396, 0.031, 3.627, 0.079, lead, 0.009)
    for (let z of [-1, 1]) g.box(1.962 * k, 1.821, z * 1.61, 1.697, 3.634, 0.193, whitewash, 0.017)
    for (let z of [-1, 1]) g.block(1.983 * k, 1.612 * z, 1.746, 0.223, 3.618)
    g.box(k * 1.069, 1.583, 1.66, 0.104, 3.206, 0.276, verdigris, 0.013)
  }
  g.box(0.0, 3.327, -1.647, 2.374, 0.639, 0.254, verdigris, 0.017)
  g.box(0.0, 3.317, 1.683, 2.364, 0.731, 0.24, ironBlue, 0.013)
  plaque(g, 0, 3.313, 1.852, 0, P.left90, 1.955)
  g.box(0, 3.553, 1.967, 1.838, 0.084, 0.12, lead, 0.013)
  g.rod([-0.822, 3.507, 1.982], [0.822, 3.507, 1.982], 0.035, amber, 23)
  g.light(0.0, 3.341, 2.023, sodium, 2.781, 0.323)
  g.box(0, 3.441, 0.1, 0.44, 0.106, 2.38, lead, 0.014)
  for (let k of [-1, 1]) g.rod([k * 0.144, 3.382, -1.014], [k * 0.144, 3.382, 1.236], 0.044, cold, 19)
  g.light(0, 3.19, 0.097, 0xc1edf9, 6.119, [0.393, 0.212, 1.009])
}

function wireBail(g: Mesh) {
  g.push().detail(9)
  g.push(0, 0.0, 0, half, half, 0, [0.794, 1, 1.559]).ring(0, 0, 0, 0.103, 0.022, brass, 34, 9).pop()
  g.cyl(0, -0.194, 0, 0.031, 0.199, chrome, 20, 0.007)
  g.push(0, -0.293, 0, half)
  g.box(0, 0, 0, 0.738, 0.076, 0.088, stain, 0.01)
  g.box(0, -0.049, 0.0, 0.598, 0.029, 0.101, lead, 0.007)
  for (let k of [-1, 1]) {
    g.cyl(0.291 * k, 0.052, 0, 0.054, 0.057, bright, 10, 0.004)
    g.rod([k * 0.303, -0.011, 0.0], [k * 0.303, -0.104, 0.0], 0.039, chrome, 18)
    g.ball(k * 0.303, -0.104, 0, 0.037, 0.039, 0.037, bright, 16, 10)
  }
  g.pop()
  g.pop()
}

// Transverse section through a house. Every piece, including the floor's pull,
// travels with the door. No translation of the hinge or its cast iron shoes.
const lintel = M(14, 0x6d4937, 0.83, 0.421, 0.08)
const oldPine = M(13, 0xe8bf8e, 1.163, 0.471, 0.06)
const bamboo = M(13, 0xe5bd94, 0.379, 0.474, 0.07)
const patina = M(4, 0x405963, 0.57, 0.451, 0.413)
const width90 = 2.632,
  length90 = 6.688,
  run90 = 1.677,
  upper90 = 0.689
const movingWings = ['wing90Teal', 'wing90Ochre', 'wing90Isobe', 'wing90Dormitory', 'wing90Photo'] as const
function fusuma(g: Mesh, index: number) {
  const call = index % 2 === 0
  const tone = call ? ironBlue : stain
  const paperGlow = M(
    11,
    index === 2 ? 0xffb259 : index === 3 ? 0xff9351 : index === 4 ? 0xda715b : call ? 0xffd684 : 0xff955c,
    1,
    0.642,
    0.051,
    0.077,
    42
  )
  const jamb = index === 2 ? oldPine : index === 3 ? verdigris : index === 4 ? chestnut : lintel
  const sheer = M(14, 0xf2ddb5, 1.441, 0.8, 0.028)
  const l = length90 * 0.5
  g.box(1.316, -0.167, 0, width90, 0.123, length90 - 0.029, lintel, 0.013)
  for (let i = 0; i < 12; i++) {
    const x = 0.123 + i * 0.217
    g.box(x, -0.234, 0, 0.21, 0.039, length90 - 0.048, wood, 0.006)
  }
  for (let s of [-1, 1]) {
    g.box(1.316, -0.081, s * (l - 0.062), width90, 0.196, 0.081, jamb, 0.012)
    g.box(1.316, -0.021, s * (l - 0.086), width90 - 0.136, 0.058, 0.021, bright, 0.006)
    for (let y of [-0.149, -0.039]) {
      g.box(1.316, y, s * (l - 0.019), width90 - 0.132, 0.054, 0.016, tone, 0.006)
    }
    for (let j = 0; j < 8; j++) g.cyl(0.214 + j * 0.309, 0.023, s * (l - 0.061), 0.016, 0.014, brass, 12, 0.004)
  }
  for (let x of [0.058, 2.571]) {
    g.box(x, -0.089, 0, 0.119, 0.208, length90 - 0.089, jamb, 0.017)
    g.box(x, -0.201, 0, 0.166, 0.096, length90 - 0.076, tone, 0.016)
    g.box(x, 0.013, 0, 0.048, 0.014, length90 - 0.124, call ? verdigris : stain, 0.004)
    for (let n = 0; n < 9; n++) {
      let z = -l + 0.223 + n * 0.78
      g.cyl(x, 0.02, z, 0.013, 0.023, chrome, 12, 0.006)
      if (x < 1) {
        g.push(-0.028, 0.0, z, 0, half)
        g.cyl(0, 0, 0, 0.062, 0.223, brass, 21, 0.008)
        for (let i of [-1, 1]) g.cyl(0, 0.078 * i, 0, 0.07, 0.026, green, 23, 0.004)
        g.pop()
        g.box(0.144, 0.0, z, 0.252, 0.036, 0.103, brass, 0.009)
        g.cyl(0.221, 0.017, z, 0.016, 0.011, chrome, 6, 0.002)
      }
    }
  }
  // Each side has its own paper panels, hand-planed frames and oxidised catches.
  for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) * 1.604
    const section = i === 0 || i === 3
    const offset = i % 2 ? 0.004 : 0.0
    g.push(0, offset, z)
    g.box(1.317, -0.126, 0, 2.378, 0.086, 1.604, sheer, 0.009)
    for (let s of [-1, 1]) {
      const edge = 0.755 * s
      g.box(1.315, -0.046, edge, 2.397, 0.099, 0.084, jamb, 0.009)
      g.box(1.399, -0.003, edge + 0.033 * s, 2.191, 0.016, 0.019, brass, 0.003)
    }
    if (section) {
      g.push(1.553, -0.272, -0.112, half, 0, 0)
      g.box(0, 0.004, 0, 1.142, 0.045, 0.492, jamb, 0.019)
      g.print(0, -0.022, 0, 1.068, 0.432, call ? P.open90 : P.shut90, X, Z, 0.361)
      for (const k of [-1, 1]) g.cyl(0.523 * k, -0.019, 0.171, 0.018, 0.023, brass, 13, 0.002)
      g.pop()
      // Shitomi panels with overlapping boards, a handle and a nailed paper ticket.
      for (let j = 0; j < 9; j++) {
        const x = 0.263 + j * 0.264
        g.box(x, -0.032, 0, 0.26, 0.072, 1.443, index > 1 ? jamb : wetPlank, 0.011)
      }
      for (let x of [0.207, 1.081, 2.393]) g.box(x, 0.004, 0, 0.044, 0.025, 1.433, lintel, 0.006)
      let p = i === 0 ? 0.498 : -0.498
      g.cyl(1.098, 0.013, p, 0.087, 0.012, bright, 37, 0.006)
      g.cyl(1.098, 0.021, p, 0.064, 0.009, bakelite, 35, 0.004)
      g.ring(1.098, 0.024, p, 0.061, 0.004, brass, 37)
      g.box(1.098, 0.026, p, 0.083, 0.006, 0.013, brass, 0.002)
      g.push(1.833, 0.008, 0.232, i === 0 ? 0.021 : PI + 0.026)
      g.box(0, 0, 0, 0.727, 0.024, 0.213, tone, 0.005)
      for (let k = 0; k < 4; k++) g.cyl(k % 2 ? 0.337 : -0.337, 0.016, k < 2 ? 0.086 : -0.086, 0.01, 0.011, brass, 9, 0.002)
      g.print(0, 0.014, 0, 0.643, 0.203, call ? P.open90 : P.shut90, X, back, 0.173)
      g.pop()
      if (index === 2) {
        g.push(1.101, 0.023, -0.302, half)
        g.box(0, 0, 0, 0.148, 0.017, 0.673, bamboo, 0.004)
        g.print(0, 0.01, 0, 0.143, 0.635, P.grew90, X, back, 0.207)
        g.pop()
      }
    } else {
      // Exterior side of the wall. Behind the screen the silhouette is reversed.
      g.plane(1.631, -0.259, 0, 1.639, 1.418, paperGlow, X, Z, 0, 1.604 * (i - 1))
      for (let k = 0; k < 9; k++)
        g.box(0.813 + k * 0.205, -0.269, 0, k === 0 || k === 8 ? 0.043 : 0.022, 0.027, 1.462, jamb, 0.006)
      for (let k = -3; k <= 3; k++) g.box(1.636, -0.272, k * 0.237, 1.618, 0.047, k % 3 === 0 ? 0.047 : 0.017, jamb, 0.004)
      g.plane(1.631, -0.039, 0, 1.639, 1.418, paperGlow, X, back, 0, 1.604 * (2 - i))
      for (let k = 0; k < 6; k++) g.box(0.181 + k * 0.112, -0.051, 0, 0.108, 0.071, 1.422, oldPine, 0.006)
      for (let u of [0.143, 0.757, 2.455]) g.box(u, -0.023, 0, 0.072, 0.071, 1.421, jamb, 0.009)
      for (let k = 1; k <= 7; k++) {
        const x = 0.79 + k * 0.206
        g.box(x, -0.019, 0, k % 2 === 1 ? 0.018 : 0.024, 0.037, 1.417, k % 2 ? bamboo : oldPine, 0.004)
      }
      for (let k = 1; k < 6; k++) g.box(1.632, -0.021, 0.2356 * (k - 3), 1.659, 0.039, 0.02, oldPine, 0.004)
      for (let x of [0.29, 0.653]) g.box(x, -0.009, 0, 0.037, 0.041, 1.411, jamb, 0.004)
      if (index === 3) {
        g.push(0.544, 0.01, 0.21, -0.074)
        g.box(0, 0, 0, 0.244, 0.021, 0.357, ivory, 0.006)
        g.print(0, 0.011, 0, 0.238, 0.337, P.wallMio, X, back, 0.093)
        g.cyl(0.007, 0.012, -0.138, 0.012, 0.022, stain, 14, 0.004)
        g.pop()
      }
    }
    g.pop()
  }
}
function wallToWalk(g: Stage, x: number, y: number, z: number, idx: number, angle: number) {
  const call = idx % 2 === 0,
    tone = call ? ironBlue : stain
  const color = call ? 0x4ed9e7 : 0xff5833,
    lo = lamp(color, 1.984)
  const d = length90
  g.phase(call ? 'borrow90 linked' : 'borrow90 !linked', movingWings[idx], [x, y, z], angle, (p) => {
    p.floor(0, 0, width90, d, 0, 'wood')
    p.block(0, 0, width90, d, 0.192, -0.197, 'climb')
  })
  g.push(x, y, z, angle)
  for (let k of [-1, 1]) {
    g.box(k * 1.434, -0.159, 0, 0.167, 0.298, d + 0.054, tone, 0.021)
    g.box(k * 1.433, -0.25, 0, 0.181, 0.067, d + 0.014, lead, 0.01)
    for (let i = 0; i < 6; i++) {
      const z = (i - 2.5) * 1.038
      g.box(k * 1.437, -0.003, z, 0.087, 0.022, 0.683, lo, 0.011)
      g.box(k * 1.445, 0.0, z + 0.319, 0.11, 0.029, 0.06, patina, 0.008)
      g.box(k * 1.445, 0.0, z - 0.319, 0.11, 0.029, 0.06, patina, 0.008)
    }
    for (let i of [-1, 1]) {
      const x = k * 1.467,
        z = (d * 0.5 - 0.035) * i
      g.box(x, 1.817, z, 0.166, 3.661, 0.163, coldSteel, 0.023)
      g.box(x, 0.115, z, 0.219, 0.328, 0.218, tone, 0.024)
      g.rod([x, 2.736, z], [x, 3.346, z - 0.731 * i], 0.053, patina, 13)
      g.rod([x, 3.026, z], [x - 0.506 * k, 3.471, z], 0.037, brass, 13)
      g.rod([x, -0.06, z], [x, -2.723, z + 2.487 * i], 0.07, coldSteel, 19)
      g.block(x, z, 0.201, 0.188, 3.541, -0.07)
    }
    g.box(k * 1.477, 3.452, 0, 0.131, 0.178, d + 0.179, lead, 0.024)
    g.box(0, 3.441, k * (d * 0.5 - 0.035), 2.969, 0.214, 0.227, tone, 0.016)
    g.box(0, 3.549, k * (d * 0.5 - 0.035), 3.184, 0.051, 0.343, salt, 0.009)
    g.box(0.861 * k, 2.981, k * (d * 0.5 - 0.035), 0.738, 0.157, 0.161, tone, 0.018)
    g.box(k * 0.865, 2.967, k * (d * 0.5 - 0.138), 0.693, 0.118, 0.053, lo, 0.02)
    for (let h of [0.756, 1.157]) g.rod([k * 1.454, h, -d * 0.5], [k * 1.454, h, d * 0.5], 0.016, lead, 11)
    g.block(k * 1.467, 0, 0.081, d, 1.714, -0.098, 'rail')
    g.light(k * 1.36, 0.386, k * 1.627, color, 0.697, 0.273)
  }
  g.tube(
    [
      [-1.513, 3.177, -3.317],
      [-1.518, 2.901, -1.937],
      [-1.576, 2.683, 0.716],
      [-1.518, 2.94, 2.578],
      [-1.513, 3.147, 3.309]
    ],
    0.026,
    gun,
    11
  )
  const label = idx < 2 ? (call ? P.open90 : P.shut90) : [P.firstBay90, P.secondBay90, P.thirdBay90][idx - 2]
  plaque(g, 0, 2.953, -3.524, PI, label, 1.603, false, 0.0, 0.357)
  for (const x of [-0.496, 0.496]) g.rod([x, 3.389, -3.521], [x, 3.112, -3.521], 0.014, brass, 10)
  g.rod([-0.555, 3.348, -3.687], [0.555, 3.348, -3.687], 0.039, amber, 16)
  g.light(0, 3.233, -3.919, sodium, 1.047, [0.521, 0.099, 0.067])
  plaque(g, 0, 2.839, 3.474, 0, call ? P.open90 : P.shut90, 1.213)
  g.light(0, 1.814, 0.016, idx === 4 ? 0xff8565 : 0xffbd78, 2.145, [0.817, 0.258, 0.781])
  g.pop()
}

function borrowed(g: Stage) {
  const x = 54.817,
    y = receiving,
    z = run90,
    h = upper90
  g.push(x, y, 22.956)
  g.push(2.164, 0, 0, -half)
  desk(g, 0, 0.814, 0, 2.368, 0.986, wetPlank, 1)
  mug(g, 0.737, 0.82, 0.24)
  deskLamp(g, -0.497, 0.817, -0.189, 0.326)
  for (let i = 0; i < 6; i++) {
    g.push(-0.069, 0.823 + i * 0.005, 0.175, 0.069 * i - 0.131)
    g.box(0, 0, 0, 0.264, 0.006, 0.344, paper, 0.002)
    g.print(0, 0.004, 0, 0.239, 0.326, i === 5 ? P.wallGuide : i % 2 ? P.wallMio : P.wallSuzu, X, back, 0.13)
    g.pop()
  }
  g.item('wallSlip', -0.058, 0.874, 0.185, 0.221, 2.148)
  for (let i = 0; i < 4; i++)
    book(g, 0.777, 0.822 + i * 0.031, -0.168, 0.216, 0.03, 0.258, [marine, tin, stain, bark][i], i % 2 ? 0.11 : -0.02)
  g.box(0.013, 1.721, -0.472, 2.118, 1.217, 0.097, brass, 0.022)
  g.box(0.012, 1.721, -0.433, 2.067, 1.161, 0.065, verdigris, 0.016)
  for (let j = 0; j < 4; j++)
    for (let k = 0; k < 2; k++) {
      g.push((j - 1.5) * 0.436, 1.721 + (k - 0.5) * 0.49, -0.391, 0, 0, 0.037 * sin(j * 7.664 + k))
      g.box(0, 0, 0, 0.312, 0.428, 0.006, ivory, 0.002)
      g.print(0, 0, 0.004, 0.308, 0.421, [P.wallGuide, P.wallMio, P.wallSuzu][(j + 2 * k) % 3], X, Y, 0.116)
      g.cyl(0, 0.187, 0.018, 0.012, 0.027, k ? ochreIron : stain, 13, 0.004)
      g.pop()
    }
  plaque(g, 0, 2.642, -0.427, 0, P.pickup90, 1.63)
  g.pop()
  shipLocker(g, -2.368, 0, 0.097, half, 5, 3, '', verdigris)
  plant(g, -2.311, 1.908, 0.781, 0.151, 16)
  plaque(g, -2.487, 2.484, 0.09, half, P.caution90, 1.97)
  plaque(g, 0, 3.294, -1.472, 0, P.borrow90, 1.636)
  g.phase(
    '!borrow90',
    'ladderStop',
    [0, 0, -1.687],
    0,
    (p) => p.block(0, 0, 2.641, 0.386, 4.539, -0.234),
    [0, 4.373, 0],
    [0.845, 0.892, 1]
  )
  g.pin('lease', 0, 1.456, -1.767)
  g.pop()
  plate(g, x, y, 20.696, 2.849, 1.205)
  edge90(g, x, y, 20.136, 2.614, PI)
  g.lesson(x, 21.139, 2.871, 2.079, '<kbd>Q</kbd> で通話　青の壁を倒す', 'borrow90 !linked', y)
  wallToWalk(g, x, y, 16.762, 0, PI)
  plate(g, x, y, 11.914, 3.39, 3.057)
  for (let k of [-1, 1]) {
    rail90(g, x + k * 1.568, y, 11.918, 2.832, half, verdigris)
    pinlight(g, x + k * 1.581, y, 11.967, k === 1 ? sodium : ice)
  }
  edge90(g, x, y, 10.437, 2.587, PI)
  g.safe(x, y, 11.967, x, 1.937, 2.455, 1.453, '壁の継ぎ目')
  g.lesson(x, 11.85, 3.414, 3.113, '鉄板の上で <kbd>Q</kbd> を切る　赤の壁を倒す', 'borrow90 linked', y)
  wallToWalk(g, x, y, 7.056, 1, PI)
  rock(g, 54.227, y, 1.961, 4.931, 3.543)
  rail90(g, 54.197, y, 0.334, 4.572)
  rail90(g, 56.541, y, 1.911, 2.953, half)
  pinlight(g, 52.019, y, 3.393, sodium, 1.146)
  pinlight(g, 52.02, y, 0.499, sodium, 1.146)
  g.safe(54.648, y, 1.77, 46.581, 1.775, z, 1.49, '貸し出し口')
  plaque(g, 54.739, 1.86, 0.401, 0, P.walk90, 2.411, true)
  // Wayfinding faces both approaches to the corner.
  plaque(g, 56.437, 1.794, 1.694, -half, P.underfoot90, 1.973, true)
  g.lesson(52.896, z, 2.388, 3.529, '縁で <kbd>Space</kbd>　柵の前でもう一度', 'walkQuiet90 !stepLight90', y)
  edge90(g, 51.776, y, z, 2.762, -half)
  plate(g, 47.093, h, z, 4.779, 3.128)
  rail90(g, 47.522, h, z, 2.972, half, yellowEdge, 0.872, 'vault')
  g.safe(48.627, h, z, 42.01, 2.664, z, 0.827, '黄の柵')
  g.safe(45.683, h, z, 41.132, 1.678, z, 0.921, '奥六畳')
  for (let s of [-1, 1]) {
    rail90(g, 47.116, h, z + 1.476 * s, 4.61)
    pinlight(g, 49.231, h, z + 1.323 * s, ice, 0.714)
  }
  edge90(g, 49.453, h, z, 2.721, half)
  plaque(g, 46.551, 2.251, z + 1.399, PI, P.underfoot90, 1.404, true)
  g.pin('rentMark', 44.846, 3.677, z)
  wallToWalk(g, 41.371, h, z, 2, -half)
  wallToWalk(g, 28.994, h, z, 3, -half)
  wallToWalk(g, 15.524, h, z, 4, -half)
  const parts: [number, number, number][] = [
    [35.182, 5.732, 0],
    [22.261, 6.826, 1],
    [9.774, 4.851, 2]
  ]
  for (const [u, w, n] of parts) {
    rock(g, u, h, 2.243, w, 4.117)
    rail90(g, u, h, 0.318, w - 0.187, 0, verdigris)
    rail90(g, u, h, 4.153, w - 0.221)
    for (let k of [-1, 1]) {
      rail90(g, u + (w / 2 - 0.109) * k, h, 3.731, 0.776, half, ironBlue)
    }
    g.safe(u, h, z, u - w, 2.976, z, 1.727, ['磯辺の柱', '宿舎の二〇三号室', '写真館の二階'][n])
    houseShelf(g, u, h, 3.958, n)
  }
  for (let [a, b, live] of [
    [44.72, 47.157, 1],
    [32.35, 37.984, 0],
    [18.876, 25.631, 1]
  ]) {
    const label = live ? '青の壁　<kbd>Q</kbd> でつなぐ' : '赤の壁　<kbd>Q</kbd> で切る'
    g.lesson((a + b) * 0.5, z, b - a, 2.994, label, 'stepLight90 !homeward90 ' + (live ? '!linked' : 'linked'), h)
  }
  for (let u of [41.371, 28.994, 15.524]) {
    g.lesson(u, z, 6.513, 2.672, '<kbd>C</kbd> を押したまま、音を立てずに歩く', 'stepLight90 !homeward90', h)
  }
  // A short drop hides the transmitter from the entrance, never the location of the phone.
  plate(g, 6.589, 0.461, 1.486, 1.565, 1.969)
  rock(g, 5.608, 0.23, 1.446, 0.431, 1.865, -0.612)
  g.box(5.616, 0.193, 1.446, 0.407, 0.087, 1.836, wetPlank, 0.014)
  for (let i of [-1, 1]) rail90(g, 6.337, 0.464, 1.481 + i * 0.902, 1.932)
  plaque(g, 5.364, 2.999, 1.529, half, P.second90, 1.871)
  g.light(5.866, 2.837, 1.631, sodium, 2.547, 0.312)
  g.safe(6.519, 0.461, 1.476, 2.641, 1.077, 0.841, 0.592, '内線電話')
}
function houseShelf(g: Stage, x: number, y: number, z: number, n: number) {
  const tone = n === 0 ? wood : n === 1 ? ironBlue : stain
  g.push(x, y, z, PI)
  g.box(0, 1.581, 0, 3.369, 3.161, 0.132, glazed, 0.034)
  g.block(0, 0, 3.327, 0.211, 3.141)
  g.box(0, 3.147, 0.429, 3.676, 0.217, 1.283, tone, 0.041)
  g.box(0, 3.293, 0.462, 3.784, 0.105, 1.362, lead, 0.016)
  g.box(0, 3.251, 1.084, 3.817, 0.19, 0.161, copper, 0.019)
  for (let s of [-1, 1]) {
    g.box(s * 1.634, 1.556, 0.455, 0.138, 3.124, 0.973, wetPlank, 0.023)
    g.block(s * 1.634, 0.475, 0.148, 0.99, 3.166)
    g.box(s * 1.642, 1.517, 0.941, 0.198, 3.034, 0.177, tone, 0.022)
    g.rod([s * 1.624, 2.623, 0.928], [s * 1.269, 3.091, 0.966], 0.041, lead, 16)
  }
  for (let i = 0; i < 15; i++) g.box((i - 7) * 0.204, 0.537, 0.091, 0.2, 1.074, 0.084, lintel, 0.008)
  g.box(0, 1.057, 0.119, 3.154, 0.079, 0.165, bamboo, 0.018)
  plaque(g, 0, 2.613, 0.206, 0, [P.firstBay90, P.secondBay90, P.thirdBay90][n], 1.797)
  floodTube(g, 0.0, 2.947, 0.874, 1.328, n === 1 ? ice : sodium, 1.481)
  if (n === 0) {
    g.box(0, 1.118, 0.244, 0.289, 2.234, 0.174, wetPlank, 0.019)
    g.box(0, 1.13, 0.352, 0.175, 0.688, 0.056, bamboo, 0.007)
    g.print(0, 1.13, 0.382, 0.148, 0.661, P.grew90, X, Y, 0.11)
    g.item('starWall', 0, 1.228, 0.404, 0.262, 2.601)
    for (let u of [-0.948, 0.966]) {
      g.box(u, 0.434, 0.418, 0.974, 0.868, 0.679, oldPine, 0.026)
      g.box(u, 0.887, 0.454, 1.012, 0.088, 0.755, tone, 0.017)
      g.block(u, 0.424, 1.02, 0.77, 0.928)
      for (let i = 0; i < 4; i++) {
        g.box(u, 0.147 + 0.191 * i, 0.767, 0.897, 0.182, 0.053, chestnut, 0.009)
        g.box(u, 0.154 + 0.191 * i, 0.799, 0.164, 0.057, 0.043, bright, 0.01)
      }
      if (u < 0) plant(g, u, 0.939, 0.468, 0.149, 17)
      else
        for (let i = 0; i < 5; i++)
          glassBottle(g, u - 0.28 + i * 0.142, 0.936, 0.51 + 0.131 * cos(i * 2.324), i % 2 ? green : bottle)
    }
    g.print(0.646, 1.62, 0.072, 0.486, 0.661, P.wallSuzu, X, Y, 0.171)
  } else if (n === 1) {
    g.box(0.0, 1.571, 0.112, 2.146, 0.971, 0.096, oldPine, 0.023)
    g.box(0, 1.558, 0.178, 2.084, 0.891, 0.077, ironBlue, 0.014)
    g.print(0.864, 1.538, 0.219, 0.29, 0.429, P.wallMio, X, Y, 0.021)
    for (let k of [-1, 1]) {
      const x = k * 0.601
      g.cyl(x, 1.791, 0.236, 0.032, 0.102, brass, 15, 0.008)
      g.rod([x, 1.791, 0.221], [x, 1.508, 0.284], 0.003, cloth, 8)
      g.push(x, 1.473, 0.336, 0, 1.421)
      g.lathe(
        0,
        0,
        0,
        [
          [0, -0.061],
          [0.041, -0.061],
          [0.056, 0.083],
          [0.059, 0.084],
          [0.059, 0.087],
          [0.055, 0.091],
          [0.053, 0.081],
          [0.037, -0.058],
          [0.0, -0.058]
        ],
        ivory,
        41
      )
      for (let a of [-0.021, -0.009, 0.002, 0.029]) g.ring(0, a, 0, 0.048 + 0.107 * a, 0.003, k === 1 ? stain : blue, 37)
      g.pop()
    }
    g.tube(
      [
        [-0.601, 1.478, 0.27],
        [-0.393, 1.393, 0.309],
        [-0.131, 1.344, 0.312],
        [0.042, 1.344, 0.302],
        [0.251, 1.362, 0.308],
        [0.601, 1.478, 0.27]
      ],
      0.004,
      cream,
      11
    )
    g.item('cupString', -0.591, 1.481, 0.422, 0.291, 2.618)
    bench(g, -0.211, 0, 0.648, 2.411)
    plant(g, 1.262, 0.0, 0.567, 0.201, 29)
  } else {
    desk(g, 0, 0.946, 0.694, 2.521, 0.913, lintel, 0)
    g.push(0.277, 0.958, 0.821, 0.083)
    g.box(0, 0, 0, 0.284, 0.009, 0.181, paper, 0.004)
    g.print(0, 0.005, 0, 0.268, 0.169, P.shift90, X, back, 0.01)
    g.item('mattress', 0, 0.021, 0, 0.202, 2.079)
    g.pop()
    for (let j = 0; j < 4; j++) photo(g, -0.324 + j * 0.051, 0.959 + j * 0.003, 0.851, P.sunset, j * 0.235, 0.24)
    deskLamp(g, 0.581, 0.951, 0.397, -0.457)
    for (let i of [0, 1, 2]) {
      const x = -1.161 + 0.193 * i
      g.cyl(x, 1.071, 0.622, 0.076, 0.228, gun, 27, 0.009)
      g.cyl(x, 1.188, 0.622, 0.081, 0.031, verdigris, 23, 0.007)
      g.cyl(x, 1.048, 0.622, 0.078, 0.086, i % 2 ? ochre : stain, 29, 0.003)
    }
    curtain(g, -0.993, 2.208, 0.251, 0.74, 1.167, true, cloth)
  }
  g.pop()
}
