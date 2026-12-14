import { M, lamp, type Mesh } from '../graphics/mesh.ts'
import {
  type Stage,
  brass,
  rubber,
  wood,
  red,
  chrome,
  walnut,
  cream,
  hull,
  gun,
  ink,
  marine,
  zinc,
  fire,
  coal,
  ivory,
  copper,
  rust,
  cloth
} from './stage.ts'
import { PI, half, sin, cos, TAU, type V3 } from '../core/math.ts'
import { P } from './type.ts'
import { signal } from './lamps.ts'
import { plate } from './timeBell.ts'
import { deck, edge, rails, toll, arrow } from './routes.js'
import { wire } from './mast46.ts'
import { projector } from './reels.js'
import { axis51 as x, floor51 as y, wall51 as z, span51 } from '../play/project51.ts'
import { head50 as from } from '../play/assembly50.ts'

const green = M(2, [0.265, 0.578, 0.476], 0.511, 0.396, 0.317)
const wainscot = M(13, [0.931, 0.749, 0.711], 0.815, 0.449, 0.019)
const salt = M(4, [0.781, 0.692, 0.625], 1.229, 0.588, 0.097)
const yellow = M(2, [1.943, 1.614, 0.331], 1.03, 0.441, 0.138, 0.097)
const leader = M(1, [1.29, 1.291, 0.891], 0.721, 0.28, 0.248, 0.273)
const screen = M(17, [0.862, 0.843, 0.79], 0.331, 0.778, 0.006, 0, 70)
const contact = M(1, [0.344, 0.391, 0.363], 0.361, 0.299, 0.07, 0, 71)
const pad = M(8, [0.299, 0.491, 0.673], 0.38, 0.476)
const trim = M(1, [0.688, 0.579, 0.361], 0.568, 0.354, 0.573)

function filmSeat(g: Mesh) {
  // The vinyl is sun-bleached across the stitching. One ferrule on each
  // chair has worn through. They can still be folded flat.
  g.push().detail(27)
  for (const d of [-1, 1]) {
    const a = d * 0.218
    g.tube(
      [
        [a, 0.018, -0.065],
        [a, 0.42, -0.031],
        [a, 0.736, -0.032],
        [a, 0.856, -0.018],
        [a * 0.95, 0.881, 0],
        [a * 0.896, 0.89, 0],
        [0, 0.89, 0]
      ],
      0.0147,
      zinc,
      12
    )
    g.tube(
      [
        [a * 0.872, 0.017, 0.096],
        [a * 0.872, 0.269, 0.051],
        [a * 0.872, 0.552, -0.033],
        [a * 0.872, 0.589, -0.049],
        [a, 0.6, -0.049]
      ],
      0.0156,
      gun,
      12
    )
    g.push(a, 0.447, 0.024, 0, 0, half)
    g.cyl(0, 0, 0, 0.035, 0.048, ink, 26, 0.005)
    g.cyl(0, -0.025 * d, 0, 0.019, 0.012, brass, 18, 0.003)
    g.pop()
    g.cyl(a, 0.023, -0.065, 0.02, 0.039, rubber, 19, 0.003)
    if (d > 0) g.cyl(a * 0.872, 0.024, 0.096, 0.021, 0.041, rubber, 19, 0.003)
  }
  g.rod([-0.192, 0.12, 0.077], [0.192, 0.12, 0.077], 0.0128, zinc, 12)
  g.rod([-0.218, 0.204, -0.055], [0.218, 0.204, -0.055], 0.0128, zinc, 12)
  g.push(0, 0.272, 0.008, -0.018, 0.101)
  g.box(0, 0, 0, 0.354, 0.365, 0.052, pad, 0.0252, 5)
  g.box(0, -0.002, 0.022, 0.349, 0.357, 0.023, gun, 0.011)
  g.box(0, 0.013, 0.037, 0.296, 0.298, 0.015, green, 0.007)
  plate(g, 0, 0.061, 0.063, 0.145, 0.044, P.classChair51)
  for (const d of [-1, 1]) g.box(0.117 * d, -0.021, 0.053, 0.031, 0.303, 0.012, salt, 0.005)
  g.pop()
  g.box(0, 0.746, -0.018, 0.442, 0.189, 0.062, hull, 0.028, 4)
  g.box(0, 0.749, 0.014, 0.418, 0.161, 0.048, pad, 0.023, 5)
  for (const d of [-1, 1]) g.box(0, 0.746 + d * 0.061, 0.038, 0.379, 0.0023, 0.0025, cloth, 0.001)
  g.pop()
}

function liftBoard(g: Mesh) {
  const w = 1.274,
    length = span51
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * w * 0.196
    g.box(a, -0.054, 0, w * 0.193, 0.109, length, i === 3 ? wood : wainscot, 0.014, 4)
    for (let j = -3; j <= 3; j++) g.cyl(a, 0.001, j * 0.623, 0.012, 0.006, gun, 7, 0.002)
  }
  for (const s of [-1, 1]) {
    g.box(s * 0.546, -0.166, 0, 0.063, 0.207, length, zinc, 0.011)
    g.box(s * 0.546, -0.22, 0, 0.161, 0.081, length, rust, 0.012)
    g.box(s * 0.622, 0.026, 0, 0.041, 0.059, length, green, 0.007)
    for (let n = -5; n <= 5; n++) {
      g.box(0.619 * s, 0.061, n * 0.378, 0.034, 0.013, 0.237, n % 2 ? cream : yellow, 0.006)
    }
  }
  for (let j = -3; j <= 3; j++) {
    g.box(0, -0.127, j * 0.623, 1.301, 0.077, 0.114, green, 0.014)
  }
}
function jamb(g: Mesh) {
  // All this hardware materialises just in front of its photographed
  // image. The film is 2172 by 724. The latch corresponds to (1008,448).
  g.push().detail(23)
  for (const s of [-1, 1]) {
    g.box(s * 0.459, 1.172, 0.048, 0.074, 2.367, 0.138, wainscot, 0.007)
    g.box(s * 0.397, 1.159, 0.088, 0.026, 2.318, 0.056, walnut, 0.009)
  }
  g.box(0, 2.345, 0.048, 0.983, 0.076, 0.136, walnut, 0.009)
  g.box(0, 0.009, 0.106, 0.989, 0.028, 0.187, gun, 0.005)
  for (const h of [0.328, 1.287, 2.074]) {
    g.cyl(0.402, h, 0.128, 0.012, 0.119, brass, 17, 0.004)
    g.ring(0.402, h, 0.13, 0.012, 0.002, chrome, 16, 7)
  }
  g.push(-0.333, 1.151, 0.041, 0, half)
  g.cyl(0, 0.021, 0, 0.059, 0.051, brass, 35, 0.008)
  g.ring(0, 0.048, 0, 0.047, 0.005, chrome, 36, 8)
  g.cyl(0, 0.063, 0, 0.022, 0.071, gun, 26, 0.006)
  g.ball(0, 0.117, 0, 0.048, 0.05, 0.048, brass, 37, 21)
  g.ring(0, 0.117, 0, 0.048, 0.0022, copper, 31, 6)
  g.pop()
  g.pop()
}

function triangle(g: Mesh) {
  for (const s of [-1, 1]) {
    g.beam([0, 0.135, 0.001], [s * 0.172, -0.136, 0.001], 0.036, 0.041, leader, 0.008)
  }
  g.box(0, -0.126, 0, 0.371, 0.036, 0.045, leader, 0.009)
  g.push(0, -0.027, 0.013, 0, half)
  g.cyl(0, 0, 0, 0.041, 0.035, contact, 31, 0.007)
  g.pop()
}

function front(g: Stage) {
  g.pin('mirror51', x, y + 1.304, z + 0.02)
  g.pin('join51', x, y + 0.064, z + 2.54)
  g.pin('key51', x - 0.333, y + 1.15, z + 0.131)
  g.item('knob51', x - 0.333, y + 1.151, z + 0.171, 0.4, 2.241)
  g.block(x, z - 0.032, 6.552, 0.217, 3.91, y - 0.31)
  deck(g, x, y, z + 0.784, 1.784, 1.582, { surface: 'wood', curb: false, tag: 'wood' })
  edge(g, x, y + 0.012, z + 1.511, 1.743, 0, cream)
  const centre = z + 1.567 + span51 * 0.5
  g.phase(
    'exposed51',
    'sill51',
    [x, y, centre],
    0,
    (p) => {
      p.floor(0, 0, 1.291, span51, 0, 'wood')
      p.block(0, 0, 1.291, span51, 0.224, -0.224, 'climb')
    },
    [0, -1.386, 0]
  )
  g.phase('exposed51', 'knocker51', [x, y, z], 0)
  if (g.layoutOnly) return
  g.push(x, y, z)
  g.box(0, 1.492, -0.152, 6.909, 4.086, 0.101, ink, 0.04, 4)
  // A separate fabric skin under tension, stitched to the top and bottom
  // bars. We keep some wrinkles where a stiff photographic gain layer ends.
  g.grid(152, 77, 6.614, 3.834, screen, (u, v) => {
    const a = u * TAU * 11
    const t = sin(PI * v)
    const r = 0.009 + 0.02 * t * t
    const h = 0.0185 * t * cos(a) - 0.044 * t * t + 0.008 * sin(a * 2.453 + 0.616 * v)
    const dx = 0.193 * t * sin(a) - 0.204 * cos(a * 2.453 + 0.616 * v)
    const dy = 0.071 * sin(2 * PI * v) - r * PI * cos(PI * v) * cos(a)
    return [(u - 0.5) * 6.614, -0.419 + 3.834 * v, h, dx, dy, 1, u * 6.614, v * 3.834]
  })
  for (const s of [-1, 1]) {
    g.box(s * 3.359, 1.496, 0.027, 0.15, 4.023, 0.174, salt, 0.023)
    g.box(s * 3.479, 1.548, -0.219, 0.099, 4.768, 0.167, green, 0.008)
    for (let i = 0; i < 16; i++) {
      g.push(s * 3.287, -0.356 + i * 0.247, 0.071, 0, half)
      g.ring(0, 0, 0, 0.019, 0.006, brass, 14, 6)
      g.pop()
      g.rod([s * 3.278, -0.356 + i * 0.247, 0.061], [s * 3.41, -0.303 + i * 0.247, 0.116], 0.0054, rubber, 7)
    }
    signal(g, s * 3.479, 3.977, -0.218, 0.113, 0xed4227, 1.548)
  }
  for (const h of [-0.48, 3.425]) {
    g.rod([-3.501, h, -0.076], [3.501, h, -0.076], 0.112, zinc, 28)
    g.rod([-3.326, h + 0.135, 0.039], [3.326, h + 0.135, 0.039], 0.038, rust, 17)
  }
  g.rod([-3.512, 3.861, -0.186], [3.512, 3.861, -0.186], 0.079, green, 19)
  plate(g, 0, 3.72, 0.022, 1.326, 0.374, P.piano50)
  g.push(0, 3.428, 0.158, 0, 0, PI)
  triangle(g)
  g.pop()
  g.light(0, 3.392, 0.521, 0xffd299, 0.199, [1.174, 0.166, 0.316])
  g.pop()
}
export const screenParts = { chairs51: filmSeat, sill51: liftBoard, knocker51: jamb }

function services(g: Stage) {
  deck(g, x, from, 51.692, 3.286, 3.114, { surface: 'plate', curb: false })
  rails(g, x + 1.582, from, 51.677, 3.119, half, 1.08, 'rail', green)
  rails(g, x - 1.585, from, 51.671, 3.108, half, 1.136, 'rail', green)
  edge(g, x, from + 0.015, 50.211, 3.173, PI, yellow)
  arrow(g, x, from + 0.012, 50.81, 0, 0.664)
  toll(g, x + 1.316, from, 51.922, -half, P.school51, 'service51', true)
  g.pin('receiver51', x + 0.989, from + 1.296, 51.923)
  g.pin('cue51', x, y + 0.103, 47.815)
  g.item('pair51', x - 1.232, from + 0.671, 51.911, 0.469, 2.969)
  g.item('repair51', x + 1.416, from + 1.281, 50.89, 0.251, 1.951)
  for (const s of [-1, 1]) {
    g.phase(
      '!carry51',
      'chairs51',
      [x - 1.185 + s * 0.128, from + 0.022, 51.931 + 0.021 * s],
      s * half - 0.046,
      (p) => p.block(0, 0, 0.471, 0.179, 0.876),
      [0, 0.897, 0]
    )
  }
  g.phase('!straight50', 'bridgeGate50', [x, from, 53.316], 0, (p) => p.block(0, 0, 3.207, 0.111, 1.848))
  g.phase('!machine51', 'bridgeGate50', [x, from, 50.251], 0, (p) => p.block(0, 0, 3.207, 0.11, 1.857))
  g.lesson(x, 51.484, 3.111, 2.749, '正面の映写台に跳び移る。', 'machine51 !freeze51', from)
  g.lesson(x, 47.441, 4.11, 2.879, '戸の取っ手に近づく。', 'exposed51 !latch51', y)
  g.safe(x, from, 51.858, x, y + 0.386, 46.799, 1.193, '音楽室の電話')
  deck(g, x, y, 47.3, 4.117, 2.994, { surface: 'plate', curb: false })
  edge(g, x, y + 0.011, 48.741, 4.064, 0, yellow)
  for (const s of [-1, 1]) {
    rails(g, x + s * 1.974, y, 47.28, 2.824, half, 0.919, 'rail', green)
    rails(g, x + s * 1.358, y, 45.997, 1.162, 0, 0.871, 'rail', red)
  }
  g.safe(x, y, 47.269, x, y + 1.358, z, 1.643, '映写台')
  g.safe(x, y, 41.356, x - 0.333, y + 1.15, z + 0.171, 0.801, '幕の敷居')
  if (g.layoutOnly) return
  g.push(x + 1.482, from, 50.951, -half)
  g.box(0, 1.121, 0, 0.683, 0.79, 0.076, walnut, 0.018)
  plate(g, 0, 1.447, 0.061, 0.704, 0.187, P.motor51)
  g.box(0.027, 1.148, 0.081, 0.259, 0.376, 0.007, cream, 0.003)
  for (let i = 0; i < 7; i++) g.box(0.027, 1.247 - i * 0.038, 0.088, 0.143 + 0.029 * sin(7 * i), 0.007, 0.007, ink)
  g.ball(0.026, 1.314, 0.094, 0.016, 0.017, 0.011, red, 15, 8)
  g.pop()
  g.push(x - 1.437, from, 51.958, half)
  plate(g, 0, 1.238, 0.015, 0.976, 0.269, P.piano50)
  g.pop()
  g.push(x, y, 45.93)
  g.box(0, 0.061, 0.092, 0.426, 0.097, 0.32, green, 0.014)
  g.box(0, 0.11, 0.084, 0.342, 0.014, 0.273, ink, 0.006)
  g.push(0, 0.126, 0.084, 0, -half, 0, 0.78)
  triangle(g)
  g.pop()
  for (const s of [-1, 1]) {
    g.push(s * 0.69, 0.059, 0, 0, half)
    g.cyl(0, 0, 0, 0.108, 0.735, ironTint, 26, 0.014)
    g.cyl(0, 0.381, 0, 0.136, 0.044, gun, 26, 0.006)
    g.cyl(0, 0.413, 0, 0.107, 0.043, contact, 24, 0.009)
    g.pop()
  }
  plate(g, 1.424, 0.678, 0.177, 0.909, 0.251, P.use51)
  g.pop()
}

const ironTint = M(4, [0.791, 0.836, 0.947], 0.295, 0.493, 0.418)
function canopy(g: Stage) {
  // Projector hung above the safe landing rather than at eye height.
  g.push(x, y, 47.299)
  for (const s of [-1, 1]) {
    g.box(s * 1.96, 1.44, 0.379, 0.116, 3.34, 0.18, salt, 0.019)
    g.beam([s * 1.96, 2.193, 0.379], [s * 1.084, 2.964, 0.379], 0.102, 0.1, green, 0.018)
    g.rod([s * 1.906, 3.022, 0.381], [s * 1.906, 3.036, -1.26], 0.042, zinc, 16)
    g.beam([s * 1.991, -0.321, -1.254], [s * 1.926, -0.306, 2.958], 0.198, 0.201, salt, 0.021)
    g.rod([s * 1.968, 2.836, 0.332], [s * 1.611, 0.012, 2.924], 0.051, zinc, 13)
    g.beam([s * 1.93, -0.284, -1.161], [s * 3.378, -0.655, z - 47.283], 0.193, 0.199, green, 0.018)
    wire(g, [s * 1.946, 3.094, 0.39], [s * 3.359, 3.868, z - 47.42], 0.279, 0.017, rubber)
  }
  g.box(0, 3.032, 0.368, 4.316, 0.197, 0.203, zinc, 0.027)
  g.box(0, 2.946, -0.048, 1.414, 0.109, 1.244, green, 0.022)
  projector(g, 0, 3.007, -0.117, PI, 1.815)
  for (const s of [-1, 1]) g.box(s * 0.576, 2.871, -0.322, 0.071, 0.116, 0.681, zinc, 0.009)
  g.push(0, 3.451, -0.668, 0, half)
  g.cyl(0, 0, 0, 0.084, 0.061, lamp(0xffdfad, 1.329), 28, 0.007)
  g.pop()
  g.light(0, 3.28, -0.848, 0xffdea8, 0.378, [0.151, 0.159, 0.329])
  g.shaft([0, 3.459, -0.673], [0, 1.36, z - 47.126], 0.097, 2.496, 0xffdda2, 0.029, 0.087)
  g.pop()
  for (const s of [-1, 1]) {
    g.beam([x + 1.366 * s, 14.211, 52.891], [x + 1.366 * s, 14.191, 49.848], 0.191, 0.161, green, 0.021)
    g.rod([x + s * 1.497, from - 0.341, 51.22], [x + s * 1.937, y - 0.351, 47.18], 0.112, gable, 19)
    g.beam([x + 3.342 * s, y - 0.426, z], [3.537, 9.458, 43.951], 0.171, 0.155, rust, 0.024)
    g.rod([x + 1.971 * s, 14.482, 47.15], [3.429, 10.774, 48.725], 0.131, green, 21)
    wire(g, [x + 3.371 * s, y + 3.767, z], [2.741, 22.313, 46.5], 0.413, 0.033, zinc)
  }
  g.rod([7.644, 14.377, 50.451], [3.302, 10.773, 48.95], 0.171, green, 19)
  wire(g, [7.41, 15.496, 51.795], [7.928, 17.739, 47.877], 0.926, 0.021, rubber)
}
const gable = M(2, [0.657, 0.681, 0.757], 0.474, 0.281, 0.653)
export function screening51(g: Stage) {
  services(g)
  front(g)
  if (!g.layoutOnly) canopy(g)
}
