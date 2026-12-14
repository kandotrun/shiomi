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
  cloth,
  hull,
  wood,
  rust
} from './stage.ts'
import { type Mesh, type Material, M, trace, lamp } from '../graphics/mesh.ts'
import { type V3, PI, TAU, half, X, Y, Z, rand, abs, max, min, ceil, cos, sin, hypot } from '../core/math.ts'
import { deck, rails, arrow, warn, toll, pool, pedal, faded, yellow, shutter, routeSign, edge } from './routes.js'
import {
  skyLights,
  stucco,
  ash,
  wet,
  tile,
  plank,
  brick,
  mortar,
  sash,
  tar,
  facade,
  ac,
  aerial,
  rooftop,
  canopy,
  power,
  salmon
} from './town.js'
import { plate } from './timeBell.ts'
import { hill, point } from './bay.js'
import { bolt, threshold, poster, pipe, electricBox, valve, marking, back } from './fittings.js'
import { P } from './type.ts'
import { marineLight, signal, floodTube } from './lamps.ts'
import { insulator, voiceHorn, wire } from './mast46.ts'

const milk = M(3, [1.393, 1.312, 1.238], 1.243, 0.498, 0.276)
const pillar = M(3, [1.211, 1.245, 1.284], 1.638, 0.32, 0.59)
const cinnabar = M(2, [1.711, 0.233, 0.174], 1.371, 0.422, 0.141)
const dark = M(8, [0.262, 0.294, 0.315], 0.713, 0.262, 0.414)
const lemon = M(2, [1.913, 1.344, 0.529], 0.885, 0.246, 0.212)
const turquoise = M(3, [0.301, 0.614, 0.641], 1.377, 0.367, 0.422)
const kelp = M(4, [0.244, 0.308, 0.213], 0.671, 0.351, 0.149)
export const low55 = -3.17
function drop55(g: Mesh) {
  for (const s of [-1, 1]) {
    g.box(s * 1.509, -0.142, 0, 0.174, 0.204, 4.384, dark, 0.019)
    g.box(s * 1.58, -0.038, 0, 0.105, 0.088, 4.373, lemon, 0.009)
    for (let j = -4; j <= 4; j++) g.cyl(s * 1.487, 0.006, j * 0.466, 0.025, 0.012, zinc, 8, 0.003)
  }
  for (let j = -6; j <= 6; j++) {
    const z = j * 0.332
    g.box(0, -0.052, z, 3.146, 0.101, 0.322, cinnabar, 0.012)
    g.box(0, -0.097, z + 0.121, 3.167, 0.112, 0.03, rust, 0.006)
    if (abs(j) === 6)
      for (const s of [-1, 1])
        g.push(s * 0.883, 0.004, z, s * 0.128)
          .box(0, 0, 0, 1.217, 0.008, 0.124, lemon, 0.004)
          .pop()
  }
  g.ring(0, 0.004, 0.061, 0.793, 0.031, ivory, 100, 8)
  g.ring(0, 0.004, 0.061, 0.861, 0.011, ivory, 100, 8)
  for (const s of [-1, 1])
    g.push(s * 0.214, 0.004, 0.072, s * -0.752)
      .box(0, 0, 0, 0.104, 0.011, 0.673, ivory, 0.005)
      .pop()
}
export const parts55 = { drop55 }
function roofWalk(g: Stage) {
  threshold(g, -5.6, 5.6, 3.49, true, marine, pillar)
  deck(g, 0, 0, 4.56, 11.2, 9.12, { m: wet, surface: 'quay', throat: true, thick: 0.279, curb: false, edgePaint: 1 })
  g.safe(0, 0, 1.282, 0, 1.527, 7, 1.351, '校舎の屋上')
  g.tag('arrive', 0, 2.127, 6.62, 2.723)
  toll(g, -3.991, 0, 2.815, 0.67, P.dial55)
  for (const s of [-1, 1]) {
    rails(g, 5.429 * s, 0, 4.487, 8.499, half, 1.138, 'rail', milk)
    g.box(s * 5.373, 1.665, 0.137, 0.29, 3.33, 0.274, turquoise, 0.027)
    g.block(s * 5.373, 0.137, 0.29, 0.274, 3.33)
  }
  g.box(0, 3.294, 1.068, 11.282, 0.241, 2.34, pillar, 0.035)
  for (let j = -4; j <= 4; j++) g.box(j * 1.241, 3.181, 1.1, 0.079, 0.167, 2.164, turquoise, 0.012)
  floodTube(g, -3.932, 2.993, 1.941, 1.85, 0xffe3af, 2.24)
  rails(g, -1.88, 0, 8.91, 7.133, 0, 1, 'rail', turquoise)
  rails(g, 5.098, 0, 8.91, 0.716, 0, 1, 'rail', turquoise)
  g.pin('start55', 3.345, 0.147, 9.036)
  arrow(g, 1.76, 0.01, 5.619, 0.622, 0.998)
  arrow(g, 3.372, 0.01, 7.98, 0, 0.996)
  g.safe(3.352, 0, 6.461, 3.381, 0.871, 12.993, 1.74, '朝の放送')
  g.lesson(3.232, 7.928, 4.41, 3.271, '走って跳ぶ。正面の赤い足場まで、電話は切らずに。', 'linked !land55', 0)
  deck(g, 3.35, 0.365, 12.75, 3.24, 4.1, { m: pedal, surface: 'plate', edgePaint: 1, thick: 0.246 })
  arrow(g, 3.35, 0.38, 13.897, 0, 0.894)
  g.phase(
    'linked !land55',
    'drop55',
    [3.35, 0.73, 18.18],
    0,
    (n) => n.floor(0, 0, 3.24, 4.33, 0, 'wet').block(0, 0, 3.24, 4.33, 0.227, -0.227, 'climb'),
    [5.92, 0, 0]
  )
  g.pin('sign55', 3.35, 1.88, 20.54)
  g.pin('lane55', 1.177, low55 + 2.043, 25.68)
  g.pin('shop55', -3.052, low55 + 0.433, 34.18)
  g.block(3.35, 20.654, 7.53, 0.274, 2.24, 0.447)
  g.pin('ring55', 3.35, 0.769, 18.235)
  g.pin('under55', 3.36, low55 + 0.63, 18.895)
  g.lesson(3.348, 13.254, 4.324, 4.43, '赤い足場の、白い輪の中へ。', 'linked !land55', 0.365)
  g.lesson(3.35, 18.18, 3.24, 4.33, 'Q で電話を切り、真下の日よけに落ちる。', 'linked !land55', 0.73)
  g.tag('ring55', 3.35, 18.18, 2.933, 3.794)
  const y = low55
  deck(g, 3.36, y, 18.58, 5.56, 6.151, { m: turquoise, surface: 'plate', edgePaint: 1, thick: 0.171, curb: false })
  for (const s of [-1, 1]) rails(g, 3.36 + s * 2.594, y, 18.521, 5.726, half, 0.742, 'rail', turquoise)
  rails(g, 3.36, y, 15.645, 5.188, 0, 0.742, 'rail', turquoise)
  arrow(g, 2.415, y + 0.007, 20.46, -0.379, 0.876)
  g.safe(3.351, y, 18.198, 1.033, y + 1.248, 25.541, 2.723, '金物屋の日よけ')
  g.lesson(3.36, 19.62, 5.56, 4.7, '電話は切ったまま、黄色い縁から奥の屋根へ。', 'land55', y)
  deck(g, 1.177, y + 0.168, 25.614, 4.934, 5.012, { m: ash, surface: 'plate', edgePaint: 1 })
  shutter(g, 1.177, y + 0.168, 25.688, 4.902, 2.873, 1.179)
  for (const s of [-1, 1]) rails(g, 1.177 + 2.343 * s, y + 0.168, 25.581, 4.685, half, 0.742, 'rail', milk)
  g.lesson(1.177, 24.644, 5.49, 3.094, 'C を押したまま、下をくぐる。', '', y + 0.168)
  arrow(g, 0.248, y + 0.181, 27.378, -0.508, 0.741)
  deck(g, -1.919, y + 0.428, 31.216, 4.549, 3.018, { m: tar, surface: 'quay', edgePaint: 1 })
  g.safe(-1.769, y + 0.428, 31.207, -2.076, y + 1.891, 37.216, 1.367, '理容室の上')
  g.pin('next55', -1.92, y + 0.544, 31.074)
  arrow(g, -1.817, y + 0.437, 31.814, -0.339, 0.799)
  deck(g, -3.052, y + 0.911, 36.067, 3.776, 3.749, { m: wet, surface: 'quay', edgePaint: 1 })
  arrow(g, -2.211, y + 0.922, 37.053, 0.534, 0.838)
  deck(g, 0, y + 1.52, 43.881, 12.543, 8.48, { m: wet, surface: 'quay', edgePaint: 1, thick: 0.412 })
  g.safe(-0.731, y + 1.52, 42.167, 0, y + 2.979, 45.095, 2.193, '放送室の前')
  g.pin('hall55', -0.088, y + 2.94, 44.549)
  for (const s of [-1, 1]) rails(g, 6.127 * s, y + 1.52, 43.812, 8.139, half, 1.154, 'rail', milk)
}
export function aloft(g: Stage) {
  skyLights(g, 0.244, 3.514, 0.138, 0.602, 0xffc58f)
  roofWalk(g)
  g.block(4.969, 3.021, 0.816, 3.494, 1.321)
  g.block(-4.41, 6.945, 0.392, 0.384, 5.633)
  g.block(-3.874, 31.563, 0.364, 0.351, 2.443, low55 + 0.421)
  g.push(-1.231, 1.276, 8.662, PI)
  plate(g, 0, 0, 0, 0.438, 0.138, P.before55)
  g.box(0, -0.226, 0, 0.364, 0.279, 0.011, cream, 0.005)
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < 7; k++) {
      g.box((k - 3) * 0.044, -0.137 - j * 0.044, 0.007, 0.043, 0.041, 0.003, ivory, 0.001)
      if (j * 7 + k < 31)
        g.push((k - 3) * 0.044, -0.137 - j * 0.044, 0.011, 0, half)
          .ring(0, 0, 0, 0.014, 0.0028, cinnabar, 16, 5)
          .pop()
    }
  g.item('calendar55', 0, -0.141, 0.022, 0.298, 1.972)
  g.pop()
  g.push(-4.579, low55 + 0.911, 36.518, half)
  g.box(0, 0.528, 0, 0.611, 1.024, 0.19, turquoise, 0.031)
  g.box(0, 0.818, 0.113, 0.477, 0.078, 0.112, ink, 0.014)
  g.box(0, 0.58, 0.127, 0.288, 0.372, 0.014, ivory, 0.006)
  plate(g, 0, 0.716, 0.132, 0.287, 0.096, P.shop55)
  for (let j = 0; j < 4; j++) g.box(0, 0.547 - j * 0.021, 0.139, 0.18 - j * 0.009, 0.009, 0.004, marine)
  g.item('morning55', 0, 0.61, 0.141, 0.269, 1.915)
  g.block(0, 0, 0.611, 0.249, 1.088)
  g.pop()
  if (!g.layoutOnly) {
    archipelago(g)
    neighbours(g)
    telephonePoles(g)
    highRoute(g)
  }
  belfry(g)
}

function archipelago(g: Stage) {
  g.push().detail(1)
  const margin = 74
  function axis(i: number, f: number, r: number) {
    const v = (2 * (i - margin)) / f - 1
    const t = (max(0, abs(v) - 1) * f * 0.5) / margin
    return r * v * (0.617 + 0.383 * v * v) + Math.sign(v) * 219 * t ** 2.252
  }
  g.grid(622 + 2 * margin, 634 + 2 * margin, 65, 67, trace(pool, 12), (u, v, i, j) => [
    axis(i, 622, 32.5),
    -10,
    23 - axis(j, 634, 33.5),
    0,
    1,
    0
  ])
  g.pop()
  const bluff = M(11, 0x484245, 4.449, 0.818)
  const coast = M(11, 0x464746, 3.832, 0.707)
  g.push(0, -8.14, 0)
  for (const [x, z, r, h, a] of [
    [40, 47, 28, 26, -0.243],
    [53, 6, 26, 19, 1.214],
    [28, 77, 24, 25, 0.81],
    [5, 80, 32, 12.1, -0.846],
    [-41, 97, 39, 22, 0.017],
    [-55, 67, 36, 12, 0.576],
    [-68, 26, 31, 18, -0.943],
    [-61, -16, 38, 12, -0.702],
    [-7, -35, 41, 25, -0.071],
    [38, -30, 29, 33, 0.912],
    [6, 126, 78, 35, 0.12],
    [-124, 65, 91, 24, 0.373]
  ])
    hill(g, x, z, r, h, a, x > 19 ? bluff : coast)
  for (const [x, z, r, h] of [
    [-23, 47, 9, 4.7],
    [-34, 12, 11, 5.6],
    [-28, 16, 6, 3.67],
    [-28, 7, 5, 3.02],
    [-19, -14, 18, 7.13],
    [-16, 57, 11, 4.16]
  ])
    hill(g, x, z, r, h, 0.819, bluff)
  g.pop()
  point(g, -33.196, -6.076, 12.421, 18.48, -half, 0xf95936)
  // A stranded car ferry, its twin stacks just clearing the roofs.
  g.push(-28.2, -9.879, 31, -0.452).detail(7)
  g.box(0, 0.684, 0, 6.973, 1.748, 18.11, marine, 0.54)
  for (const s of [-1, 1]) {
    g.push(0, 1.859, s * 7.156, s < 0 ? PI : 0)
    g.box(0, 0.94, 0, 6.618, 1.921, 3.668, milk, 0.101)
    for (let k = -3; k <= 3; k++) g.box(k * 0.857, 1.204, 1.864, 0.751, 0.681, 0.087, dark, 0.051)
    g.box(0, 2.07, 0.03, 7.082, 0.255, 3.927, rust, 0.046)
    g.pop()
    g.cyl(s * 2.413, 3.117, 1.22, 0.724, 4.507, milk, 16)
    g.cyl(s * 2.413, 5.072, 1.22, 0.745, 0.726, cinnabar, 16)
    g.cyl(s * 2.413, 5.51, 1.22, 0.754, 0.279, gun, 16)
    g.cyl(0, 6.04, s * 7, 0.099, 5.82, milk, 9)
    g.box(0, 7.481, s * 7, 3.187, 0.096, 0.114, milk)
    for (const k of [-1, 1]) wire(g, [0, 8.617, s * 7], [3.33 * k, 2.004, 2 * s], 0.359, 0.024, dark)
  }
  g.pop()
}

function neighbours(g: Stage) {
  const plaster = [stucco, brick, ash, M(9, [1.323, 1.063, 0.881], 2.421, 0.656), mortar]
  const slates = [tile, turquoise, dark, marine, M(14, [0.643, 0.357, 0.167], 1.178, 0.377, 0.083)]
  let serial = 0
  // Each shop faces down the hill, toward the old water line. Place the
  // facades on an uneven terrace and vary their rooflines independently.
  for (let row = 0; row < 5; row++) {
    for (let j = -2; j < 10; j++) {
      if (row === 0 && (j === 2 || j === 3 || j === 6 || j === 7)) continue
      const w = g.rng(4.77, 6.29),
        d = g.rng(5.968, 7.863),
        x = 10.838 + row * 7.632 + g.rng(-0.69, 0.71),
        z = j * 6.933 + g.rng(0.2, 0.977)
      const y = row * 2.141 + g.rng(-3.15, 1.338) + 0.005 * (z - 9)
      const close = row === 0 && j >= 0 && j < 8
      const m = plaster[serial++ % plaster.length],
        roof = slates[(serial + j + 11) % slates.length]
      g.push(x, y, z, -half + g.rng(-0.074, 0.074)).detail(close ? 11 : 2)
      g.box(0, -(y + 11) * 0.5, 0, w, y + 11, d, m, 0.035)
      g.box(0, -0.164, 0, w + 0.232, 0.164, d + 0.282, gun, 0.031)
      if (row < 3) {
        rooftop(g, 0, 0, 0, w, d, g.rng(0.889, 2.037), 0, false, roof)
        if (serial % 3 === 2) aerial(g, -w * 0.226, 1.481, -0.36, 2.022, serial * 0.639)
      } else {
        const a = Math.atan2(1.723, d * 0.528)
        for (const s of [-1, 1])
          g.push(0, 0.766, s * d * 0.266, 0, s * a)
            .box(0, 0, 0, w + 0.178, 0.133, hypot(d * 0.55, 1.723), roof)
            .pop()
      }
      if (close) {
        for (let k = 0; k < 2; k++) {
          const h = -1.595 - 2.908 * k
          facade(g, 0, h, d * 0.5 + 0.016, w * 0.727, 1.572, 0, (serial + k) % 3 !== 0, 4, sash, true)
          g.box(0, h - 0.983, d * 0.5 + 0.183, w - 0.33, 0.098, 0.718, slates[k], 0.012)
          g.box(-w / 2 + 0.173, h, d * 0.5, 0.127, 3.096, 0.147, bark, 0.008)
        }
        ac(g, w * 0.31, -1.626, d * 0.5 + 0.376, 0, 0.881, serial % 2 === 1)
        pipe(g, w / 2 - 0.232, -9.79, d * 0.5 + 0.155, 9.516, 0.04, milk)
      } else {
        for (let k = 0; k < 3; k++) {
          const h = -1.568 - 3.106 * k
          g.box(0, h, d * 0.5, w * 0.799, 1.471, 0.149, (k + serial) % 6 === 3 ? lamp(0xffd59f, 0.914) : dark)
          g.box(0, h - 0.812, d * 0.5, w * 0.831, 0.088, 0.557, roof)
          for (const a of [-1, 0, 1]) g.box(a * w * 0.203, h, d * 0.5 + 0.103, 0.061, 1.49, 0.086, milk)
        }
      }
      g.pop()
    }
  }
  for (const [x, y, z, w, d, a] of [
    [-10.961, -2.817, 5.776, 9.112, 6.557, 0.701],
    [-10.756, -1.17, 17.233, 6.296, 5.106, 0.477],
    [-7.74, -3.55, 24.544, 7.772, 6.335, half],
    [-13.67, -4.175, 32.393, 5.11, 7.722, -0.471],
    [-11.317, -1.991, 44.853, 7.782, 6.731, 1.799],
    [-9.73, 0.611, 56.892, 7.273, 5.416, 2.791]
  ]) {
    g.push(x, y, z, a).detail(8)
    g.box(0, -5, 0, w, 10, d, stucco, 0.029)
    rooftop(g, 0, 0, 0, w, d, 1.389, 0, false, marine)
    for (const k of [-1, 1]) facade(g, 0, -2.132, d * 0.5 * k, w * 0.69, 1.767, k === 1 ? 0 : PI, true, 4, sash, true)
    for (let s of [-1, 1]) {
      facade(g, s * w * 0.5, -1.879, 0.001, d * 0.627, 1.571, s * half, true, 4, milk)
      facade(g, s * w * 0.5, -4.632, 0.001, d * 0.627, 1.571, s * half, false, 4, sash, true)
      g.box(s * w * 0.5, -3.058, 0.01, 0.744, 0.104, d * 0.837, turquoise, 0.015)
      pipe(g, s * (w * 0.5 + 0.094), -8.719, d * 0.441, 8.378, 0.043, zinc)
    }
    aerial(g, w * 0.211, 1.391, 0, 2.99, -0.461)
    g.pop()
  }
  // A radio tower in silhouette behind the municipal building
  g.push(16.98, 6.219, 47.118).detail(3)
  for (let level = 0; level < 7; level++) {
    const y = level * 2.447,
      r = 1.629 - level * 0.207
    for (let i = 0; i < 4; i++) {
      const p = half * i + PI * 0.25,
        t = p + half
      const a: V3 = [r * cos(p), y, r * sin(p)],
        b: V3 = [r * cos(t), y, r * sin(t)],
        c: V3 = [(r - 0.207) * cos(p), y + 2.447, (r - 0.207) * sin(p)]
      const m = level % 2 === 1 ? milk : cinnabar
      g.tube([a, c], 0.058, m, 6)
      g.tube([a, b], 0.034, m, 6)
      g.tube([b, c], 0.033, m, 6)
    }
  }
  g.cyl(0, 19.474, 0, 0.092, 4.889, red, 12)
  g.ball(0, 21.963, 0, 0.127, 0.134, 0.127, lamp(0xff4517, 5), 10, 5)
  g.pop()
}
function telephonePoles(g: Stage) {
  for (const [side, start, count, d] of [
    [-1, -0.788, 4, 14.623],
    [1, -7.859, 5, 14.033]
  ]) {
    let last: V3 | null = null
    for (let i = 0; i < count; i++) {
      const x = side > 0 ? 7.122 + i * 0.761 : -6.479 - i * 0.512,
        y = g.rng(3.782, 6.493),
        z = start + i * d
      power(g, x, -10.748, z, y + 10.748, 0, i % 2 === 0)
      const current: V3 = [x, y, z]
      if (last) {
        for (const q of [-1, 0, 1])
          wire(g, [last[0] + q * 1.131, last[1] - 0.118, last[2]], [x + q * 1.131, y - 0.118, z], 1.774, 0.017, dark)
        for (const [q, h] of [
          [0.61, 2.077],
          [-0.826, 2.329]
        ])
          wire(g, [last[0] + q, last[1] - h, last[2]], [x + q, y - h, z], 1.289, 0.033, dark)
      }
      last = current
    }
  }
}

function nameBoard(g: Mesh, x: number, y: number, z: number, w: number, h: number, id: number, mat = dark, a = PI) {
  g.push(x, y, z, a)
  g.box(0, 0, 0, w + 0.167, h + 0.16, 0.194, mat, 0.049)
  g.box(0, 0, 0.106, w + 0.044, h + 0.041, 0.021, brass, 0.009)
  g.print(0, 0, 0.12, w, h, id, undefined, undefined, 0.441)
  for (const s of [-1, 1]) {
    g.box(w * 0.359 * s, -h * 0.583 - 0.517, -0.056, 0.051, 1.287, 0.081, dark, 0.009)
    for (const k of [-1, 1])
      g.push(s * (w * 0.5 + 0.048), k * (h * 0.5 + 0.03), 0.101, 0, half)
        .cyl(0, 0, 0, 0.011, 0.011, zinc, 8)
        .pop()
  }
  g.pop()
}
function highRoute(g: Stage) {
  g.box(0, -5.641, 4.42, 10.797, 10.688, 8.716, mortar, 0.031)
  for (let j = 0; j < 3; j++)
    for (const s of [-1, 1]) {
      const y = -1.915 - j * 3.273
      facade(g, s * 2.545, y, 8.807, 4.524, 1.853, 0, j === 0 && s === 1, 4, sash, true)
      g.box(0, y - 1.257, 8.949, 10.848, 0.133, 0.421, milk, 0.019)
    }
  aerial(g, -4.416, 0.019, 6.947, 5.743, 0.124)
  nameBoard(g, -1.602, 1.643, 8.764, 2.364, 0.636, P.jump55, marine)
  for (let j = 0; j < 2; j++) {
    ac(g, 4.962, 0.515, 2.16 + j * 1.761, -half, 1.111, j === 0)
  }
  // The red speaking platform travels sideways over the fixed awning.
  for (const s of [-1, 1]) {
    g.box(3.35 + s * 1.43, -5.271, 12.748, 0.201, 10.829, 0.209, turquoise, 0.015)
    for (const k of [-1, 1])
      g.push(3.35 + s * 1.43, -1.091, 12.748 + k * 0.893, 0, k * 0.697)
        .box(0, 0, 0, 0.119, 2.837, 0.118, pillar, 0.011)
        .pop()
    const x = s > 0 ? 6.938 : -0.234
    g.push(x, 0, 18.194)
    g.box(0, -0.61, 0, 0.289, 7.836, 0.374, marine, 0.027)
    for (let k = 0; k < 4; k++) g.box(0, 0.124 + k * 0.535, 0, 0.307, 0.168, 0.386, k % 2 ? ivory : cinnabar, 0.018)
    g.box(0, 3.26, 0, 0.521, 0.252, 0.758, turquoise, 0.023)
    for (const k of [-1, 1]) {
      g.box(0, -0.717, k * 2.219, 0.168, 5.536, 0.19, turquoise, 0.019)
      g.box(0, 1.806, k * 1.026, 0.287, 0.13, 2.521, milk, 0.018)
      g.push(0, 0.808, k * 2.204, 0, 0, half)
      g.cyl(0, 0, 0, 0.211, 0.49, zinc, 24, 0.011)
      g.cyl(0, -0.259, 0, 0.165, 0.042, gun, 24, 0.013)
      g.pop()
      g.box(3.762 * s, 0.443, k * 2.016, 7.081, 0.167, 0.16, marine, 0.016)
    }
    g.pop()
  }
  nameBoard(g, 3.35, 1.88, 20.642, 2.2, 0.746, P.stop55, cinnabar)
  g.box(3.35, 0.561, 20.623, 7.486, 0.172, 0.179, turquoise, 0.012)
  for (const s of [-1, 1]) {
    g.push(3.35 + s * 1.395, 1.865, 20.635, PI)
    signal(g, 0, 0, 0, 0.113, 0xff571e, 4.62)
    g.box(0, -0.64, 0, 0.093, 1.568, 0.128, dark, 0.009)
    g.pop()
  }
  g.light(3.31, 2.147, 20.02, 0xff681f, 1.761, 0.195)
  for (const [x, y, z, w, d, m, sign] of [
    [3.36, low55, 18.58, 5.56, 6.151, stucco, P.coop55],
    [1.177, low55 + 0.168, 25.614, 4.934, 5.012, brick, P.ticker55],
    [-1.919, low55 + 0.428, 31.216, 4.549, 3.018, stucco, P.hair55],
    [-3.052, low55 + 0.911, 36.067, 3.776, 3.749, mortar, P.shop55]
  ] as const) {
    g.push(x, y, z)
    g.box(0, -5, 0, w - 0.16, 9.347, d - 0.127, m, 0.051)
    g.push(0, 0, -d * 0.5, PI)
    g.box(0, -0.591, -0.059, w - 0.041, 0.714, 0.195, marine, 0.021)
    plate(g, 0, -0.598, 0.058, sign === P.coop55 ? 2.443 : 1.714, 0.577, sign)
    facade(g, 0, -2.406, 0.014, w * 0.759, 2.126, 0, true, 5, sash, true)
    for (const s of [-1, 1]) {
      pipe(g, s * (w * 0.5 - 0.218), -6.78, 0.129, 6.53, 0.054, milk)
      g.box(s * 0.393 * w, -0.611, 0.114, 0.146, 0.189, 0.134, lamp(0xffdb8a, 3.455), 0.035)
    }
    canopy(g, 0, -1, 0.06, w - 0.33, 0.882, 0, sign === P.hair55 ? turquoise : salmon, 14)
    g.pop()
    for (const s of [-1, 1]) {
      facade(g, s * (w * 0.5 - 0.071), -2.501, 0, d * 0.69, 1.576, half * s, s === 1, 4, sash)
      g.push(s * (w * 0.5 - 0.085), -0.601, 0, s * half)
      for (let i = -1; i < 2; i++) g.box(d * 0.256 * i, 0, 0, 0.119, 1.16, 0.372, turquoise, 0.014)
      g.pop()
    }
    g.pop()
  }
  // The shutter is the back of the shopping street's charity tombola stand.
  g.push(1.177, low55 + 0.168, 25.688, PI)
  nameBoard(g, 0, 3.036, 0, 3.23, 0.921, P.street55, turquoise, 0)
  for (const s of [-1, 1]) {
    g.box(2.36 * s, 1.729, 0, 0.197, 3.471, 0.211, turquoise, 0.029)
    g.box(2.36 * s, 3.531, 0, 0.251, 0.163, 0.261, cream, 0.014)
    g.ball(2.36 * s, 3.746, 0, 0.161, 0.174, 0.161, lamp(0xffd583, 2.691), 24, 16)
    wire(g, [2.36 * s, 3.611, 0], [1.43 * s, 3.488, 0], 0.224, 0.019)
    for (let i = 0; i < 4; i++) g.box(s * (1.086 + i * 0.351), 1.326, 0.088, 0.199, 0.119, 0.095, lemon, 0.014)
  }
  g.box(0, 1.181, 0.176, 4.814, 0.041, 0.079, lamp(0xffb13d, 2.036), 0.008)
  g.light(0, 1.713, 1.417, 0xffb877, 2.014, 0.32)
  g.pop()
  // A red and blue glass barber pole.
  g.push(-3.881, low55 + 0.433, 31.571)
  g.cyl(0, 0.771, 0, 0.134, 1.52, zinc, 26, 0.018)
  for (const s of [-1, 1]) {
    g.ball(0, 1.326 + s * 0.672, 0, 0.19, 0.122, 0.19, milk, 26, 12)
    g.cyl(0, 1.326 + s * 0.593, 0, 0.214, 0.12, brass, 31, 0.018)
  }
  g.cyl(0, 1.324, 0, 0.153, 1.133, ivory, 28, 0.002)
  for (let k = 0; k < 2; k++)
    g.grid(40, 4, 4, 0.683, k ? marine : cinnabar, (u, v) => {
      const a = u * TAU,
        h = 1.844 - 1.033 * u
      const r = 0.157
      return [
        r * sin(a * 2 + k * PI),
        h - 0.091 * v,
        r * cos(a * 2 + k * PI),
        sin(a * 2 + k * PI),
        0.04,
        cos(a * 2 + k * PI)
      ]
    })
  g.pop()
}

function rose(g: Mesh) {
  // Back-lit, riveted enamel face set into a band of glazed green tile.
  g.push(0, 0, 0, 0, half)
  g.cyl(0, 0, 0, 2.21, 0.232, turquoise, 110, 0.048)
  g.cyl(0, 0.127, 0, 1.947, 0.078, lamp(0xffdd9d, 1.761), 120, 0.013)
  for (const [r, t] of [
    [2.14, 0.042],
    [1.96, 0.079],
    [1.856, 0.015],
    [1.414, 0.009],
    [0.36, 0.027]
  ])
    g.ring(0, 0.193, 0, r, t, r > 1.9 ? brass : dark, 118, 8)
  g.pop()
  for (let j = 0; j < 60; j++) {
    const a = (j * TAU) / 60,
      f = j % 5 === 0,
      b = j % 15 === 0
    g.push(0, 0, 0.195, 0, 0, -a)
    g.box(0, f ? 1.612 : 1.769, 0, b ? 0.158 : f ? 0.108 : 0.036, f ? 0.41 : 0.108, 0.061, dark, 0.01)
    if (f) g.box(0, 1.277, 0, 0.069, 0.069, 0.071, brass, 0.011)
    if (b)
      g.push(0, 1.153, 0, 0, 0, PI * 0.25)
        .box(0, 0, 0, 0.096, 0.096, 0.076, dark, 0.019)
        .pop()
    g.pop()
  }
  for (const [angle, i, d] of [
    [-0.10472, 1.71, 0.241],
    [3.13287, 1.037, 0.331]
  ]) {
    const w = i > 1.6 ? 0.093 : 0.154
    g.push(0, 0, d, 0, 0, -angle)
    g.box(0, (i - 0.33) * 0.5, 0, w, i + 0.329, 0.066, gun, 0.027)
    g.box(0, i * 0.542, 0.043, w * 0.361, i * 0.76, 0.018, brass, 0.006)
    g.pop()
  }
  g.push(0, 0, 0.325, 0, half)
    .cyl(0, 0, 0, 0.168, 0.284, dark, 43, 0.02)
    .cyl(0, 0.162, 0, 0.091, 0.044, brass, 28, 0.013)
    .pop()
}
function belfry(g: Stage) {
  const floor = low55 + 1.52
  g.push(0, floor, 46.884, PI)
  g.block(0, -2.721, 5.476, 5.599, 13.9)
  g.box(0, -5.326, 2.824, 12.11, 9.724, 8.097, brick, 0.063)
  for (const s of [-1, 1]) facade(g, s * 2.956, -2.454, 6.891, 4.662, 2.323, 0, true, 5, milk)
  g.box(0, 5.153, -2.797, 5.377, 10.504, 5.609, stucco, 0.072)
  for (let j = 0; j < 4; j++) {
    g.push(0, 0, -2.797, j * half)
    g.push(0, 0, 2.821)
    for (const s of [-1, 1]) {
      g.box(s * 2.463, 5.063, 0, 0.366, 10.342, 0.322, brick, 0.047)
      for (let k = 0; k < 7; k++) g.box(s * 2.463, 1.493 * k + 0.217, 0.01, 0.409, 0.193, 0.387, milk, 0.021)
      g.box(s * 0.821, 3.791, 0.044, 0.129, 1.749, 0.238, turquoise, 0.013)
      if (j === 0) g.block(s * 2.463, 0, 0.366, 0.322, 10.243)
    }
    for (const h of [0.184, 2.961, 5.351, 10.179]) g.box(0, h, 0.034, 5.783, 0.249, 0.456, milk, 0.023)
    g.box(0, 10.491, 0, 6.491, 0.398, 0.901, turquoise, 0.037)
    g.box(0, 5.166, 0.061, 5.924, 0.161, 0.61, turquoise, 0.016)
    if (j !== 0) facade(g, 0, 1.619, 0.027, 3.821, 1.973, 0, j === 1, 5, milk)
    facade(g, 0, 4.084, 0.032, 3.852, 1.518, 0, true, 6, dark)
    if (j === 0 || j === 1 || j === 3) {
      g.push(0, 7.742, 0.132, 0, 0, 0, j === 0 ? 1 : 0.947).detail(14)
      rose(g)
      g.pop()
    } else facade(g, 0, 7.799, 0.042, 3.917, 3.626, 0, false, 4, dark)
    g.pop()
    g.pop()
  }
  // Corner sheets of a pyramidal weathered copper cap.
  g.push(0, 10.72, -2.797).detail(7)
  for (let j = 0; j < 4; j++) {
    g.push(0, 0, 0, j * half)
    g.quad([-3.221, 0, 3.217], [3.221, 0, 3.217], [0.422, 3.771, 0.421], [-0.422, 3.771, 0.421], turquoise)
    for (let k = -7; k <= 7; k++) {
      const a = k / 7
      g.tube(
        [
          [3.218 * a, 0.018, 3.237],
          [0.429 * a, 3.778, 0.429]
        ],
        k === 7 || k === -7 ? 0.062 : 0.031,
        marine,
        9
      )
    }
    g.pop()
  }
  g.cyl(0, 3.802, 0, 0.873, 0.173, gun, 24, 0.026)
  g.cyl(0, 5.337, 0, 0.143, 3.114, milk, 20, 0.014)
  for (let j = 0; j < 3; j++) {
    g.push(0, 4.836, 0, (j * TAU) / 3 + 0.276, half - 0.133, 0, 0.689)
    voiceHorn(g, false)
    g.pop()
  }
  g.cyl(0, 6.936, 0, 0.248, 0.193, gun, 16, 0.023)
  g.ball(0, 7.151, 0, 0.179, 0.237, 0.179, lamp(0xff3913, 6), 21, 12)
  g.pop()
  g.push(0, 0, 0.277)
  g.block(0, 0, 1.981, 0.543, 2.764)
  g.box(0, 1.263, 0, 1.981, 2.533, 0.413, marine, 0.052)
  for (const s of [-1, 1]) {
    g.box(s * 0.434, 1.185, 0.226, 0.797, 2.318, 0.096, plank, 0.016)
    g.box(s * 0.434, 1.589, 0.283, 0.626, 1.121, 0.027, dark, 0.022)
    g.box(s * 0.434, 1.592, 0.302, 0.542, 1.015, 0.025, glass, 0.008)
    for (let k = -1; k < 2; k++) g.box(s * 0.434, 1.617 + k * 0.328, 0.323, 0.566, 0.025, 0.022, brass, 0.006)
    g.box(s * 0.434, 0.503, 0.277, 0.623, 0.722, 0.067, turquoise, 0.022)
    g.box(s * 0.128, 1, 0.337, 0.086, 0.394, 0.063, brass, 0.027)
    g.cyl(s * 0.128, 0.997, 0.406, 0.019, 0.219, brass, 18, 0.009)
    g.box(1.598 * s, 1.682, -0.161, 0.513, 0.657, 0.18, turquoise, 0.026)
    g.box(1.598 * s, 1.682, -0.065, 0.387, 0.51, 0.093, ink, 0.019)
    for (let j = 0; j < 7; j++) g.box(1.598 * s, 1.499 + 0.056 * j, 0.022, 0.288, 0.018, 0.091, milk, 0.005)
  }
  plate(g, 0, 2.615, 0.243, 1.672, 0.372, P.roof55)
  g.box(0, 2.933, 0.338, 4.242, 0.129, 1.482, turquoise, 0.021)
  floodTube(g, 0, 2.774, 0.797, 1.281, 0xffdda1, 2.561)
  g.pin('grille55', -1.61, 1.754, 0.049)
  g.pin('fingers55', 0, 1.328, 0.363)
  g.push(0, 1.285, 0.289)
  g.box(0, 0, 0, 0.072, 2.028, 0.076, dark, 0.004)
  g.push(0, -0.179, 0.041, 0, 0, 0.021).detail(39)
  const skin = M(8, [1.559, 0.951, 0.684], 0.269, 0.459, 0.025)
  const tip = M(8, [1.876, 1.282, 1.029], 0.293, 0.336, 0.014)
  // Seen through the crack between the two doors: four different
  // lengths, joints curled back onto the edge, thumb on the other side.
  for (let j = 0; j < 4; j++) {
    const d = [0.048, 0.054, 0.051, 0.039][j]
    const r = [0.0092, 0.0097, 0.0093, 0.0076][j]
    g.push(-0.005, 0.232 - j * 0.021, 0.002, 0, 0, (1.412 - j) * 0.107)
    g.tube(
      [
        [0.009 * 0.5, 0, -0.038],
        [0.01, 0, -0.011],
        [0.011, 0, 0.007],
        [0.014, 0, 0.013],
        [0.025, 0, 0.016],
        [d - 0.014, 0, 0.0165],
        [d, 0, 0.0124]
      ],
      r,
      skin,
      19
    )
    g.ball(d, 0.0001, 0.0123, r * 0.921, r * 0.94, r, skin, 18, 12)
    g.ball(d - 0.001, 0.0004, 0.0125 + r * 0.848, r * 0.772, r * 0.717, 0.0026, tip, 18, 12)
    g.ball(0.028, 0, 0.016, r * 0.95, r * 1.041, r * 1.061, skin, 18, 12)
    g.pop()
  }
  g.pop()
  g.pop()
  g.item('booth55', 0.05, 1.144, 0.423, 0.694, 2.315)
  g.pop()
  g.push(0, 4.203, 0.533)
  g.box(0, 0, 0, 3.997, 1.07, 0.242, dark, 0.062)
  g.print(0, 0, 0.129, 3.81, 0.924, P.six55, undefined, undefined, 0.426)
  g.pop()
  g.pop()
}
