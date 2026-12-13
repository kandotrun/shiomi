import { M, type Mesh, type Material } from '../graphics/mesh.ts'
import type { Stage } from './stage.ts'
import { PI, half, TAU, sin, cos, min, max, abs, sqrt, type Color } from '../core/math.ts'

// Enamel, yellowed insulating resin, a tarnished aluminium ferrule and a folded shade.
const enamel = M(2, [0.893, 1.051, 1.017], 0.92, 0.319, 0.348)
const lacquer = M(3, [0.559, 0.653, 0.714], 0.611, 0.37, 0.691)
const rubber = M(8, 0x242626, 0.24, 0.267, 0.029)
const porcelain = M(1, 0xe6d9bb, 0.341, 0.266, 0.076)
const brass = M(1, 0xdfb77c, 0.237, 0.261, 0.711)
const slot = M(0, 0x272120, 0.19, 0.421)
const copper = M(4, 0xb78561, 0.231, 0.39, 0.472)
const rim = M(1, [1.38, 1.319, 1.23], 0.369, 0.231, 0.722)
const reflector = M(3, [1.276, 1.233, 1.214], 0.94, 0.297, 0.596, 0.218, 21)
const cap = M(5, [0.629, 0.756, 0.819], 0.78, 0.389, 0.564)
// Recessed exterior glazing. Keep a dark back and a thin rolled stop at the sash.
export function sashLight(
  g: Mesh,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  mat: Material,
  pane: number
) {
  g.push(x, y, z)
  g.box(0, 0, -0.001, w, h, d, lacquer, 0.004)
  const film = { ...mat, tile: 1, fx: 23 }
  g.grid(1, 1, w, h, film, (u, v) => [(u - 0.5) * w, (v - 0.5) * h, d * 0.5, 0, 0, 1, u + 2 * pane, v])
  g.pop()
}

function screw(g: Mesh, x: number, y: number, z: number, r = 0.008, angle = 0) {
  g.push(x, y, z, 0, half)
  g.cyl(0, 0, 0, r, 0.0031, brass, 20, 0.0011, 2)
  g.push(0, 0.00186, 0, angle)
  g.box(0, 0, 0, r * 1.47, 0.0008, r * 0.223, slot)
  g.pop().pop()
}

// The luminous section is geometrically round all the way to the lip.
// Local UV tracks distance along the tube and around its circumference.
function phosphor(g: Mesh, length: number, r: number, color: Color, power: number) {
  const white = M(-1, color, 1, 0.216, 0.027, power, 19)
  g.push().nocast()
  g.grid(8, 48, length, TAU * r, white, (u, v) => {
    const a = v * TAU
    return [length * (u - 0.5), r * cos(a), r * sin(a), 0, cos(a), sin(a), u, v]
  })
  g.pop()
}
function terminal(g: Mesh, x: number, y: number, z: number, k: number, r: number) {
  g.push(x, y, z, 0, 0, -k * half).detail(45)
  g.cyl(0, 0.001, 0, r * 1.088, 0.026, rim, 42, 0.0034)
  g.ring(0, -0.011, 0, r * 1.014, 0.00176, copper, 38, 5)
  g.cyl(0, 0.017, 0, r * 1.033, 0.0092, rubber, 38, 0.0021)
  g.cyl(0, 0.029, 0, r * 1.483, 0.026, porcelain, 44, 0.0064)
  for (let j = 0; j < 3; j++) g.ring(0, 0.021 + 0.0064 * j, 0, r * 1.45, 0.0019, enamel, 37, 5)
  g.cyl(0, 0.045, 0, r * 1.513, 0.017, rubber, 41, 0.004)
  g.cyl(0, 0.061, 0, r * 1.823, 0.021, cap, 46, 0.007)
  g.cyl(0, 0.075, 0, r * 1.334, 0.012, rim, 38, 0.004)
  g.cyl(0, 0.086, 0, 0.013, 0.013, brass, 6, 0.0012)
  g.cyl(0, 0.094, 0, 0.0066, 0.011, slot, 18, 0.0016)
  g.pop()
  g.box(x + k * 0.058, y + 0.038, z, 0.044, 0.083, 0.079, lacquer, 0.016, 3)
  screw(g, x + k * 0.059, y + 0.029, z + 0.042, 0.0077, k * 1.34)
}
function reflectorWing(g: Mesh, length: number, reach: number) {
  // Two skins, rolled edges and a shallow curved trough.
  const arc = 1.024,
    R = reach / sin(arc)
  for (const k of [-1, 1]) {
    g.grid(2, 26, length, 2 * reach, k === 1 ? reflector : enamel, (u, v) => {
      const a = (v * 2 - 1) * arc * k
      const r = R - 0.002 * (k - 1)
      return [length * (u - 0.5), r * cos(a) - R, r * sin(a), 0, -k * cos(a), -k * sin(a), u * length, a * R]
    })
    g.rod(
      [-length * 0.5, R * (cos(arc) - 1), k * reach],
      [length * 0.5, R * (cos(arc) - 1), k * reach],
      0.0056,
      lacquer,
      16
    )
  }
}
export function floodTube(
  g: Stage,
  x: number,
  y: number,
  z: number,
  length: number,
  color: Color,
  power: number,
  width = 0.096,
  throwScale = 1
) {
  const w = length + 0.16,
    r = 0.0245
  g.push(x, y, z).detail(45)
  g.box(0, -0.012, 0, w, 0.046, 0.106, cap, 0.014, 3)
  reflectorWing(g, w, width)
  for (const k of [-1, 1]) {
    g.box(k * (w * 0.5 - 0.163), -0.011, 0, 0.152, 0.041, width * 1.761, rubber, 0.016, 3)
    g.box(k * (w * 0.5 - 0.163), -0.025, 0, 0.115, 0.024, width * 1.65, brass, 0.009, 3)
    terminal(g, k * length * 0.5, -0.081, 0.014, k, r)
    const tab = k * (length * 0.5 - 0.089)
    // Spring straps sit off the glass and cast a thin crescent on the reflector.
    const path: [number, number, number][] = []
    for (let j = 0; j <= 20; j++) {
      const a = (PI * j) / 20
      path.push([tab, -0.045 - 0.085 * sin(a), 0.014 + 0.061 * cos(a)])
    }
    g.tube(path, 0.0036, brass, 10)
    for (const s of [-1, 1]) g.box(tab, -0.027, s * 0.06 + 0.014, 0.023, 0.05, 0.009, lacquer, 0.004)
    g.glow(length * 0.307 * k, -0.082, 0.025, color, 0.414, 0.038)
  }
  g.push(0, -0.081, 0.014)
  phosphor(g, length, r, color, power)
  g.pop()
  g.tube(
    [
      [w * 0.5, -0.017, 0],
      [w * 0.5 + 0.028, -0.017, 0],
      [w * 0.5 + 0.053, -0.015, 0],
      [w * 0.5 + 0.069, 0.001, 0],
      [w * 0.5 + 0.071, 0.057, 0]
    ],
    0.009,
    rubber,
    14
  )
  g.push(w * 0.5 + 0.006, -0.016, 0.0, 0, 0, half)
  g.cyl(0, 0, 0, 0.018, 0.024, brass, 6, 0.004)
  g.pop()
  g.light(0, -0.169, 0.029, color, 1.72*throwScale, [length * 0.456, 0.026, 0.062], 1.017)
  for (const k of [-1, 1]) {
    g.light(k * length * 0.447, -0.102, 0.087, color, 0.286*throwScale, [0.086, 0.036, 0.07], 0.341)
  }
  g.pop()
}

// A compact lamp for the rest of the service corridors, using the same glass.
export function batten(g: Stage, w: number, color: Color, power: number) {
  const r = min(0.023, w * 0.029)
  g.box(0, 0, 0, w + 0.171, 0.074, 0.245, cap, 0.021)
  g.push(0, -0.027, 0)
  reflectorWing(g, w + 0.123, 0.123)
  g.pop()
  for (const s of [-1, 1]) {
    g.box(s * (w / 2 + 0.033), -0.045, 0, 0.056, 0.13, 0.219, enamel, 0.017, 2)
    for (const a of [-1, 1]) {
      g.push(s * (w * 0.5 + 0.02), -0.088, a * 0.049, 0, 0, half)
      g.cyl(0, 0, 0, r * 1.391, 0.056, porcelain, 22, 0.0051)
      g.cyl(0, -s * 0.028, 0, r * 1.173, 0.017, rim, 18, 0.0021)
      g.pop()
    }
  }
  for (const k of [-1, 1]) {
    g.push(0, -0.088, k * 0.049)
    phosphor(g, w, r, color, power > 0 ? 3.61 : 0)
    g.pop()
  }
}

export function signal(g: Stage, x: number, y: number, z: number, r: number, color: Color, power: number) {
  // Glass dome, the annular channel of its Fresnel lens, and a cast bronze carrier.
  g.push(x, y, z).detail(49)
  for (const k of [-1, 1]) {
    const p = k * r * 1.46
    screw(g, p, 0, 0.015, 0.0071, k * 0.741)
  }
  g.push(0, 0, 0, 0, half)
  g.cyl(0, -0.009, 0, r * 1.913, 0.044, lacquer, 44, 0.014)
  g.cyl(0, 0.016, 0, r * 1.609, 0.018, rubber, 47, 0.005)
  g.cyl(0, 0.029, 0, r * 1.54, 0.021, brass, 59, 0.005)
  g.ring(0, 0.043, 0, r * 1.31, 0.0077, rim, 54, 8)
  g.cyl(0, 0.044, 0, r * 1.21, 0.014, slot, 43, 0.004)
  const lens = M(-1, color, 1, 0.171, 0.069, power, 20)
  g.push().nocast()
  g.grid(58, 19, TAU * r, r * 1.6, lens, (u, v) => {
    const a = u * TAU,
      t = v * half,
      w = r * 1.161 * cos(t)
    return [
      sin(a) * w,
      0.049 + r * 0.765 * sin(t),
      cos(a) * w,
      0.768 * sin(a) * cos(t),
      sin(t),
      0.768 * cos(a) * cos(t),
      u,
      v
    ]
  })
  g.pop()
  for (let j = 0; j < 6; j++) {
    const a = (TAU * j) / 6 + 0.177
    g.cyl(r * 1.413 * sin(a), 0.047, r * 1.413 * cos(a), 0.005, 0.01, copper, 6, 0.0007)
  }
  g.pop()
  // Visor: open underneath, with a rounded rolled edge.
  const span = PI * 0.578,
    A = r * 1.63
  g.grid(42, 2, A * span * 2, 0.09, cap, (u, v) => {
    const a = (u - 0.5) * span * 2
    return [sin(a) * A, cos(a) * A, 0.0 + 0.109 * v - 0.017 * v * abs(a), sin(a), cos(a), 0]
  })
  const lip: [number, number, number][] = []
  for (let j = 0; j <= 36; j++) {
    const a = (j / 36 - 0.5) * span * 2
    lip.push([sin(a) * A, cos(a) * A, 0.109 - 0.017 * abs(a)])
  }
  g.tube(lip, 0.0037, rim, 9)
  g.glow(0, 0, 0.101, color, r * 4, 0.166 * power)
  g.pop()
}

const bronze = M(3, [0.671, 0.533, 0.412], 0.537, 0.33, 0.739)
const oxide = M(2, [0.492, 0.577, 0.617], 0.677, 0.31, 0.512)
export function marineLight(g: Stage, height: number, col: Color) {
  g.push(0, height, 0).detail(29)
  // Foot, condensate drain, slip ring and fluted mounting collar.
  g.lathe(
    0,
    0,
    0,
    [
      [0.062, -0.113],
      [0.066, -0.104],
      [0.079, -0.096],
      [0.081, -0.087],
      [0.08, -0.079],
      [0.078, -0.07],
      [0.1, -0.049],
      [0.119, -0.039],
      [0.125, -0.031],
      [0.126, -0.021],
      [0.119, -0.011],
      [0.121, 0.013],
      [0.106, 0.027],
      [0.09, 0.033]
    ],
    oxide,
    44
  )
  g.ring(0, -0.02, 0, 0.121, 0.008, bronze, 43, 7)
  g.cyl(0, 0.002, 0, 0.127, 0.026, bronze, 43, 0.006)
  g.cyl(0, 0.025, 0, 0.096, 0.018, rubber, 44, 0.004)
  g.ring(0, 0.034, 0, 0.098, 0.0041, brass, 42, 7)
  // Dioptric drum. The broad equatorial belt projects a strip of light
  // toward the horizon. Narrow rings refract images of the same filament.
  const lens = M(-1, col, 1, 0.104, 0.062, 3.81, 22)
  g.push().nocast()
  g.grid(56, 46, 0.596, 0.273, lens, (u, v) => {
    const a = TAU * u,
      q = v * 2 - 1,
      y = 0.032 + 0.273 * v
    const w = 0.083 + 0.011 * (1 - q * q) - 0.008 * max(0, abs(q) - 0.84) ** 2 * 36
    const dy = 0.097 * q + 0.43 * max(0, abs(q) - 0.84) * q
    return [sin(a) * w, y, cos(a) * w, sin(a), dy, cos(a), u, v]
  })
  g.pop()
  // Curved wire guards lock into the tabs of the cap.
  for (const y of [0.073, 0.174, 0.273]) g.ring(0, y, 0, 0.112, 0.0042, bronze, 43, 7)
  for (let j = 0; j < 6; j++) {
    const a = ((j + 0.4) * TAU) / 6
    g.push(0, 0, 0, a)
    g.tube(
      [
        [0, 0.012, 0.108],
        [0, 0.023, 0.112],
        [0, 0.04, 0.114],
        [0, 0.294, 0.114],
        [0, 0.311, 0.11],
        [0, 0.329, 0.102]
      ],
      0.0053,
      oxide,
      9
    )
    g.cyl(0, 0.016, 0.11, 0.011, 0.014, bronze, 6)
    g.cyl(0, 0.024, 0.11, 0.006, 0.008, brass, 12)
    g.cyl(0, 0.312, 0.103, 0.008, 0.016, bronze, 8)
    g.pop()
  }
  g.cyl(0, 0.301, 0, 0.094, 0.016, rubber, 43, 0.004)
  g.ring(0, 0.306, 0, 0.098, 0.0046, brass, 43, 7)
  g.lathe(
    0,
    0,
    0,
    [
      [0.086, 0.31],
      [0.097, 0.309],
      [0.123, 0.319],
      [0.123, 0.328],
      [0.117, 0.332],
      [0.111, 0.334],
      [0.107, 0.343],
      [0.102, 0.356],
      [0.094, 0.364],
      [0.081, 0.373],
      [0.06, 0.382],
      [0.034, 0.385],
      [0, 0.389]
    ],
    oxide,
    47
  )
  g.ring(0, 0.325, 0, 0.123, 0.0035, bronze, 47, 6)
  g.cyl(0, 0.391, 0, 0.042, 0.016, bronze, 33, 0.006)
  g.cyl(0, 0.404, 0, 0.016, 0.014, brass, 6, 0.002)
  g.glow(0, 0.172, 0, col, 0.743, 0.574)
  g.light(0, 0.176, 0, col, 1.594, [0.067, 0.113, 0.067])
  g.pop()
}
