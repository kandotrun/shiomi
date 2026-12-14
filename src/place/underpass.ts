// The maintenance walk appears under the training route when the pilot
// valve opens. Its upper lip never clears the water on the first pass.
import {
  type Stage,
  gun,
  coal,
  chrome,
  zinc,
  rubber,
  copper,
  red,
  brass,
  ivory,
  fuse,
  hull,
  marine,
  ink,
  rust,
  green,
  rail,
  paper
} from './stage.ts'
import { type Mesh, type Material, M, lamp } from '../graphics/mesh.ts'
import { type V3, PI, TAU, half, X, Y, Z, clamp, smooth, sin, cos, rand, mix, min, max } from '../core/math.ts'
import { deck, rails, warn, arrow, yellow, faded, edge, shutter } from './routes.js'
import { panelFloor } from './surfaces.ts'
import { marking, panel, bolt, bulb, pipe, valve, dial, strip } from './fittings.js'
import { P } from './type.ts'
const sky = M(2, [0.214, 1.087, 1.469], 0.771, 0.346, 0.283)
const plate = M(7, [0.922, 1.025, 1.046], 0.802, 0.253, 0.414)
const insulated = M(17, 0x211d1c, 0.18, 0.535)
const ochre = M(2, [1.517, 0.436, 0.181], 0.744, 0.464, 0.528)
const lower = M(7, [0.647, 0.824, 0.841], 0.692, 0.379, 0.549)
const brassBlue = 0x96edff
// X of the first deck begins on the outside of the previous railing.
function lift(g: Mesh) {
  g.box(0.89, 0, 0, 1.884, 0.126, 0.071, faded, 0.011)
  for (let j = 0; j < 8; j++) {
    const x = 0.092 + j * 0.224
    g.push(x, 0, 0, 0, 0, -0.381)
    g.box(0, 0, 0, 0.076, 0.131, 0.074, coal, 0.005)
    g.pop()
  }
  g.cyl(1.801, 0, 0, 0.041, 0.114, zinc, 24, 0.003)
  g.box(1.711, -0.079, 0, 0.101, 0.177, 0.104, gun, 0.011)
  for (let k of [-1, 1]) {
    g.cyl(0.382 * k, 0, 0, 0.056, 0.142, brass, 21, 0.005)
    g.push(0.927, k * 0.021, 0.042, 0, 0, -0.007 * k)
    g.rod([-0.718, 0, 0], [0.721, 0, 0], 0.004, ivory, 10)
    g.pop()
  }
  g.push(0.239, -0.226, -0.018, PI)
  panel(g, 0, 0, 0, 0.682, 0.244, 0.026, green, 0.01, true)
  g.print(0, 0, 0.014, 0.667, 0.237, P.single14)
  g.pop()
  g.push(-0.322, 0, 0)
  g.box(-0.097, 0, -0.004, 0.299, 0.178, 0.083, gun, 0.012)
  g.box(-0.218, 0, 0, 0.062, 0.188, 0.098, rust, 0.007)
  g.pop()
}
function suspended(g: Mesh) {
  // Bell pulls on both sides ride over the top rollers when the line is busy.
  panelFloor(g, 1.934, 3.242, plate)
  g.box(0, -0.137, 0, 1.941, 0.167, 3.245, hull, 0.017)
  for (let x of [-0.927, 0.927]) {
    g.box(x, -0.033, 0, 0.114, 0.152, 3.269, sky, 0.012)
    g.box(x, 0.005, 0, 0.061, 0.038, 3.244, yellow, 0.008)
    for (let z of [-1.412, 1.412]) {
      g.rod([x, 0.02, z], [x, 0.238, z], 0.049, gun, 24)
      g.ring(x, 0.197, z, 0.051, 0.007, brass, 26, 8)
      g.rod([x, 0.129, z], [x, 6.842, z], 0.017, insulated, 14)
      for (let j = 0; j < 8; j++) g.cyl(x, 0.212 + 0.033 * j, z, 0.03, 0.021, j === 1 || j === 5 ? faded : zinc, 14, 0.002)
    }
  }
  g.push(0, 0.019, 0.426, PI - 0.022)
  g.print(0, 0, 0, 0.773, 0.773, P.towards, X, [0, 0, -1], 0.22)
  g.pop()
  for (let z of [-1.593, 1.593]) {
    g.box(0, -0.017, z, 1.767, 0.063, 0.082, yellow, 0.009)
    for (let j = -4; j <= 4; j++) g.cyl(j * 0.193, 0.008, z, 0.012, 0.016, chrome, 6)
  }
}
export const lowerParts = { lift14: lift, suspended14: suspended }
function railGap(g: Stage) {
  rails(g, -3.25, 0, 2.239, 3.586, half)
  for (let z of [4.021, 5.879]) {
    g.box(-3.23, 0.043, z, 0.265, 0.118, 0.243, gun, 0.012)
    g.cyl(-3.23, 0.536, z, 0.057, 0.968, fuse, 21, 0.011)
    for (let i = 0; i < 7; i++) g.cyl(-3.23, 0.182 + 0.086 * i, z, 0.059, 0.039, i % 2 === 0 ? faded : ink, 22, 0.005)
  }
  g.push(-3.23, 0.947, 4.044, -half)
  panel(g, 0, 0, 0, 0.339, 0.398, 0.21, sky, 0.032)
  for (let i of [-1, 1]) {
    g.push(0, 0, 0.149 * i, 0, half)
    g.cyl(0, 0, 0, 0.072, 0.087, gun, 32, 0.009)
    g.cyl(0, 0.046 * i, 0, 0.043, 0.018, brass, 6, 0.003)
    g.pop()
  }
  g.pop()
  g.phase('!westGate14', 'lift14', [-3.23, 0.947, 4.044], -half, (a) => a.block(0.902, 0, 1.796, 0.12, 1.163, -0.947))
  g.pin('gateEye14', -3.263, 0.89, 4.992)
  g.lesson(-3.812, 5.084, 2.334, 2.557, '青い灯りへ跳ぶ', 'westGate14 !weight14', 0)
  g.lesson(-4.198, 9.718, 3.323, 4.604, '二人　　<kbd>Q</kbd> つなぐ', 'weight14 rider14 !linked !dripping14', -0.377)
  g.lesson(-4.198, 9.718, 3.323, 4.604, '一人　　<kbd>Q</kbd> 切る', 'weight14 !rider14 linked !dripping14', -0.377)
  g.lesson(-4.198, 9.718, 3.323, 4.604, '青い縁の吊り床を跳び渡る', 'weight14 !dripping14', -0.377)
  deck(g, -3.974, -0.041, 5.084, 1.453, 1.979, { surface: 'plate', support: 2.383 })
  rails(g, -4.613, -0.041, 5.069, 1.794, half, 0.889)
  rails(g, -3.931, -0.041, 4.177, 1.291)
  arrow(g, -3.96, -0.041, 5.571, PI - 0.146, 0.716)
  edge(g, -3.975, -0.031, 6.015, 1.22)
  for (let j of [0, 1]) {
    const x = j ? -4.013 : -3.854
    g.push(x, -0.032, 4.684 + j * 0.381, PI + 0.328 - j * 0.372)
    g.print(0, 0, 0, 0.158, 0.22, P.toe14, j ? X : [-1, 0, 0], [0, 0, -1])
    g.pop()
  }
}
function canister(g: Stage, x: number, y: number, z: number, a: number, color: number) {
  g.push(x, y, z, a)
  g.box(0, 0.024, 0, 0.164, 0.05, 0.156, fuse, 0.012)
  for (let p of [-1, 1]) bolt(g, 0.063 * p, 0.04, 0, 0.012)
  g.cyl(0, 0.133, 0, 0.057, 0.233, gun, 24, 0.006)
  for (let i = 0; i < 3; i++) g.ring(0, 0.148 + i * 0.031, 0, 0.057, 0.007, zinc, 21, 7)
  g.cyl(0, 0.287, 0, 0.045, 0.146, lamp(color, 1.83), 32, 0.023)
  for (let j = 0; j < 7; j++) {
    const a = (j * TAU) / 7
    g.cyl(0.059 * sin(a), 0.288, 0.059 * cos(a), 0.0032, 0.147, zinc, 8)
  }
  g.cyl(0, 0.372, 0, 0.063, 0.039, gun, 24, 0.013)
  g.cyl(0, 0.397, 0, 0.025, 0.018, brass, 8, 0.004)
  g.light(0, 0.297, 0.038, color, 1.611, 0.231)
  g.glow(0, 0.297, 0, color, 0.156, 0.387)
  g.pop()
}
function landing(g: Stage) {
  deck(g, -4.28, -0.377, 9.478, 2.762, 4.101, { support: 2.104, surface: 'plate', edgePaint: 3 })
  rails(g, -5.582, -0.377, 9.481, 3.929, half, 0.983)
  rails(g, -3.016, -0.377, 8.733, 2.314, half, 0.948)
  rails(g, -4.961, -0.377, 11.424, 1.234, 0, 0.851)
  g.push(-5.432, -0.377, 9.463, half)
  panel(g, 0, 0.573, 0, 0.881, 1.108, 0.219, sky, 0.038)
  panel(g, 0, 1.181, 0.038, 0.944, 0.482, 0.316, gun, 0.035)
  g.box(0, 1.418, 0.119, 0.981, 0.082, 0.446, hull, 0.014)
  g.print(0, 1.285, 0.202, 0.719, 0.206, P.lower14)
  dial(g, 0.217, 1.095, 0.234, 0.081, zinc, P.clock, 44)
  g.box(0.186, 0.793, 0.119, 0.201, 0.221, 0.061, rubber, 0.012)
  for (let k of [-1, 1]) {
    g.box(0.186, 0.793 + k * 0.086, 0.209, 0.208, 0.026, 0.158, hull, 0.003)
    g.box(0.186 + k * 0.077, 0.793, 0.218, 0.033, 0.184, 0.149, gun, 0.004)
    g.box(0.186 + k * 0.077, 0.793, 0.284, 0.023, 0.111, 0.049, zinc, 0.004)
  }
  g.actor('tally14', 'drum40', 0.186, 0.793, 0.222)
  g.light(0.194, 0.878, 0.461, 0xffe2ab, 0.379, 0.112)
  g.pin('pressure14', 0.186, 0.793, 0.278)
  valve(g, -0.203, 0.724, 0.139, 0.131, ochre)
  for (let i = 0; i < 4; i++) {
    g.cyl(-0.269 + i * 0.112, 1.088, 0.21, 0.036, 0.148, brass, 16)
    bulb(g, -0.269 + i * 0.112, 1.111, 0.258, 0.03, i === 3 ? 0xff703e : brassBlue, i === 3 ? 1.832 : 0.644)
  }
  g.print(0.175, 0.59, 0.123, 0.323, 0.13, P.count14)
  g.item('scale14', 0, 1.113, 0.267, 0.241, 2.12)
  g.block(0, 0, 0.954, 0.432, 1.492)
  for (let k of [-1, 1]) {
    pipe(g, k * 0.37, 0.394, 0.062, 0.863, 0.049, zinc, 2)
    g.rod([k * 0.39, 1.324, -0.076], [k * 0.39, 2.51, -0.076], 0.027, copper, 16)
  }
  strip(g, 0, 2.393, 0.123, 0.821, 0, brassBlue, 1.983)
  g.push(0, 1.887, -0.033)
  marking(g, 1.288, 0.393, P.rung14)
  g.pop()
  g.push(-0.97, 1.03, 0.086, 0, -0.228, 0.072)
  g.box(0, 0, 0, 0.309, 0.162, 0.012, paper, 0.003)
  g.print(0, 0, 0.007, 0.288, 0.086, P.aunt14)
  g.item('envelope14', 0, 0, 0.014, 0.165, 1.682)
  g.pop()
  g.pop()
  for (let k of [-1, 1]) {
    g.box(-4.301 + k * 0.223, -0.351, 9.642, 0.384, 0.047, 0.627, k === 1 ? gun : marine, 0.025)
    for (let j = 0; j < 4; j++)
      g.rod(
        [-4.301 + k * 0.223 - 0.145, -0.326, 9.47 + j * 0.121],
        [-4.301 + k * 0.223 + 0.145, -0.326, 9.47 + j * 0.121],
        0.01,
        brass,
        11
      )
    g.print(-4.301 + k * 0.223, -0.315, 9.648, 0.212, 0.322, P.salt14, k === 1 ? X : [-1, 0, 0], [0, 0, -1])
  }
  arrow(g, -3.755, -0.377, 10.904, PI - 0.157, 0.761)
  for (let x of [-5.356, -3.041]) canister(g, x, -0.377, 7.544, 0, brassBlue)
  canister(g, -4.401, -0.377, 11.396, 0, 0xff7d3d)
  g.safe(-4.241, -0.377, 9.343, -5.414, 0.743, 9.415, 1.391, '検量台')
  g.pin('countEye14', -5.224, 0.724, 9.435)
  g.pin('dive14', -2.934, 0.288, 14.669)
}
export function underpass(g: Stage) {
  railGap(g)
  landing(g)
  const step: V3 = [-2.956, -0.459, 14.643]
  g.phase('weight14 !rider14 !linked', 'suspended14', step, 0, (a) => a.floor(0, 0, 1.924, 3.231, 0, 'rim'), [0, -3.382, 0])
  g.phase('weight14 rider14 linked', 'suspended14', step, 0, (a) => a.floor(0, 0, 1.924, 3.231, 0, 'rim'), [0, -3.382, 0])
  deck(g, -2.641, -0.762, 19.593, 3.134, 4.358, { support: 1.668, edgePaint: 1, surface: 'plate' })
  g.safe(-2.511, -0.762, 19.346, -1.711, 0.091, 21.367, 1.869, '床下巡視路')
  for (let i of [-4.011, -1.226]) canister(g, i, -0.762, 17.649, PI, brassBlue)
  for (let z of [13.231, 16.055]) {
    g.rod([-4.181, 5.861, z], [-1.772, 5.861, z], 0.083, gun, 22)
    for (let x of [-3.883, -2.029]) {
      g.rod([x, 5.808, z], [x, 8.037, z], 0.029, zinc, 12)
      g.rod([x, 5.808, z], [x, -1.934, z], 0.021, insulated, 10)
      g.push(x, 5.666, z, 0, 0, half)
      g.cyl(0, 0, 0, 0.199, 0.125, fuse, 33, 0.009)
      for (let j of [-1, 1]) g.cyl(0, 0.063 * j, 0, 0.137, 0.081, yellow, 39, 0.007)
      g.pop()
    }
  }
  rails(g, -4.071, -0.762, 19.388, 3.61, half, 0.811)
}
