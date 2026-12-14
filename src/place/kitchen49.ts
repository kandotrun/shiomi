// The back of the house. This is the same kitchen seen from the other
// side of the window. The metal works of the clock penetrate its walls.
import { type Mesh, M, lamp } from '../graphics/mesh.ts'
import { type Stage, brass, zinc, cream, rubber, chrome, ivory, gun, wood, bark, walnut, enamel, red } from './stage.ts'
import { half, PI, TAU, sin, cos, type V3, X } from '../core/math.ts'
import { phone, photo, chair, mug } from './objects.js'
import { plant, pot, cupboard, bowl, sink } from './house.js'
import { floodTube } from './lamps.ts'
import { P } from './type.ts'
import { z49 } from '../play/hoist49.ts'

const blue = M(2, [0.182, 0.477, 0.561], 1.469, 0.438, 0.197),
  tar = M(4, [0.423, 0.375, 0.319], 0.411, 0.451, 0.326)
const sidewall = M(12, [0.738, 0.674, 0.471], 1.129, 0.687)
const paper = M(18, [1.177, 0.828, 0.47], 1.54, 0.495, 0.02, 0.234)
const jar = M(1, 0xad1e17, 0.544, 0.223, 0.179)
const taffeta = M(32 + P.flowers, 0xffecd5, 0.763, 0.701, 0.009, 0.064, 66)
const sieve = M(8, [0.216, 0.162, 0.126], 0.46, 0.593)
export const frame49: V3 = [-12.028, 9.086, z49]
export const sashSize49 = 1.107
export const rabbit49: V3 = [frame49[0] - 0.214, frame49[1] + 0.912, z49 + 0.482]
export const knocks49 = [0.241, 0.436, 1.454]
// Rabbit under the glaze, including the bent ear that Mio drew.
export function cup49(g: Mesh) {
  const r = 0.087
  bowl(g, 0, 0, 0, r, jar, false, false)
  const milk = M(1, 0xffdfb9, 0.155, 0.193, 0.006)
  const spot = M(1, 0x801506, 0.139, 0.179, 0.113)
  for (const t of [0.088, PI, 0.5 * PI, 1.5 * PI]) {
    g.push(0, 0, 0, t)
    g.push(0, 0.041, 0.071, 0, 0.536)
    g.ball(0, 0, 0.001, 0.014, 0.012, 0.003, milk, 32, 16)
    for (const s of [-1, 1]) {
      g.push(s * 0.0062, 0.011, -0.0006, 0, -0.099, s === 1 ? 0.344 : -0.172)
      const bend = s === 1 ? 0.52 : 0.007
      g.ball(0, 0.005, 0, 0.00317, 0.008, 0.0022, milk, 19, 10)
      g.push(0, 0.011, 0, 0, 0, bend)
      g.ball(0, 0.002, 0, 0.00296, 0.005, 0.0021, milk, 19, 12)
      g.pop().pop()
      g.ball(0.0061 * s, 0.0003, 0.0037, 0.00154, 0.00187, 0.00102, spot, 11, 7)
    }
    g.ball(0, -0.0047, 0.004, 0.0024, 0.00148, 0.00087, spot, 11, 7)
    g.pop().pop()
  }
}
export function rocking49(t: number) {
  let a = 0
  for (const k of knocks49)
    if (t >= k) {
      const u = t - k
      a += Math.exp(-u * 17.01) * sin(u * 49.17) * (k === 0.436 ? -0.239 : 0.367)
    }
  return a
}

function pelmet(g: Mesh, side: number) {
  const spread = side < 0 ? 0.575 : 0.418
  const base = side * (1.075 - spread * 0.476)
  // Cut on the bias and hemmed; a narrower waist where the cord
  // catches the pleats. Leave enough slack to blow across the sill.
  g.push().nocast()
  g.grid(74, 36, spread, 1.639, taffeta, (u, v) => {
    const pinch = Math.exp(-((v - 0.439) ** 2) * 37)
    const a = TAU * (u * 3.587 + v * 0.033) + 0.68 * side
    const f = 1.133 - 0.558 * pinch - 0.129 * v
    const x = base + side * (pinch * 0.111 - 0.032 * (1 - v)) + (u - 0.5) * spread * f
    const y = 0.817 + v * 1.642 + 0.016 * sin(a * 1.93) * (1 - v)
    const r = 0.033 - 0.008 * pinch
    const z = 0.248 + r * sin(a) + 0.037 * sin(5 * v) * (1 - v) + 0.018 * sin(13 * u + v * 3)
    const nx = -(r * 3.587 * TAU * cos(a) + 0.234 * cos(13 * u + v * 3)) / (spread * f)
    return [x, y, z, nx, 0.023, 1, (u * 0.719 + 0.552) * side, 1.641 * v]
  })
  g.pop()
  const knot = base + side * 0.101
  g.tube(
    [
      [1.145 * side, 1.54, 0.178],
      [knot - side * 0.051, 1.521, 0.201],
      [knot - side * (spread * 0.278 + 0.008), 1.509, 0.249],
      [knot - side * (spread * 0.271 + 0.006), 1.488, 0.32],
      [knot, 1.509, 0.351],
      [1.124 * side, 1.537, 0.318],
      [1.139 * side, 1.553, 0.102]
    ],
    0.0097,
    ivory,
    8
  )
  g.cyl(side * 1.09, 1.456, 0.359, 0.021, 0.087, brass, 13, 0.003)
}
function sliding(g: Mesh, plain = false) {
  for (const s of [-1, 1]) {
    g.box(0.534 * s, 0, 0, 0.043, 1.362, 0.054, walnut, 0.008)
    g.box(0, 0.657 * s, 0, 1.091, 0.041, 0.057, bark, 0.006)
    g.box(0, 0.611 * s, 0.006, 1.027, 0.014, 0.021, brass, 0.002)
    g.box(0.497 * s, 0, 0.011, 0.013, 1.289, 0.022, brass, 0.002)
  }
  g.box(0, 0.329, 0.008, 1.093, 0.028, 0.043, bark, 0.005)
  g.box(0.041, 0.485, 0.007, 0.022, 0.295, 0.034, bark, 0.004)
  if (plain) {
    g.plane(0, 0, -0.027, 1.037, 1.301, paper)
    for (let j = -2; j <= 1; j++) g.box(0, j * 0.248 + 0.009, 0.008, 1.083, 0.014, 0.039, bark, 0.002)
  } else {
    g.box(0.536, -0.152, 0.025, 0.046, 0.168, 0.024, brass, 0.004)
    g.box(0.535, -0.165, 0.039, 0.034, 0.111, 0.016, gun, 0.004)
    g.cyl(0.535, -0.165, 0.07, 0.009, 0.101, chrome, 14)
    for (let y of [-0.216, -0.114]) g.rod([0.535, y, 0.043], [0.535, y, 0.071], 0.009, chrome, 14)
  }
}
export function sash49(g: Mesh) {
  sliding(g, true)
}
function ledge(g: Stage) {
  for (const s of [-1, 1]) {
    g.box(s * 1.116, 1.565, 0.016, 0.109, 1.627, 0.183, bark, 0.008)
    g.box(s * 1.163, 1.565, 0.113, 0.029, 1.597, 0.021, cream, 0.005)
    g.box(0, 1.565 + s * 0.729, 0.045, 2.307, 0.111, 0.211, walnut, 0.008)
    g.box(0, 1.565 + s * 0.685, 0.063, 2.193, 0.026, 0.106, brass, 0.004)
    for (let j = 0; j < 4; j++) g.box(0, 1.565 + s * 0.673, -0.003 + j * 0.038, 2.175, 0.014, 0.008, gun, 0.002)
  }
  g.box(0, 0.791, 0.129, 2.424, 0.078, 0.399, wood, 0.009)
  g.box(0, 0.728, 0.297, 2.373, 0.064, 0.028, brass, 0.004)
  g.box(0, 2.358, 0.017, 2.497, 0.149, 0.147, bark, 0.014)
  g.rod([-1.249, 2.486, 0.248], [1.249, 2.486, 0.248], 0.016, brass, 17)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      g.push(s * (1.041 - j * (s < 0 ? 0.075 : 0.055)), 2.477, 0.251, half, half)
      g.ring(0, 0, 0, 0.028, 0.004, brass, 17, 6)
      g.pop()
    }
    g.ball(s * 1.234, 2.486, 0.248, 0.035, 0.024, 0.024, brass, 14, 9)
    g.rod([s * 1.183, 2.476, -0.024], [s * 1.183, 2.486, 0.252], 0.014, gun, 11)
    pelmet(g, s)
  }
  g.push(-0.542, 1.565, 0.046)
  sliding(g)
  g.pop()
  g.box(0, 1.643, 0.119, 0.059, 0.16, 0.024, brass, 0.007)
  g.push(0, 1.643, 0.133, 0, half)
  g.cyl(0, 0, 0, 0.021, 0.043, gun, 24, 0.003)
  g.box(-0.037, 0.022, 0.019, 0.094, 0.024, 0.022, brass, 0.006)
  g.pop()
  g.box(0.89, 0.846, 0.137, 0.193, 0.033, 0.184, ivory, 0.007)
  g.box(0.89, 0.897, 0.137, 0.129, 0.067, 0.089, cream, 0.021)
  plant(g, -0.815, 0.842, 0.172, 0.074, 21, 0.381)
}
function returned(g: Stage) {
  // Three bowls. Counted from the kitchen, one is upside down.
  g.push(0.286, 0.831, 0.214, -0.031)
  bowl(g, 0, 0, 0, 0.092, enamel, true)
  bowl(g, -0.195, 0, 0, 0.079, enamel)
  g.pop()
  g.push(-0.377, 0.832, 0.195, -0.14)
  g.cyl(0, 0.107, 0, 0.064, 0.212, jar, 36, 0.012)
  g.cyl(0, 0.24, 0, 0.053, 0.061, red, 35, 0.004)
  g.cyl(0, 0.222, 0, 0.055, 0.012, gun, 31, 0.004)
  g.pop()
}
function inside(g: Stage) {
  g.plane(0, 0.006, -1.421, 2.426, 2.881, M(32 + P.vinyl, 0xffeecd, 1.213, 0.232, 0.04), X, [0, 0, -1])
  for (const s of [-1, 1]) {
    g.box(1.227 * s, 1.344, -1.389, 0.113, 2.733, 2.834, sidewall)
    g.box(1.169 * s, 2.551, -1.331, 0.117, 0.126, 2.623, bark, 0.009)
    g.box(1.159 * s, 1.39, -2.72, 0.136, 2.764, 0.129, bark, 0.009)
  }
  g.box(0, 1.355, -2.817, 2.42, 2.753, 0.175, sidewall, 0.01)
  g.box(0, 2.65, -1.404, 2.409, 0.126, 2.679, sidewall, 0.013)
  g.box(0, 2.473, -2.719, 2.461, 0.122, 0.088, bark, 0.007)
  g.push(-0.576, 1.317, -2.645)
  g.box(0, 0, 0, 1.152, 2.411, 0.079, bark)
  for (let j = 0; j < 2; j++) {
    const a = (j - 0.5) * 0.51
    g.box(a, 0, 0.045, 0.468, 2.297, 0.027, paper)
    g.box(a, 0, 0.065, 0.017, 2.303, 0.018, wood)
    for (let n = -5; n < 6; n++) g.box(a, n * 0.199, 0.069, 0.471, 0.013, 0.018, wood)
  }
  g.pop()
  cupboard(g, 0.501, 1.792, -2.689, 1.099, 0.911, 0.293, walnut, 3)
  g.box(0.601, 0.434, -2.277, 1.084, 0.874, 0.643, walnut, 0.017)
  g.box(0.601, 0.863, -2.277, 1.114, 0.058, 0.669, wood, 0.008)
  g.push(0.473, 0.902, -2.241, -0.201)
  phone(g, false)
  g.pop()
  g.push(0.878, 1.014, -2.132, -0.14, 1.363)
  g.box(0, -0.014, 0, 0.318, 0.029, 0.218, bark, 0.004)
  g.box(0, -0.054, 0.03, 0.064, 0.041, 0.161, wood, 0.003)
  photo(g, 0, 0.001, 0, P.father, 0, 0.272)
  g.pop()
  plant(g, 0.169, 0.907, -2.324, 0.084, 13)
  chair(g, -0.375, 0.009, -1.773, -0.808, wood, jar, false)
  mug(g, 0.134, 0.888, -0.348, 0.047, enamel)
  g.box(0, 0.437, -0.329, 2.369, 0.856, 0.674, walnut, 0.017)
  g.box(0, 0.861, -0.346, 2.362, 0.038, 0.676, chrome, 0.011)
  g.push(0.583, 0, 0, PI)
  sink(g, 0, 0.887, 0.36, 1.046)
  g.pop()
  g.box(-0.559, 0.927, -0.32, 1.022, 0.079, 0.563, gun, 0.019)
  pot(g, -0.582, 0.969, -0.284)
  for (let j = 0; j < 7; j++) {
    g.rod([1.084, 1.113 + j * 0.124, -0.313], [1.084, 1.149 + j * 0.124, -0.864], 0.011, chrome)
  }
  g.rod([-0.197, 2.621, -1.548], [-0.197, 2.116, -1.548], 0.008, gun)
  g.push(-0.197, 2.148, -1.548)
  g.cyl(0, 0.059, 0, 0.059, 0.176, tar, 22, 0.008)
  g.lathe(
    0,
    0,
    0,
    [
      [0.049, 0.078],
      [0.063, 0.043],
      [0.152, 0.004],
      [0.274, -0.049],
      [0.284, -0.056],
      [0.286, -0.072],
      [0.265, -0.073],
      [0.084, 0.019]
    ],
    cream,
    57
  )
  g.cyl(0, -0.072, 0, 0.265, 0.013, lamp(0xffda8a, 5.623), 44, 0.003)
  g.ball(0, -0.076, 0, 0.063, 0.079, 0.063, lamp(0xffcb79, 5.19), 27, 15)
  g.rod([0.157, -0.062, 0], [0.157, -0.41, 0], 0.0024, ivory, 8)
  g.ball(0.157, -0.424, 0, 0.013, 0.021, 0.013, brass, 14, 8)
  g.pop()
  g.light(-0.198, 1.902, -1.548, 0xffbd63, 1.244, [0.242, 0.219, 0.254], 1.681)
  g.light(-0.261, 1.203, -2.159, 0xffbc65, 0.422, [0.269, 0.631, 0.178])
  g.light(0.391, 1.811, -0.413, 0xffac52, 0.656, [0.41, 0.269, 0.421], 1.349)
  g.glow(-0.197, 2.049, -1.548, 0xffae59, 0.424, 0.889)
}

function siding(g: Stage, top: boolean) {
  const height = top ? 1.874 : 2.692
  g.box(0, height / 2, -1.338, 2.454, height, 2.819, tar, 0.034)
  for (let i = 0; i < 16; i++) {
    const y = ((i + 0.5) * height) / 16
    g.push(0, y, 0.089, 0, 0.084)
    g.box(0, 0, 0, 2.342, height / 16 - 0.007, 0.076, blue, 0.007)
    for (const s of [-1, 1]) g.rod([1.004 * s, 0, 0.026], [1.004 * s, 0, 0.047], 0.014, zinc, 7)
    g.pop()
  }
  const y = height * 0.48
  for (const s of [-1, 1]) {
    g.box(s * 1.137, height * 0.5, 0.128, 0.106, height, 0.124, tar, 0.014)
    g.box(0, y + 0.548 * s, 0.176, 1.793, 0.077, 0.129, gun, 0.009)
    g.box(s * 0.861, y, 0.197, 0.073, 1.048, 0.147, gun, 0.013)
  }
  for (let j = -1; j <= 1; j++) {
    const x = 0.544 * j
    g.box(x, y, 0.198, 0.532, 0.987, 0.047, sieve)
    for (let n = 0; n < 7; n++) {
      g.push(x, y - 0.423 + n * 0.144, 0.247, 0, -0.245)
      g.box(0, 0, 0, 0.527, 0.099, 0.081, blue, 0.013)
      g.pop()
    }
    g.box(x - 0.266, y, 0.229, 0.028, 0.971, 0.148, chrome, 0.004)
  }
  if (!top) {
    floodTube(g, 0, 1.977, 0.372, 1.051, 0xa9eee7, 0.621)
    g.light(0, 1.892, 0.475, 0x8ccaca, 0.173, [0.426, 0.236, 0.167])
  }
}
export function otherSide49(g: Stage) {
  g.push(...frame49, -half)
  g.pin('window49', 0, 1.536, 0)
  g.pin('otherHand49', 0.186, 1.627, 0.18)
  g.pin('sash49', 0.669, 1.543, 0.134)
  g.pin('bowl49', 0.434, 0.949, 0.18)
  g.pin('picture49', 0.797, 1.063, -2.121)
  g.pin('rabbit49', 0.482, 0.879, 0.225)
  g.pin('family49', 0.249, 1.584, -0.802)
  if (!g.layoutOnly) {
    g.push(0, -2.774, 0)
    siding(g, false)
    g.pop()
    g.push(0, 2.718, 0)
    siding(g, true)
    g.pop()
    // The grooves and weathering on the jamb continue up into the hoist.
    for (const s of [-1, 1]) {
      g.box(1.203 * s, 0.877, -1.294, 0.129, 7.149, 2.839, blue, 0.011)
      g.box(1.194 * s, 0.913, 0.043, 0.104, 7.138, 0.123, tar, 0.016)
      for (let j = 0; j < 8; j++) {
        g.box(1.282 * s, 0.961, -0.211 - 0.319 * j, 0.059, 7.182, 0.089, gun, 0.007)
      }
      g.box(1.22 * s, 0.898, -2.637, 0.281, 7.214, 0.294, blue, 0.031)
    }
    g.box(0, 0.402, 0.002, 2.46, 0.808, 0.143, sidewall, 0.008)
    g.box(0, 2.496, 0.004, 2.46, 0.337, 0.143, sidewall, 0.008)
    g.box(0, -0.028, -1.29, 2.624, 0.163, 3.012, walnut, 0.016)
    for (let j = 0; j < 5; j++) {
      const y = 0.081 + j * 0.159
      g.push(0, y, 0.075, 0, 0.16)
      g.box(0, 0, 0, 2.313, 0.151, 0.053, wood, 0.008)
      g.pop()
    }
    inside(g)
    ledge(g)
    returned(g)
    g.box(0, 4.72, -1.332, 2.597, 0.271, 2.993, gun, 0.026)
    g.light(-0.344, 1.313, 0.521, 0xffbd7d, 0.247, [0.535, 0.174, 0.235], 0.85)
  }
  g.pop()
}
