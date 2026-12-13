import { type Stage, gun, zinc, brass, copper, cream, coal, red, rubber, chrome } from './stage.ts'
import { type Mesh, type Material, type Path, M, lamp } from '../graphics/mesh.ts'
import { type V3, PI, TAU, half, X, Y, Z, sin, cos, max, min, hypot, rand, smooth } from '../core/math.ts'
import { rails, edge } from './routes.js'
import { panelFloor } from './surfaces.ts'
import { P } from './type.ts'
const barX = 7.818
const height = 4.086,
  landing = 3.416,
  post = 20.494
const paint = M(2, 0x9a421c, 0.692, 0.384, 0.361)
const walk = M(3, 0x425a5b, 1.06, 0.304, 0.296)
const ring = M(5, 0xa99979, 0.916, 0.361, 0.654)
import { floodTube, signal, marineLight } from './lamps.ts'
import { arrow, warn } from './routes.js'
const lime = M(2, 0xe0c9a6, 0.523, 0.321, 0.221)
const alloy = M(3, 0x887f66, 0.516, 0.244, 0.444)
const sand = M(2, 0xe59132, 0.893, 0.322, 0.197)
const enamel = M(4, 0x24433e, 0.491, 0.193, 0.123)

// Folded channels, paired splice plates and rivets. Each flange has
// thickness in silhouette, even when the player is directly underneath.
function girder(g: Mesh, height: number, breadth: number, m: Material) {
  const h = height / 2
  g.box(0, h, 0, breadth * 0.22, height, breadth * 0.88, m, 0.009)
  for (const k of [-1, 1]) {
    g.box(0, h, k * breadth * 0.453, breadth, height, breadth * 0.119, m, 0.008)
    g.box(0, h, k * breadth * 0.391, breadth * 0.419, height, breadth * 0.075, m, 0.012)
  }
}
function socket(g: Mesh, x: number, y: number, z: number, scale: number) {
  g.push(x, y, z, 0, 0, 0, scale).detail(37)
  g.cyl(0, 0, 0, 0.041, 0.365, brass, 28, 0.005)
  for (let j = 0; j < 4; j++)
    g.lathe(
      0,
      -0.119 + 0.076 * j,
      0,
      [
        [0.044, -0.022],
        [0.102, -0.032],
        [0.113, -0.026],
        [0.108, -0.011],
        [0.05, 0.017],
        [0.049, 0.049]
      ],
      lime,
      38
    )
  g.cyl(0, 0.148, 0, 0.058, 0.126, zinc, 31, 0.015)
  g.ball(0, 0.214, 0, 0.041, 0.063, 0.041, brass, 25, 14)
  g.pop()
}
function carrier(g: Mesh, w: number, d: number, live: number) {
  g.push().detail(16)
  panelFloor(g, w, d, walk)
  g.box(0, -0.158, 0, w - 0.06, 0.219, d - 0.043, walk, 0.017)
  if (live === 1) {
    for (const side of [-1, 1])
      for (const z of [-2.321, 1.385]) {
        g.box(side * 1.103, -0.107, z, 0.215, 0.117, 0.092, paint, 0.014)
        g.cyl(side * 1.178, -0.101, z, 0.074, 0.129, alloy, 23, 0.014)
        for (const n of [-1, 1]) g.ring(side * 1.178, -0.101 + 0.051 * n, z, 0.072, 0.012, brass, 24, 6)
      }
  }
  for (let k of [-1, 1]) {
    const end = k * (d * 0.5 - 0.039)
    edge(g, 0, 0.004, end, w, k < 0 ? PI : 0, live < 0 ? paint : sand)
    g.box(0, -0.177, end, w, 0.238, 0.088, paint, 0.014)
    warn(g, 0, -0.167, end + 0.051, w * 0.723)
    g.push(k * (w * 0.5 - 0.053), -0.131, -d * 0.5, 0, half)
    girder(g, d, 0.223, alloy)
    g.pop()
    g.box(k * (w * 0.5 - 0.052), -0.112, 0, 0.124, 0.222, d + 0.03, ring, 0.009)
    for (let j = 0; j < 7; j++) {
      let z = (j - 3) * d * 0.147
      g.cyl(k * (w * 0.5 - 0.061), 0.004, z, 0.019, 0.006, gun, 22, 0.001)
      g.cyl(k * (w * 0.5 - 0.061), 0.01, z, 0.012, 0.009, zinc, 6, 0.002)
    }
    if (live)
      g.box(k * (w * 0.5 - 0.14), 0.006, 0, 0.052, 0.011, d - 0.168, lamp(live > 0 ? 0x72d1fa : 0xff9145, 1.53), 0.005)
  }
  arrow(g, 0, 0, -d * 0.24, 0, live ? 0.544 : 0.682)
  g.pop()
}
function gateArm(g: Mesh) {
  g.push().detail(31)
  for (let j = 0; j < 3; j++) {
    const y = 0.276 + j * 0.358
    g.rod([0, y, 0.064], [0, y, 2.131], 0.028, paint, 27)
    for (let i = 0; i < 6; i++) g.rod([0, y, 0.196 + i * 0.339], [0, y, 0.367 + i * 0.339], 0.0298, lime, 28)
  }
  for (let z of [0.062, 1.099, 2.131]) {
    g.cyl(0, 0.627, z, 0.03, 0.79, gun, 21, 0.009)
    g.ball(0, 1.003, z, 0.038, 0.044, 0.038, paint, 22, 11)
  }
  g.box(0.0, 0.663, 1.105, 0.066, 0.371, 1.173, enamel, 0.021)
  g.push(-0.036, 0.663, 1.105, -half)
  g.print(0, 0, 0, 1.117, 0.3239, P.ring40, X, Y, 0.165)
  g.pop().pop()
}
function trolley(g: Stage) {
  const altitude = height + 7.897
  g.push(barX, 0, post).detail(27)
  for (const k of [-1, 1]) {
    const x = k * 1.833
    g.push(x, 0.0, 0)
    g.cyl(0, -1.541, 0, 0.405, 4.426, walk, 43, 0.064)
    g.cyl(0, 0.64, 0, 0.463, 0.23, paint, 37, 0.029)
    g.cyl(0, 1.01, 0, 0.257, 0.643, ring, 37, 0.031)
    for (const z of [-0.53, 0.53]) {
      g.push(0, 0.739, z)
      girder(g, altitude - 0.644, 0.219, paint)
      for (let j = 0; j < 13; j++) {
        let h = 0.391 + j * 0.859
        g.box(0.0, h, 0.0, 0.247, 0.194, 0.247, alloy, 0.013)
        for (let sign of [-1, 1]) g.rod([-0.134 * sign, h - 0.012, 0.0], [-0.106 * sign, h - 0.012, 0.0], 0.027, brass, 8)
      }
      g.pop()
    }
    for (let i = 0; i < 12; i++) {
      let h = 1.182 + 0.859 * i
      g.rod([0.0, h, 0.49], [0.0, h, -0.49], 0.046, ring, 15)
      g.rod([0.0, h, (i % 2 ? 1 : -1) * 0.44], [0.0, h + 0.859, (i % 2 ? -1 : 1) * 0.44], 0.048, paint, 15)
    }
    g.box(0, 1.203, 0, 0.517, 0.291, 1.463, ring, 0.024)
    for (let j = 0; j < 9; j++) g.box(0.232, 5.241 + 0.628 * j, 0, 0.072, 0.063, 0.717, brass, 0.009)
    g.push(0, altitude + 0.26, 0)
    marineLight(g, 0.51, k < 0 ? 0xff6742 : 0x68e2b3)
    for (const z of [-0.44, 0.44]) socket(g, 0, 0.207, z, 0.94)
    g.pop()
    for (const n of [-1, 1]) {
      const sag = n === 1 ? 1.335 : 0.861
      const sourceY = altitude + 0.26 + 0.207 + 0.214 * 0.94
      const pin: V3 =
        n > 0
          ? [-k * 0.022, height - 3.901 + 6.942 + 0.214 * 0.96, 26.718 - post]
          : [6.673 - barX, landing + 2.329 + 4.327 + 0.214 * 1.037, 15.374 + 1.037 - post]
      const wire: Path = []
      for (let j = 0; j <= 47; j++) {
        const t = j / 47
        wire.push([pin[0] * t, sourceY + (pin[1] - sourceY) * t - sag * 4 * t * (1 - t), n * 0.44 * (1 - t) + pin[2] * t])
      }
      g.tube(wire, 0.018, rubber, 10)
    }
    g.pop()
  }
  for (const s of [-1, 1]) {
    g.push(2.094, altitude, s * 0.447, 0, 0, half)
    girder(g, 4.188, 0.334, paint)
    g.pop()
    g.rod([-1.844, altitude - 2.37, 0.516 * s], [-0.466, altitude - 0.144, 0.448 * s], 0.062, ring, 19)
    g.rod([1.844, altitude - 2.37, 0.516 * s], [0.466, altitude - 0.144, 0.448 * s], 0.062, ring, 19)
  }
  for (const x of [-0.754, 0.754]) {
    g.box(x, altitude, 0, 0.234, 0.243, 1.313, ring, 0.034)
    for (let j of [-1, 1]) g.rod([x, altitude, 0.619 * j], [x, altitude, 0.668 * j], 0.086, brass, 31)
  }
  g.box(0, altitude + 0.314, 0, 2.672, 0.512, 0.148, enamel, 0.023)
  g.print(0, altitude + 0.315, 0.081, 2.473, 0.412, P.line40sign)
  g.light(-0.538, height + 3.998, 0.81, 0xffc789, 0.79, [0.891, 0.541, 0.252])
  g.pop()
}
function beam(g: Stage) {
  g.push(barX, height, 26.718).detail(37)
  for (const k of [-1, 1]) {
    g.push(k * 1.811, -3.901, 0)
    girder(g, 6.713, 0.246, paint)
    g.box(0, 0.252, 0, 0.54, 0.552, 0.594, ring, 0.039)
    g.box(0, 2.693, 0, 0.431, 0.162, 0.429, paint, 0.034)
    g.rod([0, 3.613, 0], [-k * 0.433, 5.412, 0], 0.073, paint, 17)
    for (let j of [0, 1]) socket(g, 0.0, 6.942, 0.347 * j, 0.96)
    g.pop()
    g.block(k * 1.811, 0, 0.252, 0.26, 6.753, -3.912)
    for (let z of [-1.89, 1.816]) {
      const v = k * 1.178
      g.rod([k * 1.81, 1.737, 0], [v, 1.609, z], 0.039, ring, 14)
      g.rod([v, 1.612, z], [v, -3.873, z], 0.022, gun, 15)
      g.push(v, -3.85, z)
      g.cyl(0, 0.088, 0, 0.102, 0.159, alloy, 23, 0.009)
      g.cyl(0, 0.032, 0, 0.154, 0.051, paint, 23, 0.013)
      g.pop()
      g.push(v, 1.62, z, half, half)
      g.cyl(0, 0, 0, 0.15, 0.084, paint, 37, 0.012)
      g.cyl(0, 0.043, 0, 0.068, 0.099, brass, 17, 0.007)
      g.pop()
    }
  }
  // The guide posts run through the apron. The moving carrier is
  // parked just above it when the line is dead.
  for (let z of [-2.642, 3.494]) {
    rails(g, 0, -3.896, z, 2.493, 0, 0.946, 'rail', paint)
    g.print(0, -3.391, z - 0.037, 1.081, 0.134, P.stripe, [-1, 0, 0], Y)
  }
  rails(g, 1.203, -3.896, 0.419, 6.126, half, 0.947, 'rail', paint)
  g.block(0, 0.417, 2.443, 6.099, 1.203, -3.878)
  g.box(0, 1.536, 0, 4.176, 0.621, 0.444, paint, 0.024)
  for (let k of [-1, 1]) {
    g.box(0, 1.531, k * 0.201, 3.878, 0.511, 0.095, walk, 0.019)
    g.box(0, 1.251, k * 0.264, 2.692, 0.125, 0.033, gun, 0.007)
    warn(g, 0, 1.251, 0.285, 2.566)
  }
  g.box(0, 1.607, 0.273, 1.737, 0.437, 0.074, enamel, 0.015)
  g.print(0, 1.605, 0.3118, 1.599, 0.36, P.duck40, X, Y, 0.181)
  for (const x of [-1.192, 1.192]) signal(g, x, 1.558, 0.249, 0.067, 0xff5231, 1.36)
  floodTube(g, 0, 1.234, -0.016, 1.799, 0xffdfab, 0.464)
  g.pop()
}
function leaf(g: Mesh, i: number) {
  g.box(0, 0, 0, 0.102, 0.147, 0.009, i === 2 ? red : lime, 0.002)
  g.print(0, 0, 0.0056, 0.093, 0.129, [P.passenger400, P.passenger401, P.passenger402][i], X, Y, 0.165)
  for (let j of [-1, 1]) g.box(0.051 * j, 0, 0.008, 0.012, 0.024, 0.021, gun, 0.003)
}
function drum(g: Mesh) {
  g.push().detail(51)
  for (let i = 0; i < 3; i++) {
    g.push(0, 0, 0, 0, (TAU * i) / 3)
    g.push(0, 0, 0.043)
    leaf(g, i)
    g.pop().pop()
  }
  g.pop()
}
export const carriageParts = {
  drum40: drum,
  gateArm40: gateArm,
  span40: (g: Mesh) => carrier(g, 2.131, 5.619, 1),
  cradle40: (g: Mesh) => carrier(g, 2.174, 4.176, -1)
}
function shape(g: Stage, w: number, d: number) {
  g.floor(0, 0, w, d, 0, 'rim')
  g.block(0, 0, w - 0.013, d - 0.021, 0.27, -0.27, 'climb')
}

// Raindrops gather under the cast-in drip edge of the coast signs.
// Keep the lettering on its own, unscaled plane.
function nameplate(g: Mesh, x: number, y: number, z: number, dir: number, id: number, w: number, aspect: number) {
  const h = w / aspect
  g.push(x, y, z, dir).detail(48)
  g.box(0, 0, 0, w + 0.082, h + 0.066, 0.054, alloy, 0.014)
  g.box(0, 0.034 + h * 0.5, 0.016, w + 0.11, 0.026, 0.117, walk, 0.006)
  g.print(0, 0, 0.029, w, h, id, X, Y, 0.194)
  for (const k of [-1, 1])
    for (const v of [-1, 1])
      g.rod([w * 0.495 * k, h * 0.46 * v, 0.029], [w * 0.495 * k, h * 0.46 * v, 0.039], 0.014, brass, 7)
  const r = rand(Math.floor(x * 42 + y * 893))
  for (let j = 0; j < 29; j++) {
    let y = r(0.002, 0.0065)
    g.ball(r(-0.505, 0.505) * w, -h * 0.5 - 0.032, 0, y, y * r(1.092, 2.217), y, chrome, 10, 6)
  }
  g.pop()
}
function serviceHead(g: Stage) {
  for (let k of [-1, 1]) {
    for (let v of [-1, 1]) {
      let x = 7.765 + k * 1.153,
        z = 33.712 + v * 1.333
      g.push(x, 0.19, z)
      girder(g, 3.465, 0.257, paint)
      g.box(0, 0.16, 0, 0.396, 0.328, 0.417, walk, 0.027)
      g.box(0, 0.357, 0, 0.456, 0.087, 0.468, alloy, 0.014)
      g.box(0, 3.249, 0, 0.512, 0.242, 0.411, gun, 0.008)
      g.rod([0, 0.483, 0], [-k * 2.286, 3.361, 0], 0.066, ring, 19)
      g.block(0, 0, 0.273, 0.297, 3.466)
      g.pop()
    }
  }
  rails(g, 9.149, 3.82, 33.641, 3.498, half, 1.082, 'rail', walk)
  rails(g, 7.774, 3.82, 35.367, 2.786, 0, 1.082, 'rail', walk)
  g.push(9.158, 3.82, 32.083)
  g.cyl(0, 0.886, 0, 0.046, 1.796, ring, 24, 0.008)
  marineLight(g, 1.943, 0xe5b556)
  g.pop()
  nameplate(g, 8.998, 4.676, 33.149, -half, P.weir40, 1.37, 3.313)
  nameplate(g, 8.683, 4.998, 32.227, 0, P.grab40, 0.981, 3.646)
  g.cyl(8.73, 4.407, 32.102, 0.026, 1.434, brass, 24)
  for (const y of [3.92, 4.789]) {
    g.cyl(6.409, y, 32.556, 0.084, 0.169, ring, 23, 0.009)
    g.cyl(6.409, y + 0.071, 32.556, 0.091, 0.037, copper, 23, 0.006)
  }
  g.cyl(6.409, 4.328, 32.556, 0.044, 1.106, paint, 21, 0.007)
  g.block(6.409, 32.556, 0.116, 0.107, 1.108, 3.82)
  g.pin('turn40', 7.851, 4.323, 33.041)
  arrow(g, 5.833, 3.824, 33.695, -half, 0.517)
  g.lesson(7.892, 33.716, 2.359, 3.42, 'Ｑでつなぐ。青い縁の足場へ跳ぶ。', 'service40 !linked', 3.82)
  g.lesson(7.888, 31.973, 2.475, 4.328, '着地したらすぐにＣで滑る。梁の先でスペースを長押し。', 'service40 linked', 3.82)
}
// The slip of a damp sole against the enamel is quicker than the
// rotation of the crank. The weight on the other side is much smaller.
export function drumTurn(t: number) {
  const click = (at: number, len: number) =>
    smooth(at, at + len, t) +
    0.037 * sin(29 * (t - at - len)) * smooth(at + 0.5 * len, at + len, t) * Math.exp(-max(t - at - len, 0) * 8.32)
  return (-TAU * (click(0, 0.281) + click(1.45, 0.248))) / 3
}
export const pressurePlate = { x: 7.593, z: 15.953, top: landing + 0.022 }
export const wetTracks = [
  [2, -0.124, -0.178, 0.058, 0.928],
  [3, 0.121, 0.117, -0.132, 0.898],
  [1, 0.098, -0.315, 0.359, 0.513]
] as const
function treadle(g: Stage) {
  const { x, z, top } = pressurePlate
  g.push(x, top, z).detail(34)
  g.box(0, -0.017, 0, 1.123, 0.036, 1.247, gun, 0.009)
  g.box(0, -0.007, 0, 1.07, 0.015, 1.178, lime, 0.005)
  for (const k of [-1, 1]) {
    for (const u of [-1, 1]) {
      g.cyl(k * 0.452, 0.004, u * 0.518, 0.022, 0.012, brass, 27, 0.003)
      g.push(k * 0.452, 0.01, u * 0.518, 0.36 * k + 1.173 * u)
      g.box(0, 0, 0, 0.029, 0.002, 0.003, gun)
      g.pop()
    }
    for (let i = 0; i < 3; i++) g.box(k * (0.395 + 0.029 * i), 0.0014, 0, 0.018, 0.006, 0.841, alloy, 0.002)
  }
  g.light(0.076, 0.268, 0.341, 0xffdd9a, 0.217, [0.189, 0.012, 0.03])
  g.pin('overShoulder40', 0, 0.01, -0.077)
  g.pop()
}
function onWatch(g: Stage) {
  const x = 6.673,
    z = 15.374
  for (const k of [-1, 1]) {
    for (let u of [-1, 1]) {
      const X = x + k * 2.043,
        Z = z + u * 1.692
      g.push(X, 0, Z).detail(29)
      g.cyl(0, -0.829, 0, 0.314, 5.121, walk, 34, 0.019)
      for (let h of [0.586, 1.247, 1.661]) g.cyl(0, h, 0, 0.337, 0.078, ring, 39, 0.011)
      g.cyl(0, 2.439, 0, 0.19, 1.635, paint, 42, 0.017)
      g.box(0, 3.067, 0, 0.794, 0.193, 0.746, alloy, 0.017)
      for (let h of [-1, 1]) g.rod([0, 1.894, h * 0.113], [-k * 0.789, 3.04, h * 0.226], 0.071, ring, 18)
      g.rod([0, 1.592, 0], [0, 2.971, -3.37 * u], 0.083, paint, 17)
      g.pop()
    }
    rails(g, x + 2.533 * k, landing, z, 4.471, half, 1.098, 'rail', paint)
    g.push(x + 1.833 * k, landing, z + 1.037).detail(35)
    g.push(0, 2.329, 0).detail(36)
    g.rod([0, -2.415, 0], [0, 4.252, 0], 0.046, ring, 23)
    socket(g, 0, 4.327, 0, 1.037)
    g.pop().pop()
  }
  rails(g, x + 1.129, landing, z - 2.223, 2.843, 0, 1.092, 'rail', paint)
  rails(g, x - 1.378, landing, z + 2.217, 2.322, 0, 1.092, 'rail', paint)
  g.push(x - 1.376, landing, z + 1.884, PI).detail(63)
  g.cyl(0, 0.611, -0.087, 0.046, 1.26, ring, 31, 0.003)
  g.box(0, 0.04, -0.066, 0.316, 0.072, 0.364, walk, 0.014)
  g.box(0, 1.047, 0, 0.663, 0.823, 0.253, enamel, 0.026)
  g.box(0, 1.047, 0.127, 0.594, 0.756, 0.048, alloy, 0.024)
  g.block(0, 0, 0.679, 0.322, 1.475)
  nameplate(g, 0, 1.241, 0.164, 0, P.census40, 0.517, 2.66)
  g.box(0, 0.955, 0.151, 0.411, 0.191, 0.074, rubber, 0.012)
  for (let k of [-1, 1]) {
    g.box(0, 0.954 + 0.086 * k, 0.23, 0.423, 0.029, 0.169, enamel, 0.005)
    g.box(0.197 * k, 0.953, 0.237, 0.037, 0.198, 0.158, walk, 0.006)
    for (let j of [0, 1]) g.box(-0.059 + 0.118 * j, 0.955, 0.293, 0.015, 0.167, 0.047, gun, 0.003)
  }
  for (let i = 0; i < 2; i++) {
    g.push(0.118 * i - 0.118, 0.954, 0.301)
    leaf(g, 0)
    g.pop()
  }
  g.actor('drum40', 'drum40', 0.118, 0.954, 0.258)
  g.pin('count40', 0.02, 0.969, 0.324)
  g.light(0.103, 1.088, 0.621, 0xffe7b4, 0.521, [0.037, 0.03, 0.026])
  for (let k of [-1, 1]) signal(g, 0.158 * k, 0.793, 0.157, 0.03, k === 1 ? 0xff482a : 0x47edb0, 0.74)
  marineLight(g, 1.633, 0xffbf54)
  g.pop()
  nameplate(g, x - 2.413, landing + 0.861, 14.728, half, P.below40, 1.801, 3.439)
  nameplate(g, x + 1.18, landing + 0.735, z - 2.125, 0.0, P.cross40, 1.533, 3.787)
  nameplate(g, x + 1.18, landing + 0.735, z - 2.317, PI, P.others40, 1.574, 3.91)
  g.push(x - 0.288, landing, z - 0.26)
  arrow(g, 0, 0.002, 0, half, 0.626)
  g.pop()
  g.lesson(x, z, 5.239, 4.883, '人員計は、足場の奥にあるランプの下。', 'yardLand40 !recount40', landing)
  g.pin('routeCut40', x - 1.484, landing + 0.1, z - 2.227)
  g.lesson(x, z, 5.239, 4.883, 'Ｑで切る。赤い光の足場に降りる。', 'recount40 linked', landing)
  g.lesson(x, z, 5.239, 4.883, '桟橋へ二回跳ぶ。両端に赤い光。', 'recount40 !linked', landing)
}

export function semaphore(g: Stage) {
  // Three metres of level running space for the turn from the lamp.
  g.push(7.785, 3.82, 33.659)
  shape(g, 2.838, 3.538)
  carrier(g, 2.838, 3.538, 0)
  g.safe(0, 0, 0, 0, 0.792, -6.18, 1.39, '陸橋の踊り場')
  g.pin('high40', 0, 0.221, -1.616)
  g.pop()
  g.phase('!service40', 'gateArm40', [6.409, 3.82, 32.556], 0, (a) => a.block(0, 1.106, 0.113, 2.222, 1.91))
  g.phase('service40 linked', 'span40', [barX, height, 27.149], 0, (a) => shape(a, 2.131, 5.619), [0, -3.523, 0])
  g.block(barX, 26.718, 2.612, 0.543, 0.598, height + 1.183)
  g.pin('loss40', barX, height + 0.372, 26.68)
  g.lineset('yard40', [barX, height + 7.897, post], -1, 5.48, -0.351, 0.417, 0.783)
  g.pin('hold40', barX, height + 2.745, post + 1.89)
  g.push(6.673, landing, 15.374)
  shape(g, 5.172, 4.57)
  carrier(g, 5.172, 4.57, 0)
  g.safe(1.11, 0, 0.337, -1.434, 0.317, -3.182, 1.732, '陸橋の転轍機')
  g.item('switch40', -1.376, 1.081, 1.784, 0.381, 2.65)
  g.pop()
  g.phase('recount40 !linked', 'cradle40', [5.211, 1.404, 9.979], 0, (a) => shape(a, 2.174, 4.176), [0, -4.337, 0])
  g.pin('last40', 5.211, 1.427, 10.336)
  g.safe(5.105, 0, 5.473, 0, 1.796, 2.281, 1.573, '東詰の陸橋下')
  beam(g)
  trolley(g)
  serviceHead(g)
  treadle(g)
  onWatch(g)
  // No point along the shelter's roof may be entered from the sea side.
  g.block(0, 2.071, 13.97, 4.101, 0.397, 3.032)
}
