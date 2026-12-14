import { dipped } from '../graphics/dipped.ts'
import { M, type Mesh } from '../graphics/mesh.ts'
import { PI, half, TAU, cos, sin } from '../core/math.ts'
import { ink, rubber, brass, red, wood, walnut, cloth, ivory, paper, copper, type Stage } from './stage.ts'
import { kitchen, bowl } from './house.js'
import { P } from './type.ts'

const indigo = M(1, 0x284664, 0.311, 0.209, 0.388)
const shell = M(1, [1.268, 1.21, 0.968], 0.323, 0.162, 0.25)
const olive = M(1, [0.212, 0.481, 0.411], 0.379, 0.214, 0.423)
const smudge = M(1, [0.584, 0.351, 0.295], 0.271, 0.195, 0.158)
const chopstick = M(1, 0x95331f, 0.373, 0.21, 0.193)
const bead = M(2, 0xff8323, 0.536, 0.403, 0.191)
const curl = M(4, 0x987547, 0.484, 0.301, 0.595)

// Three places around the same table, including the one that faces the
// telephone. This one belongs to the only right-handed person in the family.
function meal(g: Mesh) {
  g.push(0, 0.001, 0, half).detail(204)
  bowl(g, -0.086, 0, 0, 0.077, shell, false, false)
  for (let i = 0; i < 27; i++) {
    const a = (i * TAU) / 27
    g.push(-0.086, 0, 0, a)
    g.tube(
      [
        [0, 0.019, 0.04],
        [0, 0.032, 0.059],
        [0, 0.045, 0.069],
        [0, 0.051, 0.071]
      ],
      0.0014,
      indigo,
      7
    )
    g.pop()
  }
  g.ring(-0.086, 0.055, 0, 0.072, 0.0015, indigo, 48, 9)
  g.pop()
}

function soup(g: Mesh) {
  g.push(0, 0.001, 0, half).detail(204)
  bowl(g, 0.066, 0, -0.026, 0.065, olive, true, false)
  g.box(0.072, 0.009, 0.126, 0.035, 0.018, 0.053, shell, 0.006)
  g.pop()
}

function grain(g: Mesh) {
  g.push(0, 0.002, 0, half).detail(213)
  for (let i = 0; i < 2; i++) {
    g.push(-0.107, 0.007, 0.122 + 0.016 * i, -0.003 * i, 0, 0.071)
    g.push(0, 0, 0, 0, 0, -half)
    g.lathe(
      0,
      0,
      0,
      [
        [0.001, 0],
        [0.002, 0.001],
        [0.0033, 0.104],
        [0.0039, 0.215],
        [0.0032, 0.218],
        [0, 0.218]
      ],
      chopstick,
      14
    )
    for (let j = 0; j < 4; j++) g.cyl(0, 0.175 + j * 0.004, 0, 0.00399, 0.0018, j === 0 ? ivory : brass, 14)
    g.pop()
    g.pop()
  }
  g.pop()
}

// A paper label in the light above the sink. The back of the ornament is
// visible from the low stool and the imprint is readable from the window.
function bells(g: Mesh) {
  g.push().detail(91)
  const patina = M(3, [0.39, 0.69, 0.59], 1.19, 0.502, 0.271)
  g.rod([0, 0.08, 0], [0, -0.081, 0], 0.0022, rubber)
  g.lathe(
    0,
    0,
    0,
    [
      [0.062, -0.051],
      [0.059, -0.036],
      [0.049, 0.008],
      [0.041, 0.029],
      [0.025, 0.044],
      [0.012, 0.05],
      [0, 0.051]
    ],
    patina,
    36
  )
  g.ring(0, -0.05, 0, 0.06, 0.003, brass, 36, 8)
  g.ring(0, 0.048, 0, 0.012, 0.009, brass, 31, 8)
  for (let j = 0; j < 3; j++) g.ring(0, -0.034 + 0.005 * j, 0, 0.056 - j * 0.001, 0.0016, copper, 36, 7)
  for (let j = 0; j < 21; j++) {
    const a = (j * TAU) / 21
    g.ball(0.042 * cos(a), 0.026, 0.042 * sin(a), 0.0038, 0.0041, 0.0038, patina, 10, 7)
  }
  g.ball(0, -0.041, 0, 0.018, 0.047, 0.018, brass, 19, 12)
  g.rod([0, -0.07, 0], [0, -0.203, 0], 0.0013, ink)
  for (let s of [-1, 1]) {
    g.push(0, -0.27, s * 0.0003, s === 1 ? 0 : PI)
    g.box(0, 0, 0, 0.044, 0.137, 0.0007, cloth)
    g.box(0, -0.062, 0.00071, 0.044, 0.009, 0.0004, red)
    for (let j = 0; j < 4; j++)
      g.ball(0.008 * cos(j * 2), -0.023 + j * 0.016, 0.0009, 0.008, 0.009, 0.0003, j % 2 ? smudge : indigo, 16, 8)
    g.pop()
  }
  g.pop()
}

function jamb(g: Stage) {
  g.push(-3.008, 0, 2.302, half)
  g.box(0, 1.438, 0, 0.176, 2.849, 0.15, walnut, 0.015, 4)
  for (let h of [0.198, 1.913, 2.63]) {
    g.push(0, h, 0.074)
    for (let s of [-1, 1]) {
      g.ball(s * 0.057, 0, 0.0021, 0.0051, 0.0051, 0.002, curl, 10, 7)
      g.box(s * 0.057, 0, 0.004, 0.006, 0.0012, 0.001, ink)
    }
    g.pop()
  }
  const w = 0.14,
    H = w / 0.318
  for (let i = 0; i < 2; i++) {
    const y = 1.635 - 0.548 * i
    g.push(0, y, 0.076, 0.001, 0, i ? 0.007 : -0.003)
    g.box(0, 0, 0.001, w + 0.002, H + 0.001, 0.002, wood, 0.00068)
    if (i) g.print(0, 0, 0.0024, w, H, P.child58)
    else g.pin('names58', 0, 0, 0.00267)
    g.pop()
  }
  g.pin('tall58', 0, 1.794, 0.083)
  g.pin('mum58', 0, 1.678, 0.083)
  g.item('measure58', 0, 1.411, 0.112, 0.264, 2.134)
  g.pin('early58', 0, 1.212, 0.083)
  g.push(0.008, 2.047, 0.076, 0, -0.028, -0.129)
  g.box(0, 0, 0, 0.204, 0.137, 0.0021, paper, 0.0006)
  g.print(0, 0, 0.0015, 0.204, 0.137, P.fly58)
  g.tube(
    [
      [-0.048, 0.097, -0.006],
      [-0.037, 0.061, 0.002],
      [-0.033, 0.042, 0.003]
    ],
    0.0098,
    M(1, 0xe6d9ac, 0.337, 0.492, 0.341),
    9
  )
  g.pin('fly58', 0, 0, 0.002)
  g.pop()
  g.light(0.059, 1.622, 0.513, 0xffdeb5, 0.086, 0.204)
  g.pop()
}

// A fresh milk bottle and the empty bottle that was left out in return.
function bottle(g: Mesh) {
  g.lathe(
    0,
    0,
    0,
    [
      [0.027, 0],
      [0.032, 0.006],
      [0.031, 0.096],
      [0.029, 0.108],
      [0.022, 0.12],
      [0.018, 0.131],
      [0.017, 0.143],
      [0.021, 0.144],
      [0.021, 0.15],
      [0.014, 0.153],
      [0.014, 0.146]
    ],
    shell,
    39
  )
  for (let h of [0.008, 0.012, 0.093, 0.143]) g.ring(0, h, 0, h < 0.1 ? 0.031 : 0.018, 0.0018, ivory, 37, 6)
  g.disc(0, 0.151, 0, 0.017, red, 33)
  for (let j = 0; j < 14; j++)
    g.push(0, 0.043, 0, (TAU * j) / 14)
      .box(0, 0, 0.031, 0.007, 0.039, 0.0007, indigo)
      .pop()
}
function pinwheel(g: Mesh) {
  for (let i = 0; i < 5; i++) {
    g.push(0, 0, 0, 0, 0, (TAU * i) / 5)
    g.grid(12, 12, 0.101, 0.105, i % 2 ? red : cloth, (u, v) => [
      (0.106 * u - 0.031) * v,
      0.115 * v - 0.014 * u * v,
      0.041 * sin(3.132 * u) * v,
      -1.213 * cos(3.132 * u),
      -0.3,
      1
    ])
    g.pop()
  }
  g.ball(0, 0, 0.021, 0.015, 0.014, 0.01, bead, 19, 13)
}
export function table58(g: Stage) {
  kitchen(g)
  g.phase('dad59 !hungCoat59', '', [-0.477, 0.079, 0.711], 0, (a) => a.block(0, 0, 0.916, 0.768, 2.21))
  // The 1999 copy owns its dresser, props and light bake. The first kitchen
  // and two earlier telephone scenes still share their original mesh.
  g.actors = g.actors.filter((q) => q.id !== 'step')
  g.things = g.things.filter((q) =>
    ['kphone', 'supper', 'fridge', 'boyCard', 'tap', 'album', 'rice', 'bedroom'].includes(q.id)
  )
  jamb(g)
  // A low-wattage night light kept lit for the shift workers.
  g.push(-1.45, 0.437, 0.102)
  g.box(0, 0, 0, 0.127, 0.214, 0.065, ivory, 0.019)
  g.box(0, 0.007, 0.036, 0.094, 0.151, 0.028, ink, 0.012)
  g.box(0, -0.015, 0.068, 0.081, 0.074, 0.067, ivory, 0.012)
  g.box(0, -0.016, 0.097, 0.066, 0.058, 0.052, M(1, [1, 0.493, 0.137], 1, 0.202, 0.03, 8), 0.013)
  for (let j = 0; j < 5; j++) g.box(0, -0.041 + 0.012 * j, 0.126, 0.083, 0.003, 0.011, ivory, 0.001)
  for (const j of [-1, 1]) g.rod([0, 0.091 * j, 0.031], [0, 0.091 * j, 0.034], 0.0059, brass, 17)
  g.light(0.024, -0.022, 0.184, 0xffb960, 0.283, 0.105, 1.765)
  g.glow(0, -0.023, 0.133, 0xffb964, 0.386, 0.368, 0.39)
  g.pop()
  g.pin('edge58', 0, 0.963, 0.074)
  g.pin('hook58', 2.518, 1.313, 2.377)
  g.pin('feet58', 0.068, 0.148, 0.537)
  g.pin('weather58', -1.157, 1.637, 4.245)
  g.pin('place58', 1.043, 0.865, 2.299)
  g.pin('me58', 0.493, 0.886, 2.107)
  g.pin('his58', 0.673, 0.908, 2.518)
  g.pin('lamp58', 0.688, 2.219, 2.215)
  g.pin('wheel58', 1.849, 0.131, 2.363)
  g.pin('bell58', 1.974, 0.326, 2.54)
  g.item('bunny58', 1.867, 0.367, 2.439, 0.246, 2.72)
  g.item('blue58', -1.395, 0.991, 3.855, 0.158, 2.204)
  g.item('visitor59', -0.354, 1.532, 0.98, 0.374, 2.068)
  g.pin('touch59', -0.315, 1.758, 0.949)
  g.item('front58', 0.052, 1.163, 0.187, 0.841, 2.14)
  g.pin('tea58', -1.395, 0.943, 3.855)
  g.push(2.692, 1.055, 1.663, -half)
  // A paper pinwheel stands in a pottery holder.
  g.lathe(
    0,
    0,
    0,
    [
      [0.046, 0],
      [0.047, 0.011],
      [0.055, 0.103],
      [0.026, 0.151],
      [0.02, 0.197],
      [0.014, 0.197],
      [0.014, 0.146]
    ],
    olive,
    23
  )
  g.cyl(0, 0.119, 0, 0.015, 0.229, wood, 19)
  g.pop()
  g.box(2.753, 1.02, 1.665, 0.21, 0.07, 0.252, walnut, 0.011)
  g.rod([2.83, 0.881, 1.65], [2.691, 0.997, 1.65], 0.013, brass, 17)
  g.rod([-1.085, 2.516, 4.054], [-1.085, 2.782, 4.054], 0.003, brass, 17)
  g.pin('chime58', -1.085, 2.444, 4.054)
  g.pin('hand58', -0.863, 1.375, 0.144)
  g.pin('foot58', 0.283, 0.104, 0.306)
  g.pin('stand58', 1.863, 0.079, 2.44)
  g.light(1.764, 0.608, 2.452, 0xffb966, 0.055, 0.152)
  g.push(-0.979, 0.943, 3.929)
  bottle(g)
  g.pop()
  g.push(2.685, 1.319, 1.663, -half)
  g.detail(127)
  g.rod([0, -0.269, 0], [0, 0.263, 0], 0.0048, wood, 14)
  g.rod([0, 0.254, -0.014], [0, 0.254, 0.04], 0.0048, brass, 14)
  g.pin('mill58', 0, 0.254, 0.037)
  g.pop()
}
function blueBowl(g: Mesh) {
  g.push()
  g.detail(161)
  bowl(g, 0, 0, 0, 0.081, shell, false, false)
  for (let i = 0; i < 25; i++) {
    g.push(0, 0, 0, (TAU * i) / 25)
    g.rod([0, 0.021, 0.044], [0, 0.052, 0.075], 0.0019, indigo, 9)
    g.pop()
  }
  g.ring(0, 0.054, 0, 0.075, 0.0017, indigo, 44, 9)
  g.pop()
}
// The fittings on each sliding panel are mirrored. Only the right panel
// owns the lock. The key cannot travel through the opposite leaf.
function panel58(g: Mesh, s: number) {
  const width = 1.179
  const old = M(13, [0.583, 0.428, 0.327], 0.619, 0.581, 0.131)
  const dark = M(13, [0.168, 0.093, 0.046], 0.414, 0.461, 0.113)
  const rubbed = M(13, [0.861, 0.624, 0.456], 0.827, 0.358, 0.223)
  const tarnish = M(2, [0.431, 0.291, 0.126], 0.212, 0.394, 0.711)
  g.push((width * s) / 2, 1.199, 0)
  g.box(0, 0, 0, width, 2.276, 0.047, walnut, 0.007)
  for (const i of [-1, 1]) {
    const x = (i * (width - 0.102)) / 2
    g.box(x, 0, 0.025, 0.1, 2.264, 0.031, old, 0.004)
    g.box(x + 0.031 * i, 0, 0.041, 0.006, 2.261, 0.009, rubbed, 0.002)
  }
  for (let i = 0; i < 5; i++) {
    const h = 0.422,
      y = h * (i - 2)
    g.box(0, y, 0.024, 0.981, h - 0.065, 0.019, dark, 0.003)
    for (const j of [-1, 1]) {
      if (j < 0 || i === 4) g.box(0, y + (j * h) / 2, 0.028, 0.991, 0.065, 0.026, old, 0.005)
      g.box(0, y + (j * (h - 0.073)) / 2, 0.035, 0.976, 0.01, 0.012, rubbed, 0.003)
    }
    for (let j = 0; j < 6; j++)
      g.box(
        (j - 2.5) * 0.159,
        y,
        0.03,
        0.158,
        h - 0.082,
        0.011,
        M(13, [0.722, 0.573, 0.412], 1.323 + 0.059 * sin(i + j), 0.425, 0.114),
        0.003
      )
  }
  g.pop()
  const x = s * 0.089
  g.push(x, 1.043, 0.042)
  g.box(0, 0, 0, 0.069, 0.331, 0.018, tarnish, 0.009)
  g.box(0, 0.026, 0.0087, 0.044, 0.186, 0.009, ink, 0.004)
  g.rod([0, -0.039, 0.066], [0, 0.091, 0.066], 0.0107, brass, 27)
  for (const i of [-1, 1]) {
    const y = 0.026 + 0.065 * i
    g.rod([0, y, 0.018], [0, y, 0.066], 0.014, tarnish, 29)
    g.ball(0, y, 0.066, 0.014, 0.014, 0.014, brass, 26, 13)
    for (const j of [-1, 1]) {
      g.rod([0.022 * j, i * 0.149, 0.005], [0.022 * j, i * 0.149, 0.0096], 0.004, brass, 14)
      g.box(0.022 * j, i * 0.149, 0.0097, 0.005, 0.001, 0.001, ink)
    }
  }
  if (s > 0) {
    g.push(0, -0.117, 0.012, 0, half)
    g.cyl(0, 0, 0, 0.026, 0.017, brass, 31, 0.003)
    g.ring(0, 0.008, 0, 0.019, 0.002, tarnish, 39, 8)
    g.cyl(0, 0.009, 0, 0.015, 0.003, tarnish, 29, 0.001)
    g.box(0, 0.011, 0.001, 0.004, 0.002, 0.016, ink)
    g.cyl(0, 0.01, -0.006, 0.004, 0.0028, ink, 17)
    g.pop()
  }
  g.pop()
}
function waveCuff(g: Mesh, small: boolean) {
  const floral = M(17, [1.23, 0.578, 0.243], 0.156, 0.676)
  const trim = small ? ivory : M(17, [0.166, 0.184, 0.177], 0.167, 0.852)
  const sleeves = small ? floral : M(17, [0.263, 0.335, 0.353], 0.244, 0.533)
  g.push(0, 0, 0, 0, half)
  g.lathe(
    0,
    0,
    0,
    [
      [0.025, -0.004],
      [0.036, 0.001],
      [0.037, 0.006],
      [0.04, 0.043],
      [0.055, 0.052],
      [0.057, 0.062],
      [0.052, 0.069],
      [0.061, 0.092],
      [0.058, 0.112],
      [0.054, 0.122],
      [0.057, 0.157],
      [0.066, 0.231],
      [0.074, 0.397],
      [0.08, 0.729],
      [0.057, 0.809],
      [0, 0.863]
    ],
    sleeves,
    36
  )
  g.cyl(0, 0.022, 0, 0.041, 0.051, trim, 32, 0.003)
  for (let j = 0; j < 7; j++) g.ring(0, 0.002 + j * 0.007, 0, 0.04, 0.0018, j === 1 || j === 4 ? floral : trim, 36, 7)
  g.pop()
}

export const supperPieces = {
  smallHand58: (g: Mesh) => dipped(g, 0, true),
  littleSleeve58: (g: Mesh) => waveCuff(g, true),
  oilskin58: (g: Mesh) => waveCuff(g, false),
  lock58: (g: Mesh) => panel58(g, 1),
  handle58: (g: Mesh) => panel58(g, -1),
  pencil58: (g: Mesh) => {
    g.print(0, 0, 0, 0.14, 0.14 / 0.318, P.name58)
  },
  growth58: (g: Mesh) => {
    g.print(0, 0, 0, 0.14, 0.14 / 0.318, P.growth58)
  },
  soup58: soup,
  blueBowl58: blueBowl,
  hotRice58: (g: Mesh) => {
    meal(g)
    grain(g)
  },
  bells58: bells,
  spin58: pinwheel
}
