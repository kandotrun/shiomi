import {
  type Stage,
  ink,
  brass,
  gun,
  zinc,
  copper,
  chrome,
  rubber,
  cream,
  ivory,
  bark,
  red,
  marine,
  rail,
  glass,
  green,
  cloth
} from './stage.ts'
import { type Mesh, type Material, M, trace, lamp } from '../graphics/mesh.ts'
import { type V3, PI, TAU, half, X, Y, Z, rand, abs, max, min, ceil, cos, sin, hypot } from '../core/math.ts'
import { choirWater, spools, pylons } from '../graphics/lineSea.ts'
import { deck, rails, arrow, warn, toll, pool, pedal, faded, yellow } from './routes.js'
import { skyLights } from './town.js'
import { hill } from './bay.js'
import { bolt, threshold, poster, pipe, electricBox, valve, marking, back } from './fittings.js'
import { P } from './type.ts'
import { marineLight, signal, floodTube } from './lamps.ts'
import { waking50 } from './waking50.ts'
import { screening51 } from './screening51.ts'
import { roll50 } from './roll50.ts'
import { liftStage49 } from './sheave49.ts'
import { steps48 } from './timeBell.ts'
import { cableRoute } from './seaReel.ts'
import { cabinet47 } from './clockCase47.ts'
import { offshore46, insulator, voiceHorn, wire } from './mast46.ts'

const pillar = M(3, [1.125, 1.279, 1.338], 1.233, 0.343, 0.512)
const black = M(8, 0x212124, 0.279, 0.333)
const lead = M(3, [0.771, 0.811, 0.88], 0.383, 0.279, 0.69)
const salt = M(9, [1.54, 1.598, 1.579], 2.218, 0.654, 0.05)
const ochre = M(2, [1.817, 1.067, 0.336], 1.142, 0.381, 0.291)
const rescue = M(2, [1.866, 0.364, 0.163], 0.839, 0.375, 0.231)
const oxide = M(4, [0.844, 0.709, 0.633], 0.718, 0.441, 0.41)
const darkMoss = M(4, [0.338, 0.397, 0.265], 0.351, 0.514, 0.125)
const warm = M(2, [1.706, 1.457, 1.024], 1.214, 0.377, 0.128)
function channel(g: Stage) {
  g.push().detail(1)
  // Keep the central sixty metres on the simulation grid. Ease out
  // into the long swells offshore, right under the distant headlands.
  const margin = 79
  const axis = (index: number, n: number, radius: number) => {
    const v = (2 * (index - margin)) / n - 1
    const edge = max(0, abs(v) - 1) * ((n * 0.5) / margin)
    return radius * v * (0.61 + 0.39 * v * v) + Math.sign(v) * 171 * edge ** 2.46
  }
  g.grid(611 + 2 * margin, 575 + 2 * margin, 59.88, 57.831, trace(pool, 12), (u, v, i, j) => [
    axis(i, 611, 29.94),
    choirWater,
    27 - axis(j, 575, 28.916),
    0,
    1,
    0
  ])
  g.pop()
  const cliff = M(11, 0x3c4449, 3.887, 0.871)
  const islands = [
    [36, 3, 25, 12, -1.43],
    [37, 31, 31, 11, -0.666],
    [29, 57, 24, 9, 0.018],
    [-36, 23, 27, 12, 1.321],
    [-34, 51, 21, 10, 0.796],
    [-15, 65, 18, 6.31, 0.183],
    [9, 69, 32, 7.28, 0.166],
    [-39, -4, 19, 11, 1.14]
  ]
  for (const [x, z, w, h, a] of islands) hill(g, x, z, w, h, a, cliff)
  const reef = M(11, [0.79, 0.849, 0.953], 1.307, 0.677, 0.198)
  g.push().detail(2)
  for (const [x, z, r] of [
    [11, 13, 0.912],
    [-14, 16, 1.291],
    [18, 29, 1.264],
    [-7, 48, 1.051],
    [-16.1, 41, 0.632],
    [17.3, 47, 1.194],
    [-15.8, 6.321, 1.723]
  ]) {
    for (let j = 0; j < 7; j++) {
      const factor = r * g.rng(0.34, 1.418)
      g.push(
        x + g.rng(-1.333, 1.333) * r,
        choirWater - 0.316 * r,
        z + g.rng(-1.21, 1.21) * r,
        g.rng(0, TAU),
        g.rng(-0.32, 0.32),
        g.rng(-0.68, 0.68)
      )
      g.box(0, 0, 0, factor * 1.35, factor * 1.48, factor, reef, factor * 0.282, 3)
      g.pop()
    }
  }
  g.pop()
}
function base(g: Stage, x: number, z: number, r: number, top: number) {
  const bottom = -2.741
  g.push(x, 0, z).detail(7)
  g.cyl(0, (top + bottom) / 2, 0, r, top - bottom, pillar, 36, 0.009)
  for (const y of [-0.073, -0.737, -1.532]) {
    if (top < y + 0.072) continue
    g.cyl(0, y, 0, r + 0.043, 0.107, oxide, 33, 0.011)
    for (const k of [-1, 1]) g.ring(0, y + k * 0.036, 0, r + 0.043, 0.017, lead, 43, 7)
  }
  g.cyl(0, -1.314, 0, r + 0.008, 0.788, darkMoss, 34, 0.016)
  // Band of oysters near mean low water.
  const roll = rand(3592 + Math.floor(z * 47))
  for (let j = 0; j < 18; j++) {
    const a = roll(-PI, PI),
      w = roll(0.014, 0.052)
    g.push((r + 0.011) * sin(a), roll(-1.28, -0.85), (r + 0.011) * cos(a), a, 0.421, roll(-0.829, 0.823))
    g.ball(0, 0, 0, w, 0.047, w * 0.681, j % 5 ? salt : ivory, 9, 5)
    g.pop()
  }
  g.pop()
}
const towerPoints = [
  [-3.833, 9.957, 7.478, 0.334],
  [4.173, 11.916, 5.661, -0.384],
  [5.615, 21.797, 6.042, -0.441],
  [-4.214, 24.171, 7.716, 0.079],
  [3.688, 29.216, 5.204, -0.091],
  [-5.718, 31.736, 7.43, 0.271],
  [-8.94, 40.413, 9.622, 0.45],
  [8.67, 38.844, 8.367, -0.453]
]
function telegraph(g: Stage, x: number, z: number, h: number, angle: number) {
  g.push(x, 0, z, angle).detail(5)
  g.cyl(0, h * 0.5, 0, 0.128, h, salt, 34, 0.033)
  for (let i = 0; i < 3; i++) {
    g.cyl(0, 0.144 + i * 0.311, 0, 0.133, 0.156, ochre, 21)
    g.cyl(0, 0.296 + i * 0.311, 0, 0.133, 0.149, black, 21)
  }
  for (let j = 0; j < h - 0.718; j += 0.519) {
    const sign = (j / 0.519) % 2 < 0.5 ? 1 : -1
    g.rod([0, j + 1, 0], [0.298 * sign, j + 1, 0], 0.014, lead)
  }
  for (const v of [h - 0.204, h - 1.224]) {
    g.push(0, v, 0.113)
    g.box(0, 0, 0, 2.536, 0.113, 0.141, lead, 0.008)
    for (let s of [-1, 1]) {
      g.rod([0, -0.622, -0.074], [s * 0.883, 0, 0], 0.029, pillar)
      for (const k of [0.689, 1.12]) {
        g.push(s * k, 0.045, 0)
        insulator(g, k < 1 ? 2 : 3)
        g.pop()
      }
    }
    g.pop()
  }
  g.cyl(0, h - 0.394, 0, 0.149, 0.612, pillar, 27, 0.02)
  g.ring(0, h - 0.414, 0, 0.152, 0.027, oxide, 27, 7)
  if (h > 6.5) {
    g.push(0, h - 1.814, -0.391, PI, -half - 0.184, 0, 0.211)
    voiceHorn(g, false)
    g.pop()
    g.rod([0, h - 1.9, 0], [0, h - 1.9, -0.42], 0.041, gun)
    marineLight(g, h + 0.057, 0xff5621)
    g.glow(0, h + 0.194, 0, 0xff5326, 1.387, 0.61)
  }
  g.pop()
}
function poles(g: Stage) {
  for (const [x, z, r] of pylons) base(g, x, z, r, z > 42 ? 0.619 : z > 32 && z < 38 ? 0.331 : 0.067)
  for (const [x, y, z] of spools) base(g, x, z, 0.262, y - 0.163)
  for (const [x, z, h, a] of towerPoints) telegraph(g, x, z, h, a)
  g.push().detail(4)
  for (const order of [
    [0, 3, 5, 6],
    [1, 2, 4, 7]
  ]) {
    const side = order[0] === 0 ? -1 : 1
    for (const q of [-1, 1])
      for (const t of [0.689, 1.12]) {
        let a: V3 = [side * 3.02 + q * t, 5.157, 0.142]
        for (const i of order) {
          const [x, z, h, w] = towerPoints[i]
          const b: V3 = [
            x + q * t * cos(w) + 0.113 * sin(w),
            h + (t > 1 ? 0.204 : -0.907),
            z - q * t * sin(w) + 0.113 * cos(w)
          ]
          wire(g, a, b, 1.351 + (t - 0.689) * 0.61 + q * 0.117, 0.021, black, side * 0.384)
          a = b
        }
        wire(g, a, [0.86 + side * 2.517 + q * t, 8.202 + (t > 1 ? 1 : 0), 46.147], 1.225, 0.021)
      }
  }
  wire(g, [4.173, 4.617, 11.916], [-3.833, 6.588, 9.957], 1.046, 0.054)
  wire(g, [-4.214, 6.523, 24.171], [5.615, 4.464, 21.797], 1.243, 0.022)
  wire(g, [-5.718, 5.831, 31.736], [3.688, 4.577, 29.216], 0.983, 0.027)
  for (let s of [-1, 1]) {
    wire(g, [0.86, 22.827, 46.069], [8.306 * s, 1.661, 37.531], 0.774, 0.027, s > 0 ? zinc : lead)
    wire(g, [0.86, 22.827, 46.069], [13.712 * s, 1.621, 54.631], 0.499, 0.027)
  }
  g.pop()
}
function landing(g: Stage) {
  threshold(g, -3.336, 3.336, 3.49, true, marine, pillar)
  deck(g, 0, 0, 2.731, 6.645, 5.46, { surface: 'plate', thick: 0.351, throat: true, curb: false, edgePaint: 1 })
  g.safe(0, 0, 1.269, 0, 1.697, 18.183, 1.263, '沖の船着場')
  g.safe(-0.178, 0, 3.468, -0.384, 0.042, 9.212, 1.411, '電話線の束')
  g.tag('arrive', 0, 2.127, 6.62, 2.723)
  g.pin('begin46', 0, 0.106, 5.122)
  g.pin('sea46', 0.99, 0.521, 12.648)
  g.pin('return46', 0, 1.347, 0.211)
  g.lesson(0, 4.176, 5.96, 2.502, 'Shift で走り、黄色い縁から丸い足場へ跳ぶ。', '!port46', 0)
  for (const s of [-1, 1]) {
    const x = s * 3.072
    rails(g, x, 0, 2.776, 4.832, half, 0.991, 'rail', faded)
    rails(g, s * 2.471, 0, 5.243, 1.279, 0, 1.044, 'rail', faded)
    g.push(x, 0, 0.436)
    g.block(0, 0, 0.314, 0.341, 6)
    g.box(0, 2.54, 0, 0.279, 5.08, 0.271, marine, 0.029)
    for (let j = 0; j < 3; j++) g.box(0, 0.449 + j * 1.897, 0, 0.321, 0.106, 0.323, yellow, 0.012)
    g.box(0, 4.864, 0, 2.464, 0.122, 0.211, lead, 0.008)
    g.pop()
  }
  toll(g, 2.214, 0, 2.012, -0.599, P.call46)
  arrow(g, -0.235, 0.007, 4.019, 0, 0.849)
  g.push(0, 0, 1.091)
  g.box(0, 3.136, 0.083, 6.74, 0.287, 2.718, marine, 0.032)
  for (let j = -2; j <= 2; j++) g.box(j * 1.447, 3.013, 0.118, 0.087, 0.155, 2.721, gun, 0.013)
  g.box(0, 2.556, -0.971, 2.014, 0.529, 0.087, ink, 0.021)
  g.print(0, 2.556, -0.923, 1.989, 0.508, P.offshore46, undefined, undefined, 0.197)
  floodTube(g, 0.019, 2.897, 0.814, 2.735, 0xdceedc, 1.83)
  g.pop()
  g.light(1.856, 1.526, 1.66, 0xffbc72, 1.869, 0.17)
  g.light(-2.986, 0.862, 4.713, 0xffbf83, 1.244, 0.277)
}
function clamps(g: Stage, x: number, h: number, z: number) {
  for (const s of [-1, 1]) {
    g.push(x + s * 1.763, h, z - 0.276, -s * half)
    g.block(0, 0, 0.88, 0.362, 1.173)
    g.box(0, 0.199, 0.042, 0.728, 0.374, 0.356, lead, 0.027)
    g.box(0, 0.684, 0.022, 0.78, 0.628, 0.368, ochre, 0.033)
    g.box(0, 0.973, 0.022, 0.816, 0.043, 0.387, gun, 0.012)
    g.box(0, 0.789, 0.224, 0.721, 0.318, 0.061, lead, 0.023)
    g.print(0, 0.534, 0.217, 0.673, 0.165, P.wind46, undefined, undefined, 0.28)
    for (let side of [-1, 1]) {
      for (let y of [0.668, 0.913]) bolt(g, side * 0.324, y, 0.264, 0.012, brass)
      g.push(0.192 * side, 0.786, 0.254)
      signal(g, 0.0, 0.0, 0, 0.054, side < 0 ? 0xff3313 : 0xf1fff8, 0.674)
      g.pop()
    }
    g.push(0, 0.809, 0.309, 0, half)
    g.cyl(0, -0.024, 0, 0.118, 0.072, black, 32, 0.009)
    g.cyl(0, 0.011, 0, 0.089, 0.062, ivory, 39, 0.013)
    g.pop()
    g.push(0, 1.002, -0.177)
    g.box(0, 0.192, 0, 0.78, 0.402, 0.062, ochre, 0.024)
    g.box(0, 0.171, 0.042, 0.721, 0.303, 0.042, gun, 0.011)
    g.print(0, 0.171, 0.066, 0.676, 0.287, s > 0 ? P.red46 : P.sea46, undefined, undefined, 0.226)
    g.pop()
    g.push(0, 0.249, 0.227)
    g.box(0, 0, 0, 0.622, 0.195, 0.071, black, 0.006)
    for (let i = 0; i < 4; i++) {
      g.box(0, 0.071 - i * 0.045, 0.042, 0.573, 0.01, 0.049, lead, 0.003)
    }
    g.pop()
    g.item(s > 0 ? 'westLock46' : 'eastLock46', 0, 0.879, 0.327, 0.366, 2.163)
    g.pin(s > 0 ? 'westSwitch46' : 'eastSwitch46', 0, 0.973, 0.314)
    const id = s > 0 ? 'switchRed46' : 'switchIce46'
    g.phase('!lock46', id, [0, 1.037, 0.123], 0)
    g.phase('lock46', id, [0, 1.001, 0.123], 0)
    g.pop()
  }
}
function turntable(g: Stage, x: number, h: number, z: number, first: boolean) {
  const d = first ? 4.223 : 4.105
  deck(g, x, h, z, 4.137, d, { surface: 'wood', thick: 0.301, edgePaint: 1 })
  for (const s of [-1, 1]) {
    const X0 = x + 1.942 * s
    rails(g, X0, h, z, d - 0.112, half, 1.071, 'rail', first ? faded : lead)
    g.push(X0, h, z - 1.546)
    g.cyl(0, 0.613, 0, 0.059, 1.217, lead, 21)
    marineLight(g, 1.212, first ? 0xff6b33 : 0xb1d9ff)
    g.pop()
  }
  arrow(g, x, h + 0.008, z + 0.942, first ? -0.186 : 0.389, 0.711)
  if (first) {
    g.safe(x, h, z, x - 0.672, 0.119, 22.99, 2.101, '巻取所')
    clamps(g, x, h, z)
    g.lesson(x, z, 4.169, 4.592, '二人で押さえている。白も赤も、そのまま渡れる。', 'lock46 !reverse46', h)
    g.tag('hub', x, z, 3.974, d - 0.416)
    g.pin('change46', x - 0.384, h + 1.128, z + 0.61)
    g.lesson(x, z, 4.096, 4.335, 'Ｑでつなぐと、赤い巻き枠が浮く。', '!reverse46 !linked !lock46', h)
    g.lesson(x, z, 4.096, 4.335, '赤から跳んだら、空中でＱ。白に降りる。', '!reverse46 linked !lock46', h)
  } else {
    g.safe(x, h, z, x + 1.409, 0.597, 40.624, 2.173, '陸揚げ台')
    g.tag('cross', x, z, 3.977, d - 0.275)
    g.pin('last46', x, h + 0.146, z + 0.571)
  }
}
export function choir(g: Stage) {
  skyLights(g, 0.244, 3.031, 0.119, 0.596, 0xffcb8e)
  if (!g.layoutOnly) {
    channel(g)
    poles(g)
  }
  landing(g)
  cableRoute(g)
  turntable(g, 2.083, 0.014, 17.849, true)
  turntable(g, -2.072, 0.278, 35.819, false)
  offshore46(g)
  cabinet47(g)
  steps48(g)
  liftStage49(g)
  roll50(g)
  screening51(g)
  if (!g.layoutOnly) waking50(g)
}
