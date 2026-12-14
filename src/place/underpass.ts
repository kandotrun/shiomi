// The maintenance walk appears under the training route when the pilot
// valve opens. Its upper lip never clears the water on the first pass.
import {east14,eastParts14} from './east14.ts'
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
export const lowerParts = { ...eastParts14, lift14: lift, suspended14: suspended, tongue14, strike14, plateBell14 }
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
  for (const s of [-1, 1]) g.box(0.186 + s * 0.093, 0.566, 0.203, 0.036, 0.128, 0.222, gun, 0.006)
  g.push(0.186, 0.561, 0.321, 0.04, -0.246)
  marking(g, 0.296, 0.12, P.count14, brass)
  g.pop()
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
  pipeCorridor(g)
  sounder(g)
  east14(g)
}

// The stairs above sit on girders. Clear width between their inside faces
// is 2.73 m. Stay inside the first bay, then widen under the next flight.
const signalRed = M(2, [1.608, 0.249, 0.144], 0.671, 0.288, 0.342)
const straw = M(7, [1.433, 1.148, 0.613], 1.058, 0.368, 0.13)
const teal = M(2, [0.379, 0.731, 0.624], 0.704, 0.471, 0.356)
const patina = M(7, [0.579, 0.733, 0.712], 1.847, 0.446, 0.234)
const jet = M(1, 0x151616, 0.413, 0.862)
function pipeCorridor(g: Stage) {
  const y = -0.762
  deck(g, -0.466, y, 20.724, 1.174, 2.099, { surface: 'plate', support: 1.898 })
  // The inside lip of the first deck is shared by both treads.
  g.floor(-1.073, 20.725, 0.098, 1.972, y, 'rim')
  rails(g, -0.046, y, 20.988, 1.932, half, 0.827)
  arrow(g, -2.014, y, 19.551, PI - 0.33, 0.727)
  g.push(-3.453, 0.811, 20.894, PI + 0.439)
  marking(g, 1.026, 0.291, P.release14, fuse)
  for (let i of [-1, 1]) g.rod([0.39 * i, 0.111, -0.024], [0.39 * i, -1.521, -0.024], 0.021, fuse, 16)
  strip(g, 0, 0.321, 0.153, 0.916, 0, brassBlue, 0.814)
  g.block(0, 0, 1.053, 0.153, 1.898, -1.56)
  g.pop()
  g.light(-0.331, 0.893, 20.871, brassBlue, 0.871, 0.177)
  deck(g, -1.351, y, 23.341, 2.634, 3.108, { surface: 'plate' })
  for (let i of [-1, 1]) {
    const x = -1.351 + i * 1.293
    g.block(x, 23.272, 0.133, 3.26, 1.885, y)
    for (let j = 0; j < 4; j++) {
      const v = y + 0.189 + 0.416 * j
      g.rod([x, v, 21.701], [x, v, 24.93], 0.13, j === 3 ? ochre : teal, 32)
      for (const z of [21.915, 22.088, 23.881, 24.65]) {
        g.push(x, v, z, 0, half)
        g.cyl(0, 0, 0, 0.162, 0.069, zinc, 36, 0.009)
        g.ring(0, 0.031, 0, 0.151, 0.019, gun, 34, 9)
        for (let l = 0; l < 7; l++) {
          const a = (l * TAU) / 7
          g.cyl(0.157 * sin(a), 0.034, 0.156 * cos(a), 0.018, 0.067, copper, 6, 0.003)
        }
        g.pop()
      }
    }
    for (let j of [21.789, 22.846, 24.109, 24.84]) {
      g.box(x - i * 0.126, 0.173, j, 0.1, 1.867, 0.099, hull, 0.018)
      g.box(x - i * 0.111, 0.957, j, 0.182, 0.311, 0.166, marine, 0.019)
    }
  }
  // Two shutters, one directly below the other. Yellow faces the incoming swimmer.
  shutter(g, -1.351, y, 22.861, 2.249, 1.853, 1.075, PI)
  strip(g, -1.314, 0.991, 22.476, 1.219, 0, 0xff9756, 1.133)
  g.pin('behindSlat14', -1.24, 0.018, 23.714)
  g.lesson(-1.761, 20.417, 4.634, 2.892, '<kbd>Shift</kbd> 走って　<kbd>C</kbd> 滑り込む', 'dripping14 !steelEar14', y)
  deck(g, -0.451, y, 26.776, 3.276, 3.754, { surface: 'plate', support: 1.691 })
  g.block(-2.037, 26.717, 0.188, 3.755, 1.98, y)
  g.block(-0.441, 28.347, 3.379, 0.28, 2.161, y)
  // A fillet fills the notch in the turn but leaves the eastern well open.
  g.floor(-1.587, 24.908, 0.864, 0.199, y, 'rim')
  for (let k of [-1, 1]) {
    const x = -0.461 + 1.576 * k
    const z = 26.757 + k * 1.418
    g.push(x, 0.199, z, k * half)
    g.box(0, 0, 0.029, 0.62, 1.973, 0.144, marine, 0.026)
    g.cyl(0, 0, -0.104, 0.194, 1.99, hull, 48, 0.027)
    for (let i of [-1, 1]) {
      g.box(0, i * 0.721, 0.131, 0.649, 0.098, 0.103, rust, 0.014)
      g.rod([0.266 * i, -0.854, 0.128], [0.266 * i, 0.88, 0.128], 0.025, copper, 14)
    }
    valve(g, 0, 0.117, 0.177, 0.202, red)
    g.pop()
  }
  g.safe(-0.727, y, 26.117, -0.463, 0.411, 27.951, 1.323, '伝声管')
}

// Enamel lettering and three brass repeaters are fixed to the bulkhead.
// The cup, striker, moving diaphragms and pins have their own pivots.
function mouth(g: Mesh) {
  g.push(0, 0, 0, 0, half)
  const bell = M(7, [1.027, 0.603, 0.325], 1.211, 0.391, 0.681)
  g.lathe(
    0,
    0,
    0,
    [
      [0.077, 0],
      [0.103, 0.007],
      [0.117, 0.016],
      [0.132, 0.064],
      [0.142, 0.094],
      [0.152, 0.11],
      [0.18, 0.146],
      [0.21, 0.169],
      [0.27, 0.201],
      [0.342, 0.227],
      [0.363, 0.247],
      [0.359, 0.262],
      [0.337, 0.262],
      [0.299, 0.237],
      [0.262, 0.231],
      [0.193, 0.209],
      [0.139, 0.161],
      [0.098, 0.071],
      [0.071, 0.047],
      [0.067, 0.034]
    ],
    bell,
    72
  )
  g.cyl(0, 0.04, 0, 0.061, 0.019, jet, 42, 0.013)
  g.ring(0, 0.244, 0, 0.349, 0.021, copper, 72, 13)
  g.ring(0, 0.255, 0, 0.352, 0.014, brass, 72, 12)
  g.ring(0, 0.047, 0, 0.074, 0.01, zinc, 41, 9)
  for (let i = -5; i <= 5; i++) {
    const z = 0.0117 * i,
      w = Math.sqrt(0.065 * 0.065 - z * z)
    g.box(0, 0.053, z, w * 2, 0.008, 0.0037, hull, 0.0014)
  }
  for (let j = 0; j < 19; j++) {
    const a = (TAU / 19) * j
    g.cyl(0.353 * sin(a), 0.264, 0.353 * cos(a), 0.006, 0.015, gun, 8, 0.0012)
  }
  g.pop()
}
function tongue14(g: Mesh) {
  g.cyl(0, 0.052, 0, 0.049, 0.104, patina, 29, 0.007)
  g.cyl(0, 0.068, 0, 0.052, 0.038, signalRed, 29, 0.007)
  g.ring(0, 0.076, 0, 0.052, 0.006, brass, 29, 8)
  g.cyl(0, 0.116, 0, 0.046, 0.031, straw, 28, 0.006)
  g.cyl(0, 0.265, 0, 0.013, 0.294, copper, 18)
}
function strike14(g: Mesh) {
  g.rod([0, 0, 0], [0, 0.322, 0], 0.012, brass, 15)
  g.cyl(0, 0.318, 0, 0.033, 0.048, ink, 31, 0.018)
  g.cyl(0, 0.324, 0, 0.034, 0.011, rubber, 22, 0.002)
  g.push(0, 0, 0, 0, half)
  g.cyl(0, 0, 0, 0.041, 0.063, gun, 23, 0.007)
  g.cyl(0, 0.031, 0, 0.032, 0.027, brass, 16, 0.007)
  g.pop()
}
function plateBell14(g: Mesh) {
  g.push(0, 0, 0, 0, half)
  g.cyl(0, 0, 0, 0.099, 0.022, lamp(0xff942c, 3.224), 38, 0.009)
  g.ring(0, 0.007, 0, 0.089, 0.008, lamp(0xffedcc, 4.191), 41, 9)
  g.pop()
}
function sounder(g: Stage) {
  const x = -0.462,
    y = -0.762,
    z = 28.113
  g.push(x, y, z, PI)
  g.box(0, 1.005, -0.061, 3.396, 2.082, 0.195, teal, 0.023)
  for (const s of [-1, 1]) {
    g.box(s * 1.044, 1.011, 0.042, 0.081, 2.014, 0.057, patina, 0.013)
    g.box(s * 1.371, 1.011, 0.024, 0.573, 2.064, 0.075, hull, 0.016)
    for (let n = 0; n < 7; n++) {
      bolt(g, s * 1.044, 0.128 + n * 0.277, 0.071, 0.025)
      g.box(1.382 * s, 0.584 + n * 0.154, 0.085, 0.373, 0.079, 0.066, zinc, 0.019)
    }
    for (let j = 0; j < 2; j++) {
      const offset = s * (0.751 + 0.138 * j)
      g.cyl(offset, 0.994, 0.222, 0.061, 2.04, j ? copper : patina, 38)
      for (const yy of [0.22, 0.395, 1.304, 1.86]) {
        g.cyl(offset, yy, 0.222, 0.075, 0.088, fuse, 24, 0.008)
        g.ring(offset, yy + 0.032, 0.222, 0.074, 0.013, brass, 24, 7)
      }
    }
  }
  for (let yy of [0.124, 0.193, 1.897]) g.box(0, yy, 0.064, 3.291, 0.062, 0.053, fuse, 0.013)
  g.box(0, 0.969, 0.094, 1.376, 1.401, 0.071, gun, 0.055)
  g.box(0, 0.969, 0.136, 1.298, 1.325, 0.052, marine, 0.034)
  g.box(0, 1.227, 0.175, 1.257, 0.729, 0.031, teal, 0.027)
  g.push(0, 1.241, 0.192)
  mouth(g)
  g.pop()
  for (let n = 0; n < 3; n++) {
    const h = (n - 1) * 0.197
    g.push(h, 0.507, 0.187)
    for (const v of [-1, 1]) {
      g.box(0.08 * v, 0.123, 0.006, 0.018, 0.334, 0.037, fuse, 0.009)
      g.rod([v * 0.062, -0.037, 0.113], [v * 0.062, 0.307, 0.113], 0.006, brass, 9)
    }
    for (let yy of [0, 0.336]) {
      g.cyl(0, yy, 0.089, 0.09, 0.067, gun, 36, 0.009)
      g.cyl(0, yy, 0.089, 0.097, 0.019, brass, 37, 0.003)
    }
    for (let j = 0; j < 5; j++) g.box(0.049, 0.073 + j * 0.047, 0.042, 0.037, 0.009, 0.017, straw, 0.003)
    g.actor('piston14' + n, 'tongue14', 0, 0.034, 0.088)
    g.pop()
  }
  for (let s of [-1, 1]) g.box(-0.064 + 0.204 * s, 0.249, 0.204, 0.039, 0.062, 0.248, fuse, 0.004)
  g.push(-0.064, 0.257, 0.333)
  marking(g, 0.698, 0.231, P.whistle14)
  g.pop()
  for (const s of [-1, 1]) {
    g.rod([s * 0.496, 0.59, 0.125], [s * 0.496, 0.59, 0.299], 0.087, gun, 26)
    g.rod([s * 0.496, 0.59, 0.284], [s * 0.496, 0.59, 0.317], 0.094, brass, 31)
    g.rod([s * 0.496, 0.59, 0.311], [s * 0.496, 0.59, 0.34], 0.046, rust, 34)
    bulb(g, s * 0.487, 1.475, 0.201, 0.039, 0xfab260, 3.67)
    for (let a of [-1, 1]) for (let b of [-1, 1]) bolt(g, s * 0.489 + 0.058 * a, 1.226 + b * 0.144, 0.216, 0.017)
  }
  g.actor('hammer14', 'strike14', 0, 0.927, 0.512)
  g.box(0, 0.971, 0.462, 0.184, 0.123, 0.075, gun, 0.013)
  g.box(0, 0.955, 0.349, 0.091, 0.104, 0.214, marine, 0.017)
  g.rod([0.545, 0.798, 0.271], [0.545, 0.798, 0.424], 0.032, gun, 26)
  g.actor('ready14', 'plateBell14', 0.545, 0.798, 0.448)
  g.push(0.545, 0.798, 0.391, 0, half)
  g.cyl(0, 0, 0, 0.128, 0.039, gun, 36, 0.015)
  g.ring(0, 0.033, 0, 0.12, 0.016, brass, 36, 10)
  g.cyl(0, 0.029, 0, 0.107, 0.023, signalRed, 43, 0.01)
  g.pop()
  g.item('knock14', 0.161, 1.012, 0.525, 0.566, 2.422)
  g.pin('cup14', 0, 1.14, 0.41)
  g.push(0, 1.797, 0.132)
  marking(g, 1.244, 0.321, P.tap14)
  g.pop()
  g.push(-0.879, 0.979, 0.312, 0.141, 0.022, -0.122)
  g.box(0, 0, 0, 0.414, 0.29, 0.012, paper, 0.004)
  g.print(0, 0.014, 0.007, 0.391, 0.159, P.beat14)
  bolt(g, 0, 0.135, 0.013, 0.016)
  g.item('tag14', 0, 0, 0.023, 0.188, 1.801)
  g.pop()
  g.pin('lastKnock14', 0.157, 1.242, 0.283)
  g.block(0, 0.288, 1.906, 0.575, 1.941)
  g.pop()
  strip(g, -0.623, 1.146, 27.078, 1.303, 0, 0xffb36b, 1.165)
  g.light(-0.198, 0.315, 27.126, 0xffb773, 0.437, 0.225)
  g.light(-1.971, 0.622, 25.883, brassBlue, 1.679, 0.264)
  for (const s of [-1, 1]) canister(g, -0.563 + s * 1.313, -0.762, 27.472, PI, 0xff904f)
  for (let j = 0; j < 3; j++) {
    const p: V3[] = []
    for (let i = 0; i <= 16; i++) {
      const t = i / 16,
        x = -2.094 + t * 1.355
      p.push([x, 1.238 + 0.037 * j - 0.226 * sin(t * PI), 25.691 + t * 0.317 + j * 0.063])
    }
    g.tube(p, 0.017, j === 0 ? copper : jet, 12)
  }
}
