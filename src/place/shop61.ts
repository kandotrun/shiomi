import { M, type Mesh, decal, tint } from '../graphics/mesh.ts'
import {
  type Stage,
  ink,
  rubber,
  gun,
  brass,
  chrome,
  rust,
  zinc,
  copper,
  red,
  cream,
  ivory,
  wood,
  walnut,
  marine,
  cloth,
  paper,
  bakelite
} from './stage.ts'
import { PI, TAU, half, cos, sin, clamp, smooth, X, Y, pose, type V3, type mat4 } from '../core/math.ts'
import { P } from './type.ts'
import { morningStreet } from './post.js'
import { stack, rooftop, sash, tile, wet, stucco, skyline, facade } from './town.js'
import { mug, book, cassette } from './objects.js'
import { carrierBike } from './latch.ts'
import { plant } from './house.js'
import { wire } from './mast46.ts'

const bond = M(3, [1.51, 1.295, 0.912], 1.24, 0.42, 0.213)
const grey = M(1, [1.391, 1.487, 1.518], 1.891, 0.514, 0.38)
const glass61 = M(1, [0.789, 1.36, 0.999], 0.063, 0.119, 0.519)
const daidai = M(1, [2.35, 0.832, 0.083], 0.027, 0.396, 0.135)
const soot = M(2, [0.527, 0.518, 0.493], 0.32, 0.353, 0.416)
const up: V3 = [0, 0, -1]
export const face61 = 8.126,
  travel61 = 2.307
const sill = 0.07,
  rail61 = 2.565,
  slat = 0.099,
  edging = 0.156,
  levels = 24

// The roll-up is a chain of interlocked laths. The paint belongs to
// the steel, not to the door frame. A single print is indexed by height
// on each individual strip, including the two folds in its profile.
function shutterStrip(g: Mesh, i: number) {
  const sign = decal(P.milkRoll61, 0.49, 0.032)
  const material = i % 3 === 1 ? tint(bond, 0xe8dfcc) : bond
  const profile = [
    [-0.5, 0.006],
    [-0.47, 0.01],
    [-0.433, 0.012],
    [-0.401, 0.011],
    [-0.342, 0.002],
    [-0.298, 0],
    [0.317, 0],
    [0.383, 0.002],
    [0.411, 0.006],
    [0.449, 0.008],
    [0.5, 0.008]
  ]
  g.box(0, 0, -0.013, 2.573, slat, 0.022, material, 0.003)
  for (let k = 1; k < profile.length; k++) {
    const [a, d] = profile[k - 1],
      [b, e] = profile[k]
    const h = slat * (b - a),
      z = e - d,
      r = Math.hypot(h, z)
    const normal: V3 = [0, -z / r, h / r]
    g.grid(2, 1, 2.558, r, material, (x, y) => [
      (x - 0.5) * 2.558,
      (a + (b - a) * y) * slat,
      d + z * y,
      ...normal,
      x * 2.558,
      (i + a + (b - a) * y) * slat
    ])
    const at = (i + 0.5 + a) * slat + edging - 0.717
    const H = 0.958,
      p = Math.max(0, -at / h),
      q = Math.min(1, (H - at) / h)
    if (p < q)
      g.grid(2, 1, H * 1.492, r * (q - p), sign, (x, f) => {
        const t = p + (q - p) * f
        return [(x - 0.5) * H * 1.492, a * slat + h * t, d + z * t + 0.0006, ...normal, x, (at + h * t) / H]
      })
  }
  for (const x of [-1.216, 1.219]) {
    g.box(x, 0.003, 0.002, 0.012, 0.017, 0.006, soot, 0.002)
    g.box(x, -0.005, 0.001, 0.009, 0.021, 0.002, rust, 0.001)
  }
}
function handle(g: Mesh) {
  g.box(0, 0.082, 0.002, 2.56, 0.151, 0.038, soot, 0.007)
  g.box(0, 0.02, 0.008, 2.56, 0.038, 0.083, sash, 0.006)
  g.box(0, 0.002, 0.002, 2.547, 0.016, 0.053, rubber, 0.003)
  g.box(0, 0.13, 0.014, 2.55, 0.021, 0.038, zinc, 0.004)
  for (const k of [-1, 1]) {
    const x = k * 0.663
    g.push(x, 0.076, 0.003).detail(52)
    g.box(0, 0, 0.024, 0.417, 0.089, 0.021, zinc, 0.006)
    for (const j of [-1, 1]) {
      g.push(j * 0.181, 0, 0.036, 0, half)
      g.cyl(0, 0.002, 0, 0.012, 0.006, chrome, 24, 0.002)
      g.box(0, 0.005, 0, 0.014, 0.001, 0.002, ink)
      g.pop()
    }
    const path: V3[] = [
      [-0.149, 0, 0.024],
      [-0.149, 0, 0.073],
      [-0.147, 0, 0.085],
      [-0.139, 0, 0.098],
      [-0.128, 0, 0.103],
      [0.128, 0, 0.103],
      [0.139, 0, 0.098],
      [0.147, 0, 0.085],
      [0.149, 0, 0.073],
      [0.149, 0, 0.024]
    ]
    g.tube(path, 0.0134, chrome, 16)
    g.rod([-0.112, 0, 0.103], [0.112, 0, 0.103], 0.016, red, 18)
    g.plane(0, 0, 0.119, 0.135, 0.008, tint(red, 0xf8db9d))
    g.pop()
  }
  g.print(0, 0.074, 0.022, 0.297, 0.069, P.handhold61, X, Y, 0.195)
  g.print(1.057, 0.071, 0.023, 0.202, 0.051, P.rollers61)
}
// Thick curtains and trapped sea salt along the side tracks.
function stiles(g: Stage) {
  g.push(0, 0, face61)
  for (const k of [-1, 1]) {
    g.push(k * 1.303, 0, 0)
    g.box(0, 1.303, 0, 0.096, 2.612, 0.148, zinc, 0.009)
    g.box(-k * 0.031, 1.314, 0.041, 0.109, 2.616, 0.035, sash, 0.006)
    g.box(-k * 0.017, 1.314, 0.065, 0.015, 2.616, 0.022, grey, 0.005)
    for (let i = 0; i < 7; i++) {
      g.push(0.007, 0.173 + i * 0.372, 0.079, 0, half)
      g.cyl(0, 0, 0, 0.012, 0.016, brass, 7)
      g.box(0, -0.023, 0.018, 0.007, 0.063, 0.003, rust)
      g.pop()
    }
    g.block(0, 0, 0.123, 0.103)
    g.pop()
  }
  g.box(0, 2.661, 0.054, 2.822, 0.318, 0.336, grey, 0.037)
  g.box(0, 2.777, 0.229, 2.812, 0.013, 0.024, sash, 0.005)
  g.box(0, 2.53, 0.179, 2.804, 0.041, 0.116, gun, 0.008)
  g.print(-1.036, 2.637, 0.227, 0.456, 0.124, P.rollers61)
  g.item('shutter61', 0.421, 0.276, 0.113, 0.464, 2.546)
  g.item('together61', -0.596, 0.218, 0.107, 0.359, 2.614)
  g.item('letters61', 0, 1.291, 0.013, 0.866, 2.344)
  g.pin('left61', -0.716, 0.146, 0.102)
  g.pin('right61', 0.678, 0.145, 0.102)
  g.pin('roll61', -0.463, 2.611, 0.114)
  g.phase('!raised61', '', [0, 0, 0], 0, (a) => a.block(0, 0, 2.594, 0.069, 2.539))
  g.pop()
}
function milk(g: Mesh, open = false) {
  g.lathe(
    0,
    0,
    0,
    [
      [0.012, 0.001],
      [0.026, 0.001],
      [0.031, 0.006],
      [0.032, 0.014],
      [0.031, 0.094],
      [0.029, 0.106],
      [0.023, 0.111],
      [0.018, 0.119],
      [0.017, 0.143],
      [0.019, 0.146],
      [0.021, 0.148],
      [0.021, 0.156],
      [0.0175, 0.158],
      [0.014, 0.154],
      [0.014, 0.129]
    ],
    open ? glass61 : ivory,
    29
  )
  g.ring(0, 0.013, 0, 0.031, 0.0013, glass61, 26, 6)
  g.ring(0, 0.148, 0, 0.02, 0.0023, glass61, 26, 6)
  if (!open) {
    g.cyl(0, 0.158, 0, 0.019, 0.0027, red, 28, 0.0008)
    g.cyl(0, 0.159, 0, 0.017, 0.002, paper, 27)
    g.print(0, 0.161, 0, 0.025, 0.025, P.cutStar61, X, up)
  }
  g.print(0, 0.062, 0.0325, 0.049, 0.042, P.milkRoll61)
}
function bike61(g: Stage) {
  g.push(-2.446, 0.006, 10.98, -0.197)
  carrierBike(g)
  g.block(-0.062, 0, 2.102, 0.617, 1.084)
  g.item('wheel61', 0.372, 0.987, 0.037, 0.348)
  g.pop()
  for (const k of [-1, 1]) {
    g.push(k * 2.212, 0, 11.431)
    g.rod([0, 0, 0], [0, 1.267, 0], 0.035, gun, 15)
    for (let j = 0; j < 2; j++) g.ring(0, 1.224 - 0.889 * j, 0, 0.039, 0.008, zinc, 15, 6)
    g.pop()
  }
  wire(g, [-2.212, 1.231, 11.418], [2.212, 1.231, 11.418], 0.386, 0.012, walnut)
  wire(g, [-2.212, 0.326, 11.418], [2.212, 0.326, 11.418], 0.183, 0.009, gun)
}
function parcels(g: Stage) {
  g.push(1.728, 0.007, 8.586, -0.271)
  for (let i = 0; i < 2; i++) stack(g, 0, 0.237 * i, 0, 0.416, 0.319, 0.237, 0, P.milk58)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      g.push(-0.121 + i * 0.079, 0.484, -0.079 + j * 0.079, 0.26 * sin(j * 11 + i * 9))
      milk(g, i === 0)
      g.pop()
    }
  g.item('crate61', 0, 0.613, 0, 0.251)
  g.block(0, 0, 0.448, 0.358, 0.583)
  g.pop()
  // The other half of the ticket, a copper coin, an open pay envelope.
  g.push(-1.631, 0.881, 1.513, -0.117)
  const h = 0.003
  g.box(0, h, 0, 0.118, h, 0.174, paper, 0.001)
  g.print(0, 0.0049, 0, 0.118, 0.174, P.docket61, X, up)
  g.item('letter61', 0, 0.052, 0, 0.143)
  g.pin('docket61', 0, 0.043, 0)
  g.pop()
  g.push(2.254, 0.881, 1.5, 0.034, 0, 0, [0.836, 1, 0.913])
  book(g, 0.012, 0.001, 0, 0.411, 0.026, 0.29, marine, 0.03, true)
  g.box(0.116, 0.032, 0.023, 0.162, 0.004, 0.118, paper, 0.0012)
  g.print(0.116, 0.0345, 0.023, 0.162, 0.118, P.chit61, X, up)
  g.pin('check61', 0.113, 0.081, 0.034)
  g.item('check61', 0.034, 0.113, 0.042, 0.327)
  g.push(-0.067, 0.035, 0.012, 0.062)
  g.print(0, 0.001, 0, 0.071, 0.071, P.cutStar61, X, up)
  g.pop()
  g.pop()
  g.push(2.994, 0.881, 1.148, -0.182)
  mug(g, 0, 0.002, 0, 0.046, ivory)
  g.pop()
  // Where Suzu used to work. The empty space between the counters is a
  // passage, and must remain wide enough for a running start.
  g.push(1.491, 0.002, 2.072, -0.052)
  g.box(0, 0.201, 0, 0.337, 0.402, 0.298, walnut, 0.013)
  g.box(0, 0.415, 0, 0.398, 0.056, 0.317, wood, 0.016)
  g.block(0, 0, 0.377, 0.313, 0.453)
  g.pop()
  g.pin('drop61', -1.444, 0.904, 1.475)
  g.pin('inside61', -0.644, 1.724, 3.863)
  g.pin('empty61', -1.471, 1.414, 3.484)
  g.pin('cream61', -2.131, 0.796, 6.416)
  g.pin('pay61', 0.212, 1.313, 1.814)
  g.pin('high61', 0.113, 1.862, 8.252)
  g.push(-1.869, 0, 8.143, 0.041)
  g.box(0, 1.841, 0.006, 0.477, 0.239, 0.013, wood, 0.004)
  g.print(0, 1.841, 0.014, 0.462, 0.206, P.hours61)
  g.tube(
    [
      [-0.129, 1.945, 0],
      [0, 2.045, 0],
      [0.129, 1.945, 0]
    ],
    0.0024,
    cloth,
    7
  )
  g.pop()
  g.push(-1.873, 0.005, 8.384, 0.149)
  plant(g, 0, 0.01, 0, 0.13, 21)
  g.pop()
}
function morningTide(g: Stage) {
  // Shore beyond the bell tower. Long highlights and the parts visible
  // between roofs make the last walk legible from the eaves.
  for (let i of [-1, 1]) {
    g.push(0, -5.384, 0)
    for (let j = 0; j < 18; j++) {
      const x = i * (6.832 + 5.677 * j)
      const h = 3.06 + g.rng(0.244, 6.673)
      const z = 58 + g.rng(0.1, 15.17)
      if (x > 0 && x < 32.41) continue
      g.box(x, h * 0.5, z, 5.64, h, 6.317, skyline)
      rooftop(g, x, h, z, 5.65, 6.317, 1.287, 0, false, tile)
      facade(g, x, h - 0.937, z - 3.189, 4.452, 0.876, PI, false, 6)
      if (j % 5 === 0) g.cyl(x, h + 1.959, z, 0.154, 3.47, gun, 17)
    }
    g.pop()
  }
  // Close the lane behind the shop. Wall caps use the same fired tiles
  // as the old roofs instead of a flat panorama when viewed on the return.
  for (let i = -4; i <= 4; i++) {
    const h = 8.361 + g.rng(0.1, 3.374),
      x = i * 5.224,
      z = -5.361 - g.rng(0.1, 2.661)
    g.box(x, h / 2 - 4.87, z, 5.247, h, 6.679, stucco)
    rooftop(g, x, h - 4.87, z, 5.265, 6.69, 1.795, 0, true, tile)
    facade(g, x, h - 6.146, z + 3.401, 3.557, 1.538, 0, i === 1, 4)
    g.block(x, -0.387, 5.247, 0.23, 9.22, -3.513)
  }
}
// A separate hinged cover, instead of moving a painted-over box. In the
// first visit everything here is sealed. Keep the old collision footprint.
function freezer61(g: Stage) {
  g.push(-2.638, 0, 6.541, half)
  g.box(0.27, 0.498, 0, 0.536, 0.022, 0.829, grey, 0.003)
  for (const i of [-1, 1]) {
    g.box(0.275, 0.618, 0.41 * i, 0.537, 0.248, 0.014, grey, 0.002)
    g.box(0.269 + i * 0.272, 0.618, 0, 0.014, 0.249, 0.829, grey, 0.002)
    g.box(0.276, 0.746, 0.451 * i, 0.593, 0.014, 0.052, chrome, 0.003)
    g.box(0.31 + i * 0.29, 0.746, 0, 0.026, 0.013, 0.914, chrome, 0.002)
    g.box(0.32 + 0.185 * i, 0.756, -0.464, 0.076, 0.039, 0.042, zinc, 0.005)
    g.box(0.294 * i, 0.251, 0.486, 0.025, 0.032, 0.006, zinc, 0.001)
    g.box(0.297, 0.737, 0.403 * i, 0.537, 0.008, 0.009, rubber, 0.001)
  }
  for (let i = 0; i < 28; i++) g.box(-0.354 + i * 0.012, 0.16, 0.486, 0.006, 0.103, 0.006, gun, 0.001)
  // The floor plate has one full ring of water and one broken one.
  for (const j of [0, 1]) g.ring(0.313 + 0.127 * j, 0.5094, 0.054, 0.0351 + j * 0.0014, 0.00114, zinc, 45, 7)
  for (let i = 0; i < 6; i++) {
    const x = 0.122 + (i % 3) * 0.158,
      z = -0.272 + Math.floor(i / 3) * 0.078
    g.push(x, 0.511, z)
    g.lathe(
      0,
      0,
      0,
      [
        [0, 0.002],
        [0.031, 0.002],
        [0.032, 0.122],
        [0.018, 0.151],
        [0.013, 0.164],
        [0.014, 0.189],
        [0, 0.189]
      ],
      glass61,
      29
    )
    g.cyl(0, 0.191, 0, 0.0154, 0.008, copper, 29, 0.001)
    g.cyl(0, 0.067, 0, 0.0323, 0.051, paper, 29, 0.001)
    g.pop()
  }
  for (let i = 0; i < 49; i++) {
    let a = 0.059 + 0.421 * (0.5 + 0.5 * sin(i * 264)),
      b = 0.006 + 0.349 * (0.5 + 0.5 * sin(124 * i))
    if (Math.hypot(0.312 - a, 0.054 - b) < 0.086) continue
    g.push(a, 0.52, b, i * 0.459)
    g.box(0, 0, 0, 0.038, 0.027, 0.032, i % 4 === 0 ? ivory : grey, 0.007)
    g.pop()
  }
  g.pop()
}
function cover61(g: Mesh) {
  g.box(0, 0, 0.463, 0.598, 0.087, 0.921, zinc, 0.032)
  g.box(0, -0.032, 0.469, 0.551, 0.038, 0.84, grey, 0.018)
  g.box(0, -0.046, 0.476, 0.491, 0.024, 0.756, cream, 0.008)
  for (let i = -3; i <= 3; i++) g.box(i * 0.061, -0.058, 0.47, 0.029, 0.008, 0.657, ivory, 0.003)
  for (const s of [-1, 1]) {
    g.box(0.125 * s, 0.052, 0.785, 0.041, 0.069, 0.041, cream, 0.007)
    g.box(0.24 * s, -0.001, 0.008, 0.061, 0.034, 0.061, gun, 0.009)
  }
  g.box(0, 0.086, 0.785, 0.293, 0.031, 0.047, ivory, 0.012)
  g.box(0, 0.047, 0.153, 0.238, 0.011, 0.094, cream, 0.005)
}

export function shop61(g: Stage) {
  freezer61(g)
  morningStreet(g)
  stiles(g)
  bike61(g)
  parcels(g)
  g.push().detail(4)
  morningTide(g)
  g.pop()
  g.light(0.674, 0.176, 8.531, 0xffddb1, 0.204, 0.144)
  g.light(1.928, 1.517, 1.717, 0xffd292, 0.563, 0.134)
  g.light(-1.748, 1.48, 1.743, 0xffd2bc, 0.639, 0.159)
  g.tag('rollUp61', 0, 8.233, 2.734, 1.629)
  g.pin('arrival61', 0.286, 1.884, 8.528)
  g.pin('friend61', -0.832, 1.277, 8.498)
  g.pin('ocean61', 14.179, 5.713, 58.143)
}
function folding(g: Mesh) {
  // A narrow loop of tape folded into the left half of a paper ticket.
  g.box(0, 0.003, 0, 0.127, 0.004, 0.058, paper, 0.0017)
  for (let i = 0; i < 6; i++) g.ring(0, 0.006 + i * 0.00077, -0.004, 0.026 + i * 0.00173, 0.00071, gun, 39, 6)
  g.box(0.004, 0.01, -0.012, 0.127, 0.002, 0.043, cream, 0.0007)
  g.print(0.004, 0.0111, -0.012, 0.126, 0.043, P.label61, X, up)
  g.push(0.003, 0.008, 0.014, 0, 0.413)
  g.box(0, 0, 0, 0.128, 0.001, 0.028, paper, 0.00027)
  g.print(0, 0.00064, 0, 0.056, 0.026, P.heel61, X, up)
  g.pop()
}
function helping(obj: Prop, step: number, pair: [number, number], h: number) {
  const [reach, out] = pair
  const loose = 1 - reach
  const h0 = step + 0.076
  // Grip centres separated by one palm width on the right handle. The
  // partner uses her good right hand on the other, leaving her left free.
  for (let i = 0; i < 3; i++) {
    const k = i === 0 ? -1 : 1
    const x = [0.598, 0.728, -0.667][i],
      aim = i === 2 ? -1 : k
    const angle = (i === 2 ? -0.873 : aim * 0.076) + loose * aim * 0.221
    const turn = -0.678 + 1.759 * smooth(0.102, 0.712, h) + 0.36 * loose
    const roll = i === 2 ? 0.159 : -k * 0.087
    const forward = 0.114
    const dz = forward * cos(turn) - 0.038 * sin(turn)
    const wrist: V3 = [
      x + sin(angle) * dz + loose * 0.144 * aim,
      h0 + 0.036 * cos(turn) - forward * sin(turn) + 0.137 * (loose - out) - 0.576 * out,
      face61 + 0.106 + cos(angle) * dz + 0.361 * loose
    ]
    // Forearms trail towards the shoulders, not along the direction of
    // the fingers. Otherwise an elbow can pass between the hands and eyes.
    const a = i === 2 ? -0.423 : aim * (0.382 + 0.158 * loose)
    const eyeLevel = 0.642 + 0.981 * smooth(0.039, 0.612, h)
    const sleeve = clamp(Math.atan2(wrist[1] - eyeLevel + 0.429, 0.448), -0.091, 1.145)
    obj(loose > 0.51 ? 'reach' : 'clamp', pose(wrist, angle, turn, roll, [-k, 1, 1]))
    obj(k > 0 ? 'rightSleeve' : 'leftSleeve', pose(wrist, a, sleeve, roll, [-k, 1, i === 2 ? 1.433 : 1.073]))
  }
}
export const openParts: Record<string, (g: Mesh) => void> = {
  lid61: cover61,
  lift61: handle,
  folded61: folding,
  wage61: (g) => {
    for (let i = 0; i < 7; i++) {
      g.push(0.013 * Math.cos(i * 2.51), 0.0013 + i * 0.0027, 0.011 * Math.sin(i * 2.51), 0.87 * i)
      g.cyl(0, 0, 0, 0.014, 0.0021, copper, 28, 0.00031)
      g.ring(0, 0.0011, 0, 0.0127, 0.00047, brass, 31, 6)
      g.pop()
    }
  },
  ...Object.fromEntries(Array.from({ length: levels }, (_, i) => ['slat61_' + i, (g: Mesh) => shutterStrip(g, i)]))
}
export interface ShopState {
  time?: number
  flags?: Record<string, boolean>
  lid61?: number
  lift?: number
  interlock?: [number, number]
}
type Prop = (mesh: string, m: mat4, opts?: { noShadow?: boolean; occluder?: [number, number, number, number] }) => void
export function shopMotion61(g: Stage, obj: Prop, opts: ShopState) {
  const win = clamp(opts.lift ?? (opts.flags?.raised61 ? 1 : 0), 0, 1),
    step = sill + win * travel61
  const shake = 0.0012 * sin(443 * win) * sin(PI * win)
  obj('lid61', pose([-3.101, 0.79, 6.229], half, -1.744 * (opts.lid61 ?? 0)))
  obj('lift61', pose([0, step, face61 + shake]))
  if (opts.flags?.tapeDown61) obj('folded61', pose([-1.434, 0.884, 1.479], 0.149))
  if (opts.flags?.coins61) obj('wage61', pose([-1.569, 0.884, 1.365], 0.147))
  if (opts.interlock) helping(obj, step, opts.interlock, win)
  for (let i = 0; i < levels; i++) {
    const y = step + edging + slat * (i + 0.5)
    if (y - slat * 0.5 > rail61) break
    obj('slat61_' + i, pose([0, y, face61 + shake]))
  }
}
