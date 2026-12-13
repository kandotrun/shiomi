import { type Mesh, M, decal, lamp } from '../graphics/mesh.ts'
import {
  type Stage,
  gun,
  wood,
  bark,
  walnut,
  marine,
  cream,
  ivory,
  chalk,
  blue,
  green,
  brass,
  zinc,
  bakelite,
  copper,
  coal,
  rubber,
  red,
  cloth,
  paper,
  fuse
} from './stage.ts'
import { phone, book, mug, cassette, photo, deskLamp } from './objects.js'
import { type V3, PI, TAU, half, sin, cos, abs, min, max, rand, mat4, smooth, pose, X, Y, Z } from '../core/math.ts'
import { P } from './type.ts'
const up: V3 = [0, 0, -1]
const board = M(14, [0.88, 0.56, 0.371], 0.48, 0.306)
const back = M(18, 0xf6e3c1, 0.213, 0.558)
const frame = M(2, 0x211714, 0.124, 0.159, 0.318)
const black = M(1, 0x14151a, 0.19, 0.242, 0.486)
const steel = M(3, 0xbeae86, 0.327, 0.172, 0.711)
const felt = M(11, 0x183e38, 0.346, 0.675)
const pitch = M(1, 0x371210, 0.142, 0.131, 0.234)
const ink = M(9, 0x731414, 0.056, 0.599)
const gild = M(1, 0xc69d46, 0.153, 0.114, 0.726)
const carton = M(12, 0xba8e62, 0.365, 0.433)
const egg = M(18, 0xd8c9aa, 0.213, 0.563)
const pad = M(3, 0x445554, 0.361, 0.229, 0.646)
const cyan = M(11, 0x0d4864, 0.256, 0.54)
const fine = M(11, 0x3e1508, 0.179, 0.47)
const skirting = M(2, 0x1e1711, 0.343, 0.243, 0.419)
function pen(g: Mesh, x: number, y: number, z: number, theta: number, redInk = false) {
  g.push(x, y, z, theta, half)
  let m = redInk ? pitch : black
  g.lathe(
    0,
    0,
    0,
    [
      [0.001, -0.071],
      [0.004, -0.067],
      [0.005, -0.064],
      [0.005, 0.017],
      [0.0047, 0.019],
      [0.0047, 0.032],
      [0.0041, 0.041],
      [0.0035, 0.042]
    ],
    m,
    22
  )
  for (let j of [0, 1]) g.ring(0, j * 0.031 - 0.038, 0, 0.005, 0.0007, gild, 21, 5)
  g.ring(0, -0.059, 0, 0.005, 0.00076, gild, 21, 5)
  g.tube(
    [
      [0, -0.061, 0.0046],
      [0, -0.062, 0.0071],
      [0, -0.033, 0.0071],
      [0, -0.032, 0.0061]
    ],
    0.00091,
    gild,
    11
  )
  g.ring(0, 0.02, 0, 0.0049, 0.00059, gild, 22, 5)
  g.push(0, 0.041, 0, 0, half)
  g.grid(9, 4, 0.012, 0.021, gild, (u, v) => {
    let val = (u - 0.5) * 2,
      size = (1 - v * v) * 0.004 + 0.0004
    return [size * val, 0.002 * (1 - val * val), -0.022 * v, 0.3 * val, 0.97, 0]
  })
  g.box(0, 0.0021, -0.014, 0.00042, 0.00021, 0.015, black)
  g.ball(0, 0.002, -0.009, 0.00082, 0.00041, 0.00082, black)
  g.pop()
  g.pop()
}
function pastePot(g: Mesh, x: number, z: number) {
  g.push(x, 0.0, z, -0.314)
  g.cyl(0, 0.023, 0, 0.044, 0.044, steel, 39, 0.004)
  g.ring(0, 0.047, 0, 0.041, 0.0022, black, 39, 6)
  g.cyl(0, 0.047, 0, 0.039, 0.002, ink, 39)
  g.push(0, 0.042, -0.047, 1.177, -1.971)
  g.cyl(0, 0.041, 0, 0.044, 0.009, pitch, 44, 0.003)
  g.cyl(0, 0.044, 0, 0.042, 0.006, gild, 39, 0.002)
  g.pop()
  g.pop()
}
function clip(g: Mesh, x: number, y: number, z: number, a: number) {
  g.push(x, y, z, a)
  const l = 0.018
  g.tube(
    [
      [0.002, 0.002, 0.009],
      [0.002, 0.002, -0.011],
      [0, 0.002, -0.014],
      [-0.003, 0.002, -0.012],
      [-0.003, 0, l],
      [0.003, 0, l],
      [0.004, 0.001, -l],
      [0, 0.002, -l - 0.002],
      [-0.005, 0.002, -l],
      [-0.005, 0.002, 0.007]
    ],
    0.00055,
    steel,
    10
  )
  g.pop()
}
function archiveStack(g: Stage, x: number, y: number, z: number, a: number, count: number) {
  g.push(x, y, z, a)
  for (let j = 0; j < count; j++) {
    g.push(g.rng(-0.007, 0.007), j * 0.033, 0, g.rng(-0.047, 0.056))
    g.box(0, 0.017, 0, 0.249, 0.032, 0.33, j % 3 === 1 ? carton : egg, 0.003)
    for (let k of [0, 1]) {
      g.box(0.003, 0.003 + k * 0.026, 0.002, 0.267, 0.004, 0.344, j % 2 ? cyan : felt, 0.001)
      g.box(0, 0.009 + k * 0.011, 0.003, 0.246, 0.0009, 0.332, back)
    }
    g.box(0.128, 0.016, 0, 0.02, 0.029, 0.34, frame, 0.005)
    g.box(0, 0.031, 0, 0.022, 0.002, 0.339, carton)
    if (j === count - 1) {
      g.box(-0.012, 0.032, -0.045, 0.131, 0.002, 0.059, carton, 0.001)
      g.print(-0.012, 0.0331, -0.045, 0.125, 0.055, P.replyTag, X, up)
    }
    g.pop()
  }
  g.pop()
}
function rack(g: Stage, x: number, y: number, z: number) {
  g.push(x, y, z, -0.067)
  for (let j of [0, 1, 2]) {
    g.box(0, 0.011 + 0.083 * j, 0, 0.317, 0.01, 0.231, pad, 0.002)
    for (let i of [-1, 1]) {
      g.box(0.156 * i, 0.029 + 0.083 * j, 0, 0.006, 0.04, 0.231, pad, 0.001)
      g.cyl(0.143 * i, 0.048 + 0.083 * j, -0.087, 0.004, 0.079, gild, 12)
    }
    g.box(0, 0.04 + 0.083 * j, 0, 0.296, 0.054, 0.209, egg, 0.003)
    for (let k = 0; k < 10; k++) {
      let t = 0.023 + 0.083 * j + k * 0.0046
      g.box(g.rng(-0.003, 0.003), t, g.rng(-0.005, 0.005), 0.294, 0.0016, 0.21, k % 2 ? carton : back)
    }
    g.box(0.0, 0.016 + 0.083 * j, 0.113, 0.31, 0.017, 0.004, steel, 0.001)
  }
  g.box(0, 0.247, 0, 0.302, 0.003, 0.212, carton)
  g.print(0, 0.2488, 0.032, 0.119, 0.052, P.dropBack, X, up)
  g.pop()
}
function received(g: Mesh) {
  // Each sheet has its own fibres and actual thickness, including at the corners.
  g.box(0, -0.00083, 0, 0.219, 0.00166, 0.301, back, 0.0007)
  g.print(0, 0.00012, 0, 0.219, 0.301, P.petition, X, up)
}
function replyHand(g: Mesh) {
  g.cyl(0, 0.001, 0, 0.023, 0.002, ink, 41, 0.0005)
  g.cyl(0, 0.0035, 0, 0.025, 0.003, pitch, 49, 0.0007)
  g.lathe(
    0,
    0,
    0,
    [
      [0.025, 0.004],
      [0.025, 0.028],
      [0.023, 0.031],
      [0.017, 0.032],
      [0.011, 0.037],
      [0.0086, 0.041],
      [0.0083, 0.047],
      [0.011, 0.053],
      [0.017, 0.063],
      [0.018, 0.074],
      [0.014, 0.081],
      [0.009, 0.084],
      [0, 0.085]
    ],
    board,
    51
  )
  g.disc(0, 0.024, 0, 0.025, board, 42)
  for (let k of [0, 1]) {
    g.ring(0, 0.009 + 0.018 * k, 0, 0.0247, 0.0011, gild, 42)
    g.ring(0, 0.011 + 0.018 * k, 0, 0.0247, 0.00053, gild, 42, 6)
  }
  g.ring(0, 0.045, 0, 0.0087, 0.0008, gild, 34)
  g.ball(0, 0.073, 0.017, 0.0029, 0.0027, 0.0019, ivory, 18, 8)
  g.ring(0, 0.067, 0, 0.0171, 0.0012, fine, 42)
}
function stampDate(g: Mesh, num: number) {
  const col = num % 4,
    row = 3 - Math.floor(num / 4)
  const w = 0.043
  g.grid(1, 1, w, w, decal(P.returnSeal, 0.278), (u, v) => [
    w * (u - 0.5),
    0.00032,
    w * (0.5 - v),
    0,
    1,
    0,
    (col + u) / 4,
    (row + v) / 4
  ])
}
export function petition(g: Stage) {
  g.push().detail(145).box(0, -0.053, 1, 1.72, 0.082, 1.193, board, 0.012).pop()
  g.box(0, -0.011, 0.971, 0.862, 0.005, 0.594, frame, 0.002)
  g.box(0.0, -0.005, 0.979, 0.841, 0.009, 0.58, felt, 0.003)
  for (let k of [-1, 1]) {
    g.box(0.416 * k, 0, 0.976, 0.007, 0.002, 0.574, steel, 0.001)
    g.box(0.0, 0, 0.975 + 0.284 * k, 0.836, 0.002, 0.007, steel, 0.001)
  }
  g.push(-0.251, 0, 0.816, -0.124)
  phone(g, true, false)
  g.pop()
  g.push(0.001, 0, 1, 0.022)
  g.box(0.017, 0.002, -0.018, 0.246, 0.005, 0.339, carton, 0.001)
  g.box(0.036, 0.003, 0.01, 0.236, 0.002, 0.294, back, 0.001)
  g.print(0.033, 0.0042, 0.009, 0.215, 0.278, P.ledger, X, up)
  g.pop()
  archiveStack(g, -0.446, 0.003, 1.247, -0.363, 4)
  rack(g, 0.249, 0, 0.674)
  pastePot(g, 0.226, 1.113)
  pen(g, 0.171, 0.006, 0.981, -0.217)
  pen(g, 0.153, 0.006, 0.967, -0.125, true)
  for (let k = 0; k < 6; k++) clip(g, -0.169 + 0.018 * cos(k * 4), 0.003, 0.953 + k * 0.029, k * 0.898)
  mug(g, 0.367, 0.004, 0.939, 0.049, cream)
  for (let j = 0; j < 8; j++) {
    let t = (TAU * j) / 8
    g.push(0.367, 0.106, 0.939, t, 0, -0.347)
    g.cyl(0.027, 0.0, 0.004, 0.0041, 0.147, j === 5 ? red : j % 3 ? green : walnut, 11, 0.0003)
    g.cyl(0.027, 0.071, 0.004, 0.0047, 0.009, gild, 12)
    g.pop()
  }
  g.push(-0.246, 0, 1.112, 0.093)
  g.box(0, 0.018, 0, 0.088, 0.032, 0.123, black, 0.006)
  g.box(0, 0.031, 0, 0.081, 0.016, 0.12, board, 0.005)
  g.cyl(0, 0.079, 0.018, 0.009, 0.096, steel, 29)
  g.cyl(0, 0.128, 0.018, 0.023, 0.02, black, 29, 0.003)
  g.rod([0, 0.126, 0.018], [0.08, 0.127, 0.018], 0.01, gild, 18)
  g.cyl(0.085, 0.126, 0.018, 0.014, 0.051, black, 26, 0.004)
  g.pop()
  g.push(0.259, 0.021, 1.254, -0.147)
  g.box(0, 0, 0, 0.271, 0.012, 0.119, egg, 0.004)
  g.print(0, 0.0064, 0, 0.146, 0.059, P.dropBack, X, up)
  g.pop()
  g.push().detail(84)
  g.box(0, 0.381, 0.411, 1.93, 0.857, 0.1, walnut)
  g.box(-0.652, 0.348, 1, 0.1, 0.874, 1.236, board)
  g.box(0, 0.332, 0.468, 0.916, 0.611, 0.091, M(17, 0xffac6e, 0.451, 0.521, 0.0, 0.969), 0.015)
  for (let i = 0; i < 19; i++) g.box(0, 0.029 + i * 0.036, 0.539, 0.975, 0.016, 0.068, pad)
  g.pop()
  g.light(0.047, 0.328, 0.606, 0xffbd7c, 0.189, [0.257, 0.226, 0.065])
  g.light(-0.121, 0.331, 1.148, 0xffd297, 0.114, [0.147, 0.111, 0.089])
  g.light(0.421, 0.411, 1.087, 0x76829e, 0.084, [0.141, 0.201, 0.218])
}
export const petitionParts: Record<string, (g: Mesh) => void> = { received, replyHand }
for (let i = 0; i < 12; i++) petitionParts['year' + i] = (g) => stampDate(g, i)
