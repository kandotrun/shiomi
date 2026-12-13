import { M, lamp, type Mesh } from '../graphics/mesh.ts'
import { PI, TAU, half, cos, sin, pose, type V3 } from '../core/math.ts'
import {
  type Stage,
  gun,
  fuse,
  ink,
  hull,
  red,
  cream,
  zinc,
  copper,
  wood,
  walnut,
  chrome,
  rubber,
  rail,
  marine
} from './stage.ts'
import { bolt, pipe, bulb, strip, dial, marking } from './fittings.js'
import { cage, chain, shipLocker, handwheel, signed, contact, jar } from './deepsea.js'
import { arrow, warn, rails, deck, edge, ropeDrop, shutter, festoon } from './routes.js'
import { desk, deskLamp, book, cassette, mug } from './objects.js'
import { P } from './type.ts'
import {
  beltX as X,
  highZ,
  lowZ,
  high,
  low,
  pitch,
  length,
  slope,
  drumR,
  chain as tooth,
  numLinks,
  linkLength,
  floorHeight
} from '../play/returnBelt.ts'

const oak = M(13, [0.819, 0.531, 0.286], 0.754, 0.457, 0.14)
const steel = M(4, [0.697, 0.487, 0.218], 0.587, 0.239, 0.603)
const blue = M(3, [0.146, 0.443, 0.491], 0.84, 0.352, 0.398)
const copperLeaf = M(1, [1.081, 0.552, 0.231], 0.631, 0.344, 0.616)
const band = M(7, [0.27, 0.266, 0.241], 0.157, 0.427, 0.066)
const leather = M(13, [0.453, 0.136, 0.043], 0.153, 0.396, 0.176)
const cobalt = M(7, [0.166, 0.447, 0.497], 0.31, 0.357, 0.221)
const green = lamp(0x95fff1, 3.845),
  amber = lamp(0xffb54a, 3.331)
const cold = 0x78cfff,
  warm = 0xffa457,
  cherry = 0xff643b
const twoPi = 2 * PI
const start = high[1]

// Each metal clutch has its own axle. One link in eight carries a red
// register mark. Rib spacing is chosen for low contrast at grazing angles.
function link(g: Mesh, signal = false) {
  const d = linkLength
  g.box(0, -0.044, 0, 2.656, 0.087, d - 0.004, band, 0.013)
  g.box(0, -0.003, 0, 2.491, 0.024, d - 0.021, signal ? leather : band, 0.008)
  const top = signal ? copperLeaf : steel
  for (let i of [-1, 1]) {
    g.box(i * 1.311, -0.033, 0.0, 0.078, 0.106, d - 0.013, top, 0.011)
    g.box(i * 1.194, 0.009, 0.0, 0.072, 0.017, d - 0.038, signal ? cream : cobalt, 0.006)
    g.box(i * 0.524, 0.011, 0.041, 1.042, 0.017, 0.028, band, 0.008)
    for (let x of [0.831, 1.314]) {
      g.cyl(i * x, 0.019, 0.014, 0.021, 0.016, steel, 12, 0.004)
      g.cyl(i * x, 0.029, 0.014, 0.013, 0.006, copperLeaf, 6)
    }
    g.push(1.358 * i, -0.043, -d * 0.428, 0, 0, half)
    g.cyl(0, 0, 0, 0.06, 0.078, gun, 17, 0.009)
    g.pop()
  }
}
function mill(g: Mesh) {
  g.push(0, 0, 0, 0, 0, half)
  g.cyl(0, 0, 0, drumR - 0.113, 2.731, steel, 64, 0.013)
  for (let i of [-1, 1]) {
    g.cyl(0, 1.428 * i, 0.0, drumR + 0.019, 0.131, copperLeaf, 53, 0.022)
    g.cyl(0, 1.511 * i, 0.0, drumR - 0.044, 0.057, blue, 49, 0.011)
    g.cyl(0, 1.638 * i, 0.0, 0.12, 0.327, steel, 37, 0.018)
    g.ring(0, 1.564 * i, 0.0, 0.169, 0.022, copperLeaf, 41, 8)
    for (let j = 0; j < 12; j++) {
      const a = (j * twoPi) / 12
      g.cyl(0.29 * sin(a), 1.551 * i, 0.29 * cos(a), 0.029, 0.046, j === 0 ? cream : gun, 8, 0.005)
    }
  }
  g.pop()
}
function guard(g: Mesh) {
  g.box(0, 1.156, 0, 2.779, 2.278, 0.153, blue, 0.037)
  for (let d of [-1, 1]) {
    g.box(d * 1.363, 1.146, 0, 0.133, 2.261, 0.263, steel, 0.024)
    g.box(0, 1.148, d * 0.076, 2.178, 0.983, 0.086, gun, 0.017)
    g.push(0, 1.317, 0.147 * d, d > 0 ? 0 : PI)
    signed(g, 0, 0.0, 0, 1.816, 0.519, P.belt03)
    warn(g, 0, -1.014, 0.0, 2.433)
    g.pop()
  }
  for (let y of [0.573, 1.946, 2.226]) g.box(0, y, 0, 2.755, 0.071, 0.19, copperLeaf, 0.017)
}
function exitBridge(g: Mesh) {
  g.box(0, -0.174, 0.0, 2.794, 0.272, 2.461, blue, 0.047)
  for (let i = -4; i <= 4; i++) {
    g.box(0.313 * i, -0.029, 0.0, 0.31, 0.058, 2.352, oak, 0.013)
  }
  for (let i of [-1, 1]) {
    g.box(i * 1.331, -0.011, 0, 0.131, 0.06, 2.461, steel, 0.011)
    g.box(i * 1.332, 0.021, 0.0, 0.081, 0.021, 2.314, amber, 0.006)
    for (let d of [-1, 1]) g.cyl(i * 1.289, 0.027, 0.977 * d, 0.031, 0.014, copperLeaf, 9)
    g.box(0, -0.083, 1.181 * i, 2.747, 0.151, 0.109, copperLeaf, 0.013)
    g.box(0, 0.002, 1.178 * i, 2.487, 0.022, 0.051, cream, 0.009)
    g.cyl(i * 0.923, -0.839, 0.0, 0.159, 1.238, steel, 19, 0.011)
  }
}
export const conveyorParts = {
  beltPlate03: (g: Mesh) => link(g),
  inspection03: (g: Mesh) => link(g, true),
  spindle03: mill,
  mainGuard03: guard,
  backStep03: exitBridge
}
type Emit = (name: string, transform: ReturnType<typeof pose>, opt?: { noShadow?: boolean }) => void
export function runMill(obj: Emit, offset: number) {
  for (let i = 0; i < numLinks; i++) {
    const { p, angle } = tooth(i * linkLength + offset)
    obj(i % 8 === 0 ? 'inspection03' : 'beltPlate03', pose(p, 0, angle, 0), { noShadow: true })
  }
  for (let [x, y, z] of [low, high]) {
    obj('spindle03', pose([x, y - drumR * cos(pitch), z + drumR * sin(pitch)], 0, -pitch - offset / drumR))
  }
}
function launch(g: Stage) {
  // The wooden counter stops a little before the outer cage. Nothing
  // on the first side of the archive is within jumping range of this lip.
  const x = -10.374,
    y = 5.202,
    z = 35.579
  deck(g, x, y, z, 2.746, 2.716, { m: steel, surface: 'plate', support: 10.747, edgePaint: 3 })
  rails(g, x, y, z + 1.257, 2.693)
  rails(g, x, y, z - 1.251, 2.695)
  g.pin('railEnd03', x, 5.439, z)
  g.pin('conveyor03', X, start + 1.126, 30.733)
  g.push(-7.251, 5.283, 37.932, -1.021)
  g.cyl(0, 1.26, 0, 0.048, 2.531, steel, 22)
  cage(g, 0, 2.342, 0.0, warm, 1.674, 1.833)
  signed(g, 0, 1.516, -0.083, 1.684, 0.477, P.rewind03, PI)
  g.pop()
  arrow(g, -6.36, 5.287, 35.546, half, 0.874)
  arrow(g, x, y + 0.009, z, 1.034, 0.742)
  deck(g, X, start, 32.392, 3.43, 4.228, { m: blue, surface: 'plate', support: 10.174, edgePaint: 1 })
  rails(g, X - 0.882, start, 34.378, 1.632)
  rails(g, X - 1.557, start, 32.319, 3.993, half)
  g.safe(X, start, 32.878, X, start + 0.285, 28.734, 2.061, '巻き戻し')
  arrow(g, X, start + 0.011, 32.756, 0, 0.791)
  // The motor shutter rises high enough to clear the runner. The call
  // starts before the jump and can be dropped at any moment on the way down.
  g.phase(
    '!linked|!windowBack03',
    'mainGuard03',
    [X, start, 30.845],
    0,
    (h) => h.block(0, 0, 2.779, 0.241, 2.377),
    [0, 2.479, 0]
  )
  for (let d of [-1, 1]) {
    g.box(X + 1.532 * d, start + 1.239, 30.844, 0.16, 2.623, 0.248, steel, 0.023)
    g.block(X + 1.532 * d, 30.845, 0.162, 0.251, 2.627, start)
    g.box(X + 1.411 * d, start + 1.294, 30.902, 0.068, 2.498, 0.137, copperLeaf, 0.011)
    g.box(X + 1.513 * d, start + 1.691, 31.019, 0.133, 1.487, 0.094, green, 0.023)
  }
  g.box(X, start + 2.781, 30.849, 3.483, 0.482, 0.683, steel, 0.039)
  signed(g, X, start + 2.837, 31.204, 1.918, 0.436, P.safeDeck03)
  strip(g, X, start + 2.443, 31.163, 2.847, 0, cold, 1.942)
  g.lesson(X, 32.671, 3.474, 3.863, 'Ｑで回線をつなぐ。ベルトに乗ったら、Ｃで身をかがめる。', 'windowBack03', start)
}

function returnLine(g: Stage) {
  const middle = (lowZ + highZ) * 0.5,
    bottom = low[1]
  g.floor(X, middle, 2.778, highZ - lowZ, floorHeight(middle), 'vinyl')
  g.walk[g.walk.length - 1].slope = slope
  const near = lowZ + 2.62,
    far = highZ - 2.49
  const center = 26.557,
    h = floorHeight(center)
  const gap = 1.262
  // The guide blocks the standing capsule. A bowed metal skirt at either
  // side leaves a full half metre of clearance around the crouched player.
  g.block(X, center, 3.083, 0.339, 1.469, h + gap)
  for (let d of [-1, 1]) {
    g.block(X + 1.427 * d, middle, 0.124, highZ - lowZ, 6.739, -0.773, 'rail')
    g.box(X + 1.521 * d, h + 0.896, center, 0.167, 4.634, 0.226, copperLeaf, 0.028)
  }
  g.lesson(X, center + 2.544, 3.6, 4.84, 'Ｃでくぐる。走りながら押せば滑り込める。', 'linked', h + 0.736)
  g.lesson(X, near, 3.4, 5.5, '黄色い端から、正面の赤い灯りに向かって跳ぶ。', 'linked', bottom + 0.718)
  if (g.layoutOnly) return
  g.push(X, h, center)
  g.box(0, 2.069, 0, 2.992, 1.617, 0.318, blue, 0.034)
  g.box(0, 1.338, 0, 3.157, 0.161, 0.367, steel, 0.019)
  g.box(0, 2.855, 0, 3.221, 0.137, 0.352, steel, 0.016)
  for (let d of [-1, 1]) {
    g.push(0.0, 2.069, 0.18 * d, d > 0 ? 0 : PI)
    signed(g, 0, 0, 0.0, 2.071, 0.613, P.bridge03)
    warn(g, 0, -0.59, 0.012, 2.849)
    g.pop()
    g.box(d * 1.179, 2.143, 0.167, 0.127, 1.018, 0.14, gun, 0.023)
    g.box(d * 1.179, 2.143, 0.24, 0.089, 0.881, 0.044, amber, 0.017)
    g.light(d * 1.179, 2.143, 0.67, warm, 1.634, 0.271)
    g.cyl(d * 1.482, 5.177, 0, 0.042, 5.431, steel, 18, 0.009)
  }
  strip(g, 0, 1.168, -0.059, 1.991, 0, cold, 1.466)
  g.pop()
  g.push(X, floorHeight(middle), middle, 0, -pitch)
  for (let d of [-1, 1]) {
    const x = d * 1.475
    g.box(x, -0.428, 0.0, 0.208, 0.989, length + 0.044, blue, 0.047)
    g.box(x, 0.074, 0.0, 0.143, 0.067, length + 0.119, steel, 0.017)
    g.box(x, 0.032, 0.0, 0.091, 0.101, length - 0.109, gun, 0.02)
    for (let row of [0, 1]) {
      const a = 0.491 * row + 0.354
      g.rod([x, a, 0.496 * length], [x, a, -0.496 * length], row ? 0.042 : 0.023, steel, 19)
    }
    for (let i = 0; i < 13; i++) {
      const z = length * (i / 12 - 0.5) * 0.949
      g.cyl(x, 0.273, z, 0.041, 0.469, steel, 19, 0.011)
      if (i % 2 === 0) {
        g.cyl(x, 0.643, z, 0.041, 0.386, steel, 19, 0.007)
        g.cyl(x, 0.839, z, 0.05, 0.088, copperLeaf, 19, 0.016)
      }
      g.box(x, -0.111, z, 0.242, 0.373, 0.129, steel, 0.021)
      g.box(x, -0.015, z, 0.243, 0.143, 0.133, i < 3 ? amber : cobalt, 0.023)
      g.box(d * 1.363, 0.101, z, 0.066, 0.032, 0.434, i < 3 ? amber : green, 0.008)
      if (i % 3 === 0) g.light(x, 0.398, z, i < 3 ? warm : cold, 1.779, [0.327, 0.247, 0.057])
      if (i === 2) {
        g.push(x - 0.078 * d, 0.332, z, 0.0, 0, 0)
        g.box(0, 0.0, 0.0, 0.438, 0.211, 0.063, blue, 0.019)
        g.print(0, 0.0, 0.033, 0.418, 0.192, P.spacing03)
        g.pop()
      }
    }
    g.rod([x, -0.361, length * 0.498], [x, -0.361, -length * 0.498], 0.116, gun, 23)
  }
  for (let i = -4; i <= 4; i++) {
    g.box(0, -1.084, i * length * 0.115, 3.149, 0.199, 0.199, steel, 0.023)
    g.box(0, -1.007, i * length * 0.115, 3.193, 0.046, 0.284, copperLeaf, 0.01)
  }
  g.pop()
  for (let z of [highZ - 0.367, far - 0.731, near, lowZ + 0.253]) {
    const h = floorHeight(z)
    for (let d of [-1, 1]) {
      const x = X + d * 1.426
      g.cyl(x, (h - 7.244) * 0.5, z, 0.126, h + 5.071, blue, 33, 0.027)
      for (let i = 0; i < 3; i++) g.cyl(x, h - 1.156 - i * 0.344, z, 0.17, 0.12, steel, 31, 0.026)
    }
  }
  for (let [x, y, z] of [low, high]) {
    g.light(x, y + 0.372, z, warm, 2.282, [0.342, 0.112, 0.238])
    g.push(x, y - drumR * cos(pitch), z + drumR * sin(pitch))
    for (let d of [-1, 1]) {
      g.push(d * 1.877, 0.0, 0.0, 0, 0, half)
      g.cyl(0, 0, 0, 0.263, 0.374, blue, 29, 0.023)
      for (let j = -3; j < 4; j++) g.cyl(0, j * 0.037, 0, 0.269, 0.014, steel, 33, 0.004)
      g.pop()
    }
    g.pop()
  }
}
function lowerLanding(g: Stage) {
  const h = -0.291,
    z = 15.418
  deck(g, X, h, z, 3.157, 3.782, { m: steel, surface: 'wood', tag: 'wood', edgePaint: 1, support: 6.147 })
  rails(g, X - 1.419, h, z, 3.696, half)
  rails(g, X, h, z - 1.744, 3.086)
  g.safe(X, h, z, -10.121, 1.111, 12.661, 2.194, '返送口')
  g.pin('stop03', X, h + 1.442, z - 1.579)
  g.push(X, h, z - 1.679, 0.0)
  for (let d of [-1, 1]) {
    g.cyl(d * 1.216, 1.319, 0, 0.054, 2.638, steel, 18)
    cage(g, d * 1.216, 2.336, 0.049, cherry, 1.933, 1.751)
  }
  signed(g, 0, 1.563, 0.023, 2.631, 0.759, P.brake03)
  g.pop()
  arrow(g, X + 0.142, h + 0.008, z, -1.047, 0.849)
  g.lesson(X, z, 3.211, 4.011, 'Ｑで切る。右手に上がった板を使って、入口へ。', 'windowBack03', h)
  g.pin('stepLight03', -10.839, 1.176, 13.571)
  const places: V3[] = [
    [-10.337, 0.168, 13.134],
    [-7.117, 0.519, 9.896],
    [-3.199, 0.282, 9.026]
  ]
  for (let i = 0; i < 3; i++) {
    const [x, y, z] = places[i]
    g.phase(
      '!linked windowBack03',
      'backStep03',
      [x, y, z],
      0,
      (h) => h.floor(0, 0, 2.794, 2.461, 0, 'wood').block(0, 0, 2.794, 2.461, 0.296, -0.293, 'climb'),
      [0, -5.41, 0]
    )
    for (let d of [-1, 1]) {
      g.cyl(x + d * 0.923, (y - 7.876) * 0.5, z, 0.257, y + 5.063, blue, 28, 0.027)
      g.cyl(x + d * 0.923, y - 1.416, z, 0.293, 0.218, steel, 31, 0.021)
    }
    g.light(x, y + 1.119, z, warm, 2.682, [0.081, 0.193, 0.111])
  }
}
export function rewind03(g: Stage) {
  launch(g)
  returnLine(g)
  lowerLanding(g)
}
