// The correction booth occupies the empty space behind the magnetic heads.
// Props on the monitor side cannot be used from inside the old recording.
import { type Mesh, type Material, M, lamp } from '../graphics/mesh.ts'
import {
  type Stage,
  gun,
  brass,
  fuse,
  ink,
  hull,
  red,
  cream,
  zinc,
  glass,
  copper,
  enamel,
  bark,
  bakelite,
  wood,
  paper,
  walnut,
  chrome,
  rubber,
  rail,
  marine,
  cloth
} from './stage.ts'
import { PI, half, sin, cos, TAU, X, Y, Z, type V3, rand } from '../core/math.ts'
import { bolt, pipe, porthole, dial, strip, bulb, marking, electricBox } from './fittings.js'
import { cage, vinyl, chain, shipLocker, handwheel, creamCord, boots, signed, contact, tin, jar } from './deepsea.js'
import { mic } from './studio.js'
import { arrow, rails, ropeDrop } from './routes.js'
import { book, mug, photo, cassette, stool, chair, desk, deskLamp, phone, receiver, rack } from './objects.js'
import { P } from './type.ts'
import { fieldRecorder, clothesPin } from './console03.ts'
import { drumReel } from './reels.js'
import { plant, bench, curtain } from './house.js'
const black = M(8, 0x232125, 0.247, 0.313)
const mars = M(4, 0x8a3c2e, 0.612, 0.279, 0.347)
const teak = M(13, [0.614, 0.403, 0.269], 0.812, 0.42, 0.147)
const sea = M(3, [0.211, 0.543, 0.576], 1.39, 0.338, 0.311)
const brassFace = M(1, [0.984, 0.669, 0.391], 0.73, 0.393, 0.781)
const pebble = M(23, [1.17, 1.136, 0.997], 1.835, 0.461, 0.179, 0, 39)
const linen = M(17, [1.238, 1.091, 0.874], 0.306, 0.71)
const cork = M(17, [0.728, 0.636, 0.441], 0.791, 0.682)
const unlit = M(11, 0x53191b, 0.281, 0.192)
const rib = M(3, 0x363d36, 1.221, 0.291, 0.517)
const china = M(18, [0.921, 0.77, 0.524], 0.546, 0.207)
const night = 0x6bc8ee,
  amber = 0xffab5b,
  carmin = 0xff4f2a
const exitGreen = lamp(0xa2ffe5, 3.269),
  onAir = lamp(0xff6036, 3.71),
  high = lamp(0xffe5af, 4.483)
const F = 5.283,
  B = 32.187,
  front = 34.656
const back: V3 = [0, 0, -1]

function ductWall(g: Stage) {
  // Ventilation caps and drives on the back. Their V-belts line up with
  // the feed motor in front, separated by the removable service panel.
  for (let d of [-1, 1]) {
    g.push(d * 6.384, 0, B).detail(6)
    g.box(0, 9.492, 0.0, 12.718, 8.371, 0.356, sea, 0.063)
    g.box(0, 2.347, 0.0, 12.738, 5.634, 0.421, black, 0.041)
    for (let i = -2; i <= 2; i++) {
      const x = i * 2.479
      g.box(x, 11.604, 0.181, 2.323, 3.379, 0.192, rib, 0.031)
      for (let j = 0; j < 10; j++)
        g.push(x, 10.289 + 0.298 * j, 0.271, 0, -0.337)
          .box(0, 0, 0.0, 2.194, 0.227, 0.349, teak, 0.023)
          .pop()
      g.box(x, 9.871, 0.243, 2.443, 0.126, 0.631, brassFace, 0.019)
      pipe(g, x + 1.118, 6.314, 0.377, 5.736, 0.098, brassFace, 4)
    }
    g.box(0, 9.396, 0.557, 12.814, 0.287, 1.841, hull, 0.041)
    g.box(0, 9.393, 1.437, 12.741, 0.381, 0.147, brassFace, 0.017)
    g.push(-d * 1.793, 11.621, 0.5, 0, half)
    g.cyl(0, 0, 0, 1.214, 0.246, gun, 59, 0.044)
    for (let i = 0; i < 19; i++) {
      g.push(0, 0.163, 0.0, (i * TAU) / 19)
      g.box(0, 0, 1.093, 0.195, 0.21, 0.451, brassFace, 0.032)
      g.pop()
    }
    for (let i = 0; i < 7; i++) {
      g.push(0, 0, 0, (i * TAU) / 7)
      g.box(0, 0.237, 0.641, 0.247, 0.167, 0.834, rib, 0.034)
      g.cyl(0, 0.34, 0.879, 0.081, 0.043, zinc, 7, 0.007)
      g.pop()
    }
    g.cyl(0, 0.31, 0, 0.378, 0.34, brass, 43, 0.059)
    g.ring(0, 0.493, 0, 0.312, 0.049, gun, 34, 12)
    g.cyl(0, 0.6, 0, 0.154, 0.261, hull, 32, 0.031)
    g.pop()
    for (let k of [-1, 1]) {
      g.push(d * 4.698 + k * 0.716, 0, 0.557)
      for (let j = 0; j < 3; j++) {
        const y = 2.738 + 2.018 * j
        g.box(0, y, 0, 1.37, 1.911, 0.339, teak, 0.049)
        g.box(0, y, 0.176, 1.227, 1.778, 0.063, rib, 0.036)
        for (let x of [-0.537, 0.537]) for (let q of [-0.778, 0.778]) bolt(g, x, y + q, 0.231, 0.036, zinc, 9)
        if (j === 2) {
          dial(g, 0, y + 0.366, 0.236, 0.356, tin, P.bowl02, 54)
          g.print(0, y - 0.277, 0.251, 1.016, 0.287, P.wing03)
        }
      }
      g.pop()
    }
    g.push(d * 5.476, 6.317, 0.957).detail(9)
    g.box(0, -1.473, -0.32, 0.581, 5.938, 0.769, sea, 0.037)
    cage(g, 0, 1.653, 0.271, d > 0 ? amber : night, 1.536, 1.839)
    pipe(g, 0.531, -0.271, 0.0, 6.983, 0.093, copper, 4)
    g.tube(
      [
        [0.0, 1.77, 0.269],
        [0.0, 1.986, 0.272],
        [0.0, 2.289, 0.167],
        [0.0, 2.48, 0],
        [0.531, 2.501, 0.0]
      ],
      0.038,
      rubber,
      8
    )
    g.light(0.0, 0.071, 0.946, d > 0 ? amber : night, 4.174, 0.829)
    g.pop()
    g.push(d * 1.939, 6.928, 0.497).detail(11)
    g.box(0.0, 0, -0.061, 2.489, 3.761, 0.567, hull, 0.087)
    g.box(0, 0, 0.206, 2.219, 3.439, 0.166, rib, 0.051)
    for (let s of [-1, 1]) g.box(s * 0.932, 0.0, 0.299, 0.043, 3.121, 0.031, brassFace, 0.008)
    for (let h of [-1.32, -1.02, 0.811, 1.021, 1.272]) g.box(0, h, 0.31, 1.471, 0.053, 0.086, gun, 0.011)
    porthole(g, 0.0, 0.0, 0.321, 0.66)
    signed(g, 0.0, -0.81, 0.311, 1.461, 0.421, P.glass03)
    g.pop()
    strip(g, d * 3.13, 9.173, 1.194, 2.778, 0, night, 5.763)
    g.pop()
  }
}

function baffles(g: Stage) {
  // Felt, slotted sound board and a curved inner frame with a shadow gap.
  g.box(0, 1.719, 0.0, 8.273, 3.883, 0.412, black, 0.071)
  for (let k = -4; k <= 4; k++) {
    const x = 0.889 * k
    g.box(x, 1.736, 0.221, 0.869, 2.911, 0.139, cork, 0.029)
    for (let j = 0; j < 11; j++) {
      const p = x + 0.073 * (j - 5)
      g.box(p, 1.776, 0.292, 0.033, 2.826, 0.059, teak, 0.012)
      g.box(p, 1.776, 0.327, 0.019, 2.831, 0.017, j % 4 === 0 ? brassFace : rib, 0.006)
    }
    g.box(x + 0.43, 1.778, 0.318, 0.041, 3.064, 0.069, brassFace, 0.009)
  }
  for (let d of [-1, 1]) {
    g.box(d * 4.035, 1.694, 1.169, 0.261, 3.571, 2.322, teak, 0.024)
    g.box(d * 3.862, 1.752, 1.168, 0.114, 3.108, 2.12, cork, 0.024)
    g.box(d * 3.479, 3.017, 1.181, 0.527, 0.721, 2.229, teak, 0.031)
    g.box(d * 3.226, 3.133, 1.181, 0.171, 0.426, 2.221, teak, 0.041)
    g.box(d * 2.31, 3.016, 1.277, 1.374, 0.083, 0.759, brassFace, 0.023)
    g.box(d * 2.31, 2.971, 1.277, 1.167, 0.046, 0.654, high, 0.021)
    g.light(d * 2.303, 2.823, 1.233, d > 0 ? amber : night, 2.83, [0.47, 0.112, 0.261])
    g.box(d * 2.699, 0.621, 0.631, 1.731, 1.167, 0.671, teak, 0.058)
    for (let u = 0; u < 4; u++) {
      g.box(d * 2.699, 0.227 + u * 0.251, 0.993, 1.534, 0.223, 0.078, walnut, 0.021)
      g.box(d * 2.699, 0.216 + u * 0.251, 1.042, 0.354, 0.036, 0.073, brassFace, 0.014)
    }
  }
  g.box(0, 3.26, 1.174, 8.141, 0.287, 2.786, rib, 0.067)
  g.box(0, 0.07, 1.153, 8.319, 0.139, 2.431, teak, 0.028)
  g.box(0, 0.174, 1.289, 7.673, 0.072, 2.119, vinyl, 0.016)
  g.push(0.0, 1.277, 0.358)
  g.box(0, 0.0, 0.0, 2.672, 1.959, 0.073, teak, 0.027)
  g.box(0, 0.0, 0.042, 2.505, 1.818, 0.047, sea, 0.017)
  signed(g, 0.0, 0.19, 0.083, 2.231, 0.527, P.wt03)
  g.pop()
  for (let s of [-1, 1]) {
    g.push(s * 2.018, 1.817, 0.427)
    for (let j = -1; j < 2; j++) {
      const w = s * (j + 1)
      g.push(w * 0.162, -0.129 + j * 0.29, 0.0, 0.0, 0.0, -0.046 + 0.014 * j)
      g.box(0, 0, 0, 0.234, 0.29, 0.017, linen, 0.006)
      g.print(0, 0, 0.0093, 0.227, 0.277, P.ledger)
      bolt(g, 0, 0.127, 0.012, 0.014, mars, 12)
      g.pop()
    }
    g.pop()
  }
}

function controlRoom(g: Stage) {
  g.push(0, F, B + 0.04).detail(32)
  g.block(0.0, 1.242, 8.288, 2.617, 3.761, 0, 'glass')
  if (!g.layoutOnly) {
    baffles(g)
    g.box(0, 2.267, 2.446, 8.037, 0.038, 0.069, black, 0.009)
    g.box(0, 2.88, 2.398, 8.371, 0.826, 0.236, teak, 0.067)
    g.box(0, 0.517, 2.398, 8.113, 1.034, 0.261, teak, 0.047)
    g.box(0, 3.396, 2.46, 8.594, 0.182, 0.421, brassFace, 0.033)
    for (let j = -2; j <= 2; j++) {
      const x = j * 1.976
      g.box(x, 1.734, 2.427, 0.179, 3.186, 0.257, brassFace, 0.037)
      g.box(x, 1.79, 2.556, 0.086, 1.71, 0.087, rib, 0.016)
      for (let d of [-1, 1]) bolt(g, x, 1.736 + d * 0.681, 2.639, 0.021, contact, 15)
    }
    for (let d of [-1, 1]) {
      const x = d * 1.991
      g.box(x, 1.078, 2.459, 3.875, 0.116, 0.171, black, 0.012)
      g.box(x, 2.431, 2.47, 3.821, 0.117, 0.191, black, 0.013)
      g.box(x, 1.122, 2.541, 3.781, 0.031, 0.041, copper, 0.008)
      g.box(x, 2.376, 2.541, 3.821, 0.041, 0.053, brassFace, 0.011)
      g.box(x, 2.896, 2.559, 3.061, 0.61, 0.131, sea, 0.018)
      signed(g, x, 2.898, 2.643, 2.898, 0.531, d === 1 ? P.please03 : P.booth03)
      strip(g, x, 3.304, 2.807, 2.28, 0, d === 1 ? carmin : amber, 2.014)
      // Two small speakers and a card rack below the dividing glass.
      g.box(x, 0.594, 2.474, 3.621, 0.752, 0.218, sea, 0.022)
      for (let u = 0; u < 8; u++) {
        for (let k of [-1, 1]) g.box(x + k * 0.991, 0.411 + 0.046 * u, 2.586, 1.279, 0.027, 0.036, gun, 0.012)
      }
      // Overhead cable tray.
      for (let i = 0; i < 5; i++) {
        let y = 3.576 + 0.114 * i,
          t = d * (5.913 + 0.119 * i)
        const p: V3[] = []
        for (let k = 0; k < 11; k++) {
          const a = k * 0.157
          p.push([t - d * 0.516 * cos(a), y + 0.603 * sin(a), 1.415 + 0.087 * i])
        }
        p.push([t + d * 0.513, y + 0.67, 0.297], [t + d * 0.885, y + 0.811, 0.061])
        g.tube(p, 0.071, i > 3 ? copper : rubber, 9)
      }
    }
    // A desk seen from both sides. The live intercom faces the child.
    g.box(0.0, 0.716, 1.98, 7.174, 0.117, 0.612, teak, 0.028)
    g.box(0.0, 0.819, 1.964, 7.113, 0.084, 0.591, rib, 0.014)
    mic(g, 1.109, 0.864, 1.966, PI, 1.384)
    mic(g, -0.867, 0.864, 1.873, PI - 0.21, 1.228)
    book(g, 0.871, 0.866, 2.044, 0.293, 0.062, 0.271, black, 0.19, true)
    g.push(-1.14, 0.943, 2.153, PI, -0.74)
    g.box(0, 0, 0, 0.332, 0.421, 0.036, linen, 0.012)
    g.print(0, 0, 0.021, 0.314, 0.37, P.ledger)
    g.pop()
    for (let d of [-1, 1]) {
      g.box(d * 2.919, 1.509, 1.167, 0.819, 0.526, 0.058, rib, 0.037)
      g.cyl(d * 2.919, 1.239, 1.139, 0.037, 0.706, brassFace, 19, 0.008)
      g.push(d * 2.919, 1.537, 1.208)
      g.print(0, 0, 0.0, 0.706, 0.332, d > 0 ? P.guest03 : P.redBook03)
      g.pop()
    }
    g.rod([0.99, 0.91, 1.906], [1.122, 1.322, 1.911], 0.011, brassFace, 13)
    g.push(1.09, 1.364, 1.913, 0, half)
    g.cyl(0, 0, 0, 0.093, 0.011, black, 51, 0.003)
    g.ring(0, 0.006, 0, 0.091, 0.006, silver03, 49, 9)
    g.pop()
    g.light(0.944, 2.276, 1.916, 0xfebc71, 1.673, 0.327)
    g.light(-0.981, 0.994, 1.781, 0x68daf3, 0.531, 0.277)
    g.push(-2.681, 0.214, 1.063, 0.371)
    stool(g)
    g.pop()
    g.push(2.331, 0.214, 1.591, -0.231)
    stool(g)
    g.pop()
    // A shirt on a hanger. Hollow neckline and cuffs matter when it casts
    // a second shadow in the lit booth.
    jumper(g, -2.857, 2.147, 1.843)
  }
  for (let j of [-2, -1, 0, 1])
    g.actor('glass03' + j, 'mirrorPane', 0.988 + j * 1.976, 1.748, 2.479, 0, 0, 0, [1.881, 1.347, 1])
  g.pop()
}
const silver03 = M(1, [0.918, 1.017, 1.038], 0.471, 0.289, 0.731)

function jumper(g: Mesh, x: number, y: number, z: number) {
  g.push(x, y, z, -0.439).detail(47)
  g.rod([0, 0.07, 0], [0, 0.863, 0], 0.016, creamCord, 13)
  g.tube(
    [
      [-0.237, -0.023, 0],
      [0.0, 0.056, 0.0],
      [0.232, -0.023, 0.0],
      [-0.237, -0.023, 0.0]
    ],
    0.0096,
    teak,
    9
  )
  // Tubular fabric with soft wrinkles at the two pinched seams.
  const m = M(17, [1.09, 0.991, 0.912], 0.316, 0.724, 0.047)
  g.grid(89, 42, 1.376, 0.619, m, (u, v) => {
    const a = u * TAU,
      t = v,
      wrinkle = 0.006 * sin(a * 11 + t * 4.13) + 0.004 * sin(a * 7 - t * 2.19)
    const w =
      0.203 +
      0.037 * t -
      0.094 * Math.exp(-v * 29) +
      0.017 * sin(t * TAU) +
      wrinkle -
      0.039 * Math.exp(-((v - 0.521) ** 2) * 116)
    const d = 0.081 + 0.023 * t + wrinkle + 0.013 * sin(a * 4 + 0.78 * t)
    return [
      w * sin(a),
      -0.621 * t + 0.013 * cos(a * 3) - 0.018 * t * sin(a * 8.71),
      d * cos(a),
      sin(a),
      0.011,
      cos(a),
      1.191 * u,
      t * 0.653
    ]
  })
  for (let d of [-1, 1]) {
    g.push(d * 0.208, -0.087, 0, 0, -0.222, d * 0.393)
    g.cyl(0, -0.128, 0, 0.079, 0.273, m, 33, 0.014)
    g.cyl(0, -0.248, 0, 0.084, 0.049, linen, 34, 0.009)
    g.cyl(0, -0.275, 0.0, 0.068, 0.008, black, 28, 0.003)
    g.pop()
    g.push(0.043 * d, -0.044, 0.079, 0, -0.194, 0.437 * d)
    g.box(0, 0.0, 0, 0.078, 0.143, 0.019, linen, 0.012)
    g.pop()
  }
  g.box(0.0, -0.361, 0.107, 0.028, 0.492, 0.016, m, 0.003)
  for (let i = 0; i < 5; i++) {
    g.push(0, -0.147 - i * 0.0954, 0.119, 0, half)
    g.cyl(0, 0.0, 0.0, 0.009, 0.004, china, 17, 0.001)
    g.pop()
  }
  g.push(-0.081, -0.141, 0.106, 0.111, 0, 0.031)
  g.box(0, 0, 0, 0.102, 0.069, 0.011, linen, 0.006)
  g.print(0, 0, 0.0061, 0.095, 0.064, P.guest03)
  g.pop()
  clothesPin(g, 0.187, -0.337, 0.031, -0.417, 0.986)
  g.pop()
}

function editRail(g: Stage) {
  g.push(0, F, 35.218)
  desk(g, 0, 0.934, 0, 7.976, 0.918, teak, -1)
  g.box(0, 0.944, 0, 7.811, 0.024, 0.801, vinyl, 0.011)
  g.box(0.0, 0.943, 0.427, 7.989, 0.053, 0.066, brassFace, 0.011)
  for (let d of [-1, 1]) {
    g.box(d * 2.016, 0.971, 0.0, 0.058, 0.043, 0.887, brassFace, 0.016)
    mug(g, d * 3.32, 0.961, 0.217, 0.052)
    deskLamp(g, d * 3.613, 0.961, -0.218, -d * 0.283)
  }
  // Sample book and annotated page. The red edition has a cut in the spine.
  book(g, 2.83, 0.957, 0.027, 0.526, 0.071, 0.523, mars, -0.061, true)
  g.push(2.856, 1.033, 0.039, -0.061)
  g.print(0, 0.0, 0.0, 0.452, 0.151, P.redBook03, X, back)
  g.pop()
  cassette(g, 2.304, 0.961, 0.142, 0.223)
  book(g, 1.735, 0.961, -0.072, 0.416, 0.066, 0.364, teak, 0.174, true)
  photo(g, 1.773, 1.033, 0.059, P.ferry03, -0.158, 0.314)
  g.item('script03', 2.831, 1.068, 0.027, 0.301, 2.617)
  g.item('panes03', 1.793, 1.048, 0.094, 0.155, 2.217)
  g.pin('redLight03', 1.994, 2.88, -0.329)
  g.pin('shirt03', -2.858, 1.817, -1.149)
  g.pin('window03', 0.988, 1.788, -1.274)
  g.pin('knock03', 0.671, 1.693, -0.543)
  g.pin('mouth03', 1.353, 1.512, -0.264)
  g.pin('check03', -1.128, 1.321, 0.013)
  g.item('uniform03', -2.834, 1.817, -0.489, 0.312, 2.463)
  // Interphone with one actual five-second programme relay.
  g.push(0.772, 0.957, 0.041)
  g.push(-0.922, 0, 0.0, 0, 0, 0, 1.151)
  phone(g, false, false, false, cream)
  g.pop()
  g.item('phone03', -0.918, 0.161, 0.077, 0.225, 2.453)
  for (let i of [-1, 1]) {
    g.rod([i * 0.426, 0.0, -0.318], [i * 0.426, 0.477, -0.318], 0.027, silver03, 18)
  }
  g.box(0, 0.253, -0.319, 0.938, 0.436, 0.096, teak, 0.031)
  signed(g, 0, 0.263, -0.253, 0.873, 0.304, P.bell03)
  mic(g, 0.646, 0.0, 0.029, -0.269, 1.183)
  g.item('mic03', 0.587, 0.341, 0.136, 0.186, 2.431)
  g.pop()
  g.box(-1.211, 1.035, -0.092, 1.047, 0.153, 0.447, rib, 0.021)
  g.box(-1.211, 1.121, -0.092, 0.998, 0.034, 0.421, brassFace, 0.009)
  for (let i = 0; i < 5; i++) {
    let x = -1.211 + (i - 2) * 0.184
    g.cyl(x, 1.159, 0.024, 0.069, 0.042, black, 28, 0.011)
    g.cyl(x, 1.192, 0.024, 0.053, 0.053, unlit, 32, 0.016)
    g.actor('count03' + i, 'punchIn03', x, 1.192, 0.024)
    g.ring(x, 1.171, 0.024, 0.056, 0.006, brassFace, 26, 8)
  }
  g.print(-1.211, 1.141, -0.19, 0.513, 0.141, P.time03, X, back)
  g.item('counter03', -1.211, 1.211, 0.0, 0.334, 2.339)
  g.push(-2.753, 0.961, -0.075, -0.153, 0, 0, 0.957)
  if (!g.layoutOnly) fieldRecorder(g)
  g.item('master03', 0.0, 0.196, 0.092, 0.237, 2.516)
  g.pop()
  g.light(0.0, 1.737, 0.731, 0xffbd7a, 1.993, [0.817, 0.313, 0.291])
  g.pop()
}
function stairsWindow(g: Stage) {
  g.push(5.716, F, 33.774, 0.171)
  desk(g, 0, 0.962, 0, 2.423, 0.913, teak, -1)
  fieldSlot(g)
  g.item('waterClock03', 0.169, 1.127, 0.14, 0.296, 2.341)
  g.pop()
  g.push(-5.672, F, 33.683, -0.221)
  desk(g, 0, 0.928, 0, 2.367, 1.099, teak, 1)
  book(g, 0.436, 0.929, 0.087, 0.531, 0.112, 0.496, mars, 0.171, true)
  photo(g, 0.46, 1.052, 0.174, P.shoes03, -0.093, 0.343)
  boots(g, -0.53, 0.943, 0.0, 0.263, 0.861)
  deskLamp(g, 0.924, 0.929, -0.263, 0.083)
  g.item('yellow03', 0.433, 1.088, 0.139, 0.237, 2.214)
  g.item('boot03', -0.531, 1.166, 0.0, 0.301, 2.247)
  signed(g, -0.111, 1.613, -0.496, 1.738, 0.511, P.after03)
  for (let d of [-1, 1]) g.rod([0.729 * d - 0.111, 0.846, -0.513], [0.729 * d - 0.111, 1.878, -0.513], 0.022, teak, 11)
  g.pop()
  g.push(0, F, 38.739, PI)
  g.box(0.0, 1.321, -0.078, 9.341, 2.659, 0.174, teak, 0.031)
  g.block(0, -0.072, 9.327, 0.176, 2.668)
  for (let j of [-1, 0, 1]) {
    g.box(2.96 * j, 1.43, 0.011, 2.891, 2.289, 0.174, sea, 0.041)
    g.box(2.96 * j, 1.43, 0.109, 2.781, 2.158, 0.071, cork, 0.017)
    strip(g, j * 2.96, 2.627, 0.341, 2.056, 0, amber, 1.486)
    if (j !== 0) {
      for (let k = 0; k < 6; k++) {
        const x = 2.966 * j + ((k % 3) - 1) * 0.756,
          y = k < 3 ? 1.914 : 1.027
        g.push(x, y, 0.167 + k * 0.003, 0.0, 0, 0.064 * sin(4 * k + j))
        g.box(0.0, 0.0, 0.0, 0.668, 0.756, 0.018, linen, 0.006)
        g.print(0.0, 0.0, 0.011, 0.626, 0.619, k === 2 && j > 0 ? P.sleeve03 : P.ledger)
        bolt(g, 0, 0.343, 0.026, 0.031, mars)
        g.pop()
      }
    } else {
      signed(g, 0, 1.968, 0.166, 2.546, 0.68, P.back03)
      g.print(0.0, 1.123, 0.158, 1.372, 0.843, P.ferry03)
      for (let d of [-1, 1]) for (let h of [0.768, 1.481]) bolt(g, 0.623 * d, h, 0.166, 0.03, brassFace)
    }
  }
  g.item('western03', 0.0, 1.171, 0.187, 0.748, 2.946)
  g.pop()
}
function fieldSlot(g: Stage) {
  g.box(0.164, 1.036, 0.0, 1.17, 0.119, 0.686, sea, 0.024)
  g.box(0.164, 1.119, 0.0, 1.067, 0.09, 0.614, cork, 0.017)
  for (let i of [-1, 1]) {
    g.box(0.164 + 0.451 * i, 1.167, 0.0, 0.065, 0.023, 0.624, brassFace, 0.006)
    g.cyl(0.164 + 0.451 * i, 1.196, 0.188, 0.036, 0.046, chrome, 16, 0.007)
  }
  for (let j of [-2, -1, 0, 1, 2]) {
    g.push(0.128 * j + 0.164, 1.174, 0.0, 0, 0, 0.031 * j)
    g.cyl(0.0, 0.0, -0.104, 0.039, 0.078, gun, 9, 0.008)
    g.cyl(0.0, 0.057, -0.104, 0.031, 0.097, brass, 19, 0.01)
    g.box(0.0, 0.11, -0.104, 0.117, 0.051, 0.09, j < 0 ? red : china, 0.024)
    g.pop()
  }
  g.print(0.164, 1.1715, 0.157, 0.765, 0.202, P.forms03, X, back)
  deskLamp(g, -0.916, 0.964, -0.231, 0.416)
  book(g, -0.72, 0.963, 0.174, 0.43, 0.037, 0.371, mars, 0.326, true)
  signed(g, 0.0, 1.749, -0.331, 1.813, 0.624, P.hold03)
  for (let d of [-1, 1]) g.rod([d * 0.727, 0.962, -0.367], [d * 0.727, 2.031, -0.367], 0.024, brassFace, 13)
}

export function punchIn03(g: Mesh) {
  g.cyl(0, 0, 0, 0.055, 0.056, onAir, 40, 0.016)
  g.cyl(0, 0.028, 0, 0.023, 0.002, lamp(0xffae56, 3.21), 26, 0.0005)
}

export function dub03(g: Stage) {
  if (!g.layoutOnly) ductWall(g)
  controlRoom(g)
  editRail(g)
  stairsWindow(g)
}
