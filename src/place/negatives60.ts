import { M, decal, lamp, type Mesh } from '../graphics/mesh.ts'
import { type Stage, ink, brass, ivory, walnut, bakelite, paper } from './stage.ts'
import { PI, half, TAU, sin, cos, X, type V3 } from '../core/math.ts'
import { P } from './type.ts'
import { deskLamp, cassette, book, mug, phone } from './objects.js'

// Two exhibits on the same table. All page measurements are in metres.
// The left-hand print is always held by four black paper corners.
const up: V3 = [0, 0, -1]
const leather = M(17, 0x544536, 0.184, 0.635, 0.173)
const black = M(17, 0x221e1b, 0.142, 0.541, 0.155)
const bone = M(18, 0xe7dcbb, 0.286, 0.506, 0.157)
const gilt = M(1, 0xaa7943, 0.19, 0.225, 0.741)
const bond = M(18, 0xefe9d8, 0.25, 0.457, 0.172)
const ferrule = M(1, 0xb83921, 0.165, 0.399, 0.31)
const pencil = M(1, 0x24504c, 0.183, 0.312, 0.36)
const blood = M(1, 0x812013, 0.134, 0.131, 0.317)
const rubber = M(17, 0x5b2520, 0.183, 0.484, 0.07)
const twine = M(17, 0x7e3c27, 0.158, 0.547, 0.151)
const grain = M(18, 0x9b693d, 0.224, 0.636, 0.081)
const squares = [
  [P.parents60, P.noteM60],
  [P.helmet60, P.noteF60],
  [P.birthday60, P.noteA60],
  [P.years60, P.noteB60]
]
function mount(g: Stage, i: number) {
  const x = i % 2 === 0 ? -0.428 : -0.204
  const z = i < 2 ? 0.95 : 1.15
  g.push(x, 0.034, z, [0.018, -0.015, -0.011, 0.041][i]).detail(1139)
  g.box(0, -0.00055, 0, 0.181, 0.0011, 0.125, bond, 0.00039)
  g.print(0, 0.00013, 0, 0.171, 0.1133, decal(squares[i][0], 0.269, 0.102), X, up)
  g.pin('print' + i, 0, 0.00016, 0)
  g.print(0, 0.00017, 0.079, 0.129, 0.129 / 4.8, squares[i][1], X, up)
  for (let a of [-1, 1])
    for (let b of [-1, 1]) {
      g.push(0.086 * a, 0.00021, 0.058 * b, (PI * a * b) / 4)
      g.box(0, 0, 0, 0.019, 0.0006, 0.0055, black, 0.00023)
      g.box(0, 0.00032, -0.00159 * b, 0.017, 0.0001, 0.00037, gilt)
      g.pop()
    }
  g.pop()
}
function album(g: Stage) {
  g.push(-0.316, 0.0, 1.053).detail(711)
  g.box(0, 0.006, 0, 0.478, 0.0118, 0.46, leather, 0.0038, 4)
  for (const d of [-1, 1]) {
    g.push(0.114 * d, 0, 0)
    g.box(0, 0.019, 0, 0.223, 0.017, 0.436, bone, 0.001)
    for (let k = 0; k < 7; k++) {
      g.box(
        0,
        0.014 + k * 0.00221,
        -0.00028 * sin(k * 1.62),
        0.224,
        0.00154,
        0.4375 + 0.00038 * sin(k * 5.77),
        k === 3 ? grain : bond,
        0.00029
      )
    }
    g.box(0, 0.0307, 0, 0.221, 0.005, 0.438, bone, 0.0006)
    g.pop()
    g.tube(
      [
        [0.004 * d, 0.029, -0.218],
        [0.007 * d, 0.034, 0],
        [0.005 * d, 0.028, 0.218]
      ],
      0.0028,
      bone,
      12
    )
  }
  for (let k = -6; k <= 6; k++) {
    let z = k * 0.032
    g.push(0, 0.021, z, 0, half)
    g.ring(0, 0, 0, 0.0164, 0.00103, gilt, 32).ring(0, 0.00184, 0, 0.0164, 0.00091, gilt, 32)
    g.pop()
  }
  g.pop()
  for (let i = 0; i < 4; i++) mount(g, i)
}
function stampPad(g: Mesh) {
  g.detail(675)
  g.cyl(0, 0.004, 0, 0.039, 0.008, bakelite, 80, 0.002)
  g.cyl(0, 0.009, 0, 0.034, 0.004, gilt, 80, 0.001)
  g.cyl(0, 0.011, 0, 0.032, 0.003, rubber, 80, 0.00052)
  for (let j = 0; j < 11; j++) {
    const a = j * 2.3993,
      r = 0.0086 + 0.0202 * (j / 11)
    g.cyl(r * cos(a), 0.0126, r * sin(a), 0.0042, 0.00043, blood, 29)
  }
  g.push(-0.072, 0.004, -0.023, 0, -0.096, 0.014)
  g.cyl(0, 0.001, 0, 0.039, 0.007, bakelite, 72, 0.002)
  g.ring(0, 0.004, 0, 0.033, 0.00061, gilt, 64).ring(0, 0.004, 0, 0.03, 0.00034, gilt, 64)
  g.pop()
}
function braid(g: Mesh, n: number) {
  const a = n ? -0.003 : 0.003
  g.tube(
    [
      [0, 0.001, 0],
      [0.037, 0.001, 0.047],
      [0.079, 0.001, 0.064],
      [0.127, 0.001, 0.071],
      [0.167, 0.001, 0.107 + a],
      [0.19, 0.001, 0.096],
      [0.221, 0.003, 0.131]
    ],
    0.0017,
    twine,
    9
  )
  g.tube(
    [
      [0, 0.001, 0],
      [0.013, 0.004, 0.029],
      [0.028, 0.024, 0.022 + a],
      [0.016, 0.018, -0.009],
      [0.004, 0.012, -0.003],
      [0, 0.001, 0]
    ],
    0.0012,
    twine,
    11
  )
}
function files(g: Stage) {
  g.push(0.267, 0, 1.046).detail(561)
  g.box(0, 0.006, 0, 0.342, 0.012, 0.434, leather, 0.0032)
  for (let j = 0; j < 6; j++) {
    g.push(0.0016 * cos(3.7 * j), 0.0135 + j * 0.00338, 0.002 * sin(j * 5), 0.009 * sin(j * 4.92))
    g.box(0, 0, 0, 0.312, 0.00324, 0.423, j % 2 ? paper : bond, 0.00065)
    g.pop()
  }
  g.box(0, 0.0331, 0, 0.304, 0.001, 0.414, bond, 0.00043)
  g.print(0, 0.03372, 0, 0.29, 0.29 / 0.72, decal(P.charge60, 0.579, 0.038), X, up)
  g.pin('use', 0, 0.034, 0)
  for (let i of [-1, 1]) {
    g.push(-0.144, 0.034, 0.084 * i)
    g.cyl(0, 0.00022, 0, 0.0058, 0.00071, brass, 47, 0.00022)
    g.cyl(0, 0.00066, 0, 0.00376, 0.00021, ink, 47)
    g.tube(
      [
        [0, 0.001, 0],
        [-0.014, 0.003, 0],
        [-0.021, -0.003, -0.002],
        [-0.023, -0.026, -0.003],
        [-0.011, -0.03, -0.003]
      ],
      0.00157,
      twine,
      11
    )
    g.pop()
  }
  g.push(0.218, 0.0, 0.153, -0.206)
  stampPad(g)
  g.pop()
  g.push(0.155, 0.001, -0.215, 0.362).detail(330)
  for (let i = 0; i < 3; i++)
    book(g, 0.072, i * 0.038, 0, 0.204, 0.036, 0.28, i % 2 ? grain : leather, 0.085 * sin(i * 2.31))
  g.box(0.064, 0.115, 0.003, 0.125, 0.001, 0.049, bone)
  g.print(0.064, 0.1157, 0.003, 0.121, 0.046, P.index60, X, up)
  g.pop().pop()
  g.push(0.061, 0, 1.237, 0.274)
  braid(g, 0)
  braid(g, 1)
  g.pop()
}
function stamp(g: Mesh) {
  g.cyl(0, 0.002, 0, 0.027, 0.004, rubber, 72, 0.0007)
  g.cyl(0, 0.008, 0, 0.029, 0.009, bakelite, 72, 0.0013)
  g.cyl(0, 0.013, 0, 0.024, 0.0031, gilt, 72, 0.001)
  g.lathe(
    0,
    0.013,
    0,
    [
      [0.021, 0],
      [0.021, 0.006],
      [0.019, 0.008],
      [0.012, 0.011],
      [0.009, 0.014],
      [0.008, 0.019],
      [0.008, 0.024],
      [0.01, 0.032],
      [0.017, 0.044],
      [0.018, 0.048],
      [0.017, 0.052],
      [0.015, 0.055],
      [0.011, 0.058],
      [0.001, 0.06]
    ],
    blood,
    88
  )
  g.ring(0, 0.026, 0, 0.0095, 0.0013, gilt, 52)
}
function lead(g: Mesh) {
  // Tip at origin. The shavings and six graphite faces are visible in the last shot.
  g.lathe(
    0,
    0,
    0,
    [
      [0.00021, 0],
      [0.00078, 0.0029],
      [0.00087, 0.004]
    ],
    ink,
    33
  )
  g.lathe(
    0,
    0,
    0,
    [
      [0.0008, 0.0037],
      [0.00341, 0.015],
      [0.00349, 0.017]
    ],
    grain,
    32
  )
  g.cyl(0, 0.078, 0, 0.00388, 0.124, pencil, 6)
  for (let i = 0; i < 6; i++) {
    g.push(0, 0, 0, (i * TAU) / 6)
    g.box(0, 0.064, 0.00374, 0.00031, 0.092, 0.00016, gilt, 0.00004)
    g.pop()
  }
  g.cyl(0, 0.141, 0, 0.00379, 0.009, gilt, 48, 0.00067)
  g.cyl(0, 0.146, 0, 0.00377, 0.003, ferrule, 48, 0.00027)
}
function background(g: Stage) {
  // The area lamp on the quay shines through two missing slats.
  const slat = M(1, 0x5e716c, 0.263, 0.262, 0.457)
  g.detail(192)
  g.box(0, -0.653, 0.161, 2.633, 1.416, 0.093, leather)
  g.box(-0.678, 0.656, 0.23, 1.146, 1.338, 0.077, leather)
  g.print(-0.502, 0.463, 0.274, 0.356, 0.494, P.charge60)
  g.box(0.639, 0.549, 0.057, 1.395, 1.156, 0.031, lamp(0xa0d1f6, 0.784))
  g.box(0.284, 0.513, 0.139, 0.04, 1.208, 0.052, walnut, 0.004)
  g.box(-0.06, 0.513, 0.188, 0.046, 1.208, 0.064, walnut, 0.003)
  for (let j = 0; j < 25; j++)
    if (j !== 5 && j !== 12) {
      g.push(0.609, 0.091 + j * 0.032, 0.252, 0, -0.501 + sin(j * 0.314) * 0.111)
      g.box(0, 0, 0, 1.289, 0.0027, 0.037, slat, 0.0012)
      g.pop()
    }
  for (let x of [0.122, 0.578, 1.031]) {
    g.tube(
      [
        [x, 0.078, 0.274],
        [x, 1.031, 0.274]
      ],
      0.0027,
      grain
    )
  }
  g.light(0.154, 0.461, 0.371, 0x88c7ff, 0.076, [0.112, 0.192, 0.018])
  g.box(-0.709, 0.113, 0.391, 0.362, 0.326, 0.234, walnut, 0.004)
  for (let k = 0; k < 13; k++) {
    g.push(-0.87 + 0.025 * k, 0.27, 0.372, 0, 0, 0.051 * sin(k * 3.8))
    g.box(
      0,
      0.172,
      0.033,
      0.023,
      0.337 + 0.039 * sin(k * 2.13),
      0.166,
      k % 5 === 0 ? leather : k % 3 === 0 ? grain : black,
      0.003
    )
    g.box(0, 0.091, 0.116, 0.019, 0.066, 0.0014, bone)
    g.pop()
  }
}
export function negatives60(g: Stage) {
  background(g)
  g.detail(279).box(0, -0.037, 1.034, 1.832, 0.074, 1.193, walnut, 0.0116)
  for (let j = 0; j < 7; j++) g.box(0, 0.00063, 0.532 + 0.165 * j, 1.823, 0.0011, 0.164, walnut, 0.00042)
  album(g)
  files(g)
  deskLamp(g, -0.644, 0.001, 0.718, 0.588, true)
  g.push(0.084, 0.002, 0.606, 0.21)
  phone(g, false, false, true)
  g.pop()
  g.push(-0.648, 0.002, 1.244, 0.294)
  cassette(g, 0, 0.0, 0, -0.07, 1)
  cassette(g, 0.006, 0.027, 0.009, -0.27, 0)
  g.pop()
  mug(g, -0.637, 0.003, 1.023, 0.053, ivory)
  book(g, -0.341, 0.003, 0.637, 0.229, 0.039, 0.246, bakelite, -0.061)
  g.light(0.275, 0.581, 1.299, 0x95c3ff, 0.145, [0.29, 0.061, 0.149])
  g.light(0.493, 0.339, 0.862, 0xffd393, 0.068, [0.203, 0.043, 0.12])
  g.light(-0.262, 0.338, 1.062, 0xffe8bd, 0.069, [0.133, 0.032, 0.16])
  g.light(-0.119, 0.227, 1.412, 0xffbe6c, 0.036, [0.093, 0.026, 0.11])
}
export const lastPieces60 = {
  stamp60: stamp,
  marked60: (g: Mesh) => g.print(0, 0, 0, 0.052, 0.052, P.stamp60, X, up),
  graphite60: (g: Mesh) => g.box(0, 0, 0, 1, 0.000092, 0.001063, ink),
  pencil60: lead
}
