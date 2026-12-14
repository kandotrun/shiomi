import { type Mesh, type Material, type Path, M, decal, solid, lamp, trace, tint } from '../graphics/mesh.ts'
import {
  type V3,
  type Color,
  PI,
  TAU,
  half,
  rand,
  X,
  Y,
  Z,
  sin,
  cos,
  max,
  min,
  abs,
  hypot,
  mix,
  clamp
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
import { panelFloor, boarding, quay, sluice } from './surfaces.ts'
import { switchboard40 } from './thread.ts'
import { punch, lifeRing, bollard, fender, redPost } from './harbor.js'
import { hawser } from './finishing.ts'
import { floodTube, signal, marineLight, batten } from './lamps.ts'
import { skyLights, ac, aerial } from './town.js'
import { stationParts, switchBox } from './stationBell.ts'
import {carriageParts,semaphore} from './gangway.ts'
import { firstBoot, roofBell } from './tower.ts'
import { bay, point } from './bay.js'
import { cutwater, wharfPoles, type PierSection } from '../graphics/quay.ts'
const away: V3 = [0, 0, -1],
  left: V3 = [-1, 0, 0]
const algae = M(10, [0.356, 0.484, 0.373], 1.722, 0.448, 0.128)
const basalt = M(9, [0.414, 0.558, 0.609], 1.912, 0.642, 0.188)
const cementWet = M(20, [1.338, 1.388, 1.406], 2.061, 0.314, 0.179, 0, 1)
const zincWet = M(5, [1.003, 1.082, 1.115], 1.932, 0.228, 0.604, 0, 1)
const railsBlue = M(2, 0x315c59, 1.273, 0.392, 0.382)
const marineWhite = M(2, [1.268, 1.328, 1.333], 1.537, 0.421, 0.188)
const weatherBoard = M(10, [1.767, 1.739, 1.61], 1.388, 0.56, 0.122)
const tileWhite = M(9, [1.484, 1.496, 1.36], 1.556, 0.704, 0.057)
const stripe = M(2, [1.44, 1.135, 0.4], 0.986, 0.454, 0.28)
const varnished = M(13, [1.257, 0.798, 0.448], 0.536, 0.25, 0.182)
const paint = M(4, [1.234, 0.587, 0.222], 0.627, 0.423, 0.438)
const peeled = M(12, [0.534, 0.467, 0.375], 0.832, 0.724, 0.071)
const softBlack = M(8, 0x262626, 0.379, 0.754, 0.043)
const railsRust = M(3, [1.133, 0.961, 0.749], 0.662, 0.482, 0.533)
const packed = M(0, 0x28463f, 0.133, 0.409, 0.147)
const soot = M(5, 0x463d35, 1.07, 0.546, 0.374)
const seaTint = 0xafc9ed,
  warm = 0xffc18a,
  office = 0xecffcc
const ground = cutwater.floor,
  ceiling = cutwater.roof
const [centre, port, wid, dep] = cutwater.building

// The timber breakwater can be read all the way to the tide line. Upper
// strips catch stray light from the booking office. The rest is wet with
// algae and capped with old iron. Each band has its own physical thickness.
function piles(g: Stage) {
  const rng = rand(7312)
  for (const [index, [x, z, r]] of wharfPoles.entries()) {
    const deck = index < 10
    const top = deck ? (index < 2 ? 0.232 : rng(0.058, 0.536)) : rng(0.179, 1.327)
    const bottom = cutwater.water - rng(1.439, 2.514)
    g.push(x, 0, z, rng(-3, 3))
    const wave = cutwater.water + rng(0.242, 0.49)
    g.cyl(0, (wave + bottom) / 2, 0, r, wave - bottom, algae, 44, 0.012)
    g.cyl(0, (top + wave) / 2, 0, r * 0.996, top - wave, peeled, 52, 0.013)
    g.cyl(0, top - 0.026, 0, r * 1.012, 0.057, soot, 44, 0.008)
    for (let y of [top - 0.195, wave + 0.19]) {
      const col = y < wave + 0.25 ? railsRust : soot
      g.cyl(0, y, 0, r * 0.1 + r, 0.115, col, 44, 0.012)
      for (let j = 0; j < 6; j++) {
        g.push(0, y, 0, (j * TAU) / 6)
        bolt(g, 0, 0, r * 1.1, 0.021, rust)
        g.pop()
      }
    }
    for (let j = 0; j < 10; j++) {
      const a = rng(0, 6.28),
        R = rng(0.005, 0.035)
      g.push(0, rng(wave - 0.287, wave + 0.137), 0, a)
      g.ball(0, 0, r, R, R * 0.723, R * 0.627, j % 3 ? algae : basalt, 11, 6)
      g.pop()
    }
    g.pop()
    if (index === 6 || index === 0 || index === 10 || index === 11) {
      g.push(x, top, z, 0, 0, 0, 0.76)
      marineLight(g, 0.234, index === 11 ? 0xff4931 : 0xffb549)
      g.pop()
    }
  }
}
function foundation(g: Stage, [x, z, w, d]: PierSection, y: number) {
  // There is a clean line where an older concrete pour meets smooth granite.
  g.push(x, y, z)
  g.floor(0, 0, w, d, 0, 'wet')
  g.block(0, 0, w, d, 3.18, -3.18, 'climb')
  quay(g, w, d, cementWet, 327 + Math.round(z))
  g.box(0, -1.93, 0, w - 0.119, 3.761, d - 0.094, basalt, 0.056)
  for (let i = 0; i < 4; i++) {
    const span = i % 2 === 0 ? w : d
    const offset = i % 2 === 0 ? d : w
    g.push(0, 0, 0, half * i)
    g.push(0, 0, 0.5 * offset - 0.04)
    const n = Math.round(span / 1.545)
    for (let j = 0; j < n; j++) {
      const L = span / n,
        u = (j + 0.5 - n * 0.5) * L
      g.box(u, -0.197, 0, L - 0.009, 0.335, 0.137, tileWhite, 0.016)
      g.box(u, -0.612, 0, L - 0.004, 0.493, 0.108, basalt, 0.006)
      g.box(u, -0.947, -0.005, L - 0.011, 0.254, 0.145, algae, 0.023)
      if (j % 2 === 0) {
        g.box(u, -0.311, 0.072, 0.198, 0.266, 0.017, railsRust, 0.014)
        for (const k of [-1, 1]) bolt(g, u, -0.318 + 0.074 * k, 0.084, 0.021, gun)
      }
    }
    g.pop().pop()
  }
  g.pop()
}
function mooring(g: Stage, x: number, z: number, w: number, n: number) {
  g.push(x, ground, z)
  const step = w / n
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5 - n * 0.5) * step
    g.box(u, 0.118, 0, step - 0.008, 0.237, 0.293, i % 2 === 0 ? stripe : ink, 0.029)
    bolt(g, u, 0.151, 0.149, 0.021, gun)
  }
  g.block(0, 0, w, 0.28, 0.232)
  g.pop()
}
function basin(g: Stage) {
  bay(g, false, 0.234)
  point(g, -24.318, 1.134, 46.911, 13.31, PI - 0.351, 0xff6134)
  g.push().detail(1)
  const curve = (v: number, k: number) => v * (k + (1 - k) * v * v)
  // Concentrate vertices in the view axis, while allowing two wave lengths
  // to run into the fog on either side of the concrete pads.
  g.grid(474, 488, 59.88, 57.441, trace(pool, 12), (u, v) => [
    29.94 * curve(2 * u - 1, 0.515),
    cutwater.water,
    27 + 28.72 * curve(1 - 2 * v, 0.729),
    0,
    1,
    0
  ])
  g.pop()
}
function shelter(g: Stage) {
  threshold(g, -6.865, 6.865, 3.242, false, weatherBoard, railsBlue)
  foundation(g, cutwater.start, 0)
  g.safe(0, 0, 1.755, 0, 1.785, 8.142, 1.817, '東詰のバス停')
  g.box(0, 3.253, 1.999, 13.983, 0.338, 4.076, weatherBoard, 0.024)
  g.box(0, 3.212, 4.027, 13.893, 0.477, 0.093, railsBlue, 0.018)
  for (const k of [-1, 1]) {
    const a = k * 2.938
    g.box(a, 1.534, 3.608, 0.328, 3.113, 0.316, weatherBoard, 0.023)
    g.block(a, 3.608, 0.339, 0.341, 3.116)
    g.box(a, 0.319, 3.608, 0.397, 0.649, 0.38, railsBlue, 0.027)
    g.box(a, 0.643, 3.608, 0.413, 0.055, 0.398, cream, 0.014)
    g.box(a, 2.681, 3.608, 0.334, 0.14, 0.333, soot, 0.008)
    g.box(k * 4.514, 2.826, 2.97, 4.703, 0.33, 0.276, weatherBoard, 0.027)
    g.box(k * 6.643, 1.421, 3.131, 0.271, 3.07, 0.293, railsBlue, 0.029)
    g.block(k * 6.643, 3.131, 0.283, 0.301, 3.123)
    g.box(k * 6.658, 1.671, 1.489, 0.256, 3.416, 3.233, tileWhite, 0.016)
    g.block(k * 6.658, 1.489, 0.25, 3.233, 3.3)
    rails(g, 4.31 * k, 0, 7.132, 4.848, 0, 1.023, 'rail', railsBlue)
    rails(g, 6.658 * k, 0, 5.032, 3.903, half, 1.02, 'rail', railsRust)
    g.push(k * 1.798, 0, 6.873)
    bollard(g, 0, 0, 0, 0.051)
    g.block(0, 0, 0.418, 0.419, 0.478)
    g.pop()
  }
  for (let i = -1; i <= 1; i++) {
    floodTube(g, i * 4.464, 2.983, 1.871, 1.32, i ? 0xabdcd9 : 0xffe6bd, i ? 0.889 : 1.319)
    g.box(4.464 * i, 2.716, 3.812, 4.463, 0.131, 0.113, soot, 0.012)
  }
  signed(g, 0, 2.709, 3.678, 2.565, 0.536, P.boarding40, PI)
  signed(g, 0, 2.822, 0.161, 2.516, 0.46, P.cycle40)
  signed(g, -2.941, 1.583, 3.421, 0.275, 0.641, P.step40, PI, railsBlue)
  toll(g, -2.431, 0, 0.697, 0.777, P.waiting40, 'start40', true)
  // The return shot looks at the receiver from across the pier. Keep its
  // focal point independent of the interaction sphere facing arrivals.
  g.pin('start40', -2.40893, 1.205, 0.8311973)
  g.pin('door00',0,1.405,0.027)
  g.pin('building40', centre, 1.543, port - 2.625)
  g.pin('point40', -1.768, 5.713, 29.972)
  g.pin('walk40', 0, 0.586, 10.313)
  g.pin('behind40', -2.013, 1.987, 3.636)
  g.safe(0, 0, 6.623, 0, 1.326, 14.12, 1.532, '陸橋の端')
}

// Ghosts of the two timber spans are tethered between the original piles.
// One bears the block on the outward half of the ticket, the other the stub.
function lostSpan(g: Mesh, reverse: boolean) {
  const w = 2.753,
    d = 3.361
  g.push(0, 0, 0, reverse ? PI : 0)
  boarding(g, w, d, 499)
  g.box(0, -0.187, 0, w - 0.14, 0.278, d - 0.062, peeled, 0.031)
  for (const k of [-1, 1]) {
    g.push(1.307 * k, 0, 0)
    g.box(0, -0.162, 0, 0.133, 0.34, d + 0.013, railsBlue, 0.019)
    g.box(0, 0.007, 0, 0.137, 0.016, d + 0.037, railsRust, 0.004)
    for (const m of [-1, 1]) {
      g.push(0, 0, m * 1.483)
      g.cyl(0, 0.036, 0, 0.077, 0.081, zinc, 30, 0.012)
      g.ring(0, 0.142, 0, 0.092, 0.017, soot, 37, 9)
      g.pop()
    }
    g.box(-k * 0.082, 0.009, 0, 0.039, 0.009, 3.179, lamp(reverse ? 0xffa035 : 0x8adbff, 1.72), 0.004)
    g.pop()
    g.box(0, -0.237, d * 0.5 * k, 2.714, 0.334, 0.073, railsBlue, 0.013)
    g.print(0, -0.207, k * (d * 0.5 + 0.038), 2.391, 0.174, P.stripe, k === 1 ? X : left, Y)
  }
  g.print(0, 0.0213, 0.039, 1.237, 2.522, P.stub40, Z, X, 0.1)
  g.pop()
}
export const westRoomParts = {
  ...stationParts,
  ...carriageParts,
  mantleWindow40: (g: Mesh) => {
    g.push().detail(31)
    for (const k of [-1, 1]) {
      g.box(k * 0.586, 0.0, 0.0, 0.052, 2.008, 0.047, tinEdge, 0.004)
      g.box(k * 0.555, 0.0, 0.0, 0.018, 1.926, 0.029, soot, 0.003)
      g.box(0.0, k * 0.968, 0.0, 1.175, 0.066, 0.048, tinEdge, 0.004)
      g.box(0.0, k * 0.933, 0.0, 1.139, 0.019, 0.029, soot, 0.004)
      g.cyl(k * 0.451, -0.914, 0.017, 0.012, 0.041, brass, 18, 0.002)
    }
    g.box(0, -0.382, 0.0, 1.113, 0.037, 0.034, marineWhite, 0.004)
    g.box(0.461, -0.286, 0.041, 0.056, 0.233, 0.041, railsRust, 0.006)
    g.box(0.461, -0.284, 0.079, 0.046, 0.193, 0.044, brass, 0.015)
    g.pop()
  },
  rainGlass40: (g: Mesh) => g.plane(0, 0, 0, 1, 1, M(-1, 0x779999, 1, 0.1, 0.4, 0, 50)),
  westStub: (g: Mesh) => lostSpan(g, false),
  westTicket: (g: Mesh) => lostSpan(g, true)
}
function crossing(g: Stage) {
  foundation(g, cutwater.turn, 0.316)
  g.phase(
    'linked',
    'westTicket',
    [0, 0.276, 10.275],
    0,
    (a) => a.floor(0, 0, 2.753, 3.361, 0, 'wood').block(0, 0, 2.73, 3.356, 0.286, -0.286, 'climb'),
    [0, -2.38, 0]
  )
  g.phase(
    '!linked',
    'westStub',
    [0, 0.073, 20.775],
    0,
    (a) => a.floor(0, 0, 2.753, 3.361, 0, 'wood').block(0, 0, 2.73, 3.356, 0.286, -0.286, 'climb'),
    [0, -2.38, 0]
  )
  // A gate in the middle is a physical reminder of the hand that cut the line.
  for (let k of [-1, 1]) {
    g.push(k * 1.244, 0.316, 16.179)
    g.box(0, 1.273, 0, 0.193, 2.616, 0.246, railsBlue, 0.023)
    g.box(0, 0.186, 0, 0.316, 0.379, 0.339, weatherBoard, 0.033)
    g.box(0, 1.881, 0, 0.231, 0.409, 0.294, railsRust, 0.021)
    g.block(0, 0, 0.261, 0.31, 2.654)
    signal(g, 0, 1.781, -0.155, 0.079, k === 1 ? 0xff6332 : 0xffb36a, 0.244)
    g.pop()
  }
  g.box(0, 2.923, 16.179, 2.769, 0.276, 0.311, railsBlue, 0.058)
  g.box(0, 3.101, 16.179, 3.137, 0.143, 1.173, railsRust, 0.032)
  signed(g, 0, 2.766, 15.986, 2.214, 0.604, P.rush40, PI, marineWhite)
  signed(g, 0, 2.766, 16.367, 2.214, 0.604, P.bell40, 0, soot)
  floodTube(g, 0, 2.96, 15.735, 1.529, 0xffbc8e, 0.716)
  g.light(-0.86, 1.604, 14.337, 0xff7e31, 0.785, 0.186)
  g.safe(-0.028, 0.316, 14.822, 0, 1.542, 23.879, 1.89, '古い改札口')
  g.push(-1.246, 1.409, 15.917, PI)
  g.box(0, -0.027, 0, 0.362, 0.068, 0.338, varnished, 0.009)
  punch(g, 0.018, 0.011, 0.036, 0.619, 0.227)
  g.tube(
    [
      [0.097, 0.041, 0.094],
      [0.163, 0.008, 0.11],
      [0.213, -0.111, 0.097],
      [0.219, -0.306, 0.049],
      [0.13, -0.444, -0.121],
      [0.087, -0.31, -0.159]
    ],
    0.0049,
    chrome,
    8
  )
  g.pop()
  g.item('pierBell40', -1.227, 1.433, 15.936, 0.313, 2.373)
  g.pin('return40', 0.0, 0.532, 20.611)
  g.pin('outStep40', -2.856, 1.32, 31.441)
  g.pin('glass40', 1.317, 1.939, 30.149)
  g.lesson(0, 6.225, 4.129, 2.551, 'Ｑでつなぐと、沈んだ桟橋が浮き上がる。', '!linked')
  g.lesson(0, 15.5, 3.443, 3.862, 'ここで一度、Ｑで切る。', 'linked')
  g.push(-2.479, 0.316, 15.716, half)
  g.box(0, 1.312, 0, 2.511, 2.642, 0.149, railsBlue, 0.014)
  g.block(0, 0, 2.514, 0.148, 2.642)
  g.box(0, 2.671, 0.123, 2.797, 0.14, 0.734, railsRust, 0.035)
  lifeRing(g, -0.173, 1.452, 0.141, 0, 0.376, P.nagiName)
  g.item('ring40', -0.173, 1.452, 0.188, 0.41, 2.273)
  g.pop()
}
function landing(g: Stage) {
  foundation(g, cutwater.dock, ground)
  g.safe(0, ground, 25.544, 2.728, 1.419, 30.87, 1.974, '西の船着き場')
  for (let k of [-1, 1]) {
    g.push(k * 1.996, ground, 24.984)
    bollard(g, 0, 0, 0, 0.411)
    g.block(0, 0, 0.429, 0.418, 0.396)
    g.pop()
  }
  for (let z of [26.571, 33.711, 37.844]) fender(g, 9.277, ground - 0.179, z, half, 1)
  mooring(g, 5.743, 24.738, 6.299, 13)
  mooring(g, -4.243, 24.739, 3.888, 8)
  mooring(g, 1.255, 38.281, 15.171, 31)
  g.push(9.042, ground, 31.369, -half)
  for (let k = 0; k < 8; k++) {
    g.box(-5.863 + k * 1.674, 0.137, 0, 1.617, 0.278, 0.27, k % 2 ? stripe : ink, 0.023)
  }
  g.pop()
}
export function terminal40(g: Stage) {
  skyLights(g, 0.017, 0.477, 0.391, 0.39, 0xb3d5ff)
  shelter(g)
  crossing(g)
  landing(g)
  piles(g)
  basin(g)
  mainHall(g)
  semaphore(g)
  g.inspect('line40', [2.442, 5.371, 32.427], [0.723, 0.399, 0.894])
  g.lesson(3.951, 32.348, 5.09, 4.712, 'ランプの下、取っ手の側に回って調べる。', 'lastSail40 !leave40', ground + ceiling)
}
function mainHall(g: Stage) {
  outside(g)
  hall(g)
  g.safe(-2.873, ground + (ceiling * 5) / 17, 31.633, -2.846, ceiling + 1.223, 35.021, 0.713, '窓の外の踊り場')
  g.safe(-1.245, ground + ceiling, 34.771, 3.849, 5.091, 31.817, 1.309, '待合室の屋上')
}
const facade = trace(weatherBoard, 51)
const tinEdge = M(3, 0x738881, 1.127, 0.224, 0.494)
const topLight = M(1, [0.633, 0.763, 0.732], 0.391, 0.172, 0.719)
const lintel = M(2, 0x436863, 1.16, 0.345, 0.403)
const skirting = M(10, [0.744, 0.903, 0.684], 0.969, 0.687, 0.098)
function outside(g: Stage) {
  g.push(centre, ground, port, PI)
  front(g)
  stairs(g)
  roof(g)
  g.pop()
}
function hall(g: Stage) {
  g.push(centre, ground, port, PI)
  g.box(0, 0.034, 0, 8.286, 0.042, 4.951, skirting, 0.01)
  g.floor(0, 0, 8.285, 4.95, 0.057, 'vinyl')
  g.box(0, 1.456, -2.399, 8.184, 2.971, 0.056, tileWhite, 0.013)
  g.box(0, 0.448, -2.32, 8.058, 0.859, 0.117, railsBlue, 0.007)
  g.box(0, 0.879, -2.321, 8.061, 0.097, 0.173, cream, 0.008)
  for (let x of [-2.746, 0.156, 2.913]) {
    floodTube(g, x, 3.031, 0.353, 1.22, office, 2.742, 0.096, x < 0 ? 0.29 : x > 1 ? 0.218 : 0.446)
    g.shaft([x, 3.052, 0.34], [x - 0.441, 0.0, 1.615], 0.289, 1.104, office, 0.038, 0.011)
  }
  g.light(0.446, 1.497, -0.212, office, 0.377, [1.431, 0.388, 0.746])
  stopClock(g)
  seats(g)
  cashier(g)
  whiteDesk(g)
  trim(g)
  g.pop()
}

// From the first step by the sea to the route through the washroom window.
// Chambers are aligned in local facade coordinates (+z points out to the sea).
function front(g: Stage) {
  const left = -1.941,
    right = 3.999,
    bottom = 0.928,
    h = 1.749,
    top = bottom + h,
    mid = 0.5 * (left + right),
    width = right - left,
    n = 6,
    pitch = width / n
  g.push(0, 0, 0.5 * dep - 0.102)
  function wall(a: number, b: number, low: number, up: number, skin = facade) {
    g.box((a + b) * 0.5, (low + up) * 0.5, 0, b - a, up - low, 0.204, skin, 0.009)
    g.block((a + b) * 0.5, 0, b - a, 0.215, up - low, low)
  }
  wall(-4.3, -3.948, 0, 3.461)
  wall(-3.948, -2.143, 2.491, 3.461)
  wall(-2.143, left, 0, 3.461)
  wall(left, right, 0, bottom)
  wall(left, right, top, 3.461)
  wall(right, 4.3, 0, 3.461)
  g.box(mid, bottom, -0.018, width + 0.179, 0.083, 0.389, tileWhite, 0.017)
  g.box(mid, bottom - 0.061, 0.143, width + 0.135, 0.031, 0.038, tinEdge, 0.006)
  g.box(mid, bottom - 0.058, -0.123, width + 0.124, 0.056, 0.133, varnished, 0.009)
  g.box(mid, top, 0.0, width + 0.135, 0.099, 0.221, railsBlue, 0.011)
  g.block(mid, 0, width, 0.126, h, bottom, 'glass')
  const r = rand(204)
  for (let j = 0; j <= n; j++) {
    const x = left + pitch * j,
      y = bottom + 0.5 * h
    g.box(x, y, 0, 0.066, h + 0.057, 0.23, railsBlue, 0.007)
    g.box(x, y, 0.117, 0.045, h + 0.029, 0.018, tinEdge, 0.006)
    for (let k of [-1, 1]) {
      bolt(g, x, y + k * 0.796, 0.126, 0.0079, railsRust)
      g.box(x + k * 0.036, y, -0.077, 0.018, h, 0.052, lintel, 0.003)
    }
    if (j === n) break
    g.push(x + pitch * 0.5, y, j % 2 === 1 ? 0.017 : -0.026)
    for (let k of [-1, 1]) {
      g.box(k * (pitch * 0.5 - 0.056), 0, 0, 0.046, h - 0.032, 0.061, tinEdge, 0.003)
      g.box(k * (pitch * 0.5 - 0.084), 0, 0.003, 0.011, h - 0.037, 0.021, rubber, 0.001)
      g.box(0, k * (0.5 * h - 0.046), 0, pitch - 0.064, 0.061, 0.069, railsBlue, 0.004)
      const f = k * (pitch * 0.5 - 0.091)
      g.push(f, -0.206, -0.081)
      for (let z of [-0.124, 0.124]) g.rod([0, z, 0.048], [0, z, -0.019], 0.009, brass, 12)
      g.rod([0, -0.123, -0.017], [0, 0.123, -0.017], 0.009, brass, 18)
      g.pop()
    }
    for (const a of [-0.251, 0.383]) {
      g.box(0, a, 0, pitch - 0.071, 0.039, 0.063, tinEdge, 0.004)
      g.box(0, a + 0.019, 0.026, pitch - 0.092, 0.006, 0.017, lintel)
    }
    for (let k = 0; k < 3; k++) {
      const q = -0.728 + 0.516 * k + r(-0.067, 0.067)
      g.cyl(0.024, q, 0.033, 0.0032, 0.018, zinc, 9)
    }
    g.actor('glass40-' + j, 'rainGlass40', 0, 0, 0.011, 0, 0, 0, [pitch - 0.081, h - 0.133, 1])
    g.pop()
  }
  // The western door is a pocket slider. The frame has a shallow gap on
  // the seaward side, visible even when the door is fully retracted.
  const door = -3.045
  g.push(door, 0, 0)
  g.box(0, 2.488, 0, 1.968, 0.123, 0.311, lintel, 0.017)
  for (let k of [-1, 1]) {
    g.box(k * 0.893, 1.241, 0, 0.096, 2.485, 0.296, lintel, 0.008)
    g.box(k * 0.858, 1.211, -0.11, 0.072, 2.421, 0.041, softBlack, 0.004)
    g.box(k * 0.921, 1.309, 0.161, 0.031, 2.613, 0.083, tinEdge, 0.008)
    g.box(0, 0.033, k * 0.123, 1.882, 0.041, 0.027, tinEdge, 0.006)
  }
  g.box(0, 0.022, 0.017, 1.778, 0.031, 0.343, soot, 0.008)
  g.floor(0, 0, 1.728, 0.419, 0.049, 'rim')
  g.push(0.653, 0, -0.181)
  g.box(0, 0.367, 0, 0.369, 0.73, 0.047, tinEdge, 0.012)
  g.box(0, 2.351, 0, 0.389, 0.14, 0.078, lintel, 0.008)
  g.box(0, 1.328, 0, 0.387, 0.052, 0.068, lintel, 0.007)
  g.block(0, 0, 0.381, 0.124, 2.461)
  for (let k of [-1, 1]) {
    g.box(k * 0.181, 1.199, 0, 0.047, 2.434, 0.086, lintel, 0.005)
    g.beam([-0.142, 0.944, 0.051 * k], [-0.142, 0.951, 0.118 * k], 0.023, 0.037, brass, 0.009)
    g.beam([-0.142, 1.188, 0.051 * k], [-0.142, 1.188, 0.118 * k], 0.023, 0.037, brass, 0.009)
    g.rod([-0.141, 0.932, k * 0.117], [-0.142, 1.197, k * 0.117], 0.012, tinEdge, 19)
  }
  g.actor('glass40door', 'rainGlass40', 0, 1.501, 0, 0, 0, 0, [0.34, 1.599, 1])
  g.pop()
  for (let k of [-1, 1]) {
    g.beam([0.956 * k, 2.282, 0.123], [0.956 * k, 2.644, 0.709], 0.041, 0.047, railsRust, 0.005)
    g.box(0.956 * k, 2.651, 0.413, 0.055, 0.07, 0.706, tinEdge, 0.009)
  }
  g.box(0, 2.726, 0.498, 2.317, 0.134, 0.923, facade, 0.016)
  g.box(0, 2.708, 0.962, 2.354, 0.132, 0.047, railsRust, 0.008)
  signed(g, 0, 3.044, 0.148, 2.423, 0.562, P.waiting40, 0, lintel)
  g.light(0.387, 2.452, 0.643, 0xffe3a8, 0.47, [0.311, 0.066, 0.216])
  g.shaft([0.041, 2.637, 0.554], [-0.143, -0.031, 1.311], 0.256, 0.831, 0xffddb1, 0.074, 0.028)
  g.pop()
  g.box(4.145, 2.191, 0.158, 0.114, 0.253, 0.084, soot, 0.024)
  signal(g, 4.144, 2.226, 0.218, 0.04, 0xff8a43, 0.088)
  g.cyl(4.171, 1.094, 0.168, 0.014, 2.186, railsRust, 18, 0.004)
  g.pop()
  // Rear wall, west wall and the open-backed washroom with a low sill.
  g.box(0, 1.663, -2.525, 8.598, 3.351, 0.2, facade, 0.013)
  g.block(0, -2.532, 8.601, 0.205, 3.443)
  g.box(-4.201, 1.676, 0, 0.2, 3.378, 4.917, facade, 0.014)
  g.block(-4.204, 0, 0.209, 4.92, 3.392)
  g.push(4.196, 0, 0, half)
  wall(-2.572, -2.029, 0, 3.396)
  wall(0.464, 2.547, 0, 3.396)
  // The vault below owns the whole sill, not just its cap.
  g.box(-0.7825, 0.4795, 0, 2.493, 0.959, 0.204, facade, 0.009)
  wall(-2.029, 0.464, 3.026, 3.396)
  g.block(-0.784, 0, 2.489, 0.216, 0.99, 0, 'vault')
  g.floor(-0.788, 0, 2.468, 0.435, 0.991, 'rim')
  g.box(-0.782, 0.966, 0, 2.567, 0.061, 0.477, tinEdge, 0.013)
  g.box(-0.782, 3.035, 0, 2.577, 0.079, 0.357, tinEdge, 0.013)
  for (let k of [-1, 1]) g.box(-0.781 + 1.238 * k, 1.989, 0, 0.064, 2.072, 0.269, tinEdge, 0.007)
  g.pop()
}
function stairs(g: Stage) {
  const count = 17,
    run = 0.214,
    rise = ceiling / count,
    along = 3.074, // The toe of the boot stays on the first step in both sightings.
    landing = 4,
    span = 1.648,
    end = along - run * (count - 1) - span,
    a = along - 0.059,
    lo = along - run * landing - 0.026,
    hi = lo - span + 0.077,
    b = end + 0.055
  g.push(5.013, 0, 0)
  for (let j = 0; j < count; j++) {
    const y = (j + 1) * rise,
      extra = j > landing ? span - run : 0
    const width = j === landing ? span : run,
      z = along - j * run - extra - width / 2
    g.box(0, y - 0.056, z, 1.269, 0.091, width + 0.021, soot, 0.014)
    g.box(0, y - 0.012, z, 1.231, 0.024, width - 0.006, zincWet, 0.004)
    g.box(0, y - 0.016, z + width * 0.5 - 0.006, 1.204, 0.048, 0.037, j % 4 === 0 ? stripe : railsRust, 0.006)
    g.floor(0, z, 1.269, width + 0.006, y, 'rim')
    g.block(0, z, 1.286, width + 0.009, y, 0, 'stair')
    for (let k of [-1, 1]) {
      for (let i = 0; i < 2; i++)
        g.cyl(0.508 * k, y + 0.003, z + (i - 0.5) * (width - 0.076), 0.008, 0.011, railsRust, 8, 0.002)
      g.box(0.599 * k, y - 0.067, z, 0.035, 0.147, width + 0.019, railsRust, 0.004)
    }
    if (j === landing) {
      for (let k of [-1, 1]) g.box(0.551 * k, y + 0.003, z, 0.067, 0.009, span - 0.036, stripe, 0.004)
      for (let n = 0; n < 7; n++) {
        const at = z + (n - 3) * 0.21
        g.box(0.489, y + 0.003, at, 0.014, 0.006, 0.175, soot, 0.002)
        for (const k of [-1, 1]) g.cyl(0.552 * k, y + 0.0065, at, 0.008, 0.005, soot, 13, 0.0012)
      }
      // The sill lines up with a real rest at five risers. A single sloping
      // flight would leave the centre of this window facing a 2 m high stair.
    }
  }
  const flight = [
    [a, 0.123],
    [lo, 5 * rise],
    [hi, 5 * rise],
    [mix(hi, b, 1 / 3), 9 * rise],
    [mix(hi, b, 2 / 3), 13 * rise],
    [b, ceiling],
    [-2.603, ceiling]
  ] as const
  for (let j = 0; j < flight.length; j++) {
    const [z, y] = flight[j]
    if (j < flight.length - 1) {
      const [to, up] = flight[j + 1]
      for (const k of [-1, 1])
        g.beam([k * 0.607, y - 0.109, z], [k * 0.607, up - 0.109, to], 0.095, 0.162, railsRust, 0.014)
      for (const h of [0.659, 1.128]) g.rod([0.623, h + y, z], [0.623, h + up, to], h > 1 ? 0.032 : 0.022, marineWhite, 28)
    }
    g.rod([0.623, y - 0.052, z], [0.623, y + 1.135, z], 0.024, railsRust, 22)
    g.cyl(0.623, y + 0.264, z, 0.036, 0.132, marineWhite, 26, 0.006)
    for (const h of [0.659, 1.128]) g.ball(0.623, y + h, z, 0.032, 0.032, 0.032, marineWhite)
  }
  g.block(0.626, 0.254, 0.11, 5.894, ceiling + 1.1, 0, 'rail')
  const deck = (end - 2.69) / 2,
    reach = end + 2.69
  g.box(0.0, ceiling - 0.113, deck, 1.437, 0.221, reach + 0.03, railsRust, 0.019)
  g.box(0.0, ceiling - 0.017, deck, 1.415, 0.038, reach + 0.012, zincWet, 0.007)
  g.block(0, deck, 1.434, reach + 0.013, ceiling, 0)
  g.floor(0, deck, 1.442, reach + 0.025, ceiling, 'rim')
  g.block(0, -2.609, 1.398, 0.09, 1.121, ceiling)
  for (let k of [-1, 1]) {
    g.cyl(0.61 * k, ceiling + 0.557, -2.608, 0.027, 1.144, railsRust, 22, 0.004)
    g.rod(
      [-0.61, ceiling + 0.828 + 0.297 * k, -2.609],
      [0.629, ceiling + 0.828 + 0.297 * k, -2.609],
      0.026,
      marineWhite,
      24
    )
  }
  g.push(-0.338, rise + 0.003, along - 0.164)
  firstBoot(g)
  g.item('left40', -0.013, 0.121, 0.0, 0.201, 1.974)
  g.pop()
  g.light(-0.301, 1.321, 3.29, 0xffbd7b, 0.579, [0.174, 0.145, 0.089])
  g.pop()
}
function roof(g: Stage) {
  g.box(-0.028, 3.269, 0.0, 8.652, 0.231, 5.24, facade, 0.022)
  g.box(0, ceiling - 0.179, 0.0, wid + 0.338, 0.337, dep + 0.472, facade, 0.026)
  g.box(0, ceiling - 0.018, 0.0, wid + 0.219, 0.041, dep + 0.374, cementWet, 0.016)
  g.block(0, 0, wid + 0.34, dep + 0.472, ceiling - 3.161, 3.161)
  g.floor(0, 0, wid + 0.237, dep + 0.38, ceiling, 'wet')
  for (let k of [-1, 1]) {
    rails(g, 0, ceiling, k * 2.639, 8.564, 0, 0.973, 'rail', railsRust)
  }
  rails(g, -4.269, ceiling, 1.428, 2.406, half, .974,'rail',railsRust)
  rails(g, -4.269, ceiling,-2.303,.662,half,.974,'rail',railsRust)
  rails(g, 4.271, ceiling, 0.561, 4.14, half, 0.974, 'rail', railsRust)
  g.box(-1.814, ceiling + 0.429, 0.749, 1.088, 0.861, 1.117, railsBlue, 0.027)
  g.box(-1.814, ceiling + 0.841, 0.749, 1.187, 0.101, 1.181, tinEdge, 0.017)
  g.block(-1.814, 0.749, 1.186, 1.18, 0.894, ceiling)
  g.push(0, ceiling + 0.886 - 3.948, 0)
  roofBell(g, true)
  g.pop()
  g.push(0, ceiling + 0.886, 0)
  switchBox(g)
  g.pop()
  // One red reflector on the landward side, separate from the amber call lamp.
  g.push(3.977, ceiling, 2.409)
  g.cyl(0, 0.053, 0.0, 0.143, 0.117, soot, 36, 0.016)
  g.cyl(0, 1.144, 0, 0.043, 2.263, railsRust, 41, 0.007)
  g.tube(
    [
      [0, 2.232, 0],
      [0, 2.341, 0],
      [-0.019, 2.409, 0],
      [-0.064, 2.464, 0],
      [-0.143, 2.487, 0],
      [-0.864, 2.487, 0],
      [-0.938, 2.458, 0],
      [-0.968, 2.407, 0],
      [-0.968, 2.334, 0]
    ],
    0.026,
    railsRust,
    26
  )
  for (let y of [0.404, 1.131, 1.681, 2.011]) g.cyl(0, y, 0, 0.052, 0.099, tinEdge, 22, 0.006)
  g.push(-0.969, 2.321, 0)
  g.lathe(
    0,
    0,
    0,
    [
      [0.057, 0.056],
      [0.071, 0.04],
      [0.089, -0.014],
      [0.181, -0.105],
      [0.223, -0.141],
      [0.23, -0.158],
      [0.221, -0.163],
      [0.211, -0.149],
      [0.11, -0.064],
      [0.077, -0.019]
    ],
    paint,
    68
  )
  g.ball(0, -0.129, 0, 0.089, 0.064, 0.089, lamp(0xffac51, 5.816), 52, 28)
  g.glow(0, -0.213, 0, 0xff6b2d, 0.851, 0.946)
  g.light(0, -0.221, 0.028, 0xff7337, 1.913, 0.136)
  g.shaft([0, -0.19, 0], [-0.166, -2.329, 0.41], 0.138, 0.894, 0xff9d55, 0.149, 0.074)
  g.pop().pop()
}

// One-piece, vacuum-formed waiting-room seats. The bucket, rolled lip, ribs,
// rails and fixing clamps are visible when the player crouches by the coin.
const paprika = M(11, [1.348, 0.339, 0.137], 0.38, 0.341, 0.063)
const beryl = M(11, [0.171, 0.619, 0.616], 0.39, 0.324, 0.174)
const mustard = M(11, [1.441, 0.976, 0.286], 0.38, 0.267, 0.057)
const seatRail = M(3, [0.738, 0.731, 0.694], 0.694, 0.348, 0.579)
const tubeGreen = M(2, [0.628, 0.794, 0.623], 0.557, 0.381, 0.431)
const ironBlack = M(2, 0x3b4345, 0.474, 0.452, 0.417)
const backRow: [number, number, number, number][] = [
  [0.326, 0.241, 0.0, 0.201],
  [0.385, 0.228, 0.012, 0.241],
  [0.404, 0.188, 0.381, 0.249],
  [0.407, 0.125, 0.938, 0.251],
  [0.387, -0.11, 1, 0.246],
  [0.417, -0.171, 0.77, 0.238],
  [0.511, -0.227, 0.479, 0.229],
  [0.721, -0.276, 0.587, 0.226],
  [0.819, -0.284, 0.25, 0.216],
  [0.846, -0.302, 0.098, 0.198],
  [0.831, -0.323, 0.0, 0.183]
]
function shapeRow(id: number) {
  const p = clamp(id, 0, 1) * (backRow.length - 1),
    n = min(backRow.length - 2, Math.floor(p)),
    f = p - n
  const at = (i: number) => backRow[clamp(i, 0, backRow.length - 1)]
  const a = at(n - 1),
    b = at(n),
    c = at(n + 1),
    d = at(n + 2)
  const u = 1 - f,
    ka = 0.5 * f * u * u,
    kb = 0.5 * f * f * u
  return b.map((v, j) => v + (c[j] - v) * f * f * (3 - 2 * f) + ka * (c[j] - a[j]) - kb * (d[j] - v))
}
function seat(g: Stage, m: Material) {
  const point = (x: number, t: number) => {
    const [y, z, cup, w] = shapeRow(t)
    const yy = y + cup * 0.061 * x * x * x * x * (1 - clamp((t - 0.48) * 5))
    const zz = z + cup * 0.067 * x * x * clamp((t - 0.46) * 6)
    return [w * x, yy, zz]
  }
  const shell = (x: number, t: number) => {
    const [a, b, c] = point(x, t)
    const [i, j, k] = point(x, t + 0.001)
    const [p, q, r] = point(x, t - 0.001)
    const [l, o, h] = point(x + 0.001, t)
    const [l0, o0, h0] = point(x - 0.001, t)
    const u = l - l0,
      v = o - o0,
      w = h - h0,
      s = i - p,
      dy = j - q,
      dz = k - r
    const nx = v * dz - w * dy,
      ny = w * s - u * dz,
      nz = u * dy - v * s
    const dist = hypot(nx, ny, nz)
    return [a, b, c, nx / dist, ny / dist, nz / dist]
  }
  for (let face of [-1, 1]) {
    g.grid(28, 57, 0.476, 0.984, m, (u, t) => {
      const x = face * (2 * u - 1),
        [a, b, c, nx, ny, nz] = shell(x, t)
      return [
        a + nx * face * 0.0076,
        b + ny * face * 0.0076,
        c + nz * face * 0.0076,
        nx * face,
        ny * face,
        nz * face,
        0.231 * x,
        0.984 * t
      ]
    })
    const edge: Path = [],
      rim: Path = []
    for (let j = 0; j <= 59; j++) {
      const t = j / 59
      const [a, b, c] = point(face, t)
      edge.push([a, b, c])
      const [d, e, f] = point(2 * t - 1, face > 0 ? 1 : 0)
      rim.push([d, e, f])
    }
    g.tube(edge, 0.0089, m, 10)
    g.tube(rim, 0.0081, m, 10)
    g.push(face * 0.142, 0.439, -0.233)
    g.tube(
      [
        [0, -0.133, 0.086],
        [0, -0.072, 0.067],
        [0, -0.057, 0.038],
        [0, -0.04, 0.003],
        [0, 0.041, -0.023],
        [0, 0.214, -0.064],
        [0, 0.223, -0.066]
      ],
      0.0135,
      ironBlack,
      13
    )
    g.pop()
  }
  for (const k of [-1, 1]) {
    g.push(0.147 * k, 0.697, -0.267, 0, -0.213)
    bolt(g, 0, 0, 0.02, 0.011, seatRail, 16)
    g.pop()
  }
  // Rain draining through the fingers of the shell.
  for (let j = -1; j <= 1; j++) {
    g.box(j * 0.032, 0.395, -0.063, 0.009, 0.0047, 0.056, ink, 0.003)
  }
}
function benches(g: Stage, count: number, colors: Material[]) {
  const span = count * 0.523 - 0.018
  g.box(0, 0.336, 0.016, span - 0.046, 0.076, 0.097, tubeGreen, 0.012)
  g.box(0, 0.293, -0.159, span - 0.046, 0.063, 0.053, ironBlack, 0.011)
  for (let j = 0; j < count; j++) {
    const x = (j + 0.5 - count * 0.5) * 0.523
    g.push(x, 0, 0)
    seat(g, colors[j % colors.length])
    g.box(0, 0.356, -0.029, 0.157, 0.064, 0.323, ironBlack, 0.018)
    g.pop()
  }
  for (let j = 0; j < 3; j++) {
    g.push((j - 1) * (span / 2 - 0.215), 0.0, 0.013)
    for (let k of [-1, 1]) {
      g.box(0, 0.016, 0.183 * k, 0.115, 0.041, 0.121, seatRail, 0.016)
      g.cyl(0, 0.034, 0.192 * k, 0.047, 0.033, ironBlack, 24, 0.006)
      g.beam([0, 0.033, 0.187 * k], [0, 0.309, k * 0.065], 0.058, 0.056, tubeGreen, 0.012)
      for (let q of [-1, 1]) g.cyl(q * 0.038, 0.041, k * 0.218, 0.009, 0.011, brass, 8)
    }
    g.pop()
  }
  g.block(0, -0.024, span, 0.546, 0.831)
}
function seats(g: Stage) {
  g.push(1.007, 0.058, -1.933)
  benches(g, 6, [paprika, paprika, mustard, beryl, beryl, beryl])
  // A remembered umbrella, already dry under an eave in a still-dry town.
  g.push(0.73, 0.0, 0.369, 0.279, 0.162, -0.193)
  g.cyl(0, 0.353, 0, 0.008, 0.693, chrome, 19)
  g.cyl(0, 0.072, 0, 0.011, 0.133, ink, 21, 0.004)
  g.lathe(
    0,
    0.123,
    0,
    [
      [0.006, 0],
      [0.018, 0.053],
      [0.036, 0.22],
      [0.032, 0.272],
      [0.051, 0.394],
      [0.06, 0.44],
      [0.035, 0.513],
      [0.01, 0.56]
    ],
    blue,
    29
  )
  for (let k = 0; k < 9; k++) {
    g.push(0, 0, 0, (TAU * k) / 9)
    g.tube(
      [
        [0, 0.112, 0.006],
        [0, 0.177, 0.016],
        [0.004, 0.305, 0.03],
        [-0.005, 0.456, 0.041],
        [0, 0.548, 0.063]
      ],
      0.0045,
      cream,
      8
    )
    g.pop()
  }
  g.cyl(0, 0.384, 0, 0.04, 0.036, ochre, 21, 0.005)
  const hook: Path = [
    [0, 0.659, 0],
    [0, 0.769, 0]
  ]
  for (let j = 0; j <= 24; j++) hook.push([0.047 * (1 - cos((j * PI) / 24)), 0.776 + 0.048 * sin((j * PI) / 24), 0])
  hook.push([0.093, 0.749, 0])
  g.tube(hook, 0.012, varnished, 17)
  g.pop()
  g.item('umbrella40', 0.764, 0.613, 0.281, 0.204, 1.858)
  g.pop()
}

function whiteDesk(g: Stage) {
  // Exactly the receiver and plank spacing used by the memory in ‘One Lie’.
  const x = -2.865,
    h = 0.969,
    z = -2.471
  g.push(x, h, z)
  switchboard40(g)
  g.box(0.0, -0.521, 0.836, 1.868, 0.856, 1.017, railsBlue, 0.019)
  g.box(0.0, -0.446, 1.351, 1.614, 0.673, 0.041, lintel, 0.007)
  g.box(0.0, -0.514, 1.379, 1.218, 0.012, 0.025, railsRust, 0.003)
  g.box(0.0, -0.869, 1.389, 1.866, 0.074, 0.049, ironBlack, 0.014)
  for (let k of [-1, 1]) {
    g.box(0.748 * k, -0.449, 1.383, 0.049, 0.68, 0.014, marineWhite, 0.004)
    for (let j of [-0.729, -0.181]) bolt(g, 0.743 * k, j, 1.397, 0.012, brass)
  }
  g.block(0.0, 0.928, 1.948, 1.074, 0.94, -0.932)
  g.block(0.0, 0.322, 1.948, 0.223, 1.851, -0.933)
  g.block(0.0, 1.128, 1.984, 1.944, 0.113, 0.917)
  for (let k of [-1, 1]) {
    g.block(0.962 * k, 1.277, 0.171, 1.449, 2.31, -0.926)
    g.box(0.961 * k, -0.646, 1.297, 0.15, 0.532, 1.361, soot, 0.011)
  }
  signed(g, 0, 0.993, 2.104, 1.602, 0.416, P.answer40, 0, railsBlue)
  signed(g, 0, -0.361, 1.408, 0.973, 0.255, P.bell40, 0, soot)
  g.item('phone', -0.203, 0.088, 0.959, 0.217, 2.133)
  g.item('stars40', 0.443, 0.049, 1.044, 0.133, 1.969)
  g.item('plank40', -0.152, -0.393, 1.438, 0.208, 1.988)
  g.pin('receiver40', 0.239, 0.039, 1.207)
  g.pin('seven40', -0.187, 0.005, 1.163)
  g.pin('pilot40', -0.481, 0.374, 0.366)
  g.light(-0.19, 0.603, 1.129, 0xb8f3ff, 0.288, [0.264, 0.111, 0.193])
  g.light(0.364, 0.277, 1.331, 0xffc489, 0.17, 0.153)
  g.light(0.0, 0.988, 2.473, 0xffebab, 0.197, [0.38, 0.246, 0.191])
  g.shaft([-0.078, 0.814, 0.601], [-0.113, -0.034, 1.111], 0.124, 0.581, 0xb7e5ff, 0.119, 0.072)
  g.pop()
  g.safe(-2.719, 0.057, 0.104, -3.096, 1.167, -1.43, 1.357, '待合室の白電話')
}
function cashier(g: Stage) {
  const a = -1.254
  g.push(a, 0.058, -1.737)
  g.box(0.0, 0.427, -0.069, 1.114, 0.861, 1.099, railsBlue, 0.026)
  g.block(0, 0.0, 1.142, 1.31, 2.101)
  g.box(0.0, 0.846, -0.02, 1.157, 0.107, 1.299, varnished, 0.021)
  for (let k of [-1, 1]) {
    g.box(0.491 * k, 1.516, -0.029, 0.056, 1.277, 1.119, lintel, 0.006)
    g.box(0.481 * k, 1.495, 0.528, 0.092, 1.195, 0.114, tinEdge, 0.013)
  }
  // A wire wicket high enough for a hand, but a child must stand on tiptoe.
  for (let j = -4; j <= 4; j++) {
    const x = 0.096 * j,
      y = 1.091 + 0.113 * clamp(2.227 - abs(j))
    g.cyl(x, 0.5 * (2.133 + y), 0.463, 0.012, 2.132 - y, brass, 19, 0.002)
    g.ball(x, y, 0.463, 0.012, 0.012, 0.012, brass)
  }
  g.box(0, 1.721, 0.466, 1.031, 0.049, 0.034, tinEdge, 0.009)
  g.box(0, 2.103, 0, 1.073, 0.079, 1.143, green, 0.008)
  signed(g, 0, 1.994, 0.511, 1.157, 0.486, P.staff40, 0, railsBlue)
  g.box(0.0, 1.813, 0.699, 0.551, 0.037, 0.071, lamp(warm, 1.787), 0.014)
  g.light(0, 1.689, 0.626, warm, 0.332, [0.28, 0.044, 0.136])
  g.light(0.011, 1.241, 0.111, 0xffbe69, 0.277, 0.093)
  g.push(0.217, 0.903, 0.361, 0.18)
  g.box(0, 0.007, 0, 0.279, 0.018, 0.173, walnut, 0.008)
  for (let k of [-1, 1]) {
    g.box(0.128 * k, 0.019, 0.0, 0.019, 0.033, 0.191, varnished, 0.006)
    g.box(0.0, 0.019, 0.088 * k, 0.264, 0.033, 0.019, varnished, 0.006)
  }
  for (let j = 0; j < 5; j++) {
    g.push(0.016 * j - 0.042, 0.016 + 0.0018 * j, 0.01, -0.214 + 0.074 * j)
    g.box(0, 0.0009, 0, 0.132, 0.00179, 0.069, paper)
    g.print(0, 0.00183, 0.0, 0.132, 0.065, P.stub40, X, away)
    g.pop()
  }
  g.pop()
  punch(g, -0.215, 0.907, 0.552, -0.276, 0.164)
  g.item('clip40', -0.223, 0.944, 0.558, 0.143, 1.981)
  g.item('slips40', 0.233, 0.934, 0.462, 0.113, 2.04)
  g.pin('rail40', 0, 1.312, 0.461)
  g.pop()
}
function trim(g: Stage) {
  g.push(1.469, 1.741, -2.287)
  g.box(0, 0, 0, 2.912, 1.226, 0.066, walnut, 0.017)
  g.box(0, 0, 0.031, 2.842, 1.159, 0.029, green, 0.006)
  for (const k of [-1, 1]) {
    g.box(k * 1.429, 0, 0.054, 0.056, 1.198, 0.059, varnished, 0.008)
    g.box(0, k * 0.582, 0.06, 2.873, 0.065, 0.073, varnished, 0.008)
  }
  signed(g, 0, 0.641, 0.126, 0.784, 0.227, P.reach40)
  poster(g, -0.93, 0.071, 0.046, 0.649, 0.614, P.waitHere40, -0.032)
  poster(g, -0.226, -0.021, 0.047, 0.508, 0.682, P.timesOfDay, 0.053)
  poster(g, 0.432, 0.032, 0.048, 0.557, 0.771, P.pierBook, -0.027)
  poster(g, 1.041, 0.119, 0.047, 0.414, 0.589, P.shift90, 0.113)
  g.item('notice40', -0.926, 0.067, 0.093, 0.357, 2.083)
  g.item('roster40', 0.428, 0.071, 0.092, 0.319, 1.942)
  g.pop()
  // A ceramic pull switch, and the bell behind the washroom.
  g.push(4.016, 1.614, -1.417, -half)
  g.box(0, 0, 0, 1.236, 3.027, 0.169, lintel, 0.029)
  g.box(0, 0, 0.089, 1.141, 2.93, 0.036, marineWhite, 0.007)
  for (let j = 0; j < 9; j++) g.box(0, -1.3 + 0.053 * j, 0.144, 0.824, 0.031, 0.039, railsBlue, 0.008)
  signed(g, 0, 0.594, 0.146, 0.831, 0.341, P.side40)
  g.push(-0.429, -0.375, 0.161, 0, half)
  g.cyl(0, 0.087, 0, 0.031, 0.162, brass, 24, 0.003)
  g.ball(0.0, 0.16, 0, 0.048, 0.046, 0.049, railsRust, 24, 14)
  g.pop()
  g.block(0, 0, 1.238, 0.208, 3.116, -1.621)
  g.pop()
  g.push(4.209, 2.921, 0.784, -half)
  signed(g, 0, -0.154, 0.293, 0.861, 0.323, P.exit40, 0, railsBlue)
  g.phase('!liftSash40', '', [0, -0.903, 0.0], 0, (a) => a.block(0, 0.044, 2.457, 0.139, 1.967, -0.988, 'glass'))
  for (const k of [-1, 1]) {
    g.actor(k < 0 ? 'shutterFar40' : 'shutterNear40', 'mantleWindow40', k * 0.611, -0.936, k * 0.032 + 0.02)
    g.actor(
      k < 0 ? 'glassFar40' : 'glassNear40',
      'rainGlass40',
      k * 0.611,
      -0.936,
      k * 0.032 + 0.018,
      0,
      0,
      0,
      [1.136, 1.917, 1]
    )
  }
  for (let n = 0; n < 22; n++) {
    const s = n / 21
    g.push(
      -0.994 + 0.015 * sin(Math.PI * s),
      -0.343 - 1.176 * s,
      0.291 + 0.071 * s,
      0,
      half,
      n % 2 ? half : 0,
      [0.72, 1, 1.29]
    )
    g.ring(0, 0, 0, 0.026, 0.00503, brass, 24, 9)
    g.pop()
  }
  g.box(-0.992, -1.544, 0.363, 0.088, 0.097, 0.063, paint, 0.021)
  g.push(-0.992, -1.647, 0.367, 0, half)
  g.ring(0, 0, 0, 0.086, 0.016, stripe, 58, 13)
  g.pop()
  g.item('sash40', -0.968, -1.624, 0.377, 0.303, 2.414)
  g.pin('leap40', 0.401, -1.251, 0.01)
  g.light(0.564, -0.372, 0.649, 0xffb95f, 0.616, 0.121)
  cage(g, 0.657, -0.051, 0.551, 0xffcc78, 0.53, 0.773)
  g.pop()
}
function stopClock(g: Stage) {
  // The electric wall clock above the tariff scales. Each hand has its own
  // spindle height so the grazing reflection tracks it across the enamel.
  g.push(-1.199, 2.593, -2.236)
  g.cyl(0.0, 0.012, -0.112, 0.047, 0.74, gun, 25, 0.009)
  dial(g, 0, 0, 0, 0.365, tubeGreen, P.auxFace, 95)
  for (const [len, w, rad, z] of [
    [0.187, 0.023, (TAU * (2 + 17 / 60)) / 12, 0.058],
    [0.288, 0.014, (TAU * 17) / 60, 0.067],
    [0.317, 0.006, 0.06, 0.079]
  ]) {
    g.push(0.0, 0.0, z, 0, 0, -rad)
    g.box(0, len * 0.396, 0.0, w, len, 0.006, len > 0.3 ? red : ink, min(w * 0.26, 0.003))
    g.pop()
  }
  g.ball(0, 0, 0.084, 0.021, 0.021, 0.014, oxidised, 24, 12)
  g.item('clock40', 0, 0.0, 0.087, 0.37, 2.777)
  g.pop()
  // Rainwater is pushed to the opening by the angled grooves in the mat.
  g.push(-3.138, 0.063, 1.661, -0.019)
  g.box(0, 0, 0, 1.534, 0.026, 1.046, softBlack, 0.011)
  for (let i = -13; i <= 13; i++) {
    const z = i * 0.036
    g.beam([-0.716, 0.015, z], [0, 0.014, z + 0.037], 0.014, 0.014, ironBlack, 0.004)
    g.beam([0, 0.014, z + 0.037], [0.716, 0.015, z], 0.014, 0.014, ironBlack, 0.004)
  }
  g.pop()
  g.push(-4.019, 0.081, 0.978, half)
  g.box(0, 0.105, 0.024, 1.341, 0.213, 0.138, walnut, 0.02)
  g.box(0, 0.659, 0, 1.274, 0.086, 0.076, varnished, 0.011)
  for (let i = -1; i < 2; i++) {
    g.push(0.348 * i, 0.699, 0.071, 0, 0.236)
    g.cyl(0, 0, 0, 0.013, 0.21, brass, 24, 0.004)
    g.ring(0, 0.123, 0, 0.026, 0.008, brass, 28)
    g.pop()
  }
  signed(g, 0, 1.244, 0.059, 1.017, 0.233, P.cycle40)
  poster(g, 0.18, 2.068, 0.021, 0.429, 0.673, P.pierBook, -0.034)
  g.pop()
}
const oxidised = M(5, [1.01, 0.822, 0.544], 0.341, 0.228, 0.561)
