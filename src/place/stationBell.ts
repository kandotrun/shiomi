import { type Mesh, type Path, M, lamp } from '../graphics/mesh.ts'
import { PI, TAU, half, rand, X, Y, sin, cos, max } from '../core/math.ts'
import { type Stage, ivory, brass, chrome, gun, zinc, coal, rubber, red, copper } from './stage.ts'
import { refunds, returnsX } from '../play/change.ts'
import { receiver } from './objects.js'
import { P } from './type.ts'

const enamel = M(3, 0x34605d, 1.291, 0.244, 0.497)
const shell = M(2, 0x546264, 1.742, 0.376, 0.441)
const scar = M(3, 0x974227, 1.108, 0.217, 0.36)
const bead = M(11, 0xb19d69, 0.038, 0.088, 0.737)
const card = M(8, 0xe7cc8d, 0.872, 0.799, 0.021)
const call = M(14, 0xfff4bf, 0.743, 0.239, 0.221)
function screw(g: Mesh, x: number, y: number, z: number, s = 1) {
  g.push(x, y, z, 0, half, 0, s)
  g.cyl(0, 0, 0, 0.009, 0.008, zinc, 18, 0.003)
  g.push(0, 0.0037, 0, (x + y) * 9)
  g.box(0, 0, 0, 0.012, 0.0014, 0.0022, coal, 0.0005)
  g.pop().pop()
}
// The door hangs from two brass pins. Salt has eaten the seam under the handle.
function hood(g: Mesh) {
  g.push().detail(69)
  g.box(0.394, 0.0, 0, 0.77, 0.418, 0.033, enamel, 0.015)
  g.box(0.396, 0.01, 0.018, 0.703, 0.352, 0.019, shell, 0.008)
  for (const k of [-1, 1]) {
    g.cyl(0, k * 0.134, 0.0, 0.019, 0.078, brass, 31, 0.004)
    g.box(0.073, k * 0.134, 0.019, 0.119, 0.044, 0.017, brass, 0.007)
    for (const x of [0.06, 0.118]) screw(g, x, k * 0.134, 0.028, 0.818)
    g.box(0.394, k * 0.17, 0.032, 0.653, 0.014, 0.015, enamel, 0.005)
    g.box(0.394, k * 0.16, -0.018, 0.678, 0.026, 0.009, rubber, 0.002)
    g.box(0.397 + 0.34 * k, 0, -0.018, 0.016, 0.334, 0.009, rubber, 0.003)
  }
  g.box(0.676, -0.041, 0.046, 0.093, 0.244, 0.038, gun, 0.012)
  g.tube(
    [
      [0.673, -0.14, 0.041],
      [0.675, -0.133, 0.108],
      [0.675, -0.119, 0.132],
      [0.675, -0.094, 0.137],
      [0.675, 0.011, 0.137],
      [0.675, 0.029, 0.122],
      [0.675, 0.049, 0.063]
    ],
    0.019,
    brass,
    31
  )
  for (const y of [-0.137, 0.049]) {
    g.push(0.675, y, 0.072, 0, half)
    g.cyl(0, 0, 0, 0.033, 0.021, brass, 32, 0.006)
    g.pop()
  }
  g.box(0.354, 0.061, 0.037, 0.487, 0.131, 0.017, brass, 0.004)
  g.print(0.354, 0.061, 0.047, 0.468, 0.113, P.cage40, X, Y, 0.043)
  g.print(0.473, -0.078, 0.029, 0.242, 0.0723, P.open40, X, Y, 0.119)
  g.push(0.325, 0.021, -0.024, PI, 0, -0.053)
  g.box(0, 0, 0, 0.416, 0.111, 0.01, brass, 0.003)
  g.print(0, 0, 0.006, 0.394, 0.089, P.locker40)
  for (const k of [-1, 1]) screw(g, 0.202 * k, 0, 0.005, 0.59)
  g.pop()
  const dice = rand(4085)
  for (let i = 0; i < 45; i++) {
    let y = dice(-0.206, -0.172),
      x = dice(0.11, 0.699)
    g.ball(x, y, 0.017, dice(0.002, 0.029), dice(0.002, 0.009), 0.0012, scar, 13, 5)
  }
  for (let j = 0; j < 41; j++) {
    const x = dice(0.127, 0.725),
      r = dice(0.001, 0.0043)
    g.ball(x, -0.2075, 0, r, r * dice(0.78, 1.72), r, 14 > j ? bead : chrome, 13, 6)
  }
  g.pop()
}
function stamp(g: Mesh) {
  g.push().detail(82)
  // The engraved surface of the stamp is on its left, the stem runs sideways.
  g.push(0, 0, 0, 0, 0, -half)
  g.lathe(
    0,
    0,
    0,
    [
      [0.04, -0.038],
      [0.047, -0.03],
      [0.041, -0.021],
      [0.025, 0.014],
      [0.018, 0.043],
      [0.022, 0.081],
      [0.036, 0.118],
      [0.032, 0.133],
      [0.013, 0.146],
      [0, 0.147]
    ],
    scar,
    41
  )
  for (const y of [-0.023, 0.109]) g.ring(0, y, 0, y === -0.023 ? 0.04 : 0.031, 0.003, brass, 40, 8)
  g.pop()
  g.box(-0.052, 0, 0, 0.037, 0.102, 0.097, brass, 0.007)
  g.box(-0.076, 0, 0, 0.013, 0.091, 0.087, red, 0.004)
  g.box(0.042, 0.009, 0.047, 0.134, 0.072, 0.009, brass, 0.004)
  g.print(0.042, 0.009, 0.053, 0.129, 0.0584, P.over40, X, Y, 0.089)
  g.pop()
}
function star(g: Mesh) {
  const pts: Path = []
  for (let i = 0; i <= 10; i++) {
    const theta = (i * TAU) / 10,
      r = i % 2 ? 0.016 : 0.037
    pts.push([r * sin(theta), r * cos(theta), 0])
  }
  g.tube(pts, 0.0038, brass, 13)
  g.ball(0.0, 0, 0.0, 0.007, 0.007, 0.008, brass, 14, 8)
}
export const stationParts = {
  pennyDrawer40: (g: Mesh) => {
    g.push().detail(81)
    g.box(0, -0.022, -0.046, 0.314, 0.032, 0.326, shell, 0.004)
    g.box(0, -0.003, -0.051, 0.298, 0.006, 0.317, rubber, 0.002)
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 0.0346
      g.box(x, 0.003, -0.013, 0.005, 0.012, 0.229, brass, 0.0021)
    }
    for (let k of [-1, 1]) {
      g.box(k * 0.144, 0.002, -0.046, 0.017, 0.037, 0.299, enamel, 0.005)
      g.box(0.132 * k, -0.009, 0.112, 0.041, 0.053, 0.019, brass, 0.004)
      screw(g, 0.132 * k, -0.009, 0.121, 0.81)
    }
    g.box(0, -0.006, 0.104, 0.32, 0.054, 0.014, enamel, 0.004)
    g.box(0, 0.019, 0.105, 0.314, 0.005, 0.021, brass, 0.002)
    g.pop()
  },
  hood40: hood,
  clockOut40: stamp,
  star40: (g: Mesh) => {
    // A dry rubber impression, pitched to the card. Three broken arcs
    // leave the child's name legible through the gaps.
    const dye = M(8, 0x9f160c, 0.069, 0.72, 0.0)
    g.push(0, 0, 0, 0, 0, 0.214).detail(64)
    for (let k of [0, 1, 2]) {
      const path: Path = []
      for (let j = 0; j <= 23; j++) {
        const a = ((k + j / 24) * TAU) / 3
        path.push([0.0375 * sin(a), 0.0375 * cos(a), 0])
      }
      g.tube(path, 0.0016, dye, 6)
    }
    g.print(0, 0, 0.00045, 0.054, 0.02445, P.over40, X, Y, 0.016)
    g.pop()
  }
}
// Local +Z faces the inboard corner where the keeper stands to call.
export function switchBox(g: Stage) {
  g.push(-1.211, -0.251, 0.477, half).detail(76)
  g.box(0, 0.017, -0.007, 0.431, 0.216, 0.035, enamel, 0.009)
  g.box(0, 0.026, 0.013, 0.383, 0.168, 0.012, gun, 0.005)
  g.box(0, -0.007, 0.022, 0.334, 0.067, 0.009, coal, 0.002)
  for (let i = 0; i < 7; i++) {
    const x = returnsX(i)
    g.box(x, 0.079, 0.026, 0.031, 0.014, 0.01, brass, 0.003)
    g.box(x, 0.081, 0.032, 0.027, 0.006, 0.005, coal, 0.001)
  }
  g.actor('pennyDrawer40', 'pennyDrawer40', 0, 0, 0.036)
  for (const i of refunds) g.actor('refund40' + i, 'yen40' + i, 0, 0, 0.036)
  g.pin('change40', 0, 0.012, 0.111)
  for (const i of [-1, 1]) for (const j of [-1, 1]) screw(g, i * 0.179, 0.018 + j * 0.064, 0.021)
  g.pop()
  g.push(-1.814, 0.0, 0.749, 2.074).detail(64)
  for (let side of [-1, 1]) {
    const x = side * 0.314
    g.box(x, 0.112, 0.226, 0.089, 0.222, 0.094, shell, 0.014)
    g.box(x, 0.028, 0.225, 0.149, 0.039, 0.245, gun, 0.008)
    for (let z of [0.148, 0.302]) g.cyl(x, 0.051, z, 0.019, 0.018, zinc, 6, 0.003)
  }
  g.push(0, 0.292, 0.214, 0, -0.211)
  g.box(0, 0, 0, 0.824, 0.453, 0.105, enamel, 0.021)
  g.box(0, 0, 0.055, 0.788, 0.425, 0.021, brass, 0.009)
  g.box(0, 0, 0.071, 0.762, 0.399, 0.021, gun, 0.008)
  g.box(0, 0, 0.087, 0.718, 0.377, 0.017, shell, 0.006)
  for (const side of [-1, 1]) {
    g.box(0.393 * side, 0, 0.13, 0.043, 0.429, 0.166, enamel, 0.012)
    g.box(0, 0.207 * side, 0.128, 0.782, 0.034, 0.177, enamel, 0.012)
    g.box(0, 0.19 * side, 0.216, 0.758, 0.013, 0.019, rubber, 0.005)
    g.box(0.372 * side, 0.0, 0.216, 0.013, 0.397, 0.019, rubber, 0.005)
    for (const y of [-0.16, 0.159]) screw(g, side * 0.333, y, 0.101)
    g.cyl(-0.397, side * 0.134, 0.24, 0.011, 0.168, zinc, 24, 0.004)
    for (const j of [-1, 1]) g.box(-0.381, side * 0.134 + 0.061 * j, 0.211, 0.062, 0.037, 0.082, brass, 0.007)
  }
  g.actor('hood40', 'hood40', -0.398, 0.0, 0.241)
  g.item('line40', 0.207, -0.002, 0.304, 0.408, 2.689)
  g.pin('bellMark40', 0, 0.012, 0.219)
  g.pin('badge40', -0.123, 0.061, 0.142)
  g.pin('dial00', 0.202, 0.026, 0.128)
  g.push(0.231, 0.029, 0.118, 0, 0, 0.113)
  g.print(-0.08, 0.025, 0.001, 0.101, 0.048, P.line00, X, Y, 0.11)
  for (let side of [-1, 1]) {
    g.box(0.014, side * 0.075, 0.013, 0.08, 0.026, 0.049, gun, 0.006)
    g.ball(0.023, side * 0.076, 0.046, 0.014, 0.021, 0.023, brass, 18, 7)
  }
  g.push(0.05, 0, 0.085, -half, 0, -half, 0.841)
  receiver(g, call)
  g.pop()
  const line: Path = []
  for (let i = 0; i <= 221; i++) {
    const t = i / 221,
      theta = TAU * 17 * t
    line.push([
      0.017 - 0.17 * t + 0.0091 * cos(theta),
      -0.111 - 0.066 * sin(t * PI) + 0.029 * t,
      0.054 - 0.044 * t + 0.009 * sin(theta)
    ])
  }
  g.tube(line, 0.0038, rubber, 9)
  g.pop()
  g.push(-0.131, 0.071, 0.115, 0, 0, -0.056)
  g.box(0, 0, 0, 0.324, 0.115, 0.012, card, 0.004)
  g.print(0.043, 0, 0.0065, 0.224, 0.079, P.captain40, X, Y, 0.079)
  g.box(-0.104, 0, 0.008, 0.088, 0.084, 0.004, ivory, 0.001)
  g.push(-0.104, 0, 0.015)
  star(g)
  g.pop()
  g.box(0.111, 0.051, 0.011, 0.027, 0.038, 0.014, zinc, 0.004)
  screw(g, 0.111, 0.061, 0.018, 0.74)
  g.pop()
  for (const x of [-0.203, -0.048]) g.box(x, -0.127, 0.134, 0.019, 0.066, 0.072, gun, 0.008)
  g.actor('clockOut40', 'clockOut40', -0.175, -0.079, 0.148)
  g.actor('star40', 'star40', -0.011, 0.065, 0.123)
  g.light(0.052, 0.159, 0.433, 0xffd296, 0.617, [0.061, 0.049, 0.023])
  g.pop().pop()
}
