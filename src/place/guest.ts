// A child standing on the front step. Height 1.31 m, photographed through a cold pane.
// The wrists settle on the pane while the body moves. All points are in metres.
import { M, type Mesh, decal } from '../graphics/mesh.ts'
import { type Stage } from './stage.ts'
import { Sculpt } from './modelling.ts'
import { P } from './type.ts'
import {
  mat4,
  pose,
  pt,
  dir,
  mat,
  type V3,
  add,
  sub,
  mul,
  mad,
  dist,
  norm,
  cross,
  dot,
  abs,
  clamp,
  min,
  max,
  sqrt,
  sin,
  cos,
  PI,
  TAU,
  half,
  smooth,
  rand,
  blend,
  mix
} from '../core/math.ts'
const skin = M(9, 0x844830, 0.125, 0.63, 0.01, 0, 31)
const press = M(9, 0xaf694b, 0.058, 0.718, 0.02, 0, 31)
const ear = M(9, 0x915137, 0.053, 0.6, 0.011, 0, 31)
const lips = M(11, 0x5d342c, 0.218, 0.58, 0.0, 0, 31)
const iris = M(2, 0x100b0a, 0.109, 0.163, 0.141, 0, 31)
const clip = M(2, 0xcb200f, 0.133, 0.281, 0.098, 0.16, 31)
const gloss = M(1, 0x4f3030, 0.074, 0.362, 0.213, 0, 31)
const hair = M(1, 0x140d0c, 0.071, 0.43, 0.193, 0, 31)
const loose = M(2, 0x23191a, 0.192, 0.354, 0.11, 0, 31)
const cotton = M(17, 0xb68124, 0.15, 0.588, 0.017, 0, 31)
const warm = M(17, 0xbbaf91, 0.104, 0.715, 0.011, 0, 31)
const trim = M(17, 0xae651e, 0.184, 0.677, 0.011, 0, 31)
const eyeWhite = M(1, 0xb68f77, 0.189, 0.571, 0.012, 0, 31)
const thread = M(17, 0xc69463, 0.079, 0.593, 0.0, 0, 31)
const sole = M(17, 0x472629, 0.178, 0.52, 0.01, 0, 31)
const gold = M(1, 0x955b23, 0.021, 0.193, 0.519, 0, 31)
const step = M(11, 0x835233, 0.035, 0.39, 0.029, 0, 31)
const green = M(17, 0x0c533c, 0.018, 0.358, 0.035, 0.092, 31)
const blank = M(1, 0x877047, 0.19, 0.173, 0.5, 0, 30)
const dark = M(17, 0x391513, 0.068, 0.444, 0.11, 0, 31)
const oval = (g: Mesh, r: number, w: number, z: number, m = skin, b = 0.587) => {
  g.grid(45, 22, TAU * r, w, m, (u, v) => {
    const t = TAU * u
    const width = (1 - smooth(b, 1, v) * 0.185) * (0.893 + 0.172 * Math.sin(PI * v))
    const k = width * r
    return [k * sin(t), v * w, z * k * cos(t), sin(t), 0.003 - 0.07 * cos(PI * v), cos(t) / z]
  })
}
function glance(g: Mesh) {
  // The eyelid aperture is animated separately from the glint.
  g.grid(28, 10, 0.035, 0.013, eyeWhite, (u, v) => {
    let a = (u - 0.5) * 0.032
    let arc = sin(PI * u) ** 0.8
    let y = 0.00063 * (u - 0.5) + arc * (0.011 * v - 0.0051)
    return [a, y, 0.0024 + 0.0028 * arc - 0.0016 * (v - 0.5) ** 2, a * 24, y * 31, 1]
  })
  g.ball(-0.0007, 0.0002, 0.00518, 0.0056, 0.0056, 0.0013, iris, 27, 15)
  g.ball(-0.00061, 0.00037, 0.00651, 0.0031, 0.0039, 0.00061, hair, 17, 11)
  g.ball(-0.0028, 0.00247, 0.00714, 0.00093, 0.001, 0.00062, shine, 15, 8)
  g.ball(0.0015, 0.001, 0.00731, 0.00033, 0.00043, 0.00024, shine, 12, 7)
  const arc = Array.from({ length: 19 }, (_, i): V3 => {
    let u = i / 18
    return [(u - 0.5) * 0.033, 0.00063 * (u - 0.5) + 0.00577 * sin(PI * u) ** 0.79, 0.00286 + 0.0028 * sin(u * PI)]
  })
  g.tube(arc, 0.00097, hair, 9)
}
const shine = M(1, 0xe1a36b, 0.004, 0.13, 0.0, 0.924, 31)
function top(g: Mesh) {
  const R = rand(6173)
  // Smooth sockets, cheek planes and bridge. Rebuild normals from the sculpted
  // profile itself so a nose does not light like a sphere underneath it.
  const exp = Math.exp
  const face = (u: number, v: number): V3 => {
    let f = (v - 0.5) * PI,
      a = TAU * (u - 0.5)
    let y = 0.108 * sin(f),
      n = clamp(cos(a))
    const chin = 1 - 0.236 * smooth(0.027, 0.099, -y) + 0.022 * smooth(0, 0.023, -y)
    const x = 0.0831 * chin * cos(f) * sin(a)
    const weight = (cx: number, cy: number, sx: number, sy: number) =>
      exp(-(((abs(x) - cx) / sx) ** 2 + ((y - cy) / sy) ** 2))
    const nose =
      0.0137 * weight(0.0, -0.033, 0.0088, 0.0095) +
      0.0096 * weight(0, -0.022, 0.009, 0.027) +
      0.0042 * weight(0.009, -0.037, 0.005, 0.005)
    const eyes = 0.0091 * weight(0.031, -0.013, 0.019, 0.012) + 0.0045 * weight(0.041, -0.008, 0.021, 0.023)
    const cheek = 0.0069 * weight(0.039, -0.036, 0.024, 0.027)
    const lips = 0.0098 * weight(0, -0.057, 0.023, 0.019)
    const jaw = 0.0187 * weight(0, -0.084, 0.031, 0.019)
    const z = 0.09 * cos(f) * cos(a) + n * (0.0032 + nose - eyes + cheek + lips + jaw + 0.0037 * smooth(0.021, -0.031, y))
    return [x, y, z]
  }
  g.grid(165, 116, 0.532, 0.356, skin, (u, v) => {
    const p = face(u, v)
    let n = norm(cross(sub(face(u + 0.00061, v), face(u - 0.00061, v)), sub(face(u, v + 0.00074), face(u, v - 0.00074))))
    if (v === 1 || v === 0) n = [0, v === 0 ? -1 : 1, 0]
    return [...p, ...n]
  })
  for (let side of [-1, 1]) {
    g.ball(side * 0.08, -0.015, -0.008, 0.012, 0.024, 0.013, ear, 23, 14)
    g.ball(side * 0.006, -0.038, 0.1048, 0.002, 0.001, 0.0011, lips, 15, 8)
    g.push(0.032 * side, -0.013, 0.077, 0.373 * side)
    const eyebrow = Array.from({ length: 12 }, (_, i): V3 => {
      let t = i / 11
      return [side * (t - 0.5) * 0.033, 0.017 - 0.002 * t + 0.0028 * sin(t * PI), 0.006 - 0.0027 * (2 * t - 1) ** 2]
    })
    for (let j = 0; j < 4; j++)
      g.tube(
        eyebrow.map(([x, y, z]) => [x, y - 0.00049 * j, z + j * 0.00032]),
        0.00054,
        loose,
        7
      )
    g.pop()
  }
  const mouth = (x: number, d: number = 0): V3 => [
    x,
    -0.0584 + 0.0035 * (x / 0.017) ** 2 + d,
    0.0962 - 14 * x * x + 0.11 * d
  ]
  const line = (h: number) => Array.from({ length: 17 }, (_, i) => mouth((0.0168 * (i - 8)) / 8, h))
  g.tube(line(-0.0003), 0.00129, M(9, 0x341211, 0.127, 0.505, 0.0, 0, 31), 12)
  g.tube(line(-0.0028).slice(3, -3), 0.00178, M(9, 0x944232, 0.207, 0.571, 0.0, 0, 31), 14)
  for (let k of [-1, 1]) g.ball(k * 0.0041, -0.05687, 0.0959, 0.0041, 0.00126, 0.00159, lips, 21, 15)
  // Bob: crown, combed fringe, long wisps caught behind the ears and clipped on one side.
  g.ball(0, 0.014, -0.017, 0.096, 0.117, 0.102, hair, 52, 29)
  g.ball(0, 0.104, -0.004, 0.066, 0.029, 0.076, hair, 40, 20)
  for (let j = 0; j < 107; j++) {
    const a = 0.797 + (4.676 * j) / 106
    const length = R(0.161, 0.177) - 0.038 * cos(a)
    let ra = R(0.099, 0.109),
      yaw = R(-0.021, 0.024),
      pitch = R(-0.001, 0.003)
    const lock = (v: number, u: number): V3 => {
      const q = smooth(0.012, 0.688, v)
      const theta = a + (u - 0.5) * 0.113 * (1 - smooth(0.779, 1, v) * 0.636) + sin(v * 4) * 0.037 + yaw
      const height = 0.127 * cos(v * PI * 0.827) - 0.018 * v - 0.019 * v * v
      let rad =
        (0.02 + 0.0829 * sin(min(1, v * 1.711) * half)) * (0.991 + 0.019 * sin(a * 11.7 + v * 4.73)) + (ra - 0.101) * q
      rad += 0.0062 * sin(PI * u) - 0.0031 * smooth(0.867, 1, v)
      return [sin(theta) * rad, height * (1 + 0.313 * (length / 0.15 - 1)) + pitch, cos(theta) * rad - 0.019]
    }
    const m = j % 7 === 0 ? loose : hair
    g.grid(4, 15, 0.011, 0.311, m, (u, v) => {
      let pos = lock(1 - v, u)
      let nor = norm(cross(sub(lock(1 - v, u + 0.003), pos), sub(lock(0.997 - v, u), pos)))
      return [...pos, ...nor]
    })
    if (j % 3 === 0)
      g.tube(
        Array.from({ length: 12 }, (_, i) => lock(0.41 + 0.0539 * i, 0.63)),
        0.00067,
        j % 2 ? hair : gloss,
        6
      )
  }
  for (let j = 0; j < 31; j++) {
    const a = (j - 15) * 0.059
    const bottom = R(0.011, 0.023) + 0.01 * a * a
    g.grid(4, 12, 0.018, 0.124, j % 5 === 0 ? loose : hair, (u, v) => {
      const t = a + (u - 0.5) * (0.141 - 0.035 * v) + 0.17 * v * v
      const b = (1 - v * 0.996) * half
      const r = sin(b) * (0.097 + 0.0063 * sin(u * PI) + 0.002 * cos(a * 5))
      return [
        sin(t) * r,
        bottom + 0.115 * cos(b),
        cos(t) * r - 0.0008 - 0.012 * v,
        sin(b) * sin(t),
        cos(b),
        sin(b) * cos(t)
      ]
    })
  }
  g.push(0.083, 0.04, 0.066, 0.66, 0.2, 0.467)
  g.rod([-0.029, 0, 0], [0.032, 0, 0], 0.005, clip, 12)
  for (let j of [-1, 1]) {
    g.ball(0.018 * j, 0.0, 0.005, 0.013, 0.009, 0.0061, clip, 19, 9)
    g.ball(0.017 * j, 0.001, 0.011, 0.005, 0.004, 0.002, gold, 14, 8)
  }
  g.pop()
}
function uniform(g: Mesh) {
  // Belt at the origin. Vertical fluting in the skirt, a loose cotton smock above the waist.
  g.grid(137, 27, 0.827, 0.38, cotton, (u, v) => {
    const a = TAU * u,
      phase = 22 * a + 0.461 * sin(6 * a + 0.171) + v * 0.493
    const r = 0.171 - 0.088 * v + 0.0083 * cos(phase) + 0.0024 * sin(phase * 2 + 1.7)
    const d = 0.19 * sin(phase) - 0.098 * cos(phase * 2 + 1.7)
    return [
      r * sin(a),
      -0.323 * (1 - v) + 0.005 * cos(phase * 0.5) * (1 - v),
      0.824 * r * cos(a),
      sin(a) + d * cos(a),
      -0.27,
      cos(a) - d * sin(a)
    ]
  })
  g.grid(137, 3, 0.827, 0.019, trim, (u, v) => {
    const a = TAU * u,
      phase = 22 * a + 0.461 * sin(6 * a + 0.171)
    const r = 0.173 - 0.0043 * v + 0.0083 * cos(phase) + 0.0024 * sin(phase * 2 + 1.7)
    return [r * sin(a), -0.321 + 0.005 * cos(phase * 0.5) + v * 0.013, 0.824 * r * cos(a), sin(a), -0.22, cos(a)]
  })
  g.ball(0, 0.119, 0, 0.128, 0.179, 0.079, warm, 39, 23)
  g.ball(0, 0.231, 0, 0.141, 0.069, 0.077, warm, 39, 23)
  g.push(0, -0.014, 0)
  oval(g, 0.113, 0.156, 0.81, cotton, 0.661)
  g.pop()
  g.ball(0, 0.15, 0, 0.112, 0.068, 0.095, cotton, 36, 21)
  g.ball(0, 0.003, 0.0, 0.119, 0.034, 0.094, trim, 37, 19)
  g.cyl(0, 0.297, 0, 0.046, 0.11, skin, 31, 0.01)
  for (let k of [-1, 1]) {
    const s = k * 0.081
    g.tube(
      [
        [s, 0.132, 0.071],
        [s, 0.23, 0.067],
        [s, 0.277, 0.043],
        [s, 0.29, -0.012],
        [s, 0.259, -0.059],
        [s, 0.14, -0.06]
      ],
      0.016,
      cotton,
      15
    )
    g.ball(s, 0.183, 0.075, 0.009, 0.009, 0.004, gold, 18, 13)
    g.push(s * 0.481, 0.269, 0.063, 0, 0.459, 0.46 * k)
    g.ball(0, 0, 0, 0.039, 0.026, 0.008, warm, 24, 13)
    g.pop()
  }
  for (let j = 0; j < 3; j++) g.ball(0, 0.089 + 0.035 * j, 0.093, 0.005, 0.005, 0.003, thread, 18, 9)
}
function imprint(g: Mesh, m = green) {
  for (let i = 0; i < 5; i++) {
    const t = (i * TAU) / 5,
      r = 0.014
    const p = (d: number, v: number): V3 => [r * d * sin(t + v), r * d * cos(t + v), 0]
    g.quad([0, 0, 0], p(0.437, PI / 5), p(1, 0), p(0.437, -PI / 5), m)
  }
}
function palm(g: Mesh) {
  // Right hand in millimetres. Flatten the metacarpals and thumb pad against the glass.
  const h = new Sculpt([-55, -34, -34], [139, 193, 83], 1.159)
  h.stroke([0, -3, -4], [1, 17, 4], 18.6, 21.6, 8, 0.883)
    .stroke([-3, 15, 8], [-1, 39, 9.8], 21.7, 30, 9.5, 0.485)
    .stroke([-16.3, 25, 9.1], [-23.6, 51, 10.2], 10.7, 9, 7.1, 1.08)
    .stroke([-21, 49, 10.2], [21.1, 53, 11.5], 10.8, 11.7, 7.1, 0.914)
    .stroke([12.4, 19.7, 11.8], [23.2, 33, 13.8], 15.1, 13, 9.1, 0.898)
    .stroke([16, 14, 10.3], [34.6, 27.4, 14.9], 12.8, 10.6, 7.7, 0.89)
    .stroke([24, 34, 12.3], [32, 33.6, 14.4], 8.2, 5.3, 6, 0.712)
    .stroke([32, 27, 13.8], [47, 42.2, 16.5], 10.23, 8.23, 4.8)
    .stroke([46, 41.6, 16.6], [58.3, 49.6, 18.4], 8.4, 7.9, 2.13)
  // Pinkie, ring, middle, index. Offset PIP and DIP pads and taper each distal joint.
  const fingers: [number, number, number, number, number, number][] = [
    [-23.2, 53, -0.36, 48.7, 6.48, -1.67],
    [-8.1, 57, -0.14, 63.3, 7.49, -0.82],
    [7.6, 58, 0.071, 68.2, 7.73, 0.62],
    [22.8, 57, 0.235, 63.4, 7.53, 1.97]
  ]
  const creases: V3[] = []
  for (const [x, y, a, f, r, c] of fingers) {
    const pad = (u: number): V3 => [
      x + sin(a) * f * u + c * sin(u * PI),
      y + cos(a) * u * f,
      11.71 + 8.46 * smooth(-0.11, 0.889, u)
    ]
    const p = pad(0.466),
      q = pad(0.738),
      end = pad(1)
    h.stroke(pad(-0.071), p, r * 1.21, r * 0.957, 4.71, 0.982)
      .stroke(p, q, r * 0.99, r * 0.871, 1.64, 1.01)
      .stroke(q, end, r * 0.847, r * 0.798, 1.71, 1.08)
    creases.push(p, q, pad(0.126))
  }
  h.form(g, press, (x, y, z) => {
    const falloff = (v: number) => 1 - smooth(0.027, 1.06, abs(v))
    const palm = 1 - smooth(38, 66, y)
    let shade = 0.938 + 0.057 * sin(x * 0.117 + y * 0.061) + 0.094 * smooth(19, 26.2, z)
    if (z > 16) {
      let grip = 0
      if (y < 67 && abs(x) < 30) {
        grip += 0.214 * falloff(y - 37 + 0.32 * x + 0.0032 * x * x) * smooth(-24, -9, x) * (1 - smooth(17, 21, x))
        grip += 0.158 * falloff(y - 52 - 0.09 * x - 0.0051 * x * x) * smooth(-31, -20, x) * (1 - smooth(4, 24, x))
        grip += 0.172 * falloff(x - 12 - 0.716 * y + 0.0114 * y * y) * smooth(9, 17, y) * (1 - smooth(24, 37, y))
      }
      for (const [u, v] of creases)
        if (abs(y - v) < 4 && abs(x - u) < 5.5) grip += 0.256 * falloff(y - v + 0.014 * (x - u) ** 2 + 0.0025 * (x - u) * x)
      shade -= grip * smooth(16, 20, z)
      shade += palm * 0.052
    }
    return shade * (1 - 0.265 * (1 - smooth(-8, 24, y)))
  })
  // Ink hugs the curved pad. Subdivide radially so the centre can't disappear into the skin.
  for (let i = 0; i < 10; i++) {
    const theta = (TAU * i) / 10
    const vertex = (angle: number, length: number): [number, number] => [1 + length * sin(angle), length * cos(angle)]
    let a = vertex(theta, i % 2 ? 5.772 : 13.171),
      b = vertex(theta + 0.2 * PI, i % 2 ? 13.171 : 5.772)
    g.grid(7, 9, 0.01, 0.015, green, (u, v) => {
      let x = 1 + mix(a[0], b[0], u) * v,
        y = 43 + mix(a[1], b[1], u) * v
      let z = h.front(x, y)
      return [x * 0.001, y * 0.001, z * 0.001 + 0.000169, z - h.front(x + 1, y), z - h.front(x, y + 1), 1]
    })
  }
}
function cuff(g: Mesh) {
  g.ball(0, 0.039, 0, 0.059, 0.067, 0.061, warm, 30, 19)
  g.lathe(
    0,
    0,
    0,
    [
      [0.056, 0.049],
      [0.056, 0.066],
      [0.047, 0.096],
      [0.051, 0.146],
      [0.053, 0.159],
      [0.056, 0.166]
    ],
    warm,
    32
  )
  g.ring(0, 0.161, 0, 0.051, 0.0035, thread, 31)
  g.cyl(0, 0.174, 0, 0.034, 0.038, skin, 25, 0.008)
}
function forearm(g: Mesh) {
  g.lathe(
    0,
    0,
    0,
    [
      [0.019, -0.018],
      [0.031, -0.007],
      [0.032, 0.023],
      [0.034, 0.066],
      [0.026, 0.13],
      [0.019, 0.19],
      [0.018, 0.205]
    ],
    skin,
    31
  )
  g.ball(0, 0, 0, 0.031, 0.031, 0.032, ear, 26, 14)
  g.ball(0, 0.201, 0, 0.0196, 0.0198, 0.0194, skin, 29, 15)
}
function stocking(g: Mesh) {
  g.cyl(0, 0.141, 0, 0.026, 0.241, skin, 31, 0.021)
  g.lathe(
    0,
    0,
    0,
    [
      [0.028, 0.188],
      [0.039, 0.216],
      [0.044, 0.256],
      [0.051, 0.472],
      [0.061, 0.517],
      [0.061, 0.584]
    ],
    skin,
    32
  )
  g.lathe(
    0,
    0.011,
    0,
    [
      [0.032, 0.011],
      [0.034, 0.029],
      [0.031, 0.089],
      [0.038, 0.125],
      [0.038, 0.132]
    ],
    warm,
    31
  )
  g.ring(0, 0.148, 0, 0.036, 0.003, thread, 26)
  g.ball(0, 0.031, 0.033, 0.044, 0.033, 0.084, sole, 28, 14)
  g.ball(0, 0.016, 0.032, 0.047, 0.021, 0.088, blackSole, 29, 16)
  g.tube(
    [
      [-0.034, 0.038, 0.057],
      [-0.017, 0.059, 0.047],
      [0.018, 0.059, 0.047],
      [0.033, 0.038, 0.057]
    ],
    0.007,
    sole,
    10
  )
}
const blackSole = M(2, 0x1c1014, 0.214, 0.312, 0.163, 0, 31)

function stampView(g: Mesh) {
  imprint(g)
}
function mirrorPane(g: Mesh) {
  g.plane(0, 0, 0, 1, 1, blank)
}
export const guestParts = {
  guestTop: top,
  guestEye: glance,
  guestFrock: uniform,
  guestHand: palm,
  guestArm: forearm,
  guestSleeve: cuff,
  guestLeg: stocking,
  stampView,
  mirrorPane
}
type Prop = (tag: string, m: mat4, flags?: { translucent?: boolean; noShadow?: boolean; noMirror?: boolean }) => void
type WindowScene = { visitor?: { time: number; at?: number; late?: boolean; stand?: number; stamp?: number } }
const under: V3 = [0, -1, 0]
// Standard two-bone solve. Fixed limb lengths rather than pulling a sleeve into the glass.
function joint(obj: Prop, shoulder: V3, target: V3, k: number, s: number) {
  const len = 0.2,
    leg = 0.207
  const gaze = norm(sub(target, shoulder))
  const d = clamp(dist(shoulder, target), 0.09, len + leg - 0.0001)
  const normal: V3 = [0.744 * k, -1, 0.006]
  const tangent = norm(sub(normal, mul(gaze, dot(normal, gaze))))
  const along = (leg * leg - len * len + d * d) / (2 * d)
  const elbow = mad(mad(shoulder, gaze, along), tangent, sqrt(max(0.0, leg * leg - along * along)))
  const hand = mad(shoulder, gaze, d)
  for (let i of [0, 1]) {
    const a = i === 0 ? shoulder : elbow,
      b = i === 0 ? elbow : hand
    const axis = norm(sub(b, a))
    const x = norm(cross(axis, [0.0, 0.0, 1]))
    const z = cross(x, axis)
    const m = mat4.fromValues(...x, 0, ...axis, 0, ...z, 0, ...a, 1)
    obj(i === 0 ? 'guestSleeve' : 'guestArm', m)
  }
  obj('guestHand', pose(hand, PI - 0.427 * (1 - s) * k, -0.423 * (1 - s), -0.149 * k - 2.602 * k * (1 - s), [-k, 1, 1]))
}
export function guestMotion(g: Stage, obj: Prop, opt: WindowScene) {
  const q = opt.visitor
  if (!q || g.id !== 'summer') return
  const t = q.time,
    T = q.at ?? 1.75
  const at = 0.527
  const f = smooth(0.4, 1.817, t),
    base = q.stand ?? 1
  const rock = 0.003 * sin(t * 2.39),
    still = 1 - smooth(T + 6.92, T + 7.79, t)
  const pass = 1 - smooth(-3.67, -0.997, t),
    turn = 1 - smooth(-2.417, -0.89, t)
  const yaw = PI - 1.477 * turn
  const stride = (t + 3.046) * 5.283
  const pace = 1 - smooth(-1.921, -0.969, t)
  const walk = sin(stride) * pace
  const height = (0.806 + 0.061 * f) * base + rock - 0.038 + 0.041 * pace + 0.017 * (1 - cos(stride * 2)) * pace
  const x = at - 0.012 + 0.03 * cos(t * 1.12) - 2.194 * pass
  const z = 9.072 + 0.021 * cos(t * 1.46) + 0.053 * (1 - f) + 0.298 * pass
  const neck = height + 0.397
  if (!q.late) {
    const head = pose(
      [x - 0.024 + 0.091 * turn, neck, z - 0.092 + 0.087 * turn],
      PI + 0.014 + 0.115 * cos(1.264 * t) - 1.253 * turn,
      -0.023 - 0.121 * f,
      0.074 - 0.308 * smooth(T + 0.734, T + 1.989, t) + 0.018 * walk
    )
    obj('guestTop', head)
    let blink = 1
    for (let time of [0.019, 2.839, 5.047, 6.911]) {
      blink -= 0.929 * smooth(time - 0.083, time, t) * (1 - smooth(time, time + 0.142, t))
    }
    for (let side of [-1, 1]) {
      let eyes = pose([side * 0.032, -0.013, 0.077], 0.373 * side, 0, 0.015 * side, [1, blink, 1])
      obj('guestEye', mat4.multiply(mat(), head, eyes))
    }
    const body = pose([x, height, z - 0.027], yaw + 0.068 * walk, 0.108 - 0.057 * pace, rock * 3 + 0.03 * walk)
    obj('guestFrock', body)
    for (let k of [-1, 1]) {
      const shoe = pt(body, k * 0.078, 0, 0.047 * k + 0.202 * k * walk)
      const rise = 0.083 * pace * max(0, k * cos(stride))
      obj(
        'guestLeg',
        pose(
          [mix(shoe[0], at - k * 0.08, 1 - pace), -0.011 + rise, mix(shoe[2], 9.107 - 0.047 * k, 1 - pace)],
          yaw - 0.136 * k,
          -0.291 * k * walk,
          0.021 * k,
          [1, 1.199, 1]
        )
      )
      const stay = k === 1 ? 1 : 0.927
      const left = k === -1 ? 0.651 : 0.0
      const u = smooth(T - 0.789 + left, T + left, t) * still
      const shoulder = pt(body, k * 0.124, 0.246, 0.008)
      // The far palm taps three times. The near palm, and its print, never slide.
      let knock = 0
      if (k === -1)
        for (const tap of [5.88, 6.152, 6.547])
          knock += 0.041 * smooth(tap - 0.197, tap - 0.068, t) * (1 - smooth(tap - 0.068, tap, t))
      const dest: V3 = [at - k * (0.159 + 0.022 * stay), k === 1 ? 1.191 : 1.157, 8.805 + knock]
      const rest = pt(body, k * 0.179, -0.123, 0.062 - 0.147 * k * walk)
      joint(obj, shoulder, add(blend(rest, dest, u), [0, 0.014 * sin(u * PI), -0.077 * sin(u * PI)]), k, u)
    }
  }
  if ((q.stamp ?? 0) > 0.001) {
    obj('stampView', pose([at - 0.18553, 1.23382, 8.778], PI, 0, 0.149, 0.937))
  }
}
export function coldPane(g: Stage, obj: Prop, opt: WindowScene) {
  if (!opt.visitor || g.id !== 'summer') return
  // The streaked outer pane is 8 mm behind the warm interior reflection.
  for (let j of [0, 1, 2, 3, 4, 5]) {
    let h = j === 2 || j === 3 ? 0.251 : 0.565
    const x = 1.028 * (j - 2.5)
    obj('mirrorPane', pose([x, (h + 2.064) * 0.5, 8.763], PI, 0, 0, [0.968, 2.068 - h, 1]), {
      translucent: true,
      noMirror: true,
      noShadow: true
    })
  }
}
