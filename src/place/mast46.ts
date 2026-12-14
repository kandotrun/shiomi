import { type Stage, gun, ink, zinc, cream } from './stage.ts'
import { M, type Profile, type Mesh, type Material } from '../graphics/mesh.ts'
import { type V3, PI, half, sin, cos, ceil, hypot } from '../core/math.ts'
import { relay46 } from './transmitter46.ts'
import { P } from './type.ts'
import { marineLight, floodTube } from './lamps.ts'

import { rails, deck } from './routes.js'
const lifeboat = M(2, [1.965, 0.388, 0.194], 1.304, 0.347, 0.282)
const milk = M(2, [1.612, 1.668, 1.607], 1.353, 0.431, 0.27)
const rusted = M(4, [1.033, 0.796, 0.655], 1.42, 0.534, 0.445)
const lead = M(3, [0.633, 0.707, 0.752], 0.699, 0.358, 0.554)
const carbon = M(8, 0x2c292a, 0.79, 0.361, 0.092)
const cone = M(3, [1.52, 1.497, 1.297], 1.132, 0.328, 0.536)
const resonator = M(2, [0.62, 0.643, 0.629], 0.972, 0.487, 0.233)
const shadow = M(3, [0.143, 0.144, 0.16], 0.941, 0.637, 0.287)
const chalk = M(9, [1.363, 1.522, 1.337], 1.859, 0.562)
const ochre = M(2, [1.846, 1.203, 0.42], 1.331, 0.465, 0.279)
const resin = M(1, 0xaca78a, 0.36, 0.22, 0.136)

// A pressure driver, return plug and inward bell. The dark recess between the
// driver and inner flare stays open when the player looks straight up at it.
export function voiceHorn(g: Mesh, large = true) {
  const n = large ? 63 : 37
  const shape: Profile[] = []
  for (let i = 0; i <= 22; i++) {
    const s = i / 22
    shape.push([0.211 + 0.339 * s + 0.73 * s ** 3.47, 2.243 * s])
  }
  g.push().detail(large ? 4 : 18)
  g.lathe(0, 0, 0, shape, cone, n)
  g.lathe(0, 0, 0, shape.map(([r, h]) => [r - 0.024, h] as Profile).reverse(), resonator, n)
  for (const i of [3, 8, 11, 17, 20, 22]) {
    const [r, t] = shape[i]
    g.ring(0, t, 0, r, i === 22 ? 0.061 : 0.022, i === 22 ? milk : lead, n, 9)
  }
  g.cyl(0, -0.183, 0, 0.285, 0.479, lead, n, 0.037)
  g.cyl(0, -0.437, 0, 0.213, 0.061, gun, n, 0.022)
  g.cyl(0, 0.019, 0, 0.219, 0.073, shadow, n, 0.023)
  g.cyl(0, 0.132, 0, 0.161, 0.197, ink, 31)
  g.lathe(
    0,
    0,
    0,
    [
      [0.06, 0.16],
      [0.082, 0.71],
      [0.164, 1.21],
      [0.206, 1.42],
      [0.202, 1.48],
      [0.185, 1.532],
      [0.15, 1.576],
      [0.086, 1.614],
      [0.032, 1.625],
      [0, 1.628]
    ],
    lead,
    36
  )
  for (let i = 0; i < 8; i++) {
    g.push(0, 0, 0, i * PI * 0.25)
    g.box(0, -0.162, 0.282, 0.064, 0.318, 0.037, zinc, 0.007)
    g.cyl(0, 0.021, 0.251, 0.027, 0.063, gun, 6)
    if (!(i % 2)) {
      g.beam([0, 1.387, 0.14], [0, 1.223, 0.631], 0.034, 0.024, lead, 0.005)
      const lip = shape[20]
      g.rod([0, lip[1], lip[0]], [0, 2.195, 1.259], 0.031, rusted)
    }
    g.pop()
  }
  g.pop()
}
export function insulator(g: Mesh, repeats: number) {
  g.cyl(0, 0.149, 0, 0.038, 0.299, lead, 11)
  g.cyl(0, 0.061, 0, 0.062, 0.048, gun, 8)
  for (let i = 0; i < repeats; i++) {
    const b = i * 0.091 + 0.098
    g.lathe(
      0,
      b,
      0,
      [
        [0.032, -0.049],
        [0.12, -0.056],
        [0.138, -0.067],
        [0.149, -0.061],
        [0.143, -0.042],
        [0.114, -0.023],
        [0.06, -0.007],
        [0.043, 0.024],
        [0.039, 0.068]
      ],
      resin,
      21
    )
    g.ring(0, b - 0.059, 0, 0.142, 0.007, cream, 23, 6)
  }
  const top = 0.08 + 0.091 * repeats
  g.cyl(0, top, 0, 0.056, 0.092, lead, 19)
  g.ring(0, top - 0.023, 0, 0.071, 0.028, carbon, 15, 7)
}
export function wire(g: Mesh, a: V3, b: V3, sag: number, r = 0.024, m = carbon, tilt = 0.067) {
  const N = ceil(hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) + 4)
  const path: V3[] = []
  for (let i = 0; i <= N; i++) {
    const t = i / N,
      s = t * (1 - t)
    path.push([a[0] + t * (b[0] - a[0]) + tilt * s * 4, a[1] + t * (b[1] - a[1]) - 4 * s * sag, a[2] + t * (b[2] - a[2])])
  }
  g.tube(path, r, m, r > 0.029 ? 12 : 8)
}
function column(g: Stage, a: V3, b: V3, m: Material, r: number) {
  g.rod(a, b, r, m, 22)
  for (const t of [0.076, 0.916]) {
    const at = (v: number): V3 => a.map((x, i) => x + v * (b[i] - x)) as V3
    g.rod(at(t), at(t + 0.026), r * 1.194, lead, 22)
    g.rod(at(t + 0.026), at(t + 0.032), r * 1.262, rusted, 23)
  }
}
function gantry(g: Stage) {
  g.push(0, 0, 0).detail(5)
  const levels = [
    [0.763, 2.796],
    [5.57, 2.455],
    [9.713, 2.061],
    [13.462, 1.639],
    [16.997, 1.237],
    [20.202, 0.872],
    [22.454, 0.541]
  ]
  for (let j = 1; j < levels.length; j++) {
    const [low, w] = levels[j - 1],
      [high, W] = levels[j]
    const enamel = j % 2 ? lifeboat : milk
    for (let i = 0; i < 4; i++) {
      g.push(0, 0, 0, i * half)
      const point = (k: number, t: number): V3 => [k * (w + t * (W - w)), low + t * (high - low), w + t * (W - w)]
      column(g, point(1, 0), point(1, 1), enamel, 0.187 - j * 0.013)
      if (j > 1 || i === 0) {
        g.beam(point(-1, 0.055), point(1, 0.932), 0.091, 0.082, enamel, 0.008)
        g.beam(point(1, 0.055), point(-1, 0.932), 0.092, 0.074, enamel, 0.008)
        g.box(0, (low + high) / 2, w * 0.48 + W * 0.52, 0.336, 0.329, 0.155, lead, 0.019)
      }
      g.box(0, high, W + 0.016, 2 * W + 0.201, 0.21, 0.183, enamel, 0.014)
      g.box(0, high - 0.117, W + 0.016, 2 * W + 0.237, 0.028, 0.23, lead, 0.009)
      const k = i === 2 ? cream : lead
      if (i === 3 || i === 1)
        for (let s = 0; s < 3; s++) {
          wire(g, [-W + 0.238 + s * 0.22, high, W], [-W + 0.238 + s * 0.22, high - 0.076, -W], 0.661 + s * 0.134, 0.018, k)
        }
      g.pop()
    }
  }
  // Wire cage around the slowly narrowing maintenance ladder.
  for (let f of [-1, 1]) g.rod([f * 0.329, 2.891, -0.37], [f * 0.329, 21.312, -0.37], 0.034, lead)
  for (let i = 0; i < 59; i++) {
    const y = 2.913 + i * 0.311
    g.rod([-0.328, y, -0.37], [0.328, y, -0.37], 0.023, zinc)
    if (i % 5 === 0) g.ring(0, y, -0.029, 0.488, 0.031, ochre, 36, 7, 4.607, -2.303)
  }
  for (let a of [-1.548, -0.764, 0, 0.764, 1.548])
    g.rod([0.481 * sin(a), 2.911, -0.029 + 0.481 * cos(a)], [0.481 * sin(a), 20.09, -0.029 + 0.481 * cos(a)], 0.018, ochre)
  for (const [height, radius] of [
    [6.035, 3.21],
    [13.591, 2.554],
    [20.321, 1.35]
  ]) {
    g.push(0, height, 0)
    for (let s = 0; s < 4; s++) {
      g.push(0, 0, 0, s * half)
      g.box(0, 0, radius - 0.417, radius * 2, 0.187, 0.866, lead, 0.028)
      g.box(0, -0.071, radius - 0.046, radius * 2, 0.213, 0.121, ochre, 0.009)
      const n = ceil(radius * 1.21)
      for (let t = 0; t < n; t++) g.cyl(((t * 2) / n - 1) * radius, 0.534, radius, 0.032, 1.067, lead, 12)
      for (let y of [0.53, 1.059]) g.rod([-radius, y, radius], [radius, y, radius], 0.034, milk, 11)
      g.pop()
    }
    g.pop()
  }
  // Crown arranged like radial petals, with two low, deliberately unattached
  // mouths facing the player long before the lifeline can be seen.
  for (const [i, a] of [0, 0.943, -0.943, 1.931, -1.931, PI].entries()) {
    // The east horns clear the projector and the access platform.
    const y = i === 0 ? 11.343 : i === 4 || i === 5 || i === 2 ? 18.933 : 15.203
    g.push(0, y, 0, a)
    g.rod([-0.362, -1.36, -1.625], [0.353, -0.519, -2.662], 0.081, lifeboat, 13)
    g.rod([0.441, -1.36, -1.625], [-0.331, -0.446, -2.676], 0.081, lifeboat, 13)
    g.box(0, -0.187, -2.124, 0.884, 0.171, 1.397, lead, 0.021)
    g.push(0, 0.177, -2.705, 0, -half - 0.121, 0, i === 0 ? 1.275 : 1.085)
    voiceHorn(g)
    g.pop()
    wire(g, [0, 0.137, -2.162], [0.536, -2.41, -1.713], 0.971, 0.04)
    g.pop()
  }
  for (let k of [-1, 1]) {
    g.push(k * 2.02, 9.472, -2.137, -k * 0.59, -half - 0.26, 0, 0.698)
    voiceHorn(g)
    g.pop()
  }
  g.cyl(0, 23.716, 0, 0.107, 3.734, lead, 27)
  for (let i = 0; i < 5; i++) {
    const r = 2.531 - i * 0.321
    g.rod([-r, 22.968 + i * 0.467, 0], [r, 22.968 + i * 0.467, 0], 0.025, milk)
  }
  g.push(0, 22.692, 0, 0, 0, 0, 1.56)
  marineLight(g, 0, 0xff2711)
  g.pop()
  g.glow(0, 23.09, -0.22, 0xff1807, 1.946, 1.686)
  g.light(0, 23.192, -0.476, 0xff2708, 3.31, 0.177)
  g.pop()
}
export function offshore46(g: Stage) {
  const y = 0.741
  deck(g, 0.86, y, 46.281, 7.358, 7.347, { m: chalk, surface: 'quay', thick: 0.526, curb: false })
  g.push(0.86, y, 46.169)
  if (!g.layoutOnly) gantry(g)
  for (let s of [-1, 1]) {
    if (s === 1) rails(g, s * 3.55, 0, 0.068, 7.063, half, 1.026, 'rail', milk)
    else {
      rails(g, -3.55, 0, -2.149, 2.612, half, 1.026, 'rail', milk)
      rails(g, -3.55, 0, 2.365, 2.456, half, 1.026, 'rail', milk)
    }
    rails(g, s * 2.738, 0, -3.469, 1.621, 0, 1.015, 'rail', milk)
    for (const d of [-1, 1]) {
      g.block(s * 2.79, d * 2.8, 0.538, 0.538, 6)
      g.push(2.785 * s, 0, 2.788 * d)
      g.cyl(0, 0.124, 0, 0.481, 0.248, chalk, 36, 0.052)
      g.cyl(0, 0.292, 0, 0.387, 0.136, lead, 43, 0.015)
      for (let i = 0; i < 8; i++) g.cyl(0.32 * sin(PI * i * 0.25), 0.384, 0.32 * cos(PI * i * 0.25), 0.04, 0.063, zinc, 6)
      g.pop()
    }
  }
  rails(g, 0, 0, 3.566, 7.098, 0, 1.08, 'rail', milk)
  g.push(0, 0, -3.202, PI)
  g.box(0, 4.657, 0, 6.107, 0.531, 0.292, lead, 0.034)
  for (let s of [-1, 1]) {
    g.beam([s * 2.73, 0.465, -0.412], [s * 2.932, 4.764, 0], 0.186, 0.189, lead, 0.019)
    g.beam([s * 2.692, 2.796, -0.168], [s * 1.753, 4.642, 0], 0.121, 0.119, lifeboat, 0.013)
    g.push(s * 2.715, 4.848, 0)
    marineLight(g, 0, 0xff7137)
    g.pop()
  }
  g.box(0, 4.661, 0.172, 3.61, 0.874, 0.097, ink, 0.037)
  g.print(0, 4.661, 0.228, 3.562, 0.85, P.offshore46, undefined, undefined, 0.378)
  floodTube(g, 0, 4.362, 0.171, 2.491, 0xffdfac, 1.146)
  g.pop()
  g.pin('bigHorn46', 0, 11.521, -3.261)
  g.pin('crown46', 0, 20.491, 0)
  relay46(g)
  g.pin('approach46', 0, 3.921, -3.619)
  g.pop()
  g.safe(0.792, y, 44.139, 0.86, 2.043, 47.619, 1.761, '送信機の前')
  g.tag('island', 0.86, 46.289, 7.366, 6.731)
}
