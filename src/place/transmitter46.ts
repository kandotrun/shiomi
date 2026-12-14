// A shore station sized for one person. The close-up and the set share
// the same controls, right down to the bezel under each Bakelite pointer.
import { type Stage, zinc, brass, chrome, ink, rubber, ivory, bakelite, walnut } from './stage.ts'
import { type Mesh, M, lamp, decal } from '../graphics/mesh.ts'
import { type V3, half, PI, TAU, sin, cos } from '../core/math.ts'
import { echo46, scale46 } from '../play/delay46.ts'
import { P } from './type.ts'
import { panel, dial, electricBox } from './fittings.js'
import { mic } from './studio.js'
import { floodTube, signal } from './lamps.ts'

const salt = M(2, [1.389, 1.482, 1.379], 0.846, 0.371, 0.356)
const iron = M(2, [0.416, 0.437, 0.457], 0.984, 0.418, 0.623)
const patina = M(2, [0.351, 0.903, 0.881], 0.79, 0.36, 0.294)
const framing = M(3, [0.731, 0.985, 0.971], 0.671, 0.32, 0.67)
const body = M(8, 0x2c423e, 0.59, 0.309, 0.317)
const button = M(8, 0x35322c, 0.38, 0.271, 0.281)
const exit = M(2, [1.757, 0.407, 0.224], 0.81, 0.419, 0.292)
const rib = M(3, [0.436, 0.405, 0.399], 0.365, 0.24, 0.669)
const rim = M(8, 0x292828, 0.311, 0.22, 0.219)

function vTube(g: Mesh, warm = true) {
  const fil = warm ? lamp(0xff863d, 1.841) : zinc
  const feed = M(3, [1.33, 0.716, 0.288], 1.031, 0.251, 0.327)
  g.cyl(0, 0.011, 0, 0.041, 0.022, rubber, 28, 0.003)
  g.cyl(0, 0.03, 0, 0.036, 0.022, brass, 38, 0.003)
  g.cyl(0, 0.054, 0, 0.034, 0.043, rim, 38, 0.005)
  for (const h of [0.039, 0.071, 0.163]) g.ring(0, h, 0, 0.034, 0.0024, rib, 32, 9)
  g.cyl(0, 0.121, 0, 0.022, 0.095, button, 37, 0.003)
  for (let n = 0; n < 12; n++) {
    const t = (n * PI) / 6
    g.cyl(0.029 * cos(t), 0.126, 0.029 * sin(t), 0.00216, 0.1, n % 2 === 0 ? fil : feed, 10)
  }
  for (let n = 0; n < 6; n++) g.ring(0, 0.08 + 0.0137 * n, 0, 0.033, 0.0018, feed, 28)
  g.ball(0, 0.171, 0, 0.034, 0.021, 0.034, rib, 39, 14)
  g.cyl(0, 0.189, 0, 0.004, 0.015, rim, 13, 0.002)
}
function telephoneLine(g: Mesh, x: number, y: number, z: number, r: number) {
  const path: V3[] = []
  for (let i = 0; i < 239; i++) {
    const t = i / 238
    const a = t * 19 * TAU
    const d = y - 1.212 * t * (1 - t)
    path.push([
      x + t * 0.237 + 0.033 * sin(PI * t) + r * sin(a),
      d + r * cos(a) * 0.5,
      z + r * cos(a) + 0.104 * sin(PI * t)
    ])
  }
  g.tube(path, 0.0053, rim, 8)
}
export function pot46(g: Mesh) {
  g.cyl(0, 0, 0, 0.042, 0.045, button, 72, 0.007)
  g.ring(0, 0.019, 0, 0.039, 0.0031, chrome, 73, 12)
  for (let k = 0; k < 20; k++) {
    const a = k * PI * 0.1
    g.cyl(0.04 * cos(a), 0.001, 0.04 * sin(a), 0.0031, 0.032, bakelite, 11, 0.00187)
  }
  g.cyl(0, 0.026, 0, 0.031, 0.012, bakelite, 49, 0.006)
  g.box(0, 0.028, -0.043, 0.007, 0.0053, 0.046, ivory, 0.002)
}
export function beamDelay(g: Mesh, face = true) {
  // The paired sweeps are one division apart.
  g.box(0, 0, -0.143, 0.937, 0.476, 0.286, body, 0.028)
  g.box(0, 0, -0.035, 0.954, 0.484, 0.053, rubber, 0.011)
  panel(g, 0, 0, -0.011, 0.937, 0.469, 0.041, patina, 0.016)
  for (let i = 0; i < 3; i++) {
    g.push((i - 1) * 0.249, -0.101, 0.015, 0, half)
    g.cyl(0, 0, 0, 0.103, 0.016, iron, 56, 0.004)
    g.disc(0, 0.0084, 0, 0.099, decal(P.scale46, 0.46, 0.271), 64, 1, true)
    g.ring(0, 0.009, 0, 0.1, 0.0028, brass, 74, 9)
    if (face) {
      g.push(0, 0.036, 0, scale46(echo46.init[i])).detail(10)
      pot46(g)
      g.pop()
    }
    g.pop()
  }
  g.push(0, 0.113, 0.018, 0, half)
  g.cyl(0, 0, 0, 0.117, 0.022, iron, 54, 0.004)
  g.cyl(0, 0.017, 0, 0.11, 0.026, button, 61, 0.003)
  g.ring(0, 0.03, 0, 0.105, 0.0052, rim, 64, 10)
  g.disc(0, 0.031, 0, 0.101, decal(face ? P.scope46 : P.find46, 0.271, 0.744), 72, 1, true)
  g.pop()
  g.print(-0.279, 0.122, 0.0107, 0.281, 0.074, P.return46, undefined, undefined, 0.199)
  g.print(0.278, 0.122, 0.0107, 0.228, 0.074, P.check46, undefined, undefined, 0.197)
  for (let d of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      let x = d * (0.177 + i * 0.039)
      g.push(x, 0.045, 0.012, 0, half)
      g.cyl(0, 0, 0, 0.0137, 0.016, iron, 26, 0.003)
      g.ball(0, 0.007, 0, 0.01, 0.007, 0.01, i === 1 || i === 4 ? lamp(d < 0 ? 0xff531e : 0xfcda75, 1.818) : rim, 21, 9)
      g.pop()
    }
    g.push(0.418 * d, -0.027, 0.012)
    g.tube(
      [
        [0, -0.154, 0],
        [0, -0.147, 0.043],
        [0, -0.129, 0.054],
        [0, -0.096, 0.057],
        [0, 0.147, 0.057],
        [0, 0.165, 0.043],
        [0, 0.173, 0]
      ],
      0.011,
      chrome,
      14
    )
    g.pop()
  }
}
function rack(g: Stage, s: number) {
  g.push(s * 0.872, 0, 0)
  panel(g, 0, 1.312, 0, 0.639, 1.314, 0.751, iron, 0.032)
  g.box(0, 0.792, 0.053, 0.608, 1.462, 0.612, patina, 0.039)
  g.box(0, 1.307, 0.375, 0.6, 1.267, 0.026, rubber, 0.006)
  g.push(0, 1.669, 0.408)
  panel(g, 0, 0, 0, 0.564, 0.449, 0.057, salt, 0.012)
  if (s < 0) {
    for (let k of [-1, 1]) dial(g, k * 0.128, 0.069, 0.041, 0.104, iron, P.meter, 57)
    g.print(0, -0.122, 0.03, 0.368, 0.101, P.tower46, undefined, undefined, 0.16)
  } else {
    g.push(0, 0.039, 0.033, 0, half)
    g.cyl(0, 0, 0, 0.149, 0.021, iron, 58, 0.004)
    g.disc(0, 0.012, 0, 0.137, decal(P.once46, 0.43, 0.263), 65, 1, true)
    g.ring(0, 0.012, 0, 0.139, 0.007, brass, 64)
    g.pop()
    g.print(0, -0.162, 0.03, 0.264, 0.086, P.auto46, undefined, undefined, 0.279)
  }
  g.pop()
  for (let j = 0; j < 2; j++) {
    g.push(0, 1.007 + 0.294 * j, 0.418)
    g.box(0, -0.124, 0, 0.563, 0.022, 0.146, framing, 0.009)
    for (let k = -2; k <= 2; k++) {
      let x = k * 0.104
      g.push(x, -0.112, 0.002).detail(9)
      vTube(g, j > 0 || k !== 1)
      g.pop()
    }
    for (let d of [-1, 1]) g.rod([d * 0.271, -0.127, 0.058], [d * 0.271, 0.114, 0.058], 0.0124, rib)
    g.rod([-0.274, 0.033, 0.049], [0.274, 0.033, 0.049], 0.0077, zinc, 11)
    g.glow(0, 0.017, 0.072, 0xff7a31, 0.421, 0.089)
    g.pop()
  }
  g.print(0, 0.791, 0.39, 0.321, 0.104, s < 0 ? P.live46 : P.flat46, undefined, undefined, 0.26)
  if (s === 1) telephoneLine(g, -0.148, 0.72, 0.383, 0.019)
  else signal(g, 0, 2.124, 0.112, 0.119, 0xff350c, 1.402)
  g.pop()
}

function canopy(g: Stage) {
  // Split canopy and ridge cap, curled over a zinc drip edge.
  for (const d of [-1, 1]) {
    g.push(d * 1.113, 2.993, -0.035, 0, 0, -d * 0.186)
    g.box(0, 0, 0, 2.324, 0.142, 2.476, iron, 0.028)
    g.box(0, 0.069, 0.031, 2.347, 0.047, 2.534, patina, 0.019)
    for (let i = -2; i < 3; i++) g.box(i * 0.433, 0.093, 0, 0.035, 0.059, 2.554, framing, 0.014)
    g.box(0, 0, 1.246, 2.354, 0.198, 0.089, framing, 0.016)
    g.pop()
    g.push(d * 2.134, 0, 0.011)
    g.cyl(0, 0.145, 0, 0.137, 0.282, iron, 28, 0.01)
    g.cyl(0, 1.395, 0, 0.078, 2.79, salt, 31, 0.012)
    for (let i = 0; i < 4; i++) g.cyl(0, 0.304 + i * 0.747, 0, 0.097, 0.086, exit, 27, 0.013)
    for (let c of [-1, 1]) g.beam([0, 2.137, 0], [0, 2.698, 0.938 * c], 0.074, 0.092, iron, 0.011)
    g.pop()
    g.beam([d * 2.141, 2.731, -0.51], [0, 3.201, -0.51], 0.111, 0.114, salt, 0.019)
    g.beam([d * 2.141, 2.07, -0.013], [d * 1.19, 2.814, -0.013], 0.097, 0.089, framing, 0.012)
  }
  g.cyl(0, 2.516, -0.401, 0.047, 1.164, framing, 16)
  g.rod([0, 3.228, -1.312], [0, 3.228, 1.312], 0.104, framing, 24)
  g.box(0, 2.716, 0, 4.251, 0.134, 0.123, framing, 0.027)
  g.box(0, 2.472, 0.046, 2.289, 0.482, 0.167, body, 0.048)
  g.print(0, 2.472, 0.132, 2.179, 0.446, P.horn46, undefined, undefined, 0.408)
  for (let d of [-1, 1]) g.cyl(d * 0.851, 2.763, 0.038, 0.022, 0.352, chrome, 15)
  g.box(0, 2.241, 0.367, 2.449, 0.074, 0.822, patina, 0.021)
  floodTube(g, 0, 2.186, 0.718, 1.964, 0xffdd9e, 1.763, 0.106, 0.593)
}
export function relay46(g: Stage) {
  g.push(0, 0, 1.514, PI)
  g.block(0, 0, 2.503, 1.703, 2.351)
  for (const d of [-1, 1]) g.block(d * 2.134, 0, 0.238, 0.238, 3)
  g.item('tx46', 0, 1.428, 0.665, 0.523, 2.757)
  g.pin('relay46', 0, 1.439, 0.517)
  g.pin('tubes46', 0.894, 1.309, 0.561)
  g.pin('mouth46', -0.269, 1.257, 0.824)
  g.pin('ring46', 0, 1.816, 0.478)
  g.pin('sign46', 0, 2.491, 0.173)
  if (!g.layoutOnly) {
    canopy(g)
    g.box(0, 0.117, 0, 2.67, 0.234, 1.182, iron, 0.026)
    g.box(0, 0.483, 0, 2.393, 0.529, 0.852, iron, 0.029)
    panel(g, 0, 1.185, 0, 1.116, 1.477, 0.782, iron, 0.049)
    for (let d of [-1, 1]) {
      rack(g, d)
      g.box(0.54 * d, 1.341, 0.383, 0.061, 1.339, 0.143, framing, 0.01)
      electricBox(g, d * 1.468, 1.146, -0.113, 0.375, 0.722, patina, d < 0 ? 2 : 0)
      for (let i = 0; i < 2; i++) {
        let x = d * (1.391 + i * 0.13)
        g.cyl(x, 0.447, -0.108, 0.036, 0.731, rubber, 18, 0.012)
        g.cyl(x, 0.711, -0.108, 0.047, 0.137, brass, 18, 0.008)
        g.cyl(x, 1.934, -0.108, 0.03, 0.837, rim, 18)
      }
      for (let k = 0; k < 3; k++) {
        const y = 1.781 + k * 0.073
        g.tube(
          [
            [1.227 * d, y, 0.128],
            [1.431 * d, y, 0.144],
            [1.493 * d, y + 0.114, 0.106],
            [1.491 * d, y + 0.241, -0.064],
            [1.573 * d, 2.497, -0.228],
            [1.583 * d, 2.706, -0.228]
          ],
          0.01399,
          k === 2 ? exit : ink,
          13
        )
      }
    }
    g.push(0, 1.436, 0.432)
    beamDelay(g)
    g.pop()
    panel(g, 0, 1.824, 0.398, 1.004, 0.277, 0.095, exit, 0.021)
    g.print(0, 1.824, 0.448, 0.683, 0.222, P.ring46, undefined, undefined, 0.682)
    g.light(0, 1.873, 0.617, 0xff461d, 0.213, [0.334, 0.069, 0.093])
    g.glow(0, 1.823, 0.624, 0xfb3909, 0.643, 0.12)
    g.box(0, 0.934, 0.552, 1.219, 0.091, 0.624, walnut, 0.022)
    g.box(0, 0.965, 0.614, 1.176, 0.042, 0.481, body, 0.011)
    for (let d of [-1, 1]) g.beam([d * 0.493, 0.472, 0.361], [d * 0.493, 0.91, 0.813], 0.042, 0.061, framing, 0.014)
    mic(g, -0.277, 0.986, 0.626, -0.21, 0.956)
    g.push(0.183, 0.998, 0.657, -0.097, -half)
    panel(g, 0, 0, 0, 0.441, 0.133, 0.023, brass, 0.008)
    g.print(0, 0, 0.013, 0.398, 0.105, P.listen46, undefined, undefined, 0.236)
    g.pop()
    for (let i = 0; i < 12; i++) g.box(0, 0.343 + 0.041 * i, 0.41, 0.756, 0.013, 0.073, button, 0.005)
  }
  g.pop()
}
