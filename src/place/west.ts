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
import { mic } from './studio.js'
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
import { pose, mat4, pt, smooth, mix, clamp, type V3, type Color, type V4 } from '../core/math.ts'
import { panelFloor, boarding, quay } from './surfaces.ts'
import { lifeRing, bollard, fender, redPost } from './harbor.js'
import { hawser } from './finishing.ts'
import { floodTube, signal, marineLight, batten } from './lamps.ts'
import {
  skyLights,
  mortar,
  facade,
  aerial,
  stack,
  ac,
  earth,
  bone,
  salmon,
  plank,
  brick,
  tile,
  sod,
  canopy
} from './town.js'
import { bay, point } from './bay.js'
const back: V3 = [0, 0, -1],
  left: V3 = [-1, 0, 0]

import { fairway, spanPiles, shipShift, surgeAmplitude } from '../graphics/squall.ts'
import { seaState } from '../graphics/sea.ts'

const out = fairway.out,
  ret = fairway.back
const brig = M(5, [0.534, 0.792, 0.956], 2.193, 0.517, 0.279)
const white = M(2, [1.367, 1.291, 1.052], 1.473, 0.448, 0.273)
const persimmon = M(2, [1.54, 0.41, 0.127], 1.28, 0.471, 0.209)
const ochreIron = M(4, [1.19, 0.727, 0.14], 1.847, 0.381, 0.371)
const pearl = M(10, [1.576, 1.649, 1.678], 1.691, 0.448, 0.19)
const tar = M(20, [1.334, 1.451, 1.529], 2.931, 0.492, 0.114, 0, 1)
const cast = M(1, 0x0d1b20, 0.787, 0.172, 0.354)
const gasket = M(8, 0x1e211f, 0.348, 0.43, 0.027)
const iceBlue = 0x9ae3ff,
  whiteHot = 0xffe4ae,
  heater = 0xff7931
const winchY = 2.311
const cabin = M(1, 0x356466, 1.373, 0.216, 0.19)
const cheek = M(2, 0x27675c, 1.811, 0.313, 0.191)
const lens = M(1, 0x6c92a6, 0.541, 0.096, 0.652)
const roadGlass = M(1, 0x83a5a9, 0.64, 0.183, 0.672, 0.023)
const lineCord = M(17, [1.037, 0.902, 0.635], 0.123, 0.81)

function approach(g: Stage) {
  const top = winchY
  deck(g, 0, 0, 3.782, 23.441, 7.637, { m: tar, surface: 'quay', thick: 2.729, curb: false })
  // A call raises both the short boarding raft and the last bridge home. It
  // simultaneously closes the relay gate. No auto-camera during a landing.
  g.phase(
    'launchLine linked',
    'patrolRaft',
    [out, 0.331, 11.283],
    0,
    (a) => a.floor(0, 0, 3.1, 3.772, 0, 'wet').block(0, 0, 3.1, 3.772, 0.364, -0.364, 'climb'),
    [0, -3.87, 0]
  )
  g.phase(
    'launchLine linked',
    'relayGate',
    [out, 0.644, 20.92],
    PI,
    (a) => a.block(0, 0, 4.235, 0.43, 3.29, 0.0, 'solid'),
    [0, 4.317, 0]
  )
  const cp = (x: number, y: number, z: number, dir: number, name: string, r = 1.48) =>
    g.safe(x, y, z, x, y + 1.118, z + dir * 4.91, r, name)
  cp(0, 0, 2.061, 1, '桟橋詰所', 2.124)
  cp(out, 0, 6.277, 1, '西の標識', 1.507)
  for (const [x, y, z, w, d] of spanPiles) {
    const surface = z > 28 ? 'plate' : 'wood'
    deck(g, x, y, z, w, d, {
      m: z > 29 ? bare : pedal,
      edgePaint: 3,
      surface,
      support: y + 3.402,
      thick: 0.276,
      curb: false
    })
    const north = x > 0
    arrow(g, x, y, z + (north ? 1 : -1) * d * 0.273, north ? PI : 0, 0.641)
    for (let k of [-1, 1]) {
      if (z > 37 || z < 21 || k === (north ? 1 : -1))
        rails(g, x + k * (w * 0.5 - 0.049), y, z, d - 0.341, k * half, 0.945, 'rail', z < 20 ? marine : white)
      for (let j of [-1, 1]) {
        const X = x + k * (w / 2 - 0.063),
          Z = z + j * (d / 2 - 0.197)
        g.push(X, y, Z).detail(12)
        g.cyl(0, -1.927, 0, 0.1253, 3.426, ink, 26)
        for (let n = 1; n <= 3; n++) g.cyl(0, -0.231 * n - 0.137, 0, 0.127, 0.094, n !== 2 ? persimmon : cream, 24, 0.008)
        g.cyl(0, -0.248, 0, 0.177, 0.108, rust, 26, 0.011)
        g.pop()
      }
    }
    if (z > 21) {
      const sign = north ? 1 : -1
      const a = x + (w / 2 - 0.08) * sign
      redPost(g, a, y, z + sign * (d / 2 - 0.362), 1.504, north ? 0xff661e : 0x55f0c8)
      g.light(a, y + 1.335, z, north ? 0xff9053 : 0x72fdce, 0.327, 0.118)
    }
  }
  cp(out, 0.644, 16.282, 1, '転轍扉', 1.518)
  cp(out, 0.846, 24.281, 1, '鉄橋の手前')
  cp(out, 0.877, 36.562, 1, '信号所の下')
  const pier = (x: number, w: number, d: number, z: number, y: number) => {
    deck(g, x, y, z, w, d, { m: tar, surface: 'quay', edgePaint: 2, thick: y + 3.087 })
    g.push(x, y - 2.262, z - d / 2 - 0.073).detail(8)
    g.box(0.0, 0.073, 0.0, w + 0.279, 3.043, 0.184, mortar, 0.079)
    for (let j = -1; j <= 1; j++) {
      const a = w * 0.433 * j
      g.box(a, -0.381, -0.174, 0.351, 4.72, 0.44, brig, 0.107)
      for (let k of [-1, 1]) g.box(a, 0.91 + k * 0.164, -0.204, 0.358, 0.117, 0.447, k > 0 ? ochreIron : pearl, 0.038)
      if (j !== 0) fender(g, a, -1.508, -0.366, PI, 1.131)
    }
    g.pop()
  }
  pier(5.848, 8.656, 9.386, 43.136, top)
  pier(-6.31, 7.38, 9.386, 43.136, top)
  cp(out, top, 40.762, 1, '白の信号所', 1.871)
  edge(g, 1.591, top, 42.081, 3.326, -half)
  edge(g, -2.74, top, 42.081, 3.326, half)
  g.phase(
    'bellCleared !linked',
    'gateWalk',
    [-0.548, top, 42.081],
    0,
    (a) => a.floor(0, 0, 4.377, 3.246, 0, 'wet').block(0, 0, 4.38, 3.245, 0.31, -0.31, 'climb'),
    [0, -6.829, 0]
  )
  cp(ret, top, 41.491, 1, '風速計', 1.972)
  cp(ret, 0.619, 36.4, -1, '赤い樋')
  cp(ret, 0.422, 29.731, -1, '西水門の振り子')
  cp(ret, 0.113, 17.861, -1, '係留所')
  cp(ret, 0, 5.166, -1, '灯台側の桟橋', 1.971)
  g.phase(
    'poleDropped linked',
    'patrolRaft',
    [ret, 0.229, 11.827],
    0,
    (a) => a.floor(0, 0, 3.1, 3.772, 0, 'wet').block(0, 0, 3.1, 3.772, 0.364, -0.364, 'climb'),
    [0, -4.03, 0]
  )
  g.lineset('launchBar', [out, 8.679, 30.377], 1)
  g.lineset('trawlerBar', [ret, 8.114, 23.876], -1)
  rails(g, ret, 0.422, 29.992, 3.246, 0, 0.846, 'vault', rail)
  shutter(g, out, 0.644, 18.226, 3.62, 3.157, 1.169, PI)
  g.lesson(out, 6.059, 4, 3.09, '<kbd>Q</kbd> 通話を始めると、浮桟橋が上がる', 'launchLine !linked')
  g.lesson(out, 16.316, 4, 3.19, '<kbd>Shift</kbd> 走りながら <kbd>C</kbd> で滑り込む', '!atMast')
  g.lesson(out, 19.687, 4, 4.906, '<kbd>Q</kbd> 電話を切って扉を開ける', 'linked')
  g.lesson(out, 24.5, 3.713, 4.112, '黄色い棒に向かって走り、端で <kbd>Space</kbd> 長押し')
  g.lesson(out, 36.183, 3.731, 4.137, '壁に向かって <kbd>Space</kbd> 長押し')
  g.lesson(3.153, 42.12, 3.483, 4.741, '<kbd>Q</kbd> 通話を切ると橋が架かる', 'bellCleared linked')
  g.lesson(ret, 30.333, 3.8, 4.313, '<kbd>Space</kbd> 柵を越えたら、もう一度長押し')
  g.lesson(ret, 17.784, 4, 4.17, '<kbd>Q</kbd> 通話で最後の足場を呼ぶ', 'poleDropped !linked')
  for (const x of [out, ret]) {
    const side = x > 0 ? 1 : -1
    edge(g, x, 0, 7.574, 3.006, 0)
    arrow(g, x, 0, 6.448, side > 0 ? PI : 0, 0.757)
    arrow(g, x, top, 39.103, side > 0 ? PI : 0, 0.826)
  }
  g.pin('firstGate', out, 0.483, 11.29)
  g.pin('whiteCamera', out, 5.521, 45.146)
  g.pin('westMark', ret, 1.701, 29.89)
  g.pin('traffic', 0, 1.228, 22.51)
}
function platform(g: Mesh, bridge = false) {
  const w = bridge ? 4.385 : 3.1,
    d = bridge ? 3.249 : 3.769
  const size = bridge ? 12 : 9
  g.box(0, -0.141, 0, w, 0.241, d, brig, 0.056)
  for (let j = 0; j < size; j++) {
    const a = w / size
    g.box((j - (size - 1) / 2) * a, -0.041, 0, a - 0.01, 0.079, d - 0.063, bridge ? pedal : wood, 0.008)
  }
  for (let h of [-1, 1]) {
    const x = h * w * 0.5
    if (!bridge) {
      g.push(0.629 * h, -0.331, 0, 0, half)
      g.cyl(0, 0, 0, 0.316, d - 0.25, ochreIron, 33, 0.029)
      for (let i of [-1, 0, 1]) g.cyl(0, i * (d * 0.5 - 0.342), 0, 0.33, 0.144, gun, 23, 0.014)
      g.pop()
    }
    g.box(0, -0.085, h * (d / 2 - 0.047), w + 0.04, 0.181, 0.136, yellow, 0.017)
    g.box(x, -0.091, 0, 0.119, 0.207, d, bridge ? rail : persimmon, 0.02)
    for (let k of [-1, 1]) {
      g.box(x * 0.898, 0.007, k * d * 0.361, 0.121, 0.016, 0.241, ink, 0.008)
      for (let i of [-1, 1]) g.cyl(x * 0.898, 0.017, k * d * 0.361 + i * 0.065, 0.014, 0.018, chrome, 6)
    }
    if (bridge) {
      for (let i = 0; i < 5; i++) g.cyl((i - 2) * 0.979, 0.465, d * 0.477 * h, 0.026, 0.93, white, 18)
      for (let y of [0.52, 0.913]) g.rod([-2.166, y, d * 0.477 * h], [2.166, y, d * 0.477 * h], 0.036, white, 21)
    }
  }
  if (!bridge) g.print(0, 0.005, 0, 1.623, 0.273, P.stripe, X, back)
}
function relayGate(g: Mesh) {
  g.box(0, 1.609, 0, 4.164, 3.331, 0.182, cabin, 0.052)
  for (let z of [-1, 1])
    for (let h = 0; h < 12; h++) g.box(0, 0.119 + 0.263 * h, 0.101 * z, 4.143, 0.099, 0.086, brig, 0.012)
  for (let h of [0, 1]) {
    g.push(0, 1.321, 0, PI * h)
    g.box(0, 0, 0.144, 2.171, 0.762, 0.082, ochreIron, 0.027)
    g.print(0, 0, 0.187, 2.11, 0.747, P.seaLine, X, Y, 0.188)
    g.print(0, -0.884, 0.156, 3.871, 0.238, P.stripe)
    g.pop()
  }
}
export function westGate(g: Stage) {
  skyLights(g, 0.317, 0.485, 0.274, 0.374, 0xb9dfef)
  threshold(g, -11.701, 11.701, 4.33, false, pearl, cheek)
  approach(g)
  radioStation(g)
  harbourBridge(g)
  whiteTower(g)
  foulWeather(g)
  bay(g, false)
  point(g, 14.973, 0.151, 52.14, 10.561, PI - 0.829, 0xff6134)
  g.push().detail(1)
  const curve = (v: number, a: number) => v * (a + (1 - a) * v * v)
  g.grid(424, 410, 59, 57.8, trace(pool, 12), (u, v) => [
    29.5 * curve(2 * u - 1, 0.583),
    fairway.water,
    27 + 28.9 * curve(1 - 2 * v, 0.524),
    0,
    1,
    0
  ])
  g.pop()
}
export const pierParts = {
  patrolRaft: (g: Mesh) => platform(g),
  gateWalk: (g: Mesh) => platform(g, true),
  relayGate,
  lifeboat,
  rotor63,
  signalArm,
  watchClock
}

// All emergency signage faces inland. There is no electric light in the
// houses; a stripe of orange from a portable heater locates the desk.
function radioStation(g: Stage) {
  for (const k of [-1, 1]) {
    g.push(k * 5.8, 0, 1.731)
    g.box(0, 3.174, 0, 11.752, 0.201, 3.881, cheek, 0.033)
    g.box(0, 3.036, 1.8, 11.74, 0.212, 0.161, gun, 0.016)
    g.box(0, 2.782, 1.731, 11.606, 0.293, 0.13, cream, 0.017)
    for (let j = 0; j < 7; j++) {
      const X = (j - 3) * 1.854
      g.box(X, 3.023, 0.127, 0.113, 0.106, 3.296, brass, 0.012)
      if (j === 0 || j === 6) {
        g.cyl(X, 1.489, 1.817, 0.099, 3, hull, 39)
        g.cyl(X, 0.318, 1.817, 0.152, 0.627, marine, 31, 0.02)
        for (let i of [0, 1]) g.cyl(X, 0.531 + 2.172 * i, 1.817, 0.143, 0.067, ochreIron, 32, 0.008)
        g.block(X, 1.817, 0.279, 0.286, 3.098)
      }
    }
    g.box(5.746 * k, 1.766, 0.181, 0.247, 3.937, 3.899, mortar, 0.046)
    g.block(5.699 * k, 0.181, 0.384, 3.933, 4.109)
    rails(g, 5.734 * k, 0, 3.982, 3.928, half, 1.288, 'rail', white)
    electricBox(g, 2.621, 1.235, -1.217, 0.69, 0.972, cream)
    pipe(g, 2.176, 0, -1.18, 3.151, 0.108, brig, 4)
    cage(g, -2.338 * k, 2.843, 0.4, k === -1 ? 0xffab55 : 0xffcf75, 1.228, 1.264)
    g.pop()
    const x = k === 1 ? out : ret
    for (let n of [-1, 1]) {
      const a = x + n * 1.718
      // Two tapered pilot beacons of unequal heights.
      redPost(g, a, 0.001, 7.483, n === k ? 2.4 : 1.365, n > 0 ? 0xff7132 : 0x51f2ad)
      const c = n > 0 ? 0xff932f : 0x69eeba
      g.light(a, 1.443, 7.553, c, 0.477, 0.141)
      bollard(g, a + 0.38 * n, 0.003, 7.173, 0.294, 0.155, brig)
      fender(g, a + 0.37 * n, -1.226, 7.752, 0, 1.123)
      g.block(a, 7.461, 0.231, 0.235, 2.394)
    }
    const a = k > 0 ? out + 3.99 : ret - 3.661
    const span = k > 0 ? 4.08 : 3.021
    rails(g, a, 0, 7.529, span, 0, 0.961, 'rail', cheek)
    for (let u = 0; u < 3; u++) {
      drum(g, a + k * (u - 1) * 0.604, 0.001, 6.786, u === 1 ? cheek : tin, 0.276, 0.828)
      g.block(a + k * (u - 1) * 0.604, 6.786, 0.558, 0.564, 0.852)
    }
    if (k < 0) lifeRing(g, a, 1.003, 7.394, PI, 0.396, P.nagiName)
  }
  rails(g, -0.657, 0, 7.513, 7.589, PI, 1.074, 'rail', tin)
  for (const k of [-1, 1]) {
    const x = out + k * 1.768
    g.push(x, 0, 6.066).detail(22)
    g.box(0, 1.767, 0, 0.199, 3.577, 0.267, white, 0.015)
    g.box(0, 0.164, 0, 0.396, 0.322, 0.422, gun, 0.017)
    g.box(0, 0.627, 0, 0.246, 0.367, 0.312, cheek, 0.022)
    g.block(0, 0, 0.274, 0.291, 3.472)
    g.beam([0, 2.5, 0], [-0.768 * k, 3.213, 0], 0.133, 0.148, brig, 0.012)
    g.pop()
  }
  g.box(out, 3.271, 6.066, 4.016, 0.301, 0.372, gun, 0.027)
  signed(g, out, 3.461, 5.796, 2.474, 0.531, P.openWest, PI, cheek)
  g.push(out, 3.193, 5.66, PI)
  floodTube(g, 0, 0, 0, 1.814, whiteHot, 1.41)
  g.pop()
  breaker(g, out + 1.768, 1.237, 5.899, PI, P.power, 'launchButton', marine)
  signed(g, out + 1.761, 1.932, 5.881, 1.191, 0.341, P.climb63, PI)
  g.pin('liftArrow', out + 1.761, 1.57, 5.861)
  // A glass windbreak behind the map. Looking through it previews the boat.
  g.push(-0.517, 0, 6.75, PI)
  g.box(0, 0.441, -0.381, 4.939, 0.929, 0.171, cheek, 0.029)
  g.box(0, 0.907, -0.391, 4.927, 0.126, 0.237, white, 0.011)
  for (let a of [-1, 1]) {
    g.box(a * 2.359, 1.48, -0.389, 0.161, 3.219, 0.196, cheek, 0.024)
    g.box(a * 2.359, 2.84, -0.282, 0.24, 0.218, 0.221, gun, 0.019)
  }
  signed(g, 0, 2.962, -0.369, 4.808, 0.697, P.radioHouse, 0, marine)
  desk(g, -0.26, 0.864, 0.231, 3.516, 0.861, wood)
  g.push(-0.429, 0.884, 0.271, -0.063, 0.315)
  g.box(0, 0.018, 0, 0.874, 0.036, 0.627, brass, 0.016)
  g.box(0, 0.032, 0, 0.855, 0.014, 0.602, ink, 0.002)
  g.print(0, 0.0398, 0, 0.824, 0.568, P.launchMap, X, back)
  g.item('course', 0, 0.044, 0, 0.353, 2.289)
  g.pop()
  rack(g, 0.649, 0.878, 0.445, 0.741, 0.449, 0.357, 3, tin)
  g.item('baseMic', 0.663, 1.123, 0.49, 0.333, 2.347)
  deskLamp(g, -1.574, 0.871, 0.181, -0.564, true)
  mug(g, -1.188, 0.875, 0.477, 0.063, cream)
  g.item('shipTea', -1.184, 1.008, 0.474, 0.203, 2.043)
  g.block(-0.112, -0.382, 4.83, 0.251, 3.146)
  g.pop()
  toll(g, -4.113, 0.001, 0.664, 0.184, P.eastWinch)
  signed(g, -4.061, 2.669, 0.241, 2.118, 0.576, P.radioHouse, 0, cheek)
  g.push(4.796, 0, 0.888)
  desk(g, 0, 0.813, 0.0, 3.198, 0.931, pearl)
  rack(g, -0.311, 0.817, 0.22, 0.758, 0.467, 0.292, 3, marine)
  rack(g, 0.5, 0.814, 0.212, 0.672, 0.343, 0.325, 1, tin)
  g.item('deck', 0.384, 1.011, 0.256, 0.342, 2.384)
  book(g, -1.05, 0.837, 0.078, 0.332, 0.044, 0.437, ink)
  g.print(-1.05, 0.871, 0.077, 0.27, 0.353, P.pierBook, X, back)
  g.item('binder', -1.048, 0.873, 0.079, 0.277, 2.075)
  deskLamp(g, 1.244, 0.826, -0.161, 0.149, true)
  g.pop()
  for (let x of [-10.134, 9.946]) {
    shipLocker(g, x, 0.001, 0.829, 0.035)
    boots(g, x - 0.659, 0.012, 1.485, -0.317)
    coil(g, x - 0.542, 0.052, 2.325, 0.368, lineCord)
    g.push(x - 1.189, 0.016, 1.438, 0.113).detail(26)
    hawser(g, 15)
    g.pop()
  }
}
function harbourBridge(g: Stage) {
  const R = rand(8701)
  const beam = (x: number, h: number, z: number, y: number, m: Material) => {
    g.box(x, h / 2 + y, z, 0.233, h, 0.279, m, 0.014)
    g.box(x, h * 0.5 + y, z, 0.361, h, 0.063, white, 0.012)
    g.box(x, h * 0.5 + y, z, 0.061, h, 0.323, white, 0.011)
    for (let j = 0; j < h - 1; j++) {
      g.box(x, y + j, z, 0.296, 0.109, 0.337, m, 0.01)
      for (let k of [-1, 1]) bolt(g, x + 0.079 * k, y + j, z - 0.173, 0.019, chrome)
    }
  }
  // Lifting frames. The two rescue bars are functional; the upper service
  // rail between them has an independent cable stay and two real outriggers.
  for (let [x, y, z] of [
    [out, 8.679, 30.377],
    [ret, 8.114, 23.876]
  ]) {
    const hand = x > 0 ? 1 : -1
    const cab = x + hand * 3.293
    for (let k of [-1, 1]) {
      const Z = z + k * 2.267
      const run = hand * 0.519
      const a = cab + run * k
      g.cyl(a, -0.541, Z, 0.47, 3.963, tar, 32, 0.071)
      g.cyl(a, 0.864, Z, 0.491, 0.334, cheek, 34, 0.022)
      beam(a, y + 1.19, Z, 0, ochreIron)
      g.beam([a, 0.75, Z], [cab - run * k, y - 0.898, z - k * 2.267], 0.132, 0.114, brig, 0.01)
      g.beam([a, 3.947, Z], [x - 0.161 * hand, y + 1.131, z + k * 0.221], 0.079, 0.108, rail, 0.008)
      g.rod([a, y + 0.57, Z], [x - 1.953 * hand, y + 0.066, z], 0.04, brass, 14)
      redPost(g, a, y + 1.1, Z, 1.662)
      g.tube(
        [
          [a, y, Z],
          [a - 0.624, 7.34, Z],
          [x + 1.413 * hand, 5.041, z + 0.331 * k],
          [x - 0.947 * hand, y - 0.163, z]
        ],
        0.024,
        bakelite,
        8
      )
      g.push(a, 0.353, Z).detail(16)
      for (let j of [-1, 1]) g.box(0.261 * j, -0.891, 0, 0.108, 1.677, 0.321, rubber, 0.042)
      g.pop()
    }
    g.box(cab, y + 0.177, z, 1.867, 0.449, 5.277, ochreIron, 0.038)
    g.box(cab, y + 0.661, z, 1.169, 0.641, 1.021, brig, 0.08)
    g.box((x + cab) * 0.5 - hand, y + 0.133, z, abs(cab - x) + 2.457, 0.341, 0.473, ochreIron, 0.031)
    g.box((x + cab) * 0.5 - hand, y + 0.321, z, abs(cab - x) + 2.476, 0.067, 0.519, white, 0.011)
    g.box(x, y + 0.033, z, 0.657, 0.293, 0.523, gun, 0.046)
    for (let s of [-1, 1]) {
      g.push(x + 0.398 * s, y - 0.047, z, 0, 0, half)
      g.cyl(0, 0, 0, 0.138, 0.142, brass, 21, 0.013)
      g.pop()
    }
    g.rod([x - 0.612, y + 0.575, z], [x + 0.612, y + 0.575, z], 0.052, zinc, 11)
    g.cyl(x, y + 0.646, z, 0.126, 0.609, gun, 13, 0.031)
    g.push(x + hand * 1.18, y - 0.169, z, 0.27, 0.096)
    batten(g, 1.051, iceBlue, 1.561)
    g.shaft([0, 0, 0], [-hand * 1.19, -y - 1.31, -0.817], 0.217, 3.024, iceBlue, 0.026, 0.47)
    g.pop()
    g.light(x + 0.119 * hand, y - 3.41, z - 0.951, iceBlue, 1.76, 0.389)
    for (let k of [-1, 1]) {
      g.box(x + k * 1.624, y + 0.06, z, 0.186, 0.184, 0.482, zinc, 0.024)
      chain(g, x + k * 1.624, y - 0.141, z, R(1.72, 3.701), 0.039, zinc)
    }
    g.pin(x > 0 ? 'swingLanding' : 'swingReturn', x, y - 5.07, z - 2 * hand)
  }
  g.push(out, 0.644, 20.92, PI)
  for (let k of [-1, 1]) {
    beam(2.13 * k, 5.783, 0, -1.402, brig)
    g.cyl(2.13 * k, 2.946, 0, 0.08, 4.431, gun, 17, 0.01)
    g.box(k * 2.13, 2.583, 0, 0.23, 0.981, 0.521, rail, 0.026)
    g.light(k * 1.791, 1.23, 0.833, 0xff3b12, 0.41, 0.109)
    signal(g, k * 2.126, 1.436, 0.239, 0.147, 0xff5222, 4.033)
  }
  g.box(0, 3.598, 0.11, 4.688, 0.752, 0.541, brig, 0.037)
  signed(g, 0, 3.715, 0.428, 2.212, 0.643, P.closeSea)
  g.push(0, 3.141, 0.363)
  batten(g, 2.941, 0xff9b43, 0.851)
  g.pop()
  g.pop()
  g.push(out, 0.644, 18.222, PI)
  g.box(0, 3.228, 0, 4.281, 0.212, 0.663, gun, 0.031)
  signed(g, 0, 2.557, 0.177, 1.792, 0.632, P.pierDown)
  floodTube(g, 0, 3.012, 0.183, 1.217, whiteHot, 0.789)
  g.pop()
  for (let k of [-1, 1]) {
    const a = out + k * 1.747
    for (let b of [-1, 1]) g.cyl(a, 1.238, 16.313 + 0.592 * b, 0.037, 1.188, brass, 21)
    signed(g, a, 1.977, 16.322, 0.834, 0.271, P.closeSea, PI)
    if (k > 0) redPost(g, a, 0.644, 15.034, 1.337)
  }
  g.light(out - 1.351, 3.174, 15.61, whiteHot, 1.443, 0.29)
  g.light(ret + 0.717, 2.327, 17.041, iceBlue, 1.212, 0.262)
}

function whiteTower(g: Stage) {
  const deck = winchY
  for (let side of [-1, 1]) {
    const west = side > 0
    let x = west ? 5.654 : -6.342
    g.push(x, deck, 45.696, PI)
    const w = west ? 7.73 : 6.619
    g.box(0, 1.689, -0.923, w, 3.59, 2.27, west ? pearl : cheek, 0.121)
    g.block(0, -0.923, w, 2.27, 3.779)
    g.box(0, 3.588, 0.147, w + 0.367, 0.192, 4.791, white, 0.027)
    g.box(0, 3.432, 2.543, w + 0.293, 0.263, 0.196, cabin, 0.017)
    for (let j = 0; j < 8; j++) {
      g.box(((j - 3.5) * (w - 0.236)) / 7, 3.437, 1.382, 0.156, 0.211, 2.31, cheek, 0.018)
    }
    for (let k of [-1, 1]) {
      const a = k * (w / 2 - 0.197)
      g.box(a, 1.697, 2.343, 0.181, 3.486, 0.198, pearl, 0.013)
      g.block(a, 2.343, 0.184, 0.213, 3.528)
      g.beam([a, 2.583, 2.344], [a, 0.311 + 3, 1.51], 0.101, 0.098, brig, 0.016)
      g.box(a, 1.712, 2.343, 0.197, 0.712, 0.211, cheek, 0.021)
      g.box(a, 0.152, 2.343, 0.311, 0.302, 0.362, cast, 0.022)
      redPost(g, a, 3.682, 2.322, 1.213, west ? 0xff6124 : 0x43e7a9)
    }
    for (let j = 0; j < 5; j++) {
      const X = (w * (j - 2)) / 5.57,
        W = w / 5.83
      g.push(X, 2.314, 0.207)
      g.box(0, 0, 0, W, 1.31, 0.201, gun, 0.026)
      g.box(0, 0, 0.108, W - 0.108, 1.182, 0.091, west ? lamp(0xffaa58, 0.42 + 0.037 * j) : roadGlass, 0.017)
      for (let u of [-1, 1]) g.box(0, 0.231 * u, 0.174, W, 0.036, 0.052, white, 0.011)
      g.box(0, 0, 0.174, 0.041, 1.187, 0.049, white, 0.006)
      for (let q of [-1, 1]) g.box(0, q * 0.623, 0.213, W, 0.069, 0.201, cheek, 0.006)
      g.pop()
    }
    g.box(0, 0.583, 0.269, w - 0.097, 1.198, 0.127, west ? cheek : brig, 0.021)
    g.box(0, 1.234, 0.312, w + 0.143, 0.114, 0.229, cream, 0.017)
    signed(g, 0, 3.641, 2.693, 3.044, 0.678, west ? P.bellwest : P.wave58, 0, brig)
    cage(g, -1.071, 3.031, 1.687, west ? 0xffb25c : 0x98e4ff, 1.982, 1.161)
    cage(g, 2.093, 3.078, 1.431, whiteHot, 1.212, 0.89)
    g.light(0.131, 3.807, 3.213, iceBlue, 0.67, 0.31)
    g.shaft([-1.071, 3.061, 1.687], [-0.793, 0.15, 2.124], 0.087, 1.651, west ? heater : iceBlue, 0.0114, 0.231)
    if (west) {
      g.push(0.373, 0, 0.851)
      desk(g, 0, 0.962, 0, 2.497, 1.037, cream)
      rack(g, -0.586, 0.972, 0.093, 0.652, 0.433, 0.388, 3, tin)
      mic(g, -1.068, 0.974, 0.163, 0.391, 0.977)
      g.tube(
        [
          [-0.672, 1.01, -0.183],
          [-0.887, 0.997, -0.281],
          [-1.07, 0.986, -0.206],
          [-1.169, 0.981, -0.043],
          [-1.153, 0.981, 0.156],
          [-1.093, 0.991, 0.159]
        ],
        0.009,
        rubber,
        8
      )
      g.tube(
        [
          [-0.44, 1.136, -0.103],
          [-0.393, 0.989, -0.265],
          [0.273, 0.984, -0.365],
          [0.346, 0.976, -0.527],
          [0.493, 0.93, -0.609]
        ],
        0.012,
        rubber,
        8
      )
      for (let n of [-1, 1]) {
        g.box(-0.59 + n * 0.274, 1.407, 0.107, 0.021, 0.012, 0.334, chrome, 0.004)
        for (let k of [-1, 1]) g.ball(-0.59 + n * 0.274, 1.415, 0.107 + k * 0.141, 0.008, 0.004, 0.008, brass, 9)
      }
      g.light(-0.532, 1.452, 0.584, 0xffdca6, 0.073, 0.123)
      g.item('pilotRadio', -0.592, 1.218, 0.226, 0.267, 2.161)
      g.push(0.1, 0.981, 0.092, -0.063)
      g.box(0, 0.014, 0.011, 0.375, 0.027, 0.434, marine, 0.009)
      g.print(0, 0.029, 0.011, 0.306, 0.393, P.pierBook, X, back)
      g.item('handList', 0, 0.041, 0.038, 0.226, 2.141)
      g.pop()
      dial(g, 0.76, 1.314, 0.008, 0.223, tin, P.sailedTime, 72)
      g.push(0.76, 1.314, -0.104, 0, half)
      g.cyl(0, 0.033, 0, 0.227, 0.187, cabin, 56, 0.012)
      g.ring(0, 0.081, 0, 0.225, 0.015, brass, 61, 9)
      g.pop()
      for (let i of [-1, 1]) g.rod([0.76 + 0.094 * i, 1.14, -0.061], [0.76 + 0.172 * i, 0.99, -0.046], 0.032, brass, 18)
      g.box(0.76, 0.985, -0.061, 0.52, 0.052, 0.289, walnut, 0.015)
      g.cyl(0.76, 1.553, -0.072, 0.041, 0.076, chrome, 26, 0.007)
      g.cyl(0.76, 1.604, -0.072, 0.055, 0.029, darkRed, 24, 0.01)
      g.item('fiftyEight', 0.764, 1.355, -0.076, 0.243, 2.017)
      g.pop()
      toll(g, 2.679, 0, 0.951, -0.128, P.bellwest, 'safetyCall')
      g.push(-2.407, 0.301, 0.436)
      g.box(0, 0.461, 0, 1.083, 1.667, 0.694, brig, 0.043)
      g.block(0, 0, 1.203, 0.671, 1.321)
      for (let k of [-1, 1]) {
        g.box(0.261 * k, 1.233, 0.314, 0.042, 0.648, 0.076, copper, 0.011)
        g.cyl(0.261 * k, 1.563, 0.307, 0.092, 0.117, ink, 21)
      }
      g.push(0, 0.686, 0.379, 0.0, -0.237)
      panel(g, 0, 0, 0, 1.098, 0.561, 0.296, tin)
      g.print(0, 0.154, 0.161, 0.684, 0.212, P.quayFrom)
      for (let k of [-1, 1]) {
        g.rod([0.272 * k, 0.036, 0.232], [0.272 * k, -0.147, 0.421], 0.032, chrome, 11)
        g.cyl(0.273 * k, 0.031, 0.192, 0.098, 0.053, cast, 23)
      }
      g.rod([-0.301, -0.146, 0.417], [0.301, -0.146, 0.417], 0.051, red, 24)
      g.item('drumLever', 0, -0.072, 0.406, 0.354, 2.284)
      g.pop()
      g.pop()
      g.pin('lastSignal', -2.411, 5.013, -0.145)
    } else {
      desk(g, 0, 0.914, 0.962, 2.871, 1.061, wood)
      g.push(-0.711, 0.934, 0.897, -0.167)
      book(g, 0, 0.008, 0, 0.36, 0.057, 0.439, bark)
      g.print(0, 0.043, 0.04, 0.347, 0.427, P.pierBook, X, back)
      g.item('leftSide', 0, 0.059, 0.04, 0.232, 2.225)
      g.pop()
      mug(g, 0.587, 0.933, 1.232, 0.065)
      rack(g, 0.888, 0.933, 1.173, 0.677, 0.477, 0.506, 2, cabin)
      g.item('weatherBand', 0.843, 1.164, 1.196, 0.321, 2.179)
      g.push(0, 0.933, 0.874, 0.254)
      phone(g, false, false)
      g.item('driftingLine', 0, 0.089, 0.073, 0.198, 2.263)
      g.pop()
      handwheel(g, -2.361, 0.003, 0.674, 0.124, 0.271, red)
      g.item('releaseLast', -2.322, 1.153, 1.077, 0.427, 2.287)
      g.push(2.421, 0, 0.819)
      toolbox(g, 0.013, 0.013, 0.134, 0.076, orangeBox)
      g.item('boltCase', 0, 0.224, 0.169, 0.203, 2.387)
      g.pop()
    }
    g.push(-0.811, 3.678, 0.175).detail(9)
    g.cyl(0.0, 0.442, 0, 0.448, 0.913, brig, 23)
    g.lathe(
      0,
      0.897,
      0,
      [
        [0.31, -0.108],
        [0.285, 0.044],
        [0.197, 1.196],
        [0.138, 3.678],
        [0.106, 5.98],
        [0.069, 7.381]
      ],
      white,
      27
    )
    for (let n = 0; n < 5; n++) {
      const y = 1.939 + n * 1.11
      const d = 2.034 - 0.25 * n
      g.box(0, y, 0, d * 2, 0.152, 0.157, n % 2 ? pearl : ochreIron, 0.018)
      for (let k of [-1, 1]) {
        g.rod([d * k, y, 0], [0, y + 0.836, 0], 0.038, rail, 11)
        g.cyl(d * k, y + 0.187, 0, 0.077, 0.251, lamp(k > 0 ? 0xff9944 : 0x50ebbb, 2.76), 23, 0.03)
        g.glow(d * k, y + 0.187, 0, k > 0 ? 0xff9944 : 0x50ebbb, 0.417, 0.624)
      }
    }
    if (west) g.actor('launchPointer', 'signalArm', 0, 3.968, 0.411)
    else g.actor('rotor63', 'rotor63', 0, 8.379, 0)
    for (let k of [-1, 1]) {
      g.rod([0, 8.151, 0], [k * 2.39, 0.0, -1.183], 0.016, brass, 10)
      g.rod([0, 6.823, 0], [k * 2.09, 0.014, 1.23], 0.013, ink, 10)
    }
    bulb(g, 0, 8.248, 0, 0.119, 0xff3117, 6.147)
    g.pop()
    g.pop()
    const bx = x + 4.128 * side
    rails(g, bx, deck, 43.521, 8.196, half, 0.912, 'rail', white)
    for (let j of [-1, 1]) {
      let m = side * (j > 0 ? 8.744 : 2.167)
      if (j === 1 || side > 0) redPost(g, m, deck, 38.631, 0.972, heater)
    }
  }
}
const orangeBox = M(3, 0xe76231, 0.421, 0.431, 0.489)
function rotor63(g: Mesh) {
  g.cyl(0, 0, 0, 0.19, 0.878, ironRotor, 34, 0.086)
  for (let j = 0; j < 3; j++) {
    g.push(0, 0, 0, (j * TAU) / 3)
    g.rod([0, 0, 0], [0.834, 0, 0], 0.034, white, 12)
    g.push(0.941, 0, 0, 0, half)
    g.lathe(
      0,
      0,
      0,
      [
        [0.292, 0],
        [0.245, 0.183],
        [0.116, 0.278],
        [0, 0.292]
      ],
      brig,
      23
    )
    g.ring(0, 0, 0, 0.287, 0.018, ochreIron, 27, 9)
    g.pop()
    g.pop()
  }
}
const ironRotor = M(1, 0xc6a381, 0.22, 0.316, 0.511)
function signalArm(g: Mesh) {
  g.cyl(0, 0, 0, 0.198, 0.453, gun, 19)
  for (let k of [-1, 1]) {
    g.box(k * 0.928, 0, 0, 1.821, 0.227, 0.188, k > 0 ? red : white, 0.039)
    g.box(k * 1.783, 0, 0, 0.139, 0.257, 0.221, lamp(k > 0 ? 0xff391b : 0x94fdd9, 4.14), 0.034)
  }
}
function watchClock(g: Mesh) {
  g.box(0, 0.142, 0, 0.017, 0.382, 0.017, red, 0.0044)
}

function foulWeather(g: Stage) {
  const R = rand(6361)
  for (let k of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = k * (12.817 + R(-0.661, 0.795)),
        z = 8.772 + 15.129 * i + R(-1.891, 1.138)
      g.push(x, 0, z, k * 1.64).detail(7)
      g.box(0, -1.767, 0, 3.453, 2.762, 9.662, mortar, 0.19)
      g.cyl(0, 1.797, 0, 0.383, 8.172, cheek, 24, 0.056)
      for (let j = 0; j < 6; j++) g.cyl(0, 0.409 + j * 0.974, 0.0, 0.39, 0.168, white, 23, 0.008)
      g.cyl(0.0, 1.076, 0, 0.469, 0.227, ink, 27, 0.034)
      g.cyl(0.0, 5.934, 0, 0.66, 0.241, brass, 27, 0.021)
      marineLight(g, 6.654, k > 0 ? 0xff4725 : 0x95ffcd)
      g.glow(0.0, 6.761, 0.0, k > 0 ? heater : 0x9fffce, 1.364, 1.43)
      for (let a of [-1, 1]) {
        g.tube(
          [
            [a * 1.272, 0.146, -2.313],
            [a * 0.926, 0.612, -1.892],
            [0, 4.891, 0]
          ],
          0.041,
          tin,
          8
        )
        g.push(0.0, 4.071, 0, a > 0 ? PI : 0)
        lifeRing(g, 0, -0.516, 0.433, 0.13, 0.513, P.nagiName)
        g.pop()
      }
      g.pop()
    }
  }
  const x = fairway.ship[0],
    z = fairway.ship[1]
  g.pin('nagiBow', x, 0.318, z - 5.468)
  g.light(x, 1.267, z - 1.986, 0xff9843, 2.553, [0.814, 0.072, 0.189])
  g.light(x, 0.463, z - 5.268, iceBlue, 0.871, 0.512)
  g.light(x - 1.778, 0.583, z + 1.272, 0xff2d14, 1.263, 0.266)
  g.light(x + 1.778, 0.583, z + 1.272, 0x73efbf, 1.064, 0.237)
  for (let k of [-1, 1]) {
    const a = x + 1.017 * k
    g.light(a, 2.937, z - 2.985, whiteHot, 1.091, 0.246)
    g.shaft([a, 2.946, z - 3.038], [a + k * 2.85, -1.514, z - 13.623], 0.238, 2.938, whiteHot, 0.023, 0.127)
    g.glow(a, 2.937, z - 3.061, whiteHot, 0.614, 0.571)
  }
}

// The old marine ambulance has a high, flared bow and a square working
// transom. The sheer rises forward, with a second rubbing strake below it.
function lifeboat(g: Mesh) {
  const chine: [number, number, number, number][] = [
    [-1.431, 0.511, -5.672, 5.94],
    [-1.136, 1.196, -6.363, 6.147],
    [-0.507, 1.67, -6.748, 6.351],
    [-0.117, 1.823, -6.914, 6.379],
    [0.06, 1.86, -7.18, 6.462],
    [0.194, 1.892, -7.221, 6.494],
    [0.276, 1.928, -7.238, 6.508],
    [1.1, 2.077, -7.526, 6.534],
    [1.157, 2.081, -7.541, 6.547],
    [1.441, 2.124, -7.719, 6.583]
  ]
  const paint = [brig, cabin, cabin, persimmon, darkRed, pearl, persimmon, pearl, white]
  const shape = (t: number, section: number, side: number): V3 => {
    const [y, w, fore, aft] = chine[section]
    const z = fore + t * (aft - fore),
      c = clamp((2.35 - z) / (2.35 - fore))
    const x = w * (1 - 0.155 * c * c - 0.841 * c ** 5.714 - 0.118 * smooth(4.01, aft, z))
    return [x * side, y + 0.511 * c ** 3 + 0.196 * smooth(4.41, 6.55, z), z]
  }
  for (let k of [-1, 1]) {
    for (let n = 0; n < chine.length - 1; n++) {
      g.grid(96, 1, 14, 0.472, paint[n], (u, v) => {
        let t = k > 0 ? 1 - u : u
        const j = n + v
        const p = shape(t, j, k)
        const forward = sub(shape(t - 0.001 * k, j, k), shape(t + 0.001 * k, j, k))
        const up = sub(shape(t, n + 1, k), shape(t, n, k))
        const normal = norm(cross(forward, up))
        return [...p, ...normal, p[2], p[1]]
      })
    }
    const rub = (j: number): V3[] => Array.from({ length: 65 }, (_, i) => shape(i / 64, j, k))
    g.tube(rub(8), 0.129, gasket, 18)
    g.tube(rub(5), 0.043, brass, 11)
    g.tube(rub(9), 0.071, white, 13)
    let guard: V3[] = []
    for (let j = 0; j <= 18; j++) {
      const p = shape(j / 18, 9, k)
      const top: V3 = [p[0] * 0.971, p[1] + 0.704, p[2]]
      if (j !== 12 && j !== 13) g.rod(p, top, 0.024, chrome, 13)
      guard.push(top)
      if (j % 3 === 1 && j > 3) {
        g.push(p[0] * 1.072, p[1] - 0.096, p[2], k * half, 0.013, -0.213)
        g.push(0, 0, 0.0, 0, half).ring(0, 0, 0, 0.284, 0.084, gasket, 31, 10).pop()
        g.tube(
          [
            [-0.131, 0.039, 0],
            [-0.127, 0.491, -0.187],
            [-0.121, 0.763, -0.212],
            [-0.051, 0.807, -0.124],
            [0.02, 0.737, -0.158],
            [0.137, 0.164, 0]
          ],
          0.021,
          lineCord,
          11
        )
        g.pop()
      }
    }
    g.tube(guard, 0.033, chrome, 13)
    g.tube(
      guard.map(([x, y, z]): V3 => [x, y - 0.331, z]),
      0.014,
      creamCord,
      8
    )
    // A recessed port, visibly thick rubber, studs and steel eyebrow.
    for (let h = 0; h < 5; h++) {
      g.push(2.053 * k, 0.896, -2.117 + h * 1.239, k * half)
      g.push(0, 0, 0, 0, half)
      g.cyl(0, 0.049, 0, 0.162, 0.052, cast, 37, 0.01)
      g.cyl(0, 0.071, 0, 0.133, 0.016, roadGlass, 40)
      g.ring(0, 0.074, 0, 0.14, 0.017, pearl, 40, 9)
      g.pop()
      g.pop()
    }
    const p = shape(0.222, 7, k)
    g.push(p[0], 0.984, p[2], k * (half + 0.249))
    g.print(0, 0, 0.071, 1.379, 0.354, P.nagiName, X, Y, 0.147)
    g.pop()
  }
  for (let j = 0; j < chine.length - 1; j++) {
    g.quad(shape(1, j, -1), shape(1, j, 1), shape(1, j + 1, 1), shape(1, j + 1, -1), paint[j])
  }
  for (let i = 0; i < 32; i++) {
    let a = shape(i / 32, 9, -1),
      b = shape(i / 32, 9, 1),
      c = shape((i + 1) / 32, 9, 1),
      d = shape((i + 1) / 32, 9, -1)
    g.quad(a, d, c, b, pedal)
  }
  // Five-pane pilothouse. A tiny emergency light illuminates the pane over the
  // chart drawer, leaving the chair that should be visible behind it empty.
  g.push(0, 1.443, -0.147)
  g.box(0, 0.494, 0, 3.117, 0.981, 5.274, white, 0.151)
  g.box(0, 0.937, 0, 3.203, 0.066, 5.163, brig, 0.021)
  g.box(0, 2.167, 0.0, 3.897, 0.229, 5.676, white, 0.076)
  g.box(0, 2.25, 0.0, 3.903, 0.093, 5.698, persimmon, 0.041)
  // Backlit chart table, former navigator's empty seat, red watch lamp and
  // enamel mug are visible through two partially opened sliders.
  const alcove = M(11, [1.71, 0.954, 0.631], 1.38, 0.733, 0.11, 0.263)
  const caramel = M(6, [1.12, 0.793, 0.473], 1.57, 0.476, 0.064, 0.196)
  g.box(0, 1.502, 0.38, 0.121, 1.211, 4.112, caramel, 0.039)
  g.box(0, 1.454, 0.283, 0.131, 0.764, 1.174, alcove, 0.013)
  for (let k of [-1, 1]) {
    g.push(0, 0, 0, k === 1 ? 0 : PI)
    g.box(0.817, 1.951, 0.08, 1.532, 0.138, 4.718, ink, 0.012)
    g.cyl(0.771, 1.814, 0.761, 0.013, 0.191, ink, 14)
    g.lathe(
      0.771,
      1.792,
      0.761,
      [
        [0.139, -0.065],
        [0.149, -0.044],
        [0.078, 0.026],
        [0.043, 0.041],
        [0.043, 0.054]
      ],
      darkRed,
      31
    )
    g.ball(0.771, 1.717, 0.761, 0.055, 0.078, 0.055, lamp(0xffca73, 2.14), 27, 14)
    g.box(0.659, 0.996, -0.066, 0.529, 0.187, 0.747, ink, 0.098)
    g.box(0.694, 1.246, 0.196, 0.514, 0.604, 0.121, gasket, 0.065)
    g.rod([0.917, 1.411, 0.195], [0.918, 0.965, 0.241], 0.022, copper, 12)
    g.rod([0.951, 1.113, 0.017], [0.951, 1.113, 0.233], 0.061, walnut, 13)
    g.box(0.716, 1.127, -1.121, 1.005, 0.106, 0.679, caramel, 0.024)
    g.push(0.691, 1.313, -0.776, 0, -0.148)
    g.push(0, 0, 0, 0, half)
    g.ring(0, 0, 0, 0.214, 0.019, brass, 39, 11)
    g.cyl(0, 0, 0, 0.053, 0.098, gun, 27, 0.008)
    for (let j = 0; j < 6; j++) {
      let a = (j * PI) / 3 + 0.177
      g.rod([0, 0, 0], [0.267 * cos(a), 0, 0.267 * sin(a)], 0.011, chrome, 9)
      g.ball(0.264 * cos(a), 0, 0.264 * sin(a), 0.017, 0.019, 0.019, walnut, 16)
    }
    g.pop().pop()
    g.cyl(1.07, 1.231, -0.989, 0.058, 0.126, alcove, 26, 0.009)
    g.cyl(1.07, 1.294, -0.989, 0.049, 0.003, ink, 26)
    g.push(1.07, 1.237, -0.922, half, half).ring(0, 0, 0, 0.038, 0.008, alcove, 18).pop()
    for (let n = -4; n <= 4; n++) {
      const z = -1.567 + n * 0.204
      g.box(0.301, 1.488, z, 0.026, 0.869, 0.021, brass, 0.004)
    }
    g.pop()
  }
  for (let side of [-1, 1]) {
    g.push(0.0, 0, 0, side > 0 ? 0 : PI)
    for (let j = -2; j <= 2; j++) {
      g.push(j * 0.61, 1.521, 2.618, 0, -0.134)
      g.box(0, 0, 0, 0.634, 1.127, 0.092, white, 0.027)
      g.box(0, 0, 0.039, 0.566, 1.005, 0.103, cast, 0.049)
      g.plane(
        0,
        0,
        0.095,
        0.49,
        0.923,
        M(-1, 0xffc689, 1, 0.15, 0.27, j === -1 && side < 0 ? 0.913 : 0.013, 23),
        X,
        Y,
        (j + 3) * 2 + 0.272,
        0.034
      )
      g.rod([-0.041, 0.531, 0.151], [0.138, -0.119, 0.167], 0.019, ink, 9)
      g.rod([-0.087, 0.146, 0.148], [0.319, -0.289, 0.145], 0.023, cast, 9)
      g.pop()
    }
    for (let k of [-1, 1]) {
      g.push(1.018 * k, 1.511, 2.888, 0, half)
      g.cyl(0, -0.116, 0, 0.211, 0.24, cast, 29, 0.022)
      g.cyl(0, 0.036, 0, 0.168, 0.087, lamp(0xffdfa3, 5.171), 41, 0.011)
      g.ring(0, 0.076, 0, 0.171, 0.018, brass, 44, 9)
      for (let n = -2; n <= 2; n++) g.rod([-0.155, 0.087, n * 0.053], [0.155, 0.087, n * 0.053], 0.006, gun, 6)
      g.pop()
    }
    g.push(1.511, 1.046, 0, half)
    for (let i = -2; i <= 2; i++) {
      const a = i * 0.982
      for (let h of [-1, 1]) {
        g.box(a + 0.452 * h, 0.463, 0, 0.077, 1.099, 0.176, white, 0.022)
        g.box(a + 0.427 * h, 0.477, 0.086, 0.036, 0.963, 0.05, cast, 0.009)
        g.box(a, 0.47 + 0.506 * h, 0, 0.968, 0.097, 0.165, white, 0.017)
        g.box(a, 0.476 + 0.465 * h, 0.086, 0.884, 0.036, 0.051, cast, 0.007)
        g.box(a, 0.476 + 0.467 * h, 0.123, 0.884, 0.012, 0.028, chrome, 0.003)
        for (let k of [-1, 1]) g.ball(a + 0.452 * h, 0.466 + 0.362 * k, 0.091, 0.013, 0.013, 0.009, copper, 12)
      }
      if (i !== 0 && i !== 1)
        g.plane(
          a,
          0.476,
          0.081,
          0.824,
          0.912,
          M(-1, 0x89c0ec, 1, 0.226, 0.316, 0.009, 23),
          X,
          Y,
          (4 + i) * 2 + 0.087,
          0.038
        )
      else g.plane(a + 0.325, 0.476, 0.081, 0.164, 0.912, M(-1, 0xe1c9a3, 1, 0.226, 0.316, 0.138, 23), X, Y, 3.731, 0.038)
      const slider = i === 0 || i === 1 ? 0.242 : 0
      g.box(a + slider, 0.481, 0.105, 0.029, 0.926, 0.037, chrome, 0.004)
      g.box(a + slider, 0.483, 0.132, 0.06, 0.071, 0.024, walnut, 0.012)
      g.rod([a + slider, 0.489, 0.151], [a + slider + 0.091, 0.493, 0.151], 0.011, brass, 9)
      if (i === -2 || i === 2) {
        g.rod([a - 0.452, 0.121, 0.214], [a - 0.452, 0.781, 0.214], 0.018, pearl, 12)
        for (let j of [0.121, 0.781]) g.rod([a - 0.452, j, 0.07], [a - 0.452, j, 0.214], 0.019, white, 12)
      }
    }
    g.box(0.217, -0.453, 0.052, 3.891, 0.592, 0.066, cheek, 0.038)
    g.print(0, -0.451, 0.088, 1.842, 0.513, P.nagiName, X, Y, 0.232)
    for (let n of [-1, 1]) {
      g.box(n * 1.511, -0.467, 0.092, 0.774, 0.492, 0.085, cabin, 0.027)
      for (let j = 0; j < 6; j++) {
        g.box(n * 1.511, -0.621 + j * 0.061, 0.137, 0.564, 0.051, 0.041, gasket, 0.008)
        g.push(n * 1.511, -0.6 + j * 0.061, 0.177, 0, 0.26)
          .box(0, 0, 0, 0.583, 0.019, 0.073, pearl, 0.006)
          .pop()
      }
    }
    g.box(0, 1.033, 0.217, 5.279, 0.132, 0.214, rubber, 0.021)
    g.pop()
    const col = side === 1 ? 0x6affd1 : 0xff3011
    g.cyl(1.72, 2.403, 0.367, 0.161, 0.237, lamp(col, 4.289), 35, 0.032)
    g.cyl(1.72, 2.557, 0.367, 0.182, 0.041, ink, 31)
    g.box(1.574, 2.496, 0.388, 0.056, 0.411, 0.463, brig, 0.022)
    for (let j = 0; j < 3; j++) {
      let Z = -1.69 + j * 0.29
      g.cyl(1.194, 2.484, Z, 0.117, 0.437, ink, 26)
      g.push(1.194, 2.697, Z, 0, half)
      g.lathe(
        0,
        0,
        0,
        [
          [0.041, 0],
          [0.069, 0.097],
          [0.126, 0.273],
          [0.204, 0.382]
        ],
        white,
        31
      )
      g.cyl(0, 0.35, 0, 0.16, 0.044, gun, 31)
      g.pop()
    }
    g.cyl(1.317, 2.303, 1.71, 0.232, 0.353, gun, 33)
    g.cyl(1.317, 3.413, 1.71, 0.019, 2.214, white, 11)
    g.cyl(1.317, 4.558, 1.71, 0.04, 0.152, red, 15)
    g.pop()
  }
  g.cyl(0, 2.967, 0.371, 0.221, 1.338, brig, 21, 0.027)
  g.lathe(
    0,
    2.881,
    0.371,
    [
      [0.174, -0.291],
      [0.097, 1.673],
      [0.061, 3.127],
      [0.027, 3.771]
    ],
    white,
    24
  )
  for (let i = 0; i < 3; i++) {
    const y = 4.141 + i * 0.916,
      w = 1.547 - i * 0.378
    g.box(0, y, 0.371, w * 2, 0.078, 0.113, white, 0.016)
    for (let k of [-1, 1]) {
      g.rod([k * w * 0.803, y, 0.371], [0, y - 0.453, 0.371], 0.021, brass, 10)
      g.cyl(w * k, y + 0.081, 0.371, 0.063, 0.151, lamp(0xffbc7d, 3.913), 21, 0.016)
    }
  }
  for (let k of [-1, 1]) {
    g.rod([0, 5.993, 0.371], [k * 1.816, 2.316, 1.862], 0.013, zinc, 11)
    g.rod([0, 5.16, 0.371], [k * 1.476, 2.317, -2.112], 0.016, zinc, 11)
    g.cyl(k * 0.87, 0.419, -4.472, 0.123, 0.816, white, 29)
    g.cyl(k * 0.87, 0.839, -4.472, 0.193, 0.081, gun, 27)
  }
  g.ball(0, 6.654, 0.371, 0.081, 0.119, 0.081, lamp(0xff2510, 7.4), 21, 12)
  g.pop()
}
const darkRed = M(2, 0x97281e, 2.173, 0.423, 0.204)
const syncWaves = seaState.slice(0, 10).map(([l, a, b, p]) => {
  const k = TAU / l
  return { kx: k * sin(b), kz: k * cos(b), a: a * surgeAmplitude, omega: Math.sqrt(k * 9.81 * Math.tanh(k * 6.5)), p }
})
export function rescuePose(t: number) {
  const [x, z] = shipShift(t)
  const sample = (x: number, z: number) => {
    let here = 0
    for (const s of syncWaves) here += sin(x * s.kx + z * s.kz - s.omega * t + s.p) * s.a
    return here
  }
  let rear = sample(x, z + 4.831),
    fore = sample(x, z - 4.831),
    larboard = sample(x - 1.788, z),
    starboard = sample(x + 1.788, z)
  let y = (fore + rear + larboard + starboard + sample(x, z) * 2) / 6
  return {
    x,
    y: y + fairway.water,
    z,
    angle: 0.03 * sin(0.537 * t),
    pitch: (fore - rear) / 9.662,
    roll: (starboard - larboard) / 4.615
  }
}
export function rescueMotion(g: Stage, obj: (n: string, m: mat4) => void, t: number) {
  if (g.id !== 'pier') return
  const k = rescuePose(t)
  obj('lifeboat', pose([k.x, k.y, k.z], k.angle, k.pitch, k.roll))
}
