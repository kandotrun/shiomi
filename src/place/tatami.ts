import { M, type Mesh, type Material, decal, solid, lamp, tint } from '../graphics/mesh.ts'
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
  Z,
  smooth,
  type V3,
  type V4,
  type Color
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
import { phone, desk, deskLamp, book, cassette, mug, rack, chair, photo, stool } from './objects.js'
import { P } from './type.ts'
import { plant, bowl, cupboard, pot, shojiDoor, houseWall, curtain } from './house.js'
const back: V3 = [0, 0, -1],
  left: V3 = [-1, 0, 0]
// Eight mats facing an eight-mat room over the threshold. The night of the flood
// was seized just after the second telephone rang. No clocks ever tick together.
const plaster = M(12, [0.689, 0.732, 0.651], 1.803, 0.678)
const soot = M(14, [0.852, 0.896, 0.879], 0.945, 0.493)
const rush = M(32 + P.igusa, [0.94, 0.986, 1.047], 0.578, 0.746)
const band = M(32 + P.heri, [0.886, 0.946, 1.014], 0.389, 0.551)
const iron = M(1, 0x383332, 0.165, 0.271, 0.607)
const carmine = M(1, 0x9b3b1e, 0.288, 0.254, 0.192)
const trim = M(15, [1.189, 1.124, 0.938], 1.221, 0.257, 0.081)
const porcelain = M(1, 0xe4dcc8, 0.122, 0.218, 0.19)
const dusk = M(18, [0.728, 1.058, 1.441], 0.82, 0.653, 0, 0.518)
const cotton = M(17, [1.26, 1.185, 1.118], 0.548, 0.783)
const cottonBlue = M(17, 0x386778, 0.226, 0.756)
const rawSilk = M(17, 0xc59b78, 0.29, 0.792)
const dun = M(17, 0xaa4c41, 0.27, 0.731)
const pine = M(13, [0.912, 0.928, 0.919], 1.561, 0.502)
const skyTeal = 0xa0dfff
const inlay = M(10, 0x845a3e, 0.535, 0.258)
const shade = 0xffbe72
const ceiling = 3.021
export const doorsHeight = 0.977 * 2
const floor = 0.197
const screens = [P.fusuma0, P.fusuma1, P.fusuma2, P.fusuma3]
const sill = 5.321
export const apron = 0.94
export function matPair(g: Mesh, x: number, y: number, z: number, ry = 0, size = 0.94, age = 1) {
  g.push(x, y, z, ry).detail(35)
  g.box(0, -0.03, 0, size - 0.002, 0.054, size * 2 - 0.002, inlay, 0.014, 3)
  g.box(0, -0.027, 0, size - 0.005, 0.054, 2 * size - 0.004, tint(rush, [age, age, age]), 0.009, 3)
  for (const s of [-1, 1]) {
    let a = s * (size * 0.5 - 0.02)
    g.box(a, -0.013, 0, 0.039, 0.031, 2 * size - 0.007, band, 0.003)
    g.rod([a + s * 0.015, 0.002, -size + 0.008], [a + s * 0.015, 0.002, size - 0.008], 0.0014, bark, 5)
  }
  g.pop()
}
export function eight(g: Stage, z: number) {
  const l = apron
  g.box(0, floor - 0.143, z, 3.76, 0.166, 3.76, walnut)
  g.floor(0, z, 3.76, 3.76, floor, 'vinyl')
  // A A B C / D E B C / D E F G / H H F G
  for (const [x1, z1, ry] of [
    [-1, -1.5, half],
    [0.5, -1, 0],
    [1.5, -1, 0],
    [-1.5, 0, 0],
    [-0.5, 0, 0],
    [0.5, 1, 0],
    [1.5, 1, 0],
    [-1, 1.5, half]
  ]) {
    matPair(g, l * x1, floor, z + l * z1, ry, l, g.rng(0.79, 1.023))
  }
}
export function washPaper(g: Mesh, w: number, h: number, m: Material = dusk) {
  g.push()
  g.nocast().plane(0, h * 0.545, 0, w - 0.019, h * 0.879, m)
  g.pop()
  for (const s of [-1, 1]) {
    g.box(s * (w - 0.036) * 0.5, h * 0.5, 0, 0.036, h, 0.057, bark, 0.003)
    g.box(0, h * 0.494 + s * (h * 0.492 - 0.018), 0, w, 0.044, 0.049, walnut, 0.004)
  }
  g.box(0, 0.101, 0, w - 0.059, 0.165, 0.047, walnut, 0.004)
  for (let j = -2; j <= 2; j++) g.box(j * w * 0.165, h * 0.529, 0.023, 0.012, h * 0.861, 0.022, wood, 0.002)
  for (let j = 0; j < 10; j++) g.box(0, 0.177 + (j * (h - 0.218)) / 10, 0.027, w - 0.068, 0.016, 0.019, bark, 0.002)
}
function screenWall(g: Stage) {
  for (let s of [-1, 1]) {
    g.push(0, 0, s > 0 ? 3.378 : 7.26)
    g.push(-2.871, 0.191, 0, half)
    for (let j = 0; j < 4; j++) {
      g.push((j - 1.5) * apron, 0, (j % 2) * 0.068)
      washPaper(g, apron, 2.142, s > 0 ? dusk : { ...dusk, emit: 0.224 })
      g.pop()
    }
    g.block(0, 0, 3.854, 0.118)
    g.box(0, 2.465, 0, 3.93, 0.691, 0.151, plaster)
    for (let v of [0.016, 2.164, 2.693]) g.box(0, v, 0.065, 3.854, 0.081, 0.186, soot, 0.004)
    g.pop()
    for (let i = 0; i < 5; i++) g.box(-2.778, 0.646, i * 0.94 - 1.886, 0.176, 4.308, 0.112, soot)
    for (let i = -4; i < 5; i++) g.box(-2.358, 0.152, 0.429 * i, 1.026, 0.088, 0.427, walnut, 0.004)
    g.floor(-2.33, 0, 0.953, 3.877, 0.193, 'wood')
    g.push(2.856, 0, 0, -half)
    houseWall(g, 3.884, ceiling)
    g.box(0, 0.122, 0.461, 3.907, 0.146, 1.041, trim, 0.005)
    g.floor(0, 0.482, 3.905, 1.031, 0.195, 'wood')
    for (let a of [-1, 1]) g.box(a * 1.857, 1.517, 0.81, 0.109, ceiling, 0.131, walnut, 0.011)
    g.box(0.022, 2.662, 0.893, 3.841, 0.774, 0.091, plaster)
    g.box(0, 2.26, 0.913, 3.868, 0.099, 0.15, soot, 0.009)
    g.pop()
    g.pop()
  }
  for (let z of [1.449, sill, 9.199])
    for (let s of [-1, 1]) {
      g.box(1.864 * s, 1.501, z, 0.132, 3.02, 0.139, walnut, 0.009)
      g.block(1.864 * s, z, 0.127, 0.151)
    }
  for (let i = 0; i < 5; i++) g.box(0, 2.903, 1.429 + i * 1.942, 5.745, 0.177, 0.139, walnut, 0.009)
  for (let j = 0; j < 28; j++) g.box(0, ceiling, 0.168 + j * 0.331, 5.761, 0.062, 0.33, pine, 0.003)
  for (let j = -3; j <= 3; j++) g.box(j * 0.759, 2.953, 4.647, 0.043, 0.067, 9.26, bark, 0.007)
}
function entry(g: Stage) {
  threshold(g, -2.893, 2.893, ceiling, false, plaster, walnut)
  for (let s of [-1, 1]) {
    g.push(s * 2.86, 0, 0.724, -s * half)
    houseWall(g, 1.448, ceiling)
    g.pop()
    g.box(s * 1.379, 1.498, 0.144, 0.122, 3.031, 0.158, soot, 0.01)
    g.box(s * 2.441, 1.49, 1.469, 0.983, 2.982, 0.082, plaster)
    g.block(s * 2.413, 1.462, 1.056, 0.112)
    g.box(s * 2.442, 0.193, 1.422, 0.939, 0.112, 0.164, walnut, 0.006)
  }
  g.push(0, 0, 9.198, PI)
  houseWall(g, 5.68, ceiling)
  for (let j = -2; j <= 2; j++) {
    const x = j * 1.08
    g.push(x, 0.206, 0.032)
    g.box(0, 1.019, 0.032, 1.077, 2.038, 0.045, walnut, 0.003)
    g.plane(0, 1.038, 0.056, 0.998, 1.938, M(18, [0.95, 0.968, 1.144], 0.67, 0.73))
    g.box(0, 0.36, 0.056, 0.971, 0.597, 0.013, bark, 0.004)
    for (let i = -1; i <= 1; i++) g.box(i * 0.261, 1.274, 0.068, 0.016, 1.289, 0.038, bark, 0.004)
    for (let i = 0; i < 7; i++) g.box(0, 0.728 + i * 0.2, 0.072, 0.985, 0.018, 0.023, bark)
    g.pop()
  }
  g.pop()
  g.floor(0, 0.733, 5.713, 1.482, 0.004, 'hard')
  for (let j = -5; j <= 5; j++)
    for (let k = 0; k < 3; k++)
      g.box(
        j * 0.527,
        -0.059,
        0.253 + k * 0.462,
        0.524,
        0.121,
        0.46,
        M(20, [1.237, 1.326, 1.563], 1.14, 0.323, 0.05),
        0.008
      )
  g.box(0, 0.081, 1.364, 3.77, 0.154, 0.192, bark, 0.011).box(0, 0.176, 1.433, 3.776, 0.038, 0.137, trim, 0.006)
  g.box(0, 2.378, 1.463, 3.825, 0.112, 0.154, walnut, 0.008).box(0, 2.731, 1.472, 3.829, 0.646, 0.087, plaster)
  g.box(0, 0.137, sill, 5.72, 0.117, 0.152, trim, 0.005).floor(0, sill, 5.478, 0.135, 0.196, 'wood')
  g.box(0, 2.24, sill, 5.742, 0.134, 0.222, soot, 0.007)
  g.box(0, 2.826, sill, 5.762, 0.255, 0.112, plaster)
  for (let s of [-1, 1]) {
    g.box(s * 2.37, 1.187, sill, 1.043, 2.111, 0.079, plaster).block(s * 2.37, sill, 1.043, 0.144)
    g.box(s * 2.37, 2.499, sill, 0.936, 0.396, 0.052, plaster)
  }
  // Openwork transom with crossing bent strips.
  g.push(0, 2.503, sill)
  for (let i = -23; i <= 23; i++) {
    const x = i * 0.077
    g.push(x, 0, 0, 0, 0, 0.461)
    g.box(0, 0, 0, 0.014, 0.451, 0.036, walnut, 0.003).pop()
    if (i % 2 === 0) g.push(x, 0, 0, 0, 0, -0.461).box(0, 0, 0, 0.014, 0.445, 0.032, walnut, 0.002).pop()
  }
  g.pop()
}

function leaf(g: Mesh, n: number) {
  const w = apron,
    h = doorsHeight
  g.box(0, 0, 0, w, h + 0.024, 0.048, soot, 0.006)
  g.print(0, 0, 0.0256, w - 0.026, h - 0.024, screens[n])
  for (const s of [-1, 1]) {
    g.box((s * (w - 0.014)) / 2, 0, 0, 0.017, h + 0.024, 0.053, soot, 0.003)
    g.box(0, (s * (h + 0.006)) / 2, 0, w, 0.022, 0.056, bakelite, 0.003)
  }
  g.push(0, 0, -0.025, PI)
  g.plane(0, 0, 0.002, w - 0.028, h - 0.029, paper)
  g.pop()
  for (const s of [-1, 1]) {
    g.push(n % 2 ? 0.383 : -0.383, -0.207, s * 0.025, 0, s * half)
    g.cyl(0, 0, 0, 0.042, 0.007, iron, 32, 0.002)
    g.ring(0, 0.001, 0, 0.039, 0.003, brass, 36, 7)
    g.ring(0, 0.0035, 0, 0.026, 0.004, iron, 36)
    g.cyl(0, 0.0036, 0, 0.022, 0.002, bakelite, 32)
    g.pop()
  }
}
function cabinet(g: Stage, x: number, y: number, z: number, angle: number, w: number, h: number, d: number, n = 4) {
  g.push(x, y, z, angle)
  g.block(0, 0, w + 0.032, d + 0.068, h)
  g.box(0, h * 0.5, 0, w, h, d, soot, 0.018)
  g.box(0, h - 0.018, 0.003, w + 0.042, 0.034, d + 0.043, trim, 0.007)
  for (let j = 0; j < n; j++) {
    const rh = (h - 0.082) / n
    g.push(0, 0.042 + rh * (j + 0.5), d * 0.5 + 0.008)
    g.box(0, 0, 0, w - 0.036, rh - 0.006, 0.037, pine, 0.004)
    for (let s of [-1, 1]) {
      g.push(s * w * 0.27, 0, 0.017, 0, half)
      for (let r of [-1, 1]) {
        g.cyl(r * 0.043, 0.003, 0, 0.021, 0.006, brass, 24, 0.002)
        g.cyl(r * 0.043, 0.012, 0, 0.01, 0.019, iron, 16, 0.003)
      }
      g.tube(
        [
          [-0.043, 0.019, 0],
          [-0.036, 0.023, 0.026],
          [0.037, 0.023, 0.026],
          [0.043, 0.019, 0]
        ],
        0.005,
        iron,
        9
      )
      g.pop()
    }
    g.box(0, 0.006, 0.018, 0.024, 0.044, 0.011, iron, 0.004)
    g.pop()
  }
  g.pop()
}
function cushion(
  g: Mesh,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  mat: Material,
  ry = 0,
  pattern = false
) {
  g.push(x, y, z, ry)
  const sample = (u: number, v: number): V3 => {
    const a = (u - 0.5) * 2,
      b = (v - 0.5) * 2
    const k = Math.sqrt(max(0, (1 - a * a) * (1 - b * b)))
    const r = sin(a * 12 + b * 18 + 0.29 * sin(a * 17))
    const m = sin(16 * k + sin(a * 6) * 2) * sin(b * 8.03 - a * 11 + 1)
    const ph = Math.exp(-17 * (a * a + b * b))
    return [
      0.5 * w * a * (1 - 0.043 * (1 - b * b)),
      h * (0.199 + 0.94 * k - 0.326 * ph - 0.067 * m + 0.035 * r),
      d * b * 0.5 * (1 - 0.039 * (1 - a * a))
    ]
  }
  g.box(0, h * 0.123, 0, w * 0.982, h * 0.245, d * 0.978, mat, h * 0.117, 3)
  g.grid(38, 42, w, d, mat, (u, v) => {
    const p = sample(u, v)
    const n = norm(cross(sub(sample(u, v + 0.001), sample(u, v - 0.001)), sub(sample(u + 0.001, v), sample(u - 0.001, v))))
    return [...p, ...n, pattern ? u : u * w, pattern ? v : v * d]
  })
  for (let j = 0; j < 4; j++) {
    const p: V3[] = []
    for (let k = 0; k <= 18; k++) p.push(j < 2 ? sample(k / 18, j) : sample(j - 2, k / 18))
    g.tube(p, 0.0032, rawSilk, 6)
  }
  g.pop()
}
function pendant(g: Stage, x: number, z: number, on = true) {
  const y = 2.274
  g.push(x, y, z).detail(64)
  g.rod([0, ceiling - y, 0], [0, 0.236, 0], 0.0064, bakelite)
  g.cyl(0, 0.26, 0, 0.062, 0.07, walnut, 36, 0.011)
  g.push().nocast()
  const shade = M(18, on ? [1.51, 1.049, 0.658] : [0.749, 0.859, 0.881], 0.607, 0.413, 0.073, on ? 2.211 : 0.034)
  g.lathe(
    0,
    0,
    0,
    [
      [0.092, 0.231],
      [0.173, 0.214],
      [0.261, 0.173],
      [0.315, 0.11],
      [0.359, 0.022],
      [0.364, -0.088],
      [0.339, -0.117]
    ],
    shade,
    72
  )
  g.ball(0, -0.013, 0, 0.062, 0.089, 0.062, lamp(0xffd096, on ? 9 : 0.1), 32, 16)
  for (let j = 0; j < 12; j++) {
    const a = (j * TAU) / 12
    g.push(0, 0, 0, a)
    g.tube(
      [
        [0, 0.236, 0.089],
        [0, 0.219, 0.173],
        [0, 0.178, 0.263],
        [0, 0.111, 0.319],
        [0, 0.022, 0.363],
        [0, -0.089, 0.369],
        [0, -0.118, 0.342]
      ],
      0.0045,
      bark,
      7
    )
    g.pop()
  }
  g.ring(0, 0.235, 0, 0.098, 0.009, walnut, 60)
  g.ring(0, 0.024, 0, 0.363, 0.0047, brass, 84)
  g.ring(0, -0.111, 0, 0.354, 0.011, walnut, 88)
  g.rod([0.231, 0.019, 0.065], [0.231, -0.529, 0.065], 0.0018, cloth, 6)
  g.lathe(
    0.231,
    -0.521,
    0.065,
    [
      [0.003, 0.01],
      [0.007, 0.009],
      [0.011, -0.008],
      [0.008, -0.036],
      [0.001, -0.041]
    ],
    ivory,
    16
  )
  g.pop()
  if (on) {
    g.light(0, -0.064, 0, 0xffc781, 1.436, [0.24, 0.138, 0.24], 1.173)
    g.light(0, -0.166, 0, 0xffd3a8, 0.464, 0.214, 0.51)
    g.shaft([0, -0.059, 0], [-0.181, -2.052, 0.264], 0.274, 1.26, 0xffbc6d, 0.026)
    g.glow(0, -0.121, 0, 0xffc070, 0.418, 0.144)
  }
  g.pop()
}
export function geta(g: Mesh, m: Material = red, deck = trim) {
  g.push().detail(62)
  for (const y of [0.018, 0.035])
    g.lathe(
      0,
      y,
      0,
      [
        [0.028, -0.008],
        [0.041, -0.006],
        [0.042, 0.003],
        [0.038, 0.01],
        [0, 0.01]
      ],
      deck,
      24
    )
  g.box(0, 0.032, 0.087, 0.084, 0.029, 0.173, deck, 0.013, 4)
  g.cyl(0, 0.033, 0.167, 0.042, 0.027, deck, 30, 0.01)
  for (let s of [-1, 1])
    g.tube(
      [
        [s * 0.038, 0.044, 0.065],
        [s * 0.03, 0.071, 0.113],
        [s * 0.011, 0.076, 0.14],
        [0, 0.061, 0.146],
        [0, 0.046, 0.146]
      ],
      0.0078,
      m,
      9
    )
  g.pop()
}
function ceremony(g: Stage) {
  cabinet(g, -2.062, 0.01, 0.391, 0.045, 1.09, 0.965, 0.489, 4)
  g.push(-2.071, 0.976, 0.399, -0.019)
  phone(g)
  g.item('phone', 0, 0.19, 0, 0.226, 2.44)
  plant(g, -0.344, 0.009, -0.018, 0.073, 19, 2)
  book(g, 0.31, 0.007, 0.018, 0.22, 0.032, 0.27, rawSilk, 0.259)
  g.item('register', 0.311, 0.044, 0.007, 0.117, 2.238)
  g.pop()
  g.push(1.918, 0.0, 0.898, -0.633)
  g.cyl(0, 0.256, 0, 0.177, 0.498, bark, 32, 0.014)
  g.cyl(0, 0.507, 0, 0.168, 0.012, ink)
  for (let j = 0; j < 4; j++) {
    g.push(sin(j * 2.399) * 0.071, 0.119, cos(j * 2.399) * 0.083, j * 2.4, 0.237)
    const m = [marine, red, coal, blue][j]
    g.lathe(
      0,
      0,
      0,
      [
        [0.021, 0.199],
        [0.071, 0.639],
        [0.023, 0.732]
      ],
      m
    )
    g.cyl(0, 0.63, 0, 0.081, 0.031, m)
    g.tube(
      [
        [0, 0.692, 0],
        [0, 0.804, 0],
        [0, 0.843, 0.029],
        [0, 0.846, 0.072],
        [0, 0.812, 0.099],
        [0, 0.78, 0.089]
      ],
      0.011,
      wood,
      10
    )
    g.pop()
  }
  g.item('umber', 0.02, 0.753, 0.021, 0.275, 2.498)
  g.block(0, 0, 0.416, 0.426, 1.12)
  g.pop()
  for (const i of [-1, 1]) {
    g.actor(i > 0 ? 'sandalL' : 'sandalR', 'fathersShoes', 0.79 + i * 0.137, 0.004, 1.035)
    g.push(-0.783 + 0.062 * i, 0.004, 0.933, 0.201 * i)
    geta(g)
    g.pop()
  }
  g.item('shoes', 0.768, 0.089, 1.124, 0.355, 2.336)
  g.item('smallShoe', -0.786, 0.08, 0.998, 0.202, 2.227)
  g.light(-1.817, 1.954, 0.987, shade, 0.361, 0.124, 1.47)
  g.light(0.575, 1.632, 0.811, 0x799eca, 0.244, 0.421, 0.726)
}

function tea(g: Stage) {
  g.push(0.977, floor, 3.093, 0.236)
  g.block(0, 0, 1.182, 1.02, 0.389)
  for (let s of [-1, 1])
    for (let j of [-1, 1]) {
      g.push(s * 0.297, 0, j * 0.293)
      g.lathe(
        0,
        0,
        0,
        [
          [0.031, 0],
          [0.036, 0.022],
          [0.029, 0.081],
          [0.028, 0.21],
          [0.038, 0.264],
          [0.035, 0.318]
        ],
        walnut
      )
      g.pop()
    }
  g.lathe(
    0,
    0,
    0,
    [
      [0.276, 0.284],
      [0.515, 0.289],
      [0.569, 0.303],
      [0.588, 0.317],
      [0.593, 0.337],
      [0.588, 0.345],
      [0.582, 0.35],
      [0.563, 0.355],
      [0, 0.355]
    ],
    trim,
    94
  )
  g.ring(0, 0.316, 0, 0.588, 0.004, brass, 85)
  g.push(0.194, 0.356, -0.108)
  g.lathe(
    0,
    0,
    0,
    [
      [0.044, 0],
      [0.081, 0.011],
      [0.096, 0.046],
      [0.089, 0.096],
      [0.061, 0.115],
      [0.058, 0.112],
      [0, 0.112]
    ],
    porcelain,
    36
  )
  g.lathe(
    0,
    0,
    0,
    [
      [0.061, 0.114],
      [0.041, 0.127],
      [0.015, 0.129],
      [0.017, 0.14],
      [0.014, 0.149],
      [0, 0.151]
    ],
    green,
    30
  )
  g.tube(
    [
      [0.044, 0.03, 0.043, 0.032],
      [0.073, 0.057, 0.074, 0.025],
      [0.114, 0.096, 0.104, 0.017],
      [0.127, 0.109, 0.109, 0.016]
    ],
    0.018,
    porcelain,
    19
  )
  g.tube(
    [
      [-0.068, 0.066, 0, 0.032],
      [-0.208, 0.091, 0, 0.017]
    ],
    0.033,
    walnut,
    23
  )
  g.pop()
  for (let s of [-1, 1]) {
    const x = -0.161 + 0.063 * s,
      z = 0.291 * s
    g.cyl(x, 0.362, z, 0.072, 0.012, carmine, 38, 0.004)
    bowl(g, x, 0.368, z, 0.058, porcelain, true)
  }
  photo(g, -0.278, 0.359, 0.042, P.phonePair, 0.629, 0.171)
  photo(g, -0.14, 0.364, -0.06, P.palm, -0.13, 0.136)
  g.item('hands', -0.221, 0.387, 0.047, 0.171, 2.225)
  mug(g, 0.26, 0.36, 0.258, 0.043, blue)
  g.item('tea', 0.196, 0.417, -0.148, 0.133, 1.899)
  g.pop()
  cushion(g, 1.09, floor, 2.137, 0.572, 0.552, 0.089, cottonBlue, 0.317)
  cushion(g, 0.91, floor, 4.081, 0.57, 0.526, 0.077, rawSilk, -0.216)
  cushion(g, 0.124, floor, 2.7, 0.524, 0.506, 0.067, dun, -0.043)
}
function mosquito(g: Mesh) {
  g.push().detail(73)
  g.lathe(
    0,
    0,
    0,
    [
      [0, 0],
      [0.081, 0],
      [0.089, 0.003],
      [0.099, 0.01],
      [0.099, 0.022],
      [0.091, 0.024],
      [0.087, 0.014],
      [0.032, 0.005],
      [0, 0.009]
    ],
    gun,
    52
  )
  let list: V3[] = []
  for (let n = 0; n <= 90; n++) {
    const a = n * 0.327,
      r = 0.011 + (0.069 * n) / 90
    list.push([r * sin(a), 0.025, r * cos(a)])
  }
  g.tube(list, 0.0037, green, 6)
  g.ball(...list[90], 0.0041, 0.0042, 0.0041, lamp(0xff4214, 4.27), 9)
  g.pop()
}
function bedcover(g: Mesh, child: boolean) {
  const dye = child
    ? M(32 + P.asanoha, [1.07, 1.18, 1.046], 0.451, 0.778, 0, 0, 16)
    : M(17, 0xbe8063, 0.407, 0.811, 0, 0, 17)
  const sample = (u: number, v: number): V3 => {
    let x = (u - 0.5) * 1.299,
      z = 1.662 * v - 1.091 + 0.037 * sin(u * 8.491) + 0.051 * x
    let a = 1 - (2 * u - 1) ** 2,
      b = 1 - (2 * v - 1) ** 2
    const airy = Math.sqrt(max(0, a * b))
    let base = 0.082 + 0.089 * Math.sqrt(max(0, a)) + 0.026 * sin(16 * x + 3 * z) + 0.023 * sin(14 * z - 7 * x)
    const arch = Math.exp(-15 * (x - 0.051) ** 2 - 2.6 * (z - 0.293) ** 2)
    const folds =
      0.019 * sin(18 * x - 8 * z + 1.09 * sin(6 * z)) + 0.018 * sin(13 * z + sin(x * 12)) + 0.007 * cos(28 * z + 14 * x)
    const up = (child ? 0.233 : 0.062) * arch
    let y = base + 0.031 + up + folds + airy * 0.119 - 0.023 * cos(10 * x)
    if (v > 0.874) y += 0.041 * smooth(0.874, 0.904, v) * smooth(1, 0.929, v)
    return [x - 0.018 * sin(4 * z + u), y, z]
  }
  for (const [start, end] of [
    [0, 0.87],
    [0.87, 1]
  ]) {
    g.grid(59, start ? 18 : 65, 1.299, 1.66 * (end - start), start ? cotton : dye, (u, v) => {
      const t = start + (end - start) * v
      const p = sample(u, t)
      const normal = norm(
        cross(sub(sample(u, t + 0.001), sample(u, t - 0.001)), sub(sample(u + 0.001, t), sample(u - 0.001, t)))
      )
      return [...p, ...normal, u * 1.299, t * 1.662]
    })
  }
  for (let j = 0; j < 4; j++) {
    const edge = (t: number) => (j < 2 ? sample(j, t) : sample(t, j - 2))
    const pts = Array.from({ length: 52 }, (_, n) => edge(n / 51))
    g.tube(pts, 0.0051, cotton, 6)
    g.grid(51, 6, 1.43, 0.139, dye, (u, v, i) => {
      let [x, y, z] = pts[i]
      const dx = j < 2 ? 2 * j - 1 : 0,
        dz = j >= 2 ? 2 * (j - 2) - 1 : 0
      return [
        x + dx * 0.024 * sin(v * PI),
        y * (1 - v) + 0.031 * v,
        z + dz * 0.028 * sin(v * PI),
        dx,
        0,
        dz,
        u * 1.47,
        v * 0.167
      ]
    })
  }
}
function futon(g: Stage) {
  for (const s of [-1, 1]) {
    const child = s === -1
    g.push(s * 0.78, floor, 7.724, s * 0.039)
    cushion(g, 0, 0, 0, 1.291, 2.173, 0.094, cotton)
    cushion(g, 0, 0.092, 0.721, 0.589, 0.342, 0.125, child ? cotton : rawSilk, -s * 0.073)
    bedcover(g, child)
    if (child) {
      g.item('fever', 0, 0.26, 0.643, 0.398, 2.427)
      g.actor('longPhone', 'receiver', 0.009, 0.288, 0.725, 0.217, 0.037, 0.013)
      g.tube(
        [
          [0.133, 0.251, 0.698],
          [0.179, 0.251, 0.688],
          [0.218, 0.228, 0.656],
          [0.27, 0.196, 0.634],
          [0.308, 0.131, 0.645],
          [0.348, 0.103, 0.669],
          [0.422, 0.083, 0.744],
          [0.526, 0.073, 0.771],
          [0.576, 0.067, 0.822],
          [0.607, 0.061, 0.835],
          [0.637, 0.044, 0.841],
          [0.653, 0.027, 0.84],
          [0.707, 0.014, 0.823],
          [0.796, 0.008, 0.372],
          [0.845, 0.012, -0.479],
          [0.887, 0.015, -1.448],
          [1.145, 0.017, -1.632],
          [2.436, 0.019, -1.436],
          [2.856, 0.09, -1.391],
          [3.136, 0.232, -1.299],
          [3.258, 0.717, -1.318]
        ],
        0.0048,
        bakelite,
        8
      )
    } else {
      g.item('crease', 0, 0.17, 0.699, 0.308, 2.222)
      g.pin('pocket', 0, 0.251, 0.607)
      photo(g, 0.033, 0.127, 0.554, P.cyclePath, -0.267, 0.133)
    }
    g.pop()
  }
  g.push(2.771, floor, 6.498, -half)
  cabinet(g, 0.0, 0, 0.255, 0, 1.263, 0.605, 0.435, 4)
  g.push(-0.077, 0.611, 0.218, -0.151)
  phone(g, null)
  g.item('bedPhone', 0, 0.191, 0, 0.217, 2.64)
  g.pin('receiver', 0.02, 0.184, 0.019)
  g.pop()
  book(g, 0.327, 0.611, 0.248, 0.22, 0.024, 0.26, dun, 0.202)
  g.item('booklet', 0.324, 0.668, 0.221, 0.166, 2.49)
  g.light(0.176, 1.192, 0.543, 0xff854a, 0.211, 0.117, 0.94)
  g.pop()
  g.push(-2.249, floor, 6.77)
  mosquito(g)
  g.item('summerSmell', 0, 0.021, 0, 0.131, 2.37)
  g.pop()
  g.push(2.775, floor, 8.168, -half)
  cabinet(g, 0, 0, 0.191, 0.0, 1.243, 1.189, 0.514)
  g.push(-0.311, 1.202, 0.218, 0.391)
  g.box(0, 0.151, 0, 0.361, 0.284, 0.024, soot, 0.006).box(0, 0.151, 0.009, 0.342, 0.267, 0.016, ivory)
  g.print(0, 0.15, 0.019, 0.313, 0.235, P.palm)
  g.item('dress', 0, 0.173, 0.008, 0.184, 2.167)
  g.pop()
  plant(g, 0.254, 1.202, 0.29, 0.086, 21)
  g.pop()
  g.push(-2.26, 1.311, 9.043, PI)
  g.plane(0, 0, 0, 0.637, 1.083, paper)
  g.print(0, 0.275, 0.004, 0.59, 0.427, P.lastPier)
  g.item('window', 0, 0.279, 0.005, 0.193, 2.06)
  g.pop()
  g.light(-0.79, 0.985, 8.462, 0x8bd2ec, 0.073, 0.334, 1.231)
  g.light(-1.609, 1.786, 8.258, skyTeal, 0.56, [0.457, 0.59, 0.61], 0.88)
  g.light(0.791, 1.36, 7.346, 0x8291bc, 0.134, 0.196, 0.695)
  g.light(2.212, 1.966, 8.121, 0xec9453, 0.116, 0.192, 0.52)
  g.shaft([-2.586, 1.813, 8.457], [-0.396, 0.21, 8.168], 0.488, 0.761, 0x90c7e9, 0.111)
}
function alcove(g: Stage) {
  g.push(2.791, floor, 3.516, -half)
  g.box(0, 0.042, 0.382, 3.524, 0.069, 0.804, walnut, 0.009)
  g.block(0, 0.421, 3.521, 0.796, 0.571)
  cabinet(g, -1.003, 0.076, 0.259, 0, 1.186, 1.413, 0.488)
  plant(g, -1.16, 1.494, 0.29, 0.092, 19)
  g.push(-0.716, 1.501, 0.391, 0.12)
  g.box(0, 0.118, 0, 0.29, 0.234, 0.036, walnut, 0.003)
  g.print(0, 0.119, 0.02, 0.27, 0.204, P.father)
  g.pop()
  g.box(0.024, 0.939, 0.317, 0.189, 2.14, 0.69, pine, 0.013)
  for (let s of [-1, 1]) g.box(0.978, 0.178 + s * 0.065, 0.521, 1.695, 0.022, 0.456, trim, 0.004)
  g.plane(0.936, 1.142, 0.113, 0.658, 1.648, inlay)
  g.plane(0.936, 1.144, 0.119, 0.603, 1.561, paper)
  g.print(0.936, 1.174, 0.124, 0.526, 1.095, P.fusuma0)
  for (const s of [-1, 1]) g.rod([0.564, 1.144 + 0.811 * s, 0.12], [1.318, 1.144 + 0.811 * s, 0.12], 0.013, walnut, 16)
  g.push(0.965, 0.201, 0.596)
  g.cyl(0, 0.035, 0, 0.189, 0.058, soot, 44, 0.007)
  g.lathe(
    0,
    0,
    0,
    [
      [0.081, 0.061],
      [0.124, 0.071],
      [0.148, 0.143],
      [0.142, 0.204],
      [0.098, 0.31],
      [0.073, 0.361],
      [0.086, 0.412],
      [0.078, 0.419],
      [0.069, 0.418],
      [0.045, 0.367]
    ],
    M(1, 0x496c74, 0.358, 0.22, 0.14),
    46
  )
  for (let i = 0; i < 22; i++)
    g.push(0, 0, 0, 2.412 * i, -0.46 + 0.363 * cos(i * 0.773))
      .tube(
        [
          [0, 0.362, 0],
          [0.061, 0.478, 0],
          [0.094, 0.721 + 0.048 * cos(i * 2), 0.024],
          [0.142, 0.848 + 0.146 * sin(i * 1.241), 0.087]
        ],
        0.0035,
        bark,
        6
      )
      .ball(0.142, 0.848 + 0.146 * sin(i * 1.241), 0.087, 0.014, 0.027, 0.036, i % 3 ? fire : carmine, 10)
      .pop()
  g.pop()
  g.item('shrine', 0.931, 0.591, 0.62, 0.238, 2.416)
  g.light(0.83, 1.724, 0.663, shade, 0.179, 0.14, 0.77)
  g.pop()
  g.push(-2.159, floor, 2.338, -0.012)
  cabinet(g, 0, 0, 0, 0.045, 0.844, 0.48, 0.444, 3)
  book(g, 0.17, 0.487, 0.001, 0.221, 0.023, 0.258, rawSilk, 0.112)
  photo(g, 0.18, 0.514, -0.007, P.fairPair, -0.149, 0.152)
  g.item('invitation', 0.171, 0.526, 0, 0.161, 2.242)
  deskLamp(g, -0.193, 0.5, 0.028, 0.389)
  g.light(-0.153, 0.779, 0.077, shade, 0.179, 0.131, 0.733)
  g.pop()
  g.push(-2.341, floor, 4.35)
  plant(g, 0, 0, 0, 0.156, 29, 0)
  g.pop()
}
export const memoryParts = {
  fathersShoes: (g: Mesh) => geta(g, ink, walnut),
  paperLeft: (g: Mesh) => leaf(g, 1),
  paperRight: (g: Mesh) => leaf(g, 2)
}
export function familyRoom(g: Stage) {
  entry(g)
  screenWall(g)
  eight(g, 3.378)
  eight(g, 7.26)
  ceremony(g)
  pendant(g, 0.171, 3.347)
  pendant(g, -0.106, 7.289, false)
  tea(g)
  alcove(g)
  futon(g)
  for (let n = 0; n < 4; n++) {
    const x = (1.5 - n) * apron,
      y = 1.186,
      z = sill + (n === 1 || n === 2 ? -0.039 : 0.031)
    if (n === 0 || n === 3) {
      g.push(x, y, z, PI)
      leaf(g, n)
      g.pop().block(x, z, 0.944, 0.077)
    } else {
      g.actor('panel' + n, n === 1 ? 'paperLeft' : 'paperRight', x, y, z, PI)
    }
  }
  g.phase('!unlatched', '', [0, 0.171, sill], 0, (p) => p.block(0, 0, 1.929, 0.106, 2.02))
  g.push(0, 0, sill)
  g.item('shoal', 0, 1.011, -0.084, 0.426, 2.453)
  g.item('whiteBird', -1.447, 0.699, -0.01, 0.353, 2.374)
  g.item('branch', 1.427, 0.735, -0.01, 0.321, 2.374)
  g.pin('gap', -0.25, 0.962, 0.85)
  g.pop()
  g.light(-2.18, 1.876, 3.958, 0x83bce2, 0.792, [0.361, 0.662, 0.682], 0.982)
  g.shaft([-2.713, 1.691, 4.578], [0.35, 0.247, 3.792], 0.23, 0.883, skyTeal, 0.121)
  g.light(-0.257, 1.289, 4.393, 0xffb870, 0.348, 0.361, 0.597)
  g.safe(0, 0.004, 0.718, 0.32, 0.541, 2.271, 0.483, '玄関')
  g.safe(-0.976, floor, 3.331, 0, 1.127, sill, 0.743, '座敷')
  g.safe(0.077, floor, 6.018, -0.681, 0.458, 8.088, 0.591, '奥の間')
  g.pin('start', 0.0, 1.574, 0.582)
  g.pin('painting', 0, 1.142, sill)
}
