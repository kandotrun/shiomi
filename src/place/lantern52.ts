import { M, lamp, type Mesh } from '../graphics/mesh.ts'
import { PI, TAU, half, sin, cos, X, Y, Z, rand, type V3 } from '../core/math.ts'
import {
  type Stage,
  ink,
  gun,
  zinc,
  rubber,
  brass,
  chrome,
  walnut,
  wood,
  bark,
  red,
  cream,
  paper,
  ivory,
  cloth,
  ochre,
  coal,
  fire,
  copper,
  glass,
  bakelite
} from './stage.ts'
import { P } from './type.ts'
import { throw52 as t, seats52, chalk52 } from '../play/shadow52.ts'
import { classroom, pupilDesk } from './school.js'
import { curtain, plant } from './house.js'
import { projector, spoolCan } from './reels.js'
import { book, desk, deskLamp, mug, photo } from './objects.js'
import { plate } from './timeBell.ts'
import { wire } from './mast46.ts'
import { signal } from './lamps.ts'
import { marking, bulb, bolt, back } from './fittings.js'

const windowPane = M(17, 0x465259, 0.213, 0.416, 0.036, 0, 74)
const screen = M(17, [0.894, 0.891, 0.852], 0.349, 0.838, 0.013, 0, 72)
const stage = M(14, [1.615, 1.267, 0.913], 0.582, 0.376, 0.047)
const velour = M(17, 0x612117, 0.42, 0.929)
const black = M(17, 0x141827, 0.579, 0.948)
const tape = M(18, [2.571, 1.817, 0.517], 0.647, 0.672, 0.014, 0.073)
const cold = M(17, 0x22374b, 0.481, 0.447)
const chairPad = M(8, [0.299, 0.491, 0.673], 0.38, 0.476)
const navy = M(2, 0x29484f, 0.63, 0.328, 0.342)
const linen = M(18, [1.397, 1.443, 1.286], 0.52, 0.895)
const mahogany = M(13, [1.072, 0.896, 0.921], 0.682, 0.316, 0.102)
const slip = M(18, [1.881, 1.337, 0.448], 0.273, 0.847, 0.013, 0.116)
const hairline = M(2, 0xeddda2, 0.344, 0.65, 0.17)
const twoTone = M(4, [1.26, 0.881, 0.468], 0.833, 0.698, 0.137)
const seatX = 1.073
const depth = 11.61

// The invitation specifies two folding seats. One missing ferrule per chair,
// one small offset in the backrest. Check the underside with the flashlight.
function seat(g: Mesh) {
  g.push().detail(24)
  for (const side of [-1, 1]) {
    const x = 0.217 * side
    g.tube(
      [
        [x, 0.019, 0.292],
        [x, 0.196, 0.172],
        [x, 0.585, -0.158],
        [x, 0.822, -0.222],
        [x * 0.974, 0.85, -0.227],
        [x * 0.889, 0.873, -0.235],
        [x * 0.81, 0.875, -0.235],
        [0, 0.875, -0.235]
      ],
      0.0143,
      zinc,
      12
    )
    g.tube(
      [
        [x * 0.859, 0.021, -0.254],
        [x * 0.859, 0.222, -0.113],
        [x * 0.859, 0.351, 0.024],
        [x * 0.859, 0.435, 0.125]
      ],
      0.014,
      zinc,
      14
    )
    g.rod([x, 0.019, 0.292], [x, 0.044, 0.275], 0.0165, rubber, 11)
    if (side > 0) g.rod([x * 0.859, 0.018, -0.254], [x * 0.859, 0.046, -0.233], 0.0165, rubber, 11)
    g.rod([x, 0.398, 0.026], [x, 0.401, -0.184], 0.0119, chrome, 12)
    for (const [h, d] of [
      [0.308, 0.063],
      [0.405, -0.012],
      [0.467, -0.061]
    ]) {
      g.rod([x * 0.84, h, d], [x * 1.077, h, d], 0.0073, zinc)
      g.ball(x * 1.074, h, d, 0.003, 0.012, 0.012, brass, 10, 6)
    }
  }
  g.rod([-0.217, 0.107, 0.236], [0.217, 0.107, 0.236], 0.0094, chrome)
  g.rod([-0.187, 0.133, -0.172], [0.187, 0.133, -0.172], 0.0094, zinc)
  g.box(0, 0.413, 0.01, 0.398, 0.033, 0.393, ink, 0.014, 3)
  g.box(0, 0.433, 0.01, 0.409, 0.031, 0.406, chairPad, 0.015, 3)
  g.box(0, 0.446, 0.011, 0.402, 0.034, 0.395, chairPad, 0.016, 3)
  g.push(0, 0.769, -0.213, 0, -0.235)
  g.box(0, 0, 0, 0.415, 0.178, 0.037, chairPad, 0.018, 3)
  g.box(0, 0, -0.014, 0.41, 0.162, 0.022, navy, 0.01)
  for (let side of [-1, 1]) bolt(g, side * 0.185, 0, 0.021, 0.008)
  g.pop()
  g.push(0, 0.392, 0.057, 0, half)
  plate(g, 0, 0, 0.004, 0.144, 0.044, P.classChair51)
  g.pop()
  g.pop()
}

// The stretched screen is independent of the travelling picture. Parallel
// wrinkles change in amplitude at the two weighted bars.
function linenScreen(g: Stage) {
  g.push(t.wall, 0, t.z, half)
  g.block(0, 0.0, 4.064, 0.214, 3.58, 0.018)
  g.item('figure52', -0.172, 1.491, 0.06, 0.529, 2.869)
  g.pin('slide52', 0, t.cy, 0.01)
  g.pin('right54', 0.618, 1.496, 0.013)
  g.pin('low52', -0.174, 1.091, 0.048)
  g.pin('top52', 0.144, 2.471, 0.016)
  g.pin('light52', 0, 1.657, -0.298)
  const W = 3.966,
    H = 2.983
  g.box(0, t.cy, -0.082, W + 0.077, H + 0.067, 0.042, black, 0.014)
  g.grid(192, 102, W, H, screen, (u, v) => {
    const a = u * TAU * 12.881 + 0.614 * v,
      b = u * TAU * 3.23 + 0.217 * v,
      h = sin(v * PI)
    const r = 0.018 * h * cos(b) + 0.004 * h * sin(a) + 0.004 * cos(a * 0.36)
    const dx = 0.09 * h * sin(b) - 0.079 * h * cos(a) + 0.029 * sin(a * 0.36)
    return [(u - 0.5) * W, t.cy + (v - 0.5) * H, r, dx, -0.014 * cos(v * PI), 1, u * W, v * H]
  })
  for (const s of [-1, 1]) {
    const y = t.cy + s * (H * 0.5 + 0.033)
    g.rod([-2.062, y, 0.013], [2.062, y, 0.013], 0.032, black, 18)
    g.rod([s * 1.967, 3.345, -0.012], [s * 1.967, 3.737, -0.012], 0.0052, brass)
    g.rod([s * 1.862, 3.347, -0.013], [s * 1.862, 3.679, -0.012], 0.0051, brass)
    g.box(s * 1.898, 3.63, -0.019, 0.24, 0.091, 0.11, gun, 0.009)
    for (let j = 0; j < 13; j++) {
      const x = (j - 6) * 0.315
      g.rod([x - 0.102, y, 0.042], [x + 0.063, y, 0.042], 0.0024, zinc)
    }
    g.cyl(s * 2.043, 1.739, -0.054, 0.021, 3.429, walnut, 14)
    g.box(s * 2.058, 0.049, -0.051, 0.182, 0.094, 0.729, navy, 0.017)
    g.block(s * 2.059, -0.051, 0.304, 0.812, 0.18)
    curtain(g, s * 2.328, 1.796, -0.051, 0.577, 3.46, false, velour, 0.1)
  }
  g.push(0, 0.343, 0.021)
  g.box(0.0, 0.0, 0.0, 4.178, 0.093, 0.108, navy, 0.018)
  for (const side of [-1, 1]) {
    g.tube(
      [
        [side * 1.281, -0.047, 0.008],
        [side * 1.282, -0.232, 0.012],
        [side * 1.285, -0.248, 0.028],
        [side * 1.348, -0.249, 0.022],
        [side * 1.35, -0.043, 0.013]
      ],
      0.0075,
      ink
    )
    g.box(side * 1.316, -0.154, 0.017, 0.083, 0.074, 0.034, walnut, 0.008)
  }
  plate(g, 0, 0, 0.066, 0.281, 0.069, P.classChair51)
  g.pop()
  g.pop()
  g.light(t.wall + 0.625, 1.467, t.z, 0x93cbed, 1.84, [0.267, 0.769, 1.316])
  g.light(t.wall + 0.4, 2.223, t.z - 1.217, 0xf6cf91, 0.619, [0.17, 0.645, 0.676])
  g.light(t.wall + 0.085, 0.391, t.z + 0.846, 0x6892a8, 0.229, [0.327, 0.081, 0.731])
}

// Warm tungsten from the projector, cool first light seeping under
// the blackout curtain. The window recesses are the ones from chapter 2.
function blinds(g: Stage) {
  g.push(5.379, 0, t.z, -half)
  for (let j = -1; j <= 1; j++) {
    const x = j * 3.813
    g.box(x, 2.154, -0.182, 3.741, 2.44, 0.015, black)
    for (const s of [-1, 1]) {
      const off = (s < 0 ? 0.957 : 0.946) * s
      curtain(g, x + off, 2.063, -0.061, 1.834, 2.627, false, cold, 0.739 + j)
      curtain(g, x + off, 3.232, 0.018, 1.904, 0.251, false, black, 0.115)
      for (let i = -4; i <= 4; i++) {
        g.push(x + off + i * 0.199, 3.423, -0.054, half)
        g.ring(0, 0, 0, 0.036, 0.0042, brass, 12, 6)
        g.pop()
      }
      g.box(x + off, 0.756, -0.044, 1.779, 0.017, 0.085, cold, 0.007)
    }
    g.rod([x - 1.881, 3.447, -0.058], [x + 1.889, 3.447, -0.058], 0.0227, brass, 15)
    g.box(x, 2.087, -0.128, 0.158, 2.188, 0.004, lamp(0xffcf94, 2.84))
    g.box(x - 0.116, 2.09, -0.142, 0.023, 2.257, 0.013, cream)
    g.glow(x, 1.457, 0.114, 0xffdcac, 0.297, 0.094)
    g.light(x, 1.739, 0.227, 0x90b4e2, 0.316, [0.057, 0.626, 0.138])
    if (j !== 0) {
      g.shaft([x, 2.788, 0.046], [x - 0.493, -0.1, 3.557], 0.021, 0.374, 0xffcb95, 0.042)
      g.light(x - 0.423, 0.252, 3.043, 0xffc390, 0.386, [0.116, 0.076, 0.572])
    }
  }
  g.block(0, -0.236, 11.29, 0.479, 3.23)
  g.pop()
  g.push(0, 0, depth - 0.107, PI)
  for (const x of [-3.261, 3.924]) {
    const w = x < 0 ? 3.337 : 3.045
    g.box(x, 1.715, -0.087, w, 3.434, 0.164, navy, 0.031)
    for (let s of [-1, 1]) {
      const a = x + s * (w / 4 - 0.018)
      g.box(a, 1.473, 0.013, w * 0.49, 2.919, 0.063, stage, 0.016)
      g.box(a, 0.644, 0.059, w * 0.466, 1.203, 0.031, mahogany, 0.006)
      g.box(a, 2.092, 0.055, w * 0.422, 1.514, 0.051, x < 0 ? windowPane : coal, 0.014)
      for (let j = -1; j <= 1; j++) g.box(a + j * w * 0.142, 2.09, 0.095, 0.038, 1.568, 0.039, wood, 0.005)
      g.box(a, 1.866, 0.096, w * 0.459, 0.043, 0.041, wood, 0.005)
      g.box(a - s * w * 0.176, 0.994, 0.099, 0.036, 0.243, 0.054, brass, 0.008)
      g.box(a, 1.262, 0.064, w * 0.47, 0.081, 0.047, wood, 0.008)
      for (let j = -2; j <= 2; j++) g.box(a + w * 0.074 * j, 3.041, 0.064, 0.029, 0.37, 0.041, brass)
    }
    g.box(x, 2.899, 0.084, w, 0.061, 0.07, walnut, 0.005)
    if (x < 0) {
      plate(g, x, 1.776, 0.153, 0.734, 0.241, P.nofilm52)
      signal(g, x, 3.184, 0.055, 0.084, 0xff3621, 1.371)
      g.item('exit52', x, 1.432, 0.197, 0.461, 2.872)
      g.pin('red52', x, 3.184, 0.231)
    } else plate(g, x, 1.738, 0.153, 0.763, 0.231, P.fragile51)
  }
  g.block(0, 0.014, 11.658, 0.291, 3.341)
  g.pop()
}

function trolley(g: Stage) {
  const x = t.x + 0.288,
    z = t.z,
    h = t.y - 0.246
  g.push(x, 0, z, -half)
  // The spindles do not span the entire trolley. Keep the table solid
  // and the projecting gate reachable from either side of the aisle.
  g.block(0, 0, 1.084, 1.022, h)
  g.block(0, 0, 0.372, 0.789, 1.822 - h, h, 'soft')
  g.box(0, h - 0.018, 0, 1.071, 0.036, 0.87, walnut, 0.013)
  g.box(0, h - 0.059, 0, 1.06, 0.049, 0.85, navy, 0.009)
  g.box(0, 0.223, 0, 1.06, 0.062, 0.859, navy, 0.011)
  g.box(0, 0.608, 0, 1.051, 0.03, 0.851, stage, 0.005)
  g.push(0, h, 0)
  projector(g, 0, 0, 0, 0, 1, true)
  g.push(0, 0.246, 0.293, 0, half)
  g.phase('!dark52', 'arc53', [0, 0, 0], 0)
  g.pop()
  g.pin('sun52', 0, 0.246, 0.318)
  // A separate tally on the plinth, wired upstream of the local switch.
  g.push(0.402, 0, 0.205)
  g.cyl(0, 0.024, 0, 0.089, 0.046, gun, 48, 0.009)
  g.cyl(0, 0.055, 0, 0.076, 0.023, chrome, 56, 0.005)
  g.ball(0, 0.08, 0, 0.065, 0.073, 0.065, M(2, 0x822513, 0.41, 0.16), 48, 24)
  g.phase('live54', 'cue54', [0, 0.08, 0], 0)
  g.pin('signal54', 0, 0.098, 0)
  for (let k = 0; k < 6; k++) {
    const a = (TAU * k) / 6
    g.rod([0.075 * cos(a), 0.052, 0.075 * sin(a)], [0.055 * cos(a), 0.153, 0.055 * sin(a)], 0.0026, zinc, 10)
  }
  g.cyl(0, 0.15, 0, 0.059, 0.006, brass, 48, 0.002)
  g.pop()
  g.item('machine52', 0, 0.283, 0.158, 0.315, 2.194)
  plate(g, 0, -0.074, 0.451, 0.353, 0.112, P.memo52)
  spoolCan(g, -0.339, 0.015, 0.089, 1, 0.143, -0.17)
  g.print(-0.34, 0.034, 0.091, 0.207, 0.064, P.picture52, X, [0, 0, -1])
  g.pop()
  for (const s of [-1, 1])
    for (const a of [-1, 1]) {
      const k = 0.481 * s,
        j = 0.373 * a
      g.box(k, 0.612, j, 0.042, 0.961, 0.041, chrome, 0.006)
      g.cyl(k, 0.15, j, 0.033, 0.038, zinc, 16)
      g.push(k, 0.075, j, 0.314 * a, -half)
      g.cyl(0, 0, 0, 0.07, 0.058, rubber, 21, 0.008)
      g.cyl(0, 0, 0, 0.041, 0.067, zinc, 15, 0.006)
      g.cyl(0, 0, 0, 0.013, 0.08, brass, 12)
      g.pop()
    }
  for (let i = 0; i < 5; i++) spoolCan(g, -0.252, 0.273 + 0.054 * i, 0.024, 1, 0.18, 0.153 * i)
  for (let i = 0; i < 4; i++) book(g, 0.217, 0.627 + i * 0.048, 0.077, 0.317, 0.041, 0.39, i % 2 ? navy : bark, 0.084 * i)
  g.box(-0.206, 0.718, 0.001, 0.477, 0.169, 0.498, gun, 0.019)
  for (let j = -6; j <= 6; j++) g.box(-0.21 + j * 0.027, 0.727, 0.252, 0.016, 0.106, 0.022, brass, 0.004)
  g.tube(
    [
      [-0.043, h + 0.069, -0.178],
      [-0.051, h + 0.089, -0.367],
      [-0.155, h, -0.456],
      [-0.163, 0.639, -0.452],
      [-0.19, 0.063, -0.474],
      [-0.193, 0.061, -0.769]
    ],
    0.009,
    ink,
    10
  )
  g.tube(
    [
      [0.097, h + 0.067, 0.0],
      [0.139, h + 0.028, 0.143],
      [0.264, h + 0.019, 0.278],
      [0.442, h + 0.019, 0.312],
      [0.559, 1.053, 0.391],
      [0.571, 0.597, 0.397],
      [0.621, 0.06, 0.446],
      [0.681, 0.027, 0.567]
    ],
    0.007,
    rubber,
    10
  )
  g.light(0, h + 0.246, 0.39, 0xffdb98, 0.391, 0.083)
  g.glow(0, h + 0.246, 0.302, 0xffffc1, 0.244, 1.148, 0, 'dark52')
  g.pop()
  g.shaft([t.x, t.y, z], [t.wall + 0.016, t.cy, z], 0.039, 1.891, 0xffe9c4, 0.157, 0.711, 'dark52', true)
}

function chalk(g: Stage) {
  const [x, z] = chalk52
  g.pin('third54', -0.994, 0.017, 5.001)
  g.phase('pair54 !three54', 'step54', [-0.994, 0.006, 5.001], half)
  g.pin('shadow52', x, 0.014, z)
  for (const Z0 of seats52) {
    g.phase('twoSeats52', 'seat52', [seatX, 0.0, Z0], -half + 0.011 * (Z0 < z ? 1 : -1), (p) =>
      p.block(0, 0, 0.462, 0.59, 0.87, 0.0)
    )
    for (const s of [-1, 1])
      for (const side of [-1, 1]) {
        const u = seatX + 0.31 * s
        g.box(u, 0.005, Z0 + 0.232 * side, 0.115, 0.0024, 0.019, tape, 0.001)
        g.box(u + s * 0.048, 0.005, Z0 + 0.193 * side, 0.019, 0.0024, 0.097, tape, 0.001)
      }
  }
  // The audience lines aren't really straight; the cloth tape is frayed.
  for (const side of [-1, 1]) {
    g.push(seatX - 1.987, 0.0064, z + 0.405 * side, 0.03 * side)
    g.box(0.0, 0, 0, 0.627, 0.003, 0.027, hairline, 0.001)
    g.box(-0.308, 0.001, -0.183 * side, 0.027, 0.002, 0.382, hairline, 0.001)
    for (let s of [-1, 1]) g.box(0.313, 0.0001, s * 0.011, 0.058, 0.003, 0.005, tape)
    g.pop()
  }
  g.push(0.955, 0.004, z, 0)
  g.box(0, 0, 0, 0.312, 0.006, 0.512, paper, 0.002)
  g.push(0.0, 0.003, 0.0, half, -half)
  g.print(0, 0, 0.002, 0.491, 0.138, P.aisle52)
  g.pop()
  g.pop()
  g.item('seating52', seatX, 0.121, z - 0.086, 0.572, 3.017)
  g.pin('sit52', seatX, 0.395, z)
  g.pin('two52', seatX, 0.453, z + 0.084)
  g.pin('paper52', seatX + 0.029, 0.133, seats52[1] - 0.124)
  g.item('memo52', seatX - 0.162, 0.318, seats52[1], 0.357, 2.118)
  g.phase('twoSeats52 !peeled52', 'slip52', [seatX - 0.017, 0.355, seats52[1]], -0.091)
  g.light(0.868, 0.813, z - 0.061, 0xf2ba77, 0.253, [0.77, 0.311, 0.559])
}
function envelope(g: Mesh) {
  g.push(0, 0, 0, 0, 0, 0.316)
  g.box(0, 0, 0, 0.196, 0.004, 0.144, slip, 0.001)
  g.box(-0.064, -0.012, 0, 0.02, 0.022, 0.083, twoTone, 0.003)
  g.push(0.113, -0.032, 0, 0, 0, -1.536)
  g.box(0.0, 0, 0, 0.14, 0.004, 0.144, slip, 0.0018)
  g.print(0.0, -0.0027, 0, 0.098, 0.126, P.child, X, Z)
  g.pop()
  g.box(-0.095, -0.004, 0, 0.033, 0.004, 0.041, red)
  g.pop()
}

function flat(g: Stage, x: number, z: number, n: number) {
  g.push(x, 0, z, n < 0 ? -0.104 : 0.084)
  g.block(0, 0, 1.203, 0.494, 2.36)
  g.box(0, 1.192, -0.064, 1.137, 2.38, 0.033, linen, 0.006)
  for (const s of [-1, 1]) {
    g.box(s * 0.542, 1.192, -0.019, 0.074, 2.411, 0.076, mahogany, 0.007)
    g.box(s * 0.542, 0.051, 0.038, 0.123, 0.101, 0.42, navy, 0.008)
    g.rod([s * 0.541, 0.069, 0.214], [s * 0.541, 1.21, 0.014], 0.0118, gun)
    for (const y of [0.041, 0.777, 2.381]) bolt(g, s * 0.541, y, 0.021, 0.012, brass)
  }
  for (const h of [0.098, 0.791, 2.337]) g.box(0, h, -0.022, 1.012, 0.067, 0.054, stage, 0.004)
  g.beam([-0.462, 0.119, 0.036], [0.44, 2.38, 0.036], 0.061, 0.026, wood, 0.004)
  plate(g, -0.146, 1.748, 0.038, 0.431, 0.187, n < 0 ? P.stage52 : P.bread51)
  if (n < 0) {
    g.push(0.104, 0.964, 0.059, 0.038, 0.026, -0.067)
    plate(g, 0, 0, 0.049, 0.761, 0.207, P.shop51)
    g.pop()
    g.item('rear52', -0.101, 1.434, 0.087, 0.44, 2.278)
  }
  g.pop()
}
function storage(g: Stage) {
  // When the room doubles as a set, most of the desks are pushed against the
  // cloakroom. The telephone lesson will start again as soon as the reel ends.
  const random = rand(5277)
  g.push(1.604, 0, 10.613, PI)
  g.block(0.779, -0.064, 3.865, 1.177, 1.071)
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 0.779
    const z = -0.217 + random() * 0.061,
      yaw = 0.074 * (random() - 0.5)
    if (i < 2) continue
    pupilDesk(g, x, 0.001, z, yaw, false)
    if (i === 2 || i === 3) continue
    for (let j = 0; j <= i % 3; j++)
      book(g, x + 0.067 * j, 0.708 + 0.037 * j, -0.164, 0.225, 0.034, 0.321, j % 2 ? navy : walnut, 0.096 * (i - 2))
  }
  flat(g, 0.384, 0.014, -1)
  flat(g, -0.666, -0.061, 1)
  g.push(0.059, 0.727, 0.159)
  g.box(0.071, 0.16, 0, 0.923, 0.369, 0.458, bark, 0.012)
  for (const s of [-1, 1]) {
    g.box(s * 0.411 + 0.071, 0.184, 0.229, 0.053, 0.392, 0.027, wood, 0.004)
    for (let j = 0; j < 4; j++) g.box((j - 1.5) * 0.203 + 0.07, 0.373, 0.106 * s, 0.17, 0.046, 0.142, stage, 0.007)
  }
  for (let j = 0; j < 5; j++) g.box(0.071, 0.028 + 0.069 * j, 0.244, 0.844, 0.011, 0.008, stage)
  for (let i = -2; i <= 2; i++)
    for (let s of [-1, 1]) {
      g.push(0.07 + i * 0.149, 0.259, 0.088 * s)
      g.lathe(
        0,
        0,
        0,
        [
          [0.046, 0],
          [0.047, 0.121],
          [0.041, 0.16],
          [0.027, 0.176],
          [0.028, 0.187],
          [0.034, 0.193],
          [0.033, 0.207],
          [0.023, 0.221],
          [0.023, 0.271],
          [0.034, 0.274],
          [0.032, 0.301],
          [0.014, 0.301],
          [0.012, 0.292]
        ],
        M(1, [0.06, 0.328, 0.271], 0.179, 0.129, 0.381),
        20
      )
      g.ring(0, 0.179, 0, 0.03, 0.003, brass)
      g.ball(0, 0.281, 0, 0.017, 0.018, 0.017, glass)
      g.pop()
    }
  plate(g, 0.072, 0.158, 0.257, 0.33, 0.143, P.tea52)
  g.pop()
  g.light(-0.111, 1.84, 0.837, 0xffb963, 0.393, 0.219)
  g.pop()
  g.push(0, 2.694, 11.173, PI)
  plate(g, 0, 0, 0.08, 1.816, 0.439, P.rear52)
  g.pop()
  for (let i = -2; i <= 2; i++) {
    const z = i * 0.694 + 2.675
    g.push(4.871, 0, z, -half)
    pupilDesk(g, 0, 0, 0.0, 0.027 * i, true)
    if (i === 1) plant(g, 0.084, 0.717, 0.041, 0.086, 11)
    else book(g, -0.111, 0.716, 0.115, 0.234, 0.044, 0.279, mahogany, 0.169 * i)
    g.block(0, 0.341, 0.743, 1.139, 0.861)
    g.pop()
  }
  g.safe(0, 0, 1.363, 0.499, 1.013, t.z, 1.176, '音楽室 入口')
}

// The two large silvers come through the gap first. The last copper is the
// very same stamped mesh as the ten-yen piece under the white telephone.
function price53(g: Mesh) {
  const high = M(1, [2.612, 2.442, 2.271], 0.04, 0.326, 0.617)
  const low = M(5, [1.259, 1.063, 0.918], 0.026, 0.319, 0.565)
  for (const s of [-1, 1]) {
    g.push(0.022 * s, 0.0, -0.013 * s, 0.52 * s).detail(128)
    g.cyl(0, 0.000841, 0, 0.01135, 0.001692, low, 96, 0.000214)
    g.ring(0, 0.001681, 0, 0.010842, 0.000217, high, 84, 9)
    g.ring(0, 0.001687, 0, 0.010184, 0.000057, high, 72, 8)
    for (const off of [-0.001, 0.00472]) {
      g.push(off, 0.001773, 0.0, 0, 0, 0, [0.663, 1, 1])
      g.ring(0, 0, 0, 0.003219, 0.000578, high, 36, 9)
      g.pop()
    }
    g.rod([-0.006398, 0.001776, -0.003651], [-0.006398, 0.001776, 0.003541], 0.00051, high, 12)
    g.rod([-0.008527, 0.001776, -0.002212], [-0.006398, 0.001776, -0.003651], 0.00057, high, 12)
    for (let i = 0; i < 5; i++) g.box((i - 2) * 0.001316, 0.00173, 0.005917, 0.000822, 0.00031, 0.001322, high)
    for (let i = 0; i < 96; i++) {
      const a = (i * TAU) / 96
      g.rod(
        [0.011315 * cos(a), 0.000421, 0.011315 * sin(a)],
        [0.011315 * cos(a), 0.00125, 0.011315 * sin(a)],
        0.000065,
        high,
        5
      )
    }
    g.pop()
  }
}
function till53(g: Stage) {
  const x = 3.351,
    z = 11.036
  g.pin('palm53', 3.846, 1.568, 11.403)
  g.pin('till53', x, 0.033, z)
  g.pin('penny53', x, 0.012, z - 0.083)
  g.item('counter53', x, 0.112, z, 0.412, 2.862)
  g.phase('sell53 !tookCoins53', 'price53', [x, 0.0087, z], PI)
  g.phase('receipt53 !pocket53', 'yen404', [x, 0.0087, z - 0.083], PI + 0.293)
  g.light(x, 0.13, 11.238, 0xffdfa7, 0.672, [0.32, 0.042, 0.145])
  // Bottom track and the interruption in the grooves the width of a ticket.
  for (const side of [-1, 1]) {
    for (const k of [-1, 1]) g.box(x + side * 0.711, 0.008, 11.294 + k * 0.029, 1.169, 0.014, 0.019, brass, 0.004)
    g.box(x + side * 0.711, 0.014, 11.355, 1.169, 0.023, 0.023, walnut, 0.005)
  }
  g.box(x, 0.009, 11.369, 0.236, 0.011, 0.016, lamp(0xffca81, 1.97))
}

function arc53(g: Mesh) {
  g.cyl(0, 0, 0, 0.044, 0.002, lamp(0xfff6d1, 9.421), 37)
}
function step54(g: Mesh) {
  // Two streaks of spilled light at the right end of the chalk mark.
  for (const h of [-1, 1]) {
    g.push(0.099 * h, 0, 0.016 * h, 0.157 * h)
    g.ball(0, 0, -0.034, 0.046, 0.0026, 0.086, lamp(0xffdf92, 0.689), 32, 9)
    g.ball(0, 0, 0.082, 0.032, 0.0021, 0.036, lamp(0xffd268, 0.654), 28, 8)
    g.pop()
  }
}
function cue54(g: Mesh) {
  g.ball(0, 0, 0, 0.066, 0.074, 0.066, lamp(0xff1c06, 9.1), 48, 24)
  g.ball(0, 0, 0.053, 0.023, 0.047, 0.019, lamp(0xffc444, 12), 36, 24)
}
export const lanternParts = { cue54, step54, arc53, price53, seat52: seat, slip52: envelope }
export function lantern(g: Stage) {
  classroom(g, true)
  blinds(g)
  linenScreen(g)
  trolley(g)
  chalk(g)
  till53(g)
  storage(g)
}
