import {
  type Stage,
  ink,
  gun,
  zinc,
  chrome,
  copper,
  brass,
  rubber,
  bark,
  walnut,
  green,
  red,
  fuse,
  cream,
  cloth,
  ochre,
  ivory,
  rail,
  wood,
  glass
} from './stage.ts'
import { type Mesh, type Material, M, trace, lamp, tint } from '../graphics/mesh.ts'
import { type V3, PI, TAU, half, X, Y, Z, rand, cos, sin, abs, max, min, ceil, hypot } from '../core/math.ts'
import { type Pad, eavePhase, dropDistance00, posts00, stones00, tenements00, waterline } from '../graphics/cove.ts'
import { familyEntrance } from './genkan.ts'
import { clothesline } from './clothes.ts'
import { oldHouseRoof, pantile, gutter } from './tiles.ts'
import { letterbox, carrierBike } from './latch.ts'
import { P } from './type.ts'
import {
  skyLights,
  canopy,
  wet,
  facade,
  plank,
  stucco,
  sash,
  aerial,
  mortar,
  power,
  drops,
  ac,
  rooftop,
  brick,
  ash,
  tile,
  bone,
  post
} from './town.js'
import { hill } from './bay.js'
import { plant, curtain, shojiDoor } from './house.js'
import { threshold, bolt, poster, dial, pipe, electricBox, back } from './fittings.js'
import { floodTube, signal, sashLight } from './lamps.ts'
import { toll, rails, pool, cement, arrow, festoon } from './routes.js'
import { quay, sluice, boarding } from './surfaces.ts'
const pale = M(9, [1.381, 1.248, 1.163], 1.79, 0.52, 0.066),
  stone = M(9, [0.926, 0.958, 1.125], 2.16, 0.384, 0.114)
const moss = M(8, [0.516, 0.603, 0.456], 1.185, 0.378, 0.152)
const wall = M(10, [1.22, 1.23, 1.18], 1.397, 0.421)
const slats = M(15, [1.412, 1.21, 1.061], 1.13, 0.471, 0.091)
const smoke = M(2, 0x554b46, 0.419, 0.326, 0.339)
const storm = M(1, 0x58707a, 0.491, 0.284, 0.513)
const ochreRoof = M(2, [1.484, 0.503, 0.27], 0.736, 0.447, 0.289)
const blueRoof = M(2, [0.357, 1.141, 1.546], 0.765, 0.379, 0.242)
const midnight = M(1, [0.728, 0.926, 1.183], 0.86, 0.236, 0.679)
const pith = M(14, 0xd4ba8d, 0.516, 0.514)
const filigree = M(15, 0xb19071, 0.651, 0.547)
const milky = M(17, [1.33, 1.036, 0.691], 0.561, 0.478, 0.044, 0.471)
const rim = M(2, 0x655342, 0.386, 0.32, 0.421)
const warmShade = M(16, 0xffb169, 0.89, 0.433, 0.17, 1.933)
function slab(g: Mesh, x: number, y: number, z: number, w: number, h: number, id: number, m: Material = cream) {
  g.box(x, y, z, w + 0.013, h + 0.013, 0.026, m, 0.006)
  g.print(x, y, z + 0.01363, w, h, id, X, Y, 0.131)
}
function gateLight(g: Stage, x: number, h: number, z: number) {
  g.push(x, h, z).detail(53)
  g.box(0, 0.017, 0, 0.283, 0.034, 0.251, ink, 0.008)
  g.box(0, 0.055, 0, 0.191, 0.059, 0.176, rim, 0.023)
  g.box(0, 0.201, 0, 0.213, 0.253, 0.193, warmShade, 0.021)
  for (let k of [-1, 1]) {
    g.box(0, 0.077, 0.104 * k, 0.231, 0.031, 0.027, copper, 0.003)
    for (let u of [-1, 1]) g.box(k * 0.101, 0.197, u * 0.094, 0.023, 0.247, 0.017, ink, 0.003)
    for (let i = 0; i < 3; i++) g.box(0, 0.092 + i * 0.068, k * 0.096, 0.218, 0.009, 0.009, rim, 0.003)
  }
  g.box(0, 0.327, 0, 0.305, 0.028, 0.284, ink, 0.009)
  g.box(0, 0.349, 0, 0.266, 0.016, 0.254, copper, 0.004)
  g.box(0, 0.365, 0, 0.181, 0.031, 0.179, ink, 0.009)
  g.light(0.118, 0.246, 0.106, 0xffc077, 1.026, [0.11, 0.084, 0.13])
  g.light(-0.113, 0.192, -0.222, 0xffcc80, 0.691, 0.163)
  g.glow(0, 0.207, 0, 0xffb975, 0.619, 0.322)
  g.pop()
}
// Split-face concrete. Each cap has a top drip edge; the decorative
// ventilation blocks let the water behind the wall show through.
function pierWall(g: Stage, length: number) {
  const count = ceil(length / 0.429),
    w = length / count
  g.block(0, 0, length, 0.229, 1.192)
  g.box(0, 0.079, 0, length, 0.158, 0.25, stone, 0.014)
  g.box(0, 1.153, 0, length + 0.041, 0.053, 0.266, pale, 0.012)
  g.box(0, 1.184, 0, length + 0.022, 0.021, 0.281, stone, 0.006)
  for (let n = 0; n < 5; n++) {
    const u = !!(n % 2)
    for (let j = 0; j < count + Number(u); j++) {
      const half = u && (j === 0 || j === count)
      const px = (j - (count - 1) * 0.5 - Number(u) * 0.5) * w + (half ? (j === 0 ? 0.25 : -0.25) * w : 0)
      const h = (half ? 0.5 : 1) * w - 0.005
      const y = 0.256 + 0.194 * n
      if (n === 4 && j % 2) {
        for (let k of [-1, 1]) {
          g.box(px + k * (h / 2 - 0.024), y, 0, 0.048, 0.191, 0.203, stone, 0.005)
          g.box(px, y + k * 0.076, 0, h - 0.068, 0.041, 0.201, stone, 0.006)
          g.beam([px - k * 0.085, y - 0.065, 0], [px + k * 0.085, y + 0.065, 0], 0.029, 0.194, moss)
        }
      } else g.box(px, y, 0, h, 0.191, 0.202, n < 1 ? moss : stone, 0.006)
    }
  }
}
function gate(g: Stage) {
  const [_x, z, w, d] = stones00[0]
  threshold(g, -w / 2, w / 2, 3.023, false, wall, slats)
  g.push(0, 0, z)
  g.floor(0, 0, w, d, 0, 'wet')
  g.box(0, -1.036, 0, w, 2.041, d, stone, 0.018)
  g.block(0, 0, w, d, 1.239, -1.242, 'climb')
  g.pop()
  g.push(0, 0, 1.551)
  quay(g, w, 3.104, pale, 347)
  g.pop()
  g.box(0, -0.026, 4.807, w, 0.052, 2.839, wet, 0.011)
  g.push(0, 0, 3.241)
  sluice(g, 0, 0, w - 0.4, 0.212)
  g.pop()
  for (let k of [-1, 1]) {
    g.box(k * 3.522, 0.001, 5.698, 5.358, 0.003, 0.059, bone, 0.001)
    g.push(k * 6.245, 0, 1.737, half)
    pierWall(g, 3.55)
    g.pop()
    g.push(k * 4.027, 0, 2.613, PI)
    pierWall(g, 4.559)
    g.pop()
    for (let v of [-1, 1]) {
      g.push(k * 1.545, 0, 2.607, v < 0 ? PI : 0)
      if (v < 0) {
        g.block(0, 0, 0.491, 0.554, 1.691)
        for (let i = 0; i < 7; i++) g.box(0, i * 0.226 + 0.112, 0, 0.486, 0.224, 0.492, i ? stone : moss, 0.009)
        g.box(0, 1.612, 0, 0.569, 0.076, 0.582, pale, 0.013)
        g.box(0, 1.658, 0, 0.514, 0.029, 0.542, stone, 0.008)
        gateLight(g, 0, 1.67, 0)
      }
      if (k > 0 && v < 0) {
        g.push(0, 1.002, 0.331)
        letterbox(g)
        g.pop()
        slab(g, 0, 1.433, 0.257, 0.298, 0.131, P.name00, smoke)
      } else if (k > 0) slab(g, 0, 1.4, 0.259, 0.337, 0.121, P.address00, smoke)
      if (k < 0 && v > 0) {
        g.box(0, 1.126, 0.265, 0.132, 0.257, 0.061, zinc, 0.011)
        g.push(0, 1.089, 0.312, 0, half)
        g.cyl(0, 0, 0, 0.032, 0.023, brass, 32, 0.006)
        g.pop()
        g.pin('gateBell00', 0, 1.123, 0.286)
        slab(g, 0, 1.434, 0.264, 0.298, 0.131, P.name00, smoke)
      }
      g.pop()
    }
    g.push(1.185 * k, 0, 2.531, half * k)
    g.push(0.519, 0, 0)
    g.block(0, 0, 1.056, 0.095, 1.001)
    for (let j = 0; j < 12; j++) g.box(0.089 * (j - 5.5), 0.597, 0, 0.044, 0.957, 0.042, smoke, 0.005)
    for (let j of [-1, 1]) g.box(0, 0.598 + 0.412 * j, 0, 1.114, 0.073, 0.072, rim, 0.007)
    g.pop().pop()
    for (let j = 0; j < 4; j++) {
      if (k < 0 && !j) continue
      g.push(k * (3.93 + 0.54 * j), 0, 2.102 + sin(j * 2.154) * 0.139, k * 0.333)
      plant(g, 0, 0, 0, 0.154 - 0.026 * cos(2 * j), 23)
      g.pop()
    }
    g.block(k < 0 ? -5.012 : k * 4.775, 2.112, k < 0 ? 1.863 : 2.279, 0.459, 0.633)
  }
  cupboardGate(g)
  g.push(-2.946, 0, 1.436, -0.094)
  carrierBike(g)
  g.pop()
  g.pin('sewing00', -3.392, 1.202, 1.634)
  g.pin('inside00', 0.033, 1.089, 0.093)
  g.light(-3.165, 1.915, 0.271, 0xffd398, 0.53, [0.116, 0.224, 0.093])
  g.safe(0, 0, 1.312, 0.0, 1.764, 14.226, 1.351, '千鳥一丁目の門')
  g.safe(0, 0, 4.526, 0.0, 0.634, 12.407, 1.551, '玄関前の道路')
  toll(g, 2.557, 0, 3.185, -0.319, P.call00, 'phone')
  g.pin('eave00', 0, 0.232, 9.423)
  g.lesson(0, 4.686, 5.998, 2.98, 'Ｑでつなぐ。青い屋根を二つ越えて、赤い屋根まで。', 'polish00 !linked', 0)
  g.lesson(0, 5.439, 3.383, 1.611, '助走をつけ、白線を越えたところで跳ぶ。物干しまで。', 'polish00 linked', 0)
}

function longWater(g: Stage) {
  const surface = trace(pool, 12)
  g.push().detail(1)
  const bend = (x: number) => x * (0.61 + 0.39 * x * x)
  g.grid(583, 511, 59.88, 57.831, surface, (u, v) => [
    29.94 * bend(u * 2 - 1),
    waterline,
    27 + 28.916 * bend(1 - 2 * v),
    0,
    1,
    0
  ])
  g.pop()
  const ridge = M(11, 0x29343b, 3.438, 0.938)
  for (const [x, z, w, h, r] of [
    [-27, 58, 28.6, 14.3, 0.1],
    [8, 67, 37.9, 13.7, -0.126],
    [31, 51, 21.1, 21.4, -0.393],
    [-39, 28, 27, 12.1, 1.298],
    [37, 19, 28.243, 13.2, 1.81]
  ])
    hill(g, x, z, w, h, r, ridge)
  for (const index of [0, 4]) {
    const set = posts00.slice(index, index + 4)
    const rise = set.map(([x, z, h]) => [x, h - 0.12, z])
    for (const [x, z, h] of set) power(g, x, -2.415, z, h + 2.415, 0, x > 0)
    drops(g, rise, 0.461, index ? 3 : 5)
  }
}
function blind(g: Stage, x: number, y: number, z: number, w: number, h: number, t: number) {
  g.push(x, y, z).detail(36)
  g.box(0, 0, 0, w, h, 0.073, smoke, 0.007)
  const step = w / 4
  for (let k = 0; k < 4; k++) {
    let X0 = (k - 1.5) * step
    g.push(X0, 0, 0.044 + 0.022 * (k % 2))
    const lit = t > 0.01 ? M(17, [1.436, 1.038, 0.713], 0.3, 0.483, 0.075, t * (0.78 + 0.18 * k)) : midnight
    sashLight(g, 0, 0, 0, step - 0.052, h - 0.086, 0.031, lit, k)
    for (let n of [-1, 1]) {
      g.box((step / 2 - 0.011) * n, 0, 0.022, 0.025, h - 0.021, 0.056, rim, 0.003)
      g.box(0, n * (h / 2 - 0.024), 0.022, step - 0.009, 0.038, 0.051, copper, 0.004)
    }
    g.box(0, -h * 0.136, 0.021, step, 0.025, 0.039, sash, 0.002)
    for (let s = 0; s < 5; s++)
      g.box(-step / 2 + 0.057 + s * 0.083, h * 0.23, 0.031, 0.009, h * 0.431, 0.009, brass, 0.0014)
    g.pop()
  }
  g.box(0, h / 2 + 0.044, 0.077, w + 0.267, 0.092, 0.384, slats, 0.006)
  g.box(0, h / 2 + 0.11, 0.101, w + 0.309, 0.049, 0.43, rim, 0.006)
  g.box(0, -h / 2, 0.069, w + 0.139, 0.058, 0.22, sash, 0.004)
  g.pop()
}

// The scale of the water is legible in objects that have no reason
// to have changed height: an awning, a public bath vent, a kitchen sill.
function lightbox(g: Stage, x: number, h: number, print: number, c: number, lean = 0) {
  g.push(x, h, 0.036, 0, lean)
  for (let k of [-1, 1]) {
    g.box(0, k * 0.496, 0.326, 0.076, 0.092, 0.673, smoke, 0.009)
    g.box(0, k * 0.496, 0.035, 0.23, 0.238, 0.049, zinc, 0.011)
    for (let j of [-1, 1]) bolt(g, 0.078 * j, k * 0.563, 0.06, 0.017, gun)
    g.beam([0, k * 0.693, 0], [0, k * 0.493, 0.38], 0.037, 0.039, zinc, 0.006)
  }
  g.push(0, 0, 0.829)
  g.box(0, 0, 0, 0.157, 1.684, 0.617, smoke, 0.033)
  for (let k of [-1, 1]) {
    g.push(0, 0, 0, k * half)
    g.box(0, 0, 0.079, 0.582, 1.613, 0.038, ivory, 0.016)
    g.print(0, 0, 0.09861, 0.536, 1.596, print, X, Y, 0.994)
    for (let n of [-1, 1]) g.box(0.277 * n, 0, 0.099, 0.018, 1.637, 0.021, brass, 0.002)
    g.pop()
  }
  g.light(0, 0.03, 0.368, c, 0.689, [0.157, 0.571, 0.142])
  g.glow(0, -0.35, 0.109, c, 1.421, 0.187)
  g.pop().pop()
}
function chimney(g: Stage, x: number, z: number, h: number) {
  g.push(x, 0, z).detail(14)
  const brickwork = M(21, [1.091, 0.879, 0.726], 1.484, 0.579)
  g.lathe(
    0,
    -0.137,
    0,
    [
      [0.879, 0],
      [0.744, h * 0.431],
      [0.421, h - 0.642],
      [0.461, h - 0.211],
      [0.477, h],
      [0.362, h + 0.014],
      [0.335, h - 0.519]
    ],
    brickwork,
    43
  )
  g.cyl(0, h - 0.511, 0, 0.322, 0.144, ink, 34)
  for (let j = 0; j < 8; j++) {
    const r = 0.885 - 0.047 * j
    g.ring(0, (h * (j + 0.56)) / 9, 0, r, 0.034, ink, 37, 7)
  }
  for (let k = 0; k < 23; k++) {
    let y = (h * (k + 0.31)) / 24,
      z = 0.888 - k * 0.017
    g.rod([-0.239, y, z], [0.239, y, z], 0.018, zinc, 8)
    for (let j of [-1, 1]) g.rod([j * 0.237, y, z], [j * 0.237, y, z - 0.157], 0.016, zinc, 9)
  }
  signal(g, 0, h + 0.077, 0.333, 0.056, 0xff5737, 0.983)
  g.pop()
}
function cupboardGate(g: Stage) {
  for (let k of [-1, 1]) {
    g.push(3.791 * k, 0, 0.085).detail(18)
    g.box(0, 0.408, 0, 5.132, 0.771, 0.066, slats, 0.013)
    for (let j = 0; j < 27; j++) g.box((j - 13) * 0.187, 0.469, 0.036, 0.024, 0.671, 0.031, walnut, 0.004)
    for (let y of [0.146, 0.818, 2.318, 2.677]) g.box(0, y, 0.017, 5.095, 0.092, 0.12, walnut, 0.009)
    blind(g, -k * 0.27, 1.657, 0.085, 2.669, 1.173, k < 0 ? 0.121 : 0)
    g.box(-2.272 * k, 1.471, 0.001, 0.118, 2.946, 0.231, slats, 0.012)
    g.box(1.955 * k, 1.471, 0.001, 0.133, 2.946, 0.213, slats, 0.012)
    g.block(0, 0, 5.073, 0.502, 3.088)
    g.pop()
  }
  g.push(0, 2.957, 0.546, 0, 0.237)
  pantile(g, 12.96, 1.177, midnight, false)
  for (let i = -13; i <= 13; i++) g.box(0.468 * i, -0.125, -0.107, 0.069, 0.079, 1.039, eaveBrown, 0.011)
  g.pop()
  g.push(0, 2.69, 1.139)
  gutter(g, 12.927, false)
  g.pop()
  g.box(0, 2.502, 0.196, 3.533, 0.117, 0.267, smoke, 0.012)
  floodTube(g, 0, 2.458, 0.319, 1.059, 0xffcb91, 0.417)
  // An old door buzzer, independent of the working brass contact on the street.
  g.push(-1.593, 1.342, 0.237)
  g.box(0, 0, 0, 0.241, 0.401, 0.128, rim, 0.014)
  g.box(0, 0, 0.037, 0.218, 0.352, 0.087, cream, 0.013)
  g.push(0, 0.058, 0.103, 0, half)
  g.cyl(0, 0, 0, 0.099, 0.069, brass, 46, 0.022)
  g.cyl(0, 0.023, 0, 0.036, 0.067, gun, 31, 0.011)
  g.pop()
  g.box(0, -0.097, 0.085, 0.09, 0.037, 0.016, ink, 0.004)
  g.box(0, -0.092, 0.096, 0.059, 0.029, 0.013, copper, 0.003)
  g.tube(
    [
      [0, 0.157, 0],
      [0, 0.771, 0],
      [0.134, 0.893, 0],
      [0.677, 0.908, -0.029]
    ],
    0.007,
    ink,
    8
  )
  g.pin('chime00', 0, 0.081, 0.118)
  g.pop()
}
const eaveBrown = M(14, [1.317, 0.951, 0.731], 0.871, 0.632)
function fronts(g: Stage, i: number, h: number, level: number, d: number, w: number) {
  const side = i < 4 ? 1 : -1
  if (i === 1 || i === 2 || i === 5)
    lightbox(
      g,
      side * (d * 0.5 - 0.424),
      i === 2 ? 1.477 : h + 0.48,
      i === 1 ? P.tub00 : i === 2 ? P.glue00 : P.tablet00,
      i === 5 ? 0xff8e6b : 0xa6c9ff,
      i === 1 ? 0.167 : -0.047
    )
  if (i === 1) chimney(g, -1.829, -4.361, 8.916)
  if (i === 0 || i === 6 || i === 2) {
    g.push(-side * d * 0.29, level - 0.827, 0.11)
    g.box(0, 0, 0, 1.28, 0.091, 0.552, ash, 0.009)
    for (let j of [-1, 1]) g.rod([j * 0.477, 0, 0.257], [j * 0.471, 0.239, -0.068], 0.017, gun)
    g.pop()
    if (i !== 2) {
      canopy(g, 0.094, h - 0.299, 0.095, d * 0.819, 0.973, 0, i === 0 ? ochreRoof : blueRoof, 12)
      for (let j of [-1, 1])
        g.beam([j * d * 0.331, h - 0.677, 0.06], [j * d * 0.331, h - 0.446, 1.113], 0.034, 0.034, rim, 0.005)
    }
  }
  if (i === 4 || i === 1 || i === 6) {
    const x = i === 4 ? -d * 0.332 : d * 0.29
    g.push(x, 0, 0.221).detail(26)
    g.cyl(0, h + 0.221, 0, 0.052, 2 * h + 1.723, ash, 23, 0.003)
    g.push(0.437, h + 0.911, -0.021, 0.148)
    g.box(0, 0, 0, 0.942, 0.206, 0.392, ink, 0.035)
    g.box(0, -0.066, 0.072, 0.804, 0.115, 0.281, lamp(i === 4 ? 0xf98b61 : 0xffbd77, 0.979), 0.031)
    g.light(0, -0.251, 0.211, i === 4 ? 0xff7342 : 0xffb374, 1.389, [0.327, 0.151, 0.12])
    g.glow(0.22, -0.109, 0.186, 0xffac72, 0.837, 0.292)
    g.shaft([0, -0.114, 0.218], [0.521, -h - 1.68, 1.622], 0.336, 1.832, 0xff9143, 0.059, 0.127)
    g.pop()
    g.pop()
  }
  if (i === 0 || i === 2 || i === 6) {
    // The back walls would otherwise read as unbroken silhouettes from the gate.
    g.push(side * d * 0.5, 0, -w * 0.5, side * half)
    for (let k of [-1, 1]) g.box(w * k * 0.48, level * 0.521, 0.032, 0.128, level, 0.173, slats, 0.009)
    for (let y of [h + 0.037, level - 0.036]) g.box(0, y, 0.033, w + 0.022, 0.121, 0.141, rim, 0.008)
    for (let k of [-1, 1]) blind(g, k * 1.634, level - 1.369, 0.069, 1.796, 1.109, k === -1 && i === 6 ? 0.173 : 0)
    ac(g, 0.078, level - 1.097, 0.079, 0, 1.076, true)
    slab(
      g,
      0,
      h + 0.239,
      0.272,
      i === 6 ? 2.81 : 3.401,
      0.772,
      i === 2 ? P.summerShop00 : i === 0 ? P.phoneShop00 : P.rent00,
      smoke
    )
    g.tube(
      [
        [-0.352, level - 1.275, 0.477],
        [-0.522, level - 1.559, 0.322],
        [-0.929, h + 0.271, 0.186],
        [-1.512, h + 0.121, 0.182],
        [-w * 0.437, h + 0.58, 0.132]
      ],
      0.044,
      zinc,
      13
    )
    g.pop()
  }
}
function submergedStreet(g: Stage) {
  for (let i = 0; i < tenements00.length; i++) {
    const [x, z, w, d, h] = tenements00[i]
    const n = i % 4,
      yaw = x > 0 ? -half : half
    g.push(x, 0, z, yaw).detail(14)
    const level = h + (n === 2 || i === 0 ? 3.211 : 0)
    g.box(0, (level - 2) * 0.5, 0, d, level + 2, w, i % 2 ? plank : stucco, 0.024)
    oldHouseRoof(g, level, d, w, 1.155 + (i % 3) * 0.148, i === 2 || i === 4 ? smoke : midnight)
    if (i % 3 !== 2) aerial(g, d * 0.171, level + 1.371, -0.041, 1.749 + (i % 3) * 0.047, 0.687)
    if (n === 2 || i === 0) {
      blind(g, -0.229, level - 1.548, w * 0.5, d * 0.577, 1.247, i === 2 ? 0.313 : 0)
      g.push(0, level - 1.396, w * 0.5 + 0.094).detail(19)
      g.box(0, -0.91, 0.223, d - 0.32, 0.211, 0.981, stone, 0.017)
      g.box(0, -0.24, 0.692, d - 0.33, 0.056, 0.063, ash, 0.009)
      for (let j = 0; j < 34; j++) g.box(((j - 16.5) * (d - 0.396)) / 33, -0.552, 0.691, 0.027, 0.621, 0.035, rim, 0.003)
      g.pop()
      ac(g, d * 0.384, level - 1.367, w * 0.5 + 0.08, 0, 0.911, true)
    }
    g.push(0, 0, w * 0.5).detail(23)
    fronts(g, i, h, level, d, w)
    for (let k of [-1, 1]) {
      pipe(g, k * (d * 0.5 - 0.183), 0.044, 0.095, 2 * level + 0.562, 0.057, ash, 6)
      facade(g, k * d * 0.213, h - 1.329, 0.032, d * 0.364, 1.908, 0, k > 0 && i % 3 !== 0, 4, rim)
      g.push(k * d * 0.5, 0, -w * 0.51, k * half)
      blind(g, 0, h - 0.91, 0.054, w * 0.606, 1.39, k > 0 ? 0 : i % 3 === 1 ? 0.697 : 0.151)
      g.pop()
    }
    if (i === 1 || i === 2 || i === 5) {
      slab(
        g,
        0.051,
        h - 0.086,
        0.156,
        2.372,
        i === 1 ? 0.766 : 0.655,
        [P.baths00, P.store00, P.storefront00][i === 1 ? 0 : i === 2 ? 1 : 2],
        smoke
      )
      if (i !== 2) floodTube(g, 0.134, h + 0.39, 0.408, 1.933, i === 1 ? 0x9deaff : 0xffb87a, 0.776)
    }
    g.pop().pop()
  }
  // Further up the flooded valley, only the roofs are still dry.
  const r = rand(2392)
  for (let k of [-1, 1])
    for (let i = 0; i < 7; i++) {
      let x = k * r(19, 23),
        z = 3.57 + i * 7.413,
        h = r(0.571, 5.832),
        w = r(4.1, 6.404)
      g.push(x, 0, z, -k * 1.392 + r(-0.23, 0.23)).detail(4)
      g.box(0, h / 2 - 1.3, 0, w, h + 2.61, 6.243, i % 3 ? wall : slats, 0.016)
      rooftop(g, 0, h, 0, w, 6.243, r(0.718, 1.571), 0, false, smoke)
      facade(g, 0, h - 1.124, 3.149, w * 0.771, 1.345, 0, i % 3 === 0, 4, sash)
      if (i % 2 === 1) aerial(g, -w * 0.211, h + 1.388, 0, 2.004, r(0.14, 0.66))
      g.pop()
    }
}
function roofPanel(g: Mesh, w: number, d: number, m: Material, lit: boolean) {
  g.push().detail(41)
  g.box(0, -0.077, 0, w, 0.117, d, m, 0.015)
  const n = ceil(w / 0.236)
  for (let i = 0; i < n; i++) {
    let x = ((i + 0.5 - n * 0.5) * w) / n
    g.box(x, -0.014, 0, w / n - 0.002, 0.024, d - 0.049, m, 0.004)
    g.box(x + (w / n) * 0.5 - 0.006, -0.006, 0, 0.016, 0.032, d - 0.066, m, 0.004)
    for (let j of [-1, 1]) g.cyl(x, 0.003, j * (d * 0.5 - 0.133), 0.01, 0.009, zinc, 11, 0.002)
  }
  for (let k of [-1, 1]) {
    g.box((w * 0.5 - 0.026) * k, -0.087, 0, 0.054, 0.179, d - 0.019, gun, 0.009)
    g.box(0, -0.093, (d * 0.5 - 0.029) * k, w, 0.198, 0.051, m, 0.006)
    g.box(0, -0.016, (d * 0.5 - 0.028) * k, w - 0.024, 0.041, 0.054, ivory, 0.006)
    for (let j of [-1, 1]) {
      g.box(k * (w * 0.5 - 0.136), -1.091, (d * 0.5 - 0.139) * j, 0.154, 2.078, 0.156, m, 0.013)
      g.beam(
        [k * (w * 0.5 - 0.136), -0.671, (d * 0.5 - 0.138) * j],
        [k * (w * 0.5 - 0.136), -0.113, (d * 0.5 - 0.884) * j],
        0.076,
        0.078,
        rim
      )
      g.box(
        k * (w * 0.5 - 0.298),
        -0.092,
        j * (d * 0.5 - 0.001),
        0.291,
        0.066,
        0.034,
        lamp(lit ? 0x91e5f3 : 0xff864b, 0.991),
        0.008
      )
    }
  }
  g.pop()
}
function flyingRoof(p: Pad, m: Material, live: boolean) {
  return (g: Mesh) => roofPanel(g, p[2], p[3], m, live)
}
export const streetParts = {
  highEave00: flyingRoof(stones00[1], blueRoof, true),
  middleEave00: flyingRoof(stones00[2], blueRoof, true),
  lowEave00: flyingRoof(stones00[4], ochreRoof, false)
}
function solid(g: Stage, w: number, d: number) {
  g.floor(0, 0, w, d, 0, 'rim')
  g.block(0, 0, w - 0.031, d - 0.043, 0.157, -0.157, 'climb')
}
function washing(g: Stage) {
  for (const [i, id] of [
    [1, 'highEave00'],
    [2, 'middleEave00'],
    [4, 'lowEave00']
  ] as const) {
    const [x, z, w, d, h] = stones00[i]
    g.phase(eavePhase[i], id, [x, h, z], 0, (a) => solid(a, w, d), [0, -dropDistance00, 0])
  }
  const [x, z, w, d, h] = stones00[3]
  g.push(x, h, z)
  solid(g, w, d)
  roofPanel(g, w, d, ochreRoof, false)
  clothesline(g)
  g.safe(0, 0, -0.543, -2.043, 1.506, 0.431, 1.79, '物干しの屋根')
  g.pop()
}
function home(g: Stage) {
  const [x, z, w, d, h] = stones00[5]
  g.push(x, h, z)
  g.box(0, -1.296, 0, w, 2.588, d, stone, 0.039)
  g.floor(0, 0, w, d, 0, 'wet')
  g.block(0, 0, w, d, 1.115, -1.119, 'climb')
  g.safe(1.345, 0, -4.193, -0.487, 1.61, -2.307, 1.918, '高瀬家の庭')
  g.push(0, 0, 0.641, PI)
  familyEntrance(g, blind)
  g.pop().pop()
}
export function shore00(g: Stage) {
  skyLights(g, -0.438, 0.821, 0.164, 0.499, 0xbbd9ff)
  gate(g)
  longWater(g)
  submergedStreet(g)
  g.pin('eaves00', 1.35, 0.13, 25.43)
  washing(g)
  home(g)
}
