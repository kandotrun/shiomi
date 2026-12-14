import type { V3, Scale } from '../core/math.ts'
import type { Mesh, Material, Path } from '../graphics/mesh.ts'
type Pair<T> = Partial<Record<number, T>>
export interface Diver {
  p: V3
  size?: Scale
  yaw?: number
  pitch?: number
  roll?: number
  cycle?: number
  walk?: number
  sink?: number
  unlatch59?: number
  lean?: number
  twist?: number
  slump?: number
  stride?: number
  nod?: number
  turn?: number
  tilt?: number
  knees?: number
  reach?: Pair<number>
  foot?: Pair<V3>
  toes?: Pair<number>
  hands?: Pair<V3>
  key59?: { side: 1 | -1; wave: number; reach: number }
  // The straps need the overhead hook position. A loose receiver
  // can swing even when no harness is attached to the diver.
  bail?: V3
  spreaderAxis?: V3
  looseReceiver?: boolean
  smallHands?: boolean
  skippersHat?: boolean
  child14?: number
  unseal?: number
  wash?: number
}
type Put = (
  name: string,
  transform: mat4,
  flags: {
    kind: number
    translucent: boolean
    noShadow: boolean
    occluder?: [number, number, number, number]
    crossThreshold?: boolean
  }
) => void
type DrapeLevel = [number, number, number, number?, number?, number?]
import { M, decal, solid, lamp, trace, tint } from '../graphics/mesh.ts'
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
} from '../place/stage.ts'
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
  poster,
  back,
  left
} from '../place/fittings.js'
import { P } from '../place/type.ts'
import { pose, mat4, mat, clamp, dist, pt, dir, dot, mix, smooth, rand as seeded } from '../core/math.ts'

const bronze = M(4, [1.673, 1.337, 0.811], 0.387, 0.286, 0.688)
const gold = M(1, 0xe4a457, 0.273, 0.277, 0.706)
const dead = M(3, [0.682, 0.573, 0.469], 0.361, 0.43, 0.45)
const hemp = M(17, [0.68, 0.511, 0.291], 0.312, 0.761, 0.048)
const drift = M(17, [0.414, 0.451, 0.413], 0.141, 0.596, 0.06)
const straps = M(17, [0.267, 0.259, 0.19], 0.071, 0.629, 0.04)
const tape = M(17, [1.94, 1.77, 1.351], 0.128, 0.371, 0.127)
const rind = M(19, [2.58, 1.317, 1.017], 0.387, 0.43, 0.128)
const seal = M(1, 0x222222, 0.134, 0.28, 0.291)
const visor = M(1, [0.083, 0.126, 0.134], 0.097, 0.096, 0.676, 0, 10)
const edge = M(4, [1.63, 1.579, 1.423], 0.238, 0.317, 0.616)
const blank = M(8, 0x161b1d, 0.281, 0.241, 0.728)
const amber = M(4, [1.964, 1.214, 0.318], 0.483, 0.517, 0.211)
const coating = M(3, [0.711, 0.69, 0.521], 0.377, 0.312, 0.573)
const pin = M(0, [1.49, 1.17, 0.819], 0.263, 0.328, 0.713)
const stripe = M(17, [1.757, 0.746, 0.241], 0.087, 0.5, 0.11)
const sign = M(32 + P.seal, 0xc1a366, 1, 0.529, 0.182, 0.111, 2)
// The silhouette of an empty seven-bolt helmet echoes the shape of a dial.
// World +Z is forwards. Faceplate is shallow domed glass held by a real rim.
function aperture(g: Mesh, x: number, y: number, z: number, r: number, ry = 0, rx = 0, front = false, breath = false) {
  g.push(x, y, z, ry, rx)
  g.push(0, 0, 0, 0, half)
  g.cyl(0, 0.003, 0, r * 1.291, 0.044, bronze, 56, 0.006)
  g.cyl(0, 0.024, 0, r * 1.242, 0.018, edge, 56, 0.002)
  g.ring(0, 0.035, 0, r * 1.181, 0.0045, gold, 58, 7)
  g.ring(0, 0.037, 0, r * 1.081, 0.006, seal, 56, 9)
  g.ring(0, 0.046, 0, r * 1.05, 0.0053, bronze, 56, 8)
  g.ring(0, 0.047, 0, r * 1.013, 0.00161, gold, 56, 5)
  g.cyl(0, 0.035, 0, r, 0.008, blank, 55)
  // A convex spherical cap; normals point upwards in disk space.
  g.grid(62, 16, TAU * r, r, breath ? trace(visor, 41) : visor, (u, v) => {
    let a = TAU * u,
      rad = r * (1 - v),
      t = rad / r,
      n = norm([sin(a) * t * 0.273, 1, cos(a) * t * 0.273])
    return [
      rad * sin(a),
      0.0396 + (1 - t * t) * r * 0.1443,
      rad * cos(a),
      ...n,
      0.462 * t * sin(a) + 0.5,
      0.462 * t * cos(a) + 0.5
    ]
  })
  g.pop()
  for (let j = 0; j < (front ? 12 : 8); j++) {
    let a = ((j + 0.5) * TAU) / (front ? 12 : 8)
    bolt(g, 1.164 * r * sin(a), 1.164 * r * cos(a), 0.036, r * 0.057, j % 4 === 1 ? dead : brass, 6)
  }
  if (front) {
    for (let i of [-1, 1]) {
      let yy = 0.064 * i
      g.box(-0.151, yy, 0.019, 0.033, 0.089, 0.023, bronze, 0.007)
      g.push(-0.134, yy, 0.029, 0, 0, i * 0.437)
      g.cyl(0, 0, 0, 0.012, 0.074, edge, 16, 0.0015)
      g.cyl(0, 0.035, 0, 0.0127, 0.014, pin, 16, 0.001)
      g.pop()
    }
    g.push(0.137, -0.007, 0.033, 0, half)
    g.cyl(0, 0.022, 0, 0.013, 0.024, gold, 17, 0.002)
    g.push(0, 0.02, 0, -0.391).box(0, 0.017, 0, 0.012, 0.017, 0.067, bronze, 0.004).pop()
    g.pop()
    g.push(0, -0.141, 0.002, 0, PI * 0.36)
    g.box(0, 0, 0, 0.153, 0.007, 0.037, bronze, 0.002)
    g.print(0, 0.004, 0, 0.119, 0.029, P.tender, X, [0, 0, -1], 0.211)
    g.pop()
  } else {
    for (let n of [-1, 1]) {
      g.rod([n * r * 0.41, -0.93 * r, 0.061], [n * r * 0.41, 0.93 * r, 0.061], 0.0057, edge, 8)
      g.rod([-0.93 * r, n * r * 0.41, 0.059], [0.93 * r, n * r * 0.41, 0.059], 0.0058, edge, 8)
    }
  }
  g.pop()
}
export function helmet(g: Mesh, unseal = false, breath = false) {
  if (unseal) hollow(g)
  else g.ball(0.0, 0.169, -0.018, 0.204, 0.221, 0.211, bronze, 46, 31)
  g.lathe(
    0,
    0,
    -0.025,
    [
      [0.142, -0.041],
      [0.186, -0.024],
      [0.19, 0.004],
      [0.178, 0.009],
      [0.164, 0.053],
      ...((unseal
        ? [[0.136, 0.061]]
        : [
            [0.178, 0.124],
            [0.178, 0.177]
          ]) as [number, number][])
    ],
    bronze,
    48
  )
  for (let [h, w, d, m] of [
    [0.002, 0.183, 0.016, gold],
    [0.018, 0.187, 0.007, edge],
    [0.038, 0.168, 0.009, dead]
  ] as const)
    g.ring(0, h, -0.021, w, d, m, 48, 8)
  // Dark, worn saddle strap over the crown
  g.grid(9, 22, 0.071, 0.632, straps, (u, v) => {
    let a = (v - 0.5) * 2.707 - (unseal ? 0.221 : 0),
      b = (u - 0.5) * 0.088,
      k = Math.sqrt(1 - (b * b) / 0.042)
    return [b, 0.171 + cos(a) * 0.224 * k, -0.018 + sin(a) * 0.212 * k, b / 0.203, cos(a), sin(a)]
  })
  if (!unseal) aperture(g, 0, 0.174, 0.151, 0.106, 0, -0.028, true, breath)
  for (let s of [-1, 1]) {
    aperture(g, 0.172 * s, 0.193, -0.007, 0.067, s * 1.348, -0.073, false)
    g.push(0.102 * s, 0.318, 0.089, s * 0.746, -0.817)
    g.cyl(0, 0, 0, 0.009, 0.061, bronze, 14)
    g.box(0, 0.012, 0.006, 0.037, 0.047, 0.049, edge, 0.007)
    bolt(g, 0, 0.017, 0.031, 0.008)
    g.pop()
    g.push(s * 0.149, 0.044, 0.081, s * 1.03, 0.124)
    g.push(0, 0, 0, 0, half)
    g.cyl(0, 0.021, 0, 0.046, 0.065, gold, 18, 0.003)
    for (let j = 0; j < 4; j++) g.cyl(0, 0.03 + j * 0.009, 0, 0.049, 0.005, edge, 19)
    g.cyl(0, 0.071, 0, 0.036, 0.048, seal, 20, 0.006)
    for (let j = -2; j <= 2; j++) g.box(j * 0.008, 0.094, 0, 0.005, 0.006, 0.034, gun)
    g.pop().pop()
  }
  // Telescopic coupling on the back. A circular gasket visible in profile.
  g.push(-0.021, 0.154, -0.196, 0, -half)
  g.cyl(0, 0.021, 0, 0.081, 0.067, edge, 24, 0.007)
  g.cyl(0, 0.069, 0, 0.058, 0.037, gold, 21, 0.004)
  g.ring(0, 0.086, 0, 0.036, 0.008, seal, 22)
  for (let k = 0; k < 7; k++)
    g.push(0, 0, 0, (k * TAU) / 7)
      .cyl(0, 0.049, 0.069, 0.008, 0.024, gun, 6)
      .pop()
  g.pop()
  g.push(0, 0.353, 0.098, 0, -1.016)
  g.push(0, 0, 0, 0, half).cyl(0, 0.008, 0, 0.036, 0.022, bronze, 34, 0.002).pop()
  g.print(0, 0, 0.0193, 0.065, 0.065, sign)
  g.pop()
}
function drape(g: Mesh, contour: DrapeLevel[], m: Material, spans = 30, phase = 6) {
  const rnd = rand(215)
  function point(a: number, t: number): V3 {
    let [y, w, d, z = 0, x = 0, r = 0.024] = contour[t]
    let fold = 0.63 * cos(13 * a + t * 0.24 + phase) + 0.46 * sin(9 * a - t * 0.57) + cos(3 * a - t * 0.89) * 0.251
    let sag = 0.039 * sin(a * 3 + phase) * r * (2 + sin(t)) + r * 0.162 * sin(a * 2 + t * 0.5)
    return [sin(a) * w * (1 + r * fold) + x, y + sag, z + cos(a) * d * (1 + r * fold)]
  }
  g.grid(spans, contour.length - 1, contour[1][1] * TAU, abs(contour.at(-1)![0] - contour[0][0]), m, (u, v, i, j) => {
    let a = TAU * u,
      t = point(a, j)
    let n = norm(
      cross(
        sub(point(a + 0.006, j), point(a - 0.006, j)),
        sub(point(a, min(contour.length - 1, j + 1)), point(a, max(0, j - 1)))
      )
    )
    return [...t, ...n]
  })
}
const trunk: DrapeLevel[] = [
  [-0.231, 0.119, 0.082, 0.001, 0, 0.006],
  [-0.201, 0.185, 0.117],
  [-0.152, 0.223, 0.148, 0.005],
  [-0.081, 0.241, 0.179, 0.011],
  [-0.043, 0.239, 0.179, 0.012],
  [-0.036, 0.213, 0.158],
  [0.038, 0.221, 0.151],
  [0.059, 0.236, 0.167, 0.005],
  [0.08, 0.232, 0.165, 0.006],
  [0.118, 0.201, 0.143],
  [0.146, 0.23, 0.167, 0.01, 0, 0.038],
  [0.169, 0.241, 0.158, 0.009],
  [0.198, 0.221, 0.142],
  [0.252, 0.254, 0.167, 0.013],
  [0.319, 0.26, 0.166, 0.026],
  [0.392, 0.267, 0.153, 0.018],
  [0.447, 0.271, 0.146, 0.009],
  [0.491, 0.244, 0.122],
  [0.527, 0.166, 0.102],
  [0.56, 0.129, 0.117]
]
function tunic(g: Mesh) {
  drape(g, trunk, drift, 44)
  g.push(0, 0.502, -0.005, 0, 0, 0, [1, 0.82, 0.881])
  g.lathe(
    0,
    0,
    0,
    [
      [0.211, -0.086],
      [0.269, -0.069],
      [0.251, -0.02],
      [0.226, 0.019],
      [0.205, 0.064],
      [0.184, 0.084],
      [0.183, 0.144],
      [0.114, 0.171]
    ],
    coating,
    44
  )
  g.ring(0, 0.085, 0, 0.194, 0.019, bronze, 44)
  g.ring(0, -0.054, 0, 0.258, 0.013, gold, 44)
  for (let n = 0; n < 7; n++) {
    g.push(0, 0, 0, (n * TAU) / 7, 0)
    g.box(0, 0.049, 0.194, 0.037, 0.111, 0.061, bronze, 0.006)
    g.cyl(0, 0.116, 0.191, 0.017, 0.023, gun, 6)
    g.pop()
  }
  g.pop()
  g.push(0, -0.011, 0.005, 0, 0, 0, [1, 1, 0.744])
  g.cyl(0, 0, 0, 0.244, 0.088, hemp, 44, 0.006)
  for (let z of [-0.035, 0.035]) g.ring(0, z, 0, 0.243, 0.004, straps, 41)
  g.pop()
  for (let n = 0; n < 10; n++) {
    g.push(0.252 * sin(0.18 + (n * TAU) / 10), -0.02, 0.179 * cos(0.18 + (n * TAU) / 10), 0.18 + (n * TAU) / 10)
    g.box(0, 0, 0.008, 0.126, 0.107, 0.061, dead, 0.016)
    g.box(0, 0, 0.023, 0.033, 0.116, 0.048, straps, 0.007)
    g.pop()
  }
  for (let s of [-1, 1]) {
    g.push(s * 0.159, 0.16, 0, 0, 0, -s * 0.073)
    let path: V3[] = [
      [0, -0.192, 0.131],
      [0, -0.067, 0.134],
      [0, 0.002, 0.151],
      [0.006 * s, 0.15, 0.164],
      [0.014 * s, 0.19, 0.168],
      [0.035 * s, 0.246, 0.141],
      [0.044 * s, 0.311, 0.099],
      [0.043 * s, 0.332, 0.001],
      [0.036 * s, 0.291, -0.116],
      [0.007 * s, 0.144, -0.141],
      [0, -0.158, -0.129]
    ]
    for (let i = 0; i < path.length - 1; i++) g.beam(path[i], path[i + 1], 0.053, 0.018, hemp)
    for (let j of [-1, 1])
      g.tube(
        path.map(([x, y, z]) => [x + j * 0.025, y, z]),
        0.0028,
        brass,
        6
      )
    g.box(0, 0.029, 0.149, 0.069, 0.061, 0.028, bronze, 0.007)
    g.box(0, 0.029, 0.164, 0.053, 0.036, 0.007, straps, 0.003)
    g.box(0, 0.028, 0.177, 0.013, 0.053, 0.008, gun)
    g.pop()
    g.push(0.136 * s, 0.256, -0.169, -s * 0.014)
    g.cyl(0, 0.038, -0.021, 0.074, 0.457, marine, 23, 0.022)
    g.cyl(0, 0.286, -0.021, 0.051, 0.046, gun, 13)
    for (let n of [-0.144, 0.043, 0.231]) g.cyl(0, n, -0.021, 0.079, 0.031, straps, 23, 0.004)
    g.pop()
  }
  g.box(0, 0.276, 0.187, 0.234, 0.253, 0.066, dead, 0.028)
  g.box(0, 0.29, 0.218, 0.191, 0.153, 0.016, bronze, 0.009)
  g.box(0, 0.29, 0.228, 0.176, 0.14, 0.01, seal, 0.009)
  g.push(-0.047, 0.328, 0.231, 0, half)
  g.cyl(0, 0.006, 0, 0.039, 0.018, brass, 26, 0.003)
  g.disc(0, 0.017, 0, 0.033, decal(P.meter, 0.18, 0.119), 26, 1, true)
  g.pop()
  g.box(0.04, 0.321, 0.248, 0.061, 0.049, 0.04, ink, 0.003)
  for (let j = 0; j < 4; j++) g.box(0.04, 0.307 + 0.009 * j, 0.275, 0.053, 0.004, 0.018, gun)
  g.print(0.011, 0.257, 0.236, 0.121, 0.044, P.canvasTag, X, Y, 0.156)
  g.tube(
    [
      [0.101, 0.209, 0.195],
      [0.158, 0.224, 0.183],
      [0.2, 0.295, 0.172],
      [0.213, 0.413, 0.156],
      [0.237, 0.507, 0.03],
      [0.24, 0.487, -0.16],
      [0.167, 0.394, -0.213]
    ],
    0.018,
    rubber,
    12
  )
  g.tube(
    [
      [-0.083, 0.169, 0.208],
      [-0.097, 0.121, 0.268],
      [-0.178, 0.093, 0.23],
      [-0.211, 0.131, 0.144]
    ],
    0.013,
    rind,
    11
  )
}
function flexible(g: Mesh, lower = false, arm = false) {
  // In limb space Y runs from zero to -one. The animator sets the individual length.
  let r = arm ? (lower ? 0.076 : 0.096) : lower ? 0.092 : 0.119,
    n = arm ? (lower ? 0.063 : 0.081) : lower ? 0.081 : 0.096
  const rows: DrapeLevel[] = []
  for (let [q, s] of [
    [0, 0.73],
    [0.074, 0.91],
    [0.171, 1.039],
    [0.224, 0.981],
    [0.261, 1.023],
    [0.301, 0.917],
    [0.348, 0.99],
    [0.443, 1.107],
    [0.5, 1.074],
    [0.56, 0.981],
    [0.61, 1.014],
    [0.7, 0.957],
    [0.77, 0.927],
    [0.802, 1.099],
    [0.861, 1.037],
    [0.933, 0.913],
    [1, 0.846]
  ]) {
    let S = s * mix(r, n, q)
    rows.unshift([-q, S, S * 0.964, -sin(q * PI) * 0.009, 0.004 * cos(q * PI), 0.062])
  }
  drape(g, rows, drift, 24, lower ? 1 : 4)
  g.ball(0, -0.044, 0, r * 0.972, 0.193, r * 0.923, drift, 18, 10)
  g.ball(0, -0.931, 0, n * 0.851, 0.243, n * 0.902, drift, 18, 10)
  let root = lower ? -0.799 : -0.312
  g.cyl(0, root, 0, mix(n, r, lower ? 0.316 : 0.768) * 1.075, lower ? 0.199 : 0.108, straps, 24)
  for (let a of [-1, 1]) g.cyl(0, root + 0.033 * a, 0, mix(n, r, lower ? 0.316 : 0.768) * 1.084, 0.011, hemp, 24, 0, 0)
  if (arm && !lower) g.cyl(0, -0.328, 0, r * 1.067, 0.048, tape, 24, 0, 0)
  if (arm && lower) {
    g.cyl(0, -0.921, 0, n * 1.088, 0.119, bronze, 24)
    for (let j of [-0.038, 0.038]) g.cyl(0, -0.921 + j, 0, n * 1.105, 0.022, gold, 24)
  }
  if (!arm && lower) {
    g.push(0, -0.144, 0.061)
    g.ball(0, 0, 0, 0.081, 0.229, 0.042, rind, 16, 10)
    for (let i = -2; i <= 2; i++) g.box(0, i * 0.063, 0.041, 0.113, 0.022, 0.014, gun)
    g.pop()
  }
}
function shoe(g: Mesh) {
  g.box(0, -0.078, 0.032, 0.171, 0.058, 0.34, dead, 0.016, 2)
  for (let k = -3; k < 4; k++) g.box(0, -0.111, 0.034 + 0.044 * k, 0.169, 0.017, 0.026, rubber, 0.004)
  g.box(0, -0.028, 0.049, 0.166, 0.095, 0.336, rind, 0.034, 2)
  g.ball(0, 0.036, -0.016, 0.086, 0.129, 0.121, rind, 18, 10)
  g.box(0, 0.018, 0.145, 0.171, 0.08, 0.146, bronze, 0.031, 2)
  for (let j = 0; j < 4; j++) g.box(0, 0.063, 0.054 - j * 0.014, 0.169, 0.012, 0.028, hemp, 0.006)
  g.cyl(0, 0.092, -0.024, 0.096, 0.062, sashBoot(), 19, 0.013)
  g.cyl(0, 0.107, -0.024, 0.097, 0.02, gun, 19)
}
function sashBoot() {
  return dead
}
export function skipperCap(g: Mesh) {
  const salt = M(16, [1.224, 1.079, 0.842], 0.14, 0.728, 0.01),
    navy = M(16, [0.163, 0.188, 0.247], 0.139, 0.579, 0.036)
  g.push(0.0, 0.0, 0.005, 0, 0.0, 0, [1, 1, 1.132])
  g.lathe(
    0,
    0,
    0,
    [
      [0.122, 0],
      [0.128, 0.009],
      [0.132, 0.044],
      [0.163, 0.059],
      [0.175, 0.081],
      [0.177, 0.093],
      [0.17, 0.1],
      [0.128, 0.113],
      [0.061, 0.124],
      [0.013, 0.126],
      [0.0, 0.125]
    ],
    salt,
    64
  )
  g.cyl(0, 0.022, 0, 0.134, 0.044, navy, 53, 0.005)
  g.ring(0, 0.041, 0, 0.134, 0.0035, gold, 51, 9)
  g.ring(0, 0.012, 0, 0.134, 0.0038, gold, 51, 9)
  g.ring(0, 0.095, 0, 0.174, 0.0037, cream, 54, 8)
  g.pop()
  g.push(0, 0, 0.107, 0, 0.14, 0, [0.725, 0.722, 1])
  g.ball(0, 0, 0, 0.182, 0.013, 0.103, ink, 48, 17)
  g.pop()
  g.push(0, 0.045, 0.165, 0, half)
  g.cyl(0, 0, 0, 0.032, 0.018, navy, 36, 0.004)
  g.ring(0, 0.012, 0, 0.029, 0.003, gold)
  g.ring(0, 0.013, -0.012, 0.0061, 0.002, gold)
  g.rod([0, 0.013, -0.006], [0, 0.013, 0.018], 0.0027, gold)
  g.rod([-0.011, 0.013, -0.003], [0.011, 0.013, -0.003], 0.0027, gold)
  g.tube(
    [
      [-0.017, 0.013, 0.009],
      [-0.011, 0.013, 0.014],
      [0, 0.013, 0.019],
      [0.013, 0.013, 0.014],
      [0.018, 0.013, 0.008]
    ],
    0.003,
    gold,
    8
  )
  g.pop()
}
export const diverMeshes: Record<string, (g: Mesh) => void> = {
  breathGlass: (g) => helmet(g, false, true),
  skipperCap,
  siebe: helmet,
  load: tunic,
  sole: shoe,
  quad: (g) => flexible(g, false, false),
  calf: (g) => flexible(g, true, false),
  bicep: (g) => flexible(g, false, true),
  fore: (g) => flexible(g, true, true)
}

import { quat, length } from '../core/math.ts'
// A little house cut from a red Bakelite ticket, two brass rings and
// the door key. All three axes remain visible in the macro insert.
diverMeshes.roomKey59 = (g) => {
  g.push(0, 0, 0, 0, half)
  g.ring(0, 0, 0, 0.054, 0.004, brass, 46, 11)
  g.ring(0, 0.003, 0, 0.054, 0.0027, chrome, 46, 11)
  g.pop()
  g.push(0, -0.069, 0, half, half)
  g.ring(0, 0, 0, 0.018, 0.002, brass, 24, 8)
  g.pop()
  g.push(-0.004, -0.087, 0, 0, 0, -0.189)
  const tag = M(1, [0.973, 0.081, 0.031], 0.241, 0.276, 0.114, 0.021)
  g.box(0, -0.024, 0, 0.051, 0.061, 0.012, tag, 0.006)
  for (const i of [-1, 1]) {
    g.rod([0, 0.003, 0], [i * 0.034, -0.022, 0], 0.0061, tag, 18)
    g.box(i * 0.013, -0.028, 0.006, 0.008, 0.009, 0.001, ivory)
  }
  g.box(0, -0.045, 0.005, 0.009, 0.016, 0.004, brass, 0.001)
  g.pop()
  g.push(0.006, -0.089, -0.003, 0, 0, 0.337)
  g.push(0, 0, 0, 0, half)
  g.ring(0, 0, 0, 0.015, 0.004, brass, 30, 7)
  g.pop()
  g.box(0, -0.051, 0, 0.019, 0.077, 0.006, brass, 0.002)
  g.box(0.003, -0.047, 0.003, 0.003, 0.073, 0.002, copper)
  g.box(0, -0.024, 0, 0.029, 0.009, 0.009, brass, 0.001)
  for (const i of [0, 1, 3, 6]) g.box(-0.01, -0.043 - i * 0.007, 0, 0.012, 0.0051, 0.006, brass, 0.001)
  g.pop()
}
diverMeshes.hoistTape = (g) => {
  g.cyl(0, -0.5, 0, 0.0228, 1.021, rubber, 16)
  g.cyl(0, -0.036, 0, 0.027, 0.071, bronze, 18, 0.004)
  g.cyl(0, -0.925, 0, 0.028, 0.146, chrome, 18, 0.006)
  g.cyl(0, -0.897, 0, 0.029, 0.021, rust, 17, 0.003)
}
diverMeshes.reed = (g) => {
  g.cyl(0, -0.5, 0, 0.033, 1.112, rubber, 14)
  g.cyl(0, -0.51, 0, 0.0362, 0.287, dead, 16)
}
function twoBones(A: V3, B: V3, guide: V3, upper: number, lower: number) {
  const v = sub(B, A),
    l = length(v),
    d = norm(v),
    f = norm(mad(guide, d, -dot(guide, d)))
  const z = min(upper, (l * l + upper * upper - lower * lower) / (2 * max(0.001, l)))
  return mad(mad(A, d, z), f, Math.sqrt(max(0.00013, upper * upper - z * z)))
}
function part(root: mat4, a: V3, v: V3) {
  const pivot = mat4.fromRotationTranslation(mat(), quat.rotationTo(quat.create(), [0, -1, 0], norm(v)), a)
  const m = mat4.multiply(mat(), root, pivot)
  return mat4.scale(m, m, [1, length(v), 1])
}
function offset(m: mat4, p: V3, y = 0, x = 0, z = 0, s: Scale = 1) {
  return pose(p, y, x, z, s, mat4.clone(m))
}
export function suitPose(o: Diver, t = 0) {
  let walk = clamp(o.walk || 0),
    cycle = o.cycle ?? t * 0.714,
    ang = cycle * TAU
  let s = sin(ang),
    c = cos(ang),
    heel = cos(2 * ang),
    effort = sin(t * 2.4) * 0.006
  let sink = o.sink || 0,
    h = 0.994 + effort * 0.29 - heel * 0.017 * walk - sink
  const base = pose(o.p, o.yaw || 0, o.pitch || 0, o.roll || 0, o.size || 1)
  const chest = pose(
    [-0.042 * s * walk, h, 0.0],
    -0.081 * c * walk + (o.twist || 0),
    0.032 + walk * (0.099 + 0.023 * heel) + (o.lean || 0) + effort,
    0.053 * s * walk + (o.slump || 0)
  )
  const mask = offset(
    chest,
    [0, 0.551 + effort * 0.501, -0.014],
    (o.turn || 0) + c * 0.053 * walk,
    (o.nod || 0) - 0.04 - 0.062 * walk + effort + 0.026 * heel * walk,
    (o.tilt || 0) - 0.083 * s * walk
  )
  const face = mat4.multiply(mat(), base, mask)
  return {
    base,
    chest,
    mask,
    face,
    walk,
    cycle,
    s,
    c,
    heel,
    inlet: pt(face, 0, 0.174, 0.202),
    eyes: pt(face, 0, 0.172, 0.065),
    look: dir(face, 0, 0.026, 1)
  }
}
export function bellman(record: Put, o: Diver, t = 0) {
  const { base, chest, mask, walk, cycle, s, c } = suitPose(o, t)
  const show = (id: string, m: mat4) =>
    record(id, mat4.multiply(mat(), base, m), {
      kind: 6,
      translucent: id === 'bubble',
      noShadow: id === 'bubble',
      // Feet and the bulk of the dress cast soft contact shadows, including
      // in the second room. The camera may be on either side of the join.
      ...(id === 'sole' || id === 'load'
        ? {
            occluder:
              id === 'sole' ? (o.key59 ? [0, -0.044, 0.063, 0.165] : [0, -0.004, 0.029, 0.142]) : [0, 0.112, 0, 0.424],
            crossThreshold: true
          }
        : {})
    })
  if (o.unseal != null) {
    show('hollow', mask)
    let frame = offset(mask, [-0.143, 0.174, 0.201], -clamp(o.unseal) * 1.878)
    show('latch', frame)
    if (o.child14) {
      // Both hands come out through the same 21 cm opening. Place the
      // wrists behind the bronze so the gasket covers the joint.
      for (const f of [-1, 1]) {
        const k = smooth(f > 0 ? 0.169 : 0, 1, o.child14)
        if (k < 0.003) continue
        const slip = sin(t * 3.816 + f * 1.154) * 0.047
        const wrist = offset(
          mask,
          [0.044 * f, 0.146 + 0.011 * f, 0.009 + 0.197 * k],
          0.193 * f,
          0.863 - 0.471 * k + slip * 2,
          -f * (0.19 + 0.136 * k + slip),
          [-f * 0.958, 0.958, 0.958]
        )
        const base = pt(wrist, 0, 0.003, 0)
        const v = norm(dir(mask, 0.089 * f, 0.519 + 0.051 * f, 0.869))
        const arm = mat4.fromRotationTranslation(mat(), quat.rotationTo(quat.create(), Y, v), mad(base, v, -0.196))
        show('guestArm', arm)
        show('guestHand', wrist)
      }
    }
    const sway = o.bail || o.looseReceiver ? 0.184 * sin(t * 3.122 + 0.356) + 0.03 * sin(t * 8.6) : 0
    let call = offset(mask, [-0.011 + 0.051 * sway, 0.19 - 0.022 * sway, 0.058], -0.097, 0.31 * sway, 0.721 + sway)
    show('whisper', offset(call, [0, 0, 0], 0, -1.563, 0, 0.598))
    const seeded = rand(919)
    if (o.unseal > 0.29)
      for (let j = 0; j < 24; j++) {
        let phase = o.unseal < 0.91 ? (o.unseal - 0.3) * 1.71 : 1.031 + (o.wash || 0)
        let tt = (phase * 1.79 + j * 0.131) % 1,
          k = j > 6 ? 0.7 : 1
        let X = seeded(-0.051, 0.056),
          Y = seeded(-0.041, 0.059)
        let wet = pt(mask, X + sin(tt * 7.25 + j) * 0.014, 0.109 + Y + tt * tt * seeded(0.257, 0.608), 0.184 + tt * 0.197)
        show('bubble', pose(wet, 0, 0, 0, seeded(0.0017, 0.0127) * sin(PI * tt) * k * smooth(0.29, 0.71, o.unseal)))
      }
  } else show(o.smallHands ? 'breathGlass' : 'siebe', mask)
  if (o.skippersHat) show('skipperCap', offset(mask, [-0.011, 0.353, 0.012], 0.094, -0.093, 0.191, 1.144))
  show('load', chest)
  for (let f of [-1, 1]) {
    const gait = (cycle + (f === 1 ? 0.5 : 0) + 1) % 1
    let stride = o.stride || 0.99,
      pass = clamp((gait - 0.553) / 0.447),
      rise = sin(pass * PI),
      a = gait * TAU
    let x = f * (0.162 - 0.039 * walk + 0.012 * rise),
      z = mix(0.032 * f, (0.269 - gait + smooth(0, 1, pass)) * stride, walk)
    let foot: V3 = o.foot?.[f] || [x, 0.12 + rise * 0.135 * walk, z]
    show(
      'sole',
      pose(foot, 0.153 * f, o.toes?.[f] ?? 0.424 * sin(1.51 * PI * pass + 0.406) * rise * walk, -0.052 * f * rise)
    )
    if (o.bail) {
      const q = pt(chest, f * 0.239, 0.419, -0.053)
      const inv = mat4.invert(mat(), base)
      if (!inv) throw new Error('The sling needs a nonzero body scale')
      const eye = mad(o.bail, o.spreaderAxis ?? [0, 0, -1], f * 0.303)
      const hook = pt(inv, eye[0], eye[1] - 0.397, eye[2])
      show('hoistTape', part(mat(), hook, sub(q, hook)))
    }
    let hip = pt(chest, f * 0.113, -0.069, 0.002),
      knee = twoBones(hip, foot, [(o.knees ?? 0.124) * f, 0, 1], 0.431, 0.428)
    show('quad', part(mat(), hip, sub(knee, hip)))
    show('calf', part(mat(), knee, sub(foot, knee)))
    let shoulder = pt(chest, 0.262 * f, 0.388, -0.004)
    let swing = -cos(a + 0.208) * 0.166 * walk
    let reach = clamp(o.reach?.[f] || 0)
    const unlatch = f === -1 && o.unlatch59
    let wrist = blend(
      pt(chest, f * (0.341 + 0.018 * walk * sin(a)), -0.196 + abs(swing) * 0.387, 0.076 + swing),
      unlatch ? pt(mask, -0.226, 0.046, 0.323 + 0.014 * sin(23 * t)) : o.hands?.[f] || [f * 0.163, 1.506, 0.532],
      reach
    )
    let limit = sub(wrist, shoulder)
    if (length(limit) > 0.636) wrist = mad(shoulder, norm(limit), 0.636)
    let elbow = twoBones(
      shoulder,
      wrist,
      [f * (0.41 + 0.059 * walk), -0.142 - 0.772 * reach, -0.884 + reach * 0.471],
      0.327,
      0.307
    )
    show('bicep', part(mat(), shoulder, sub(elbow, shoulder)))
    show('fore', part(mat(), elbow, sub(wrist, elbow)))
    let roll = mix(-f * 1.343, f * 0.03, reach)
    // rotate -Z down then forward as the palm turns toward the glass.
    const carrying = o.key59?.side === f
    const ry = PI + f * (0.059 - 0.276 * reach)
    const hand = pose(
      wrist,
      unlatch ? mix(ry, 4.811, reach) : ry,
      mix(-1.337 + swing, carrying ? 0.139 : unlatch ? 0.694 : 0.474, reach),
      unlatch ? mix(roll, 0.881, reach) : roll,
      [f * 1.31, 1.31, 1.31]
    )
    show(reach > 0.572 && !carrying && !unlatch ? 'reach' : 'cup', hand)
    if (o.key59 && carrying) {
      const where = pt(hand, 0.008, -0.026, -0.123)
      show('roomKey59', pose(where, f * (0.12 + o.key59.wave * 1.871), o.key59.wave * 0.844, 0.038 + o.key59.wave))
    }
  }
  const a = pt(mask, -0.021, 0.154, -0.283),
    b = pt(mask, -0.054, 0.058, -0.499),
    c0 = pt(chest, -0.236, 0.577 + 0.05 * c * walk, -0.371),
    d = pt(chest, -0.136, 0.52, -0.19)
  let last = a
  for (let j = 1; j <= 29; j++) {
    const u = j / 29,
      i = 1 - u,
      v = add(mul(add(mul(a, i), mul(b, u * 3)), i * i), mul(add(mul(c0, 3 * i), mul(d, u)), u * u))
    show('reed', part(mat(), last, sub(v, last)))
    last = v
  }
}

// A physical inside for the reveal: the hinged face swings clear in a single shot.
// The shell and its lining share an aperture, with no black sphere behind it.
import { receiver } from '../place/objects.js'
function hollow(g: Mesh) {
  for (let r of [1, 0.948]) {
    g.grid(62, 37, 1.026, 0.572, r == 1 ? bronze : dead, (u, v) => {
      let t = 0.604 + (PI - 0.604) * v,
        phi = TAU * u
      let x = sin(t) * sin(phi),
        y = sin(t) * cos(phi),
        z = cos(t),
        k = r == 1 ? 1 : -1
      return [0.204 * x * r, 0.172 + 0.221 * y * r, -0.018 + 0.211 * z * r, x * k, y * k, z * k]
    })
  }
  g.push(0, 0.174, 0.164, 0, half)
  g.lathe(
    0,
    0,
    0,
    [
      [0.124, -0.049],
      [0.138, -0.017],
      [0.14, 0.005],
      [0.126, 0.013],
      [0.119, 0.011],
      [0.109, 0.013],
      [0.108, -0.029],
      [0.116, -0.056]
    ],
    bronze,
    57
  )
  g.ring(0, 0.014, 0, 0.1158, 0.005, rubber, 51)
  g.ring(0, 0.012, 0, 0.136, 0.0031, brass, 61)
  for (let j = 0; j < 15; j++) {
    g.push(0, 0, 0, (TAU * j) / 15)
    g.cyl(0, 0.011, 0.127, 0.0054, 0.0062, seal, 8)
    g.cyl(0, 0.015, 0.127, 0.0034, 0.004, gun, 6)
    g.pop()
  }
  g.pop()
  g.push(0, 0.181, -0.135, 0, half)
  g.cyl(0, 0.007, 0, 0.087, 0.028, dead, 28, 0.005)
  for (let j = 0; j < 6; j++) g.ring(0, 0.022, 0, 0.026 + j * 0.0097, 0.0026, j % 4 ? rubber : brass, 33)
  g.pop()
  // The earphone takes up the head cavity, wired to green cloth and a contact switch.
  g.tube(
    [
      [0.022, 0.224, -0.069],
      [0.058, 0.204, -0.06],
      [0.111, 0.242, -0.023],
      [0.094, 0.313, 0.011],
      [0.037, 0.326, 0.006],
      [-0.037, 0.285, 0.026],
      [-0.081, 0.195, 0.054],
      [-0.051, 0.125, 0.076],
      [-0.019, 0.136, 0.028],
      [-0.028, 0.138, -0.052]
    ],
    0.0068,
    coating,
    9
  )
  g.tube(
    [
      [-0.069, 0.174, -0.121],
      [-0.089, 0.262, -0.064],
      [-0.034, 0.268, 0.022],
      [0.012, 0.263, 0.017],
      [0.049, 0.228, 0.063],
      [0.058, 0.174, 0.072],
      [0.032, 0.151, 0.037],
      [0.024, 0.201, -0.083]
    ],
    0.0039,
    red,
    7
  )
  for (let n of [-1, 1]) {
    g.push(n * 0.128, 0.116, -0.04, n * -0.272, 0.128)
    g.cyl(0, 0.057, 0, 0.0264, 0.197, seal, 14, 0.007)
    for (let k = 0; k < 6; k++) g.cyl(0, k * 0.019, 0, 0.029, 0.006, brass, 18)
    g.pop()
  }
  g.push(0, 0.115, 0.084)
  g.box(0, -0.005, 0, 0.102, 0.031, 0.032, seal, 0.006)
  g.box(0.026, -0.003, 0.017, 0.046, 0.018, 0.007, dead, 0.002)
  g.ball(-0.021, 0.001, 0.021, 0.006, 0.006, 0.006, lamp(0xff380b, 4), 19, 8)
  for (let k = 0; k < 3; k++) g.box(0.015 + k * 0.009, -0.003, 0.021, 0.0041, 0.014, 0.007, ink)
  g.pop()
}
diverMeshes.hollow = (g) => helmet(g, true)
diverMeshes.latch = (g) => aperture(g, 0.143, 0, -0.05, 0.106, 0, -0.028, true)
diverMeshes.whisper = (g) => {
  receiver(g)
  const brassLid = M(1, [1.563, 1.309, 1.091], 0.065, 0.241, 0.618)
  const iron = M(3, [1.216, 1.259, 1.314], 0.131, 0.483, 0.515)
  for (let k of [-1, 1]) {
    g.push(k * 0.126, -0.035, 0, 0, 0, -k * 0.247)
    g.cyl(0, -0.043, 0, 0.038, 0.003, iron, 32, 0.001)
    g.ring(0, -0.045, 0, 0.037, 0.00147, brassLid, 38, 7)
    g.ring(0, -0.045, 0, 0.0294, 0.00074, brassLid, 34, 6)
    for (let n of [7, 14])
      for (let j = 0; j < n; j++) {
        let a = (TAU * j) / n,
          r = 0.00149 * n
        g.cyl(sin(a) * r, -0.045, cos(a) * r, 0.0031, 0.003, ink, 8)
      }
    g.pop()
  }
  g.cyl(0, -0.015, 0, 0.011, 0.013, brassLid, 13)
  for (let i = 0; i < 3; i++) g.box(0.029 - i * 0.017, -0.012, 0, 0.009, 0.004, 0.023, gold, 0.001)
  let path: Path = []
  for (let j = 0; j <= 164; j++) {
    let t = j / 164,
      a = t * TAU * 15
    path.push([-0.154 + 0.014 * sin(a) + 0.164 * t * t, 0.014 + t * 0.132 + 0.014 * cos(a), 0.009 + 0.101 * t])
  }
  g.tube(path, 0.0043, rubber, 7)
}
diverMeshes.bubble = (g) => g.ball(0, 0, 0, 1, 0.819, 1, M(1, 0x62888b, 2.7, 0.148, 0.79, 0.24, 11), 14, 8)
