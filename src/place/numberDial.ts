// The bottom of the bath in the diver's scale. Nine finger stops gradually
// unwind from the central overwound return spring. Never fake a step with
// a translucent plane: the running surface is the enamel insert.
import { type Stage, brass, gun, coal, chrome, ivory, rubber, ink } from './stage.ts'
import { type Mesh, type Path, M, tint, decal, lamp } from '../graphics/mesh.ts'
import { type V3, type mat4, smooth, PI, TAU, half, cos, sin, mix, rand, X, Y, Z, atan2, pose } from '../core/math.ts'
import { dial41, bottom41, discRadius41, longer41, mark41, middle41, farZ, toyRest41, inside41 } from '../play/lid.ts'
import { sinkPlug41 } from './ofuro.ts'
import { bolt } from './fittings.js'
import { P } from './type.ts'
const ring = M(1, 0x986733, 0.641, 0.314, 0.659)
const old = M(2, 0x202422, 0.581, 0.245, 0.672)
const white = M(2, 0xfceed5, 0.356, 0.202, 0.58)
const green = M(1, 0x1d4c49, 0.57, 0.291, 0.441)
const dull = M(2, 0x864526, 0.739, 0.461, 0.397)
const metal = M(1, 0xcf9b57, 0.338, 0.213, 0.714)
const amber = lamp(0xffac4d, 1.66)
const mint = lamp(0x8aedcf, 1.53)
const axis = -8.947
const pivot = 12.831
const facing = (x: number, z: number) => atan2(x, z)
function stair(g: Stage, i: number) {
  const [x, y, z] = dial41[i],
    [nx, ny, nz] = dial41[i + 1]
  const landing = longer41.includes(i)
  const p = landing ? amber : mint
  const R = discRadius41
  // Approximate the circular boundary using 25 rectangular ribbons. Both
  // axes have a flat patch at the centre to keep normals stable on a grip.
  for (let s = -12; s <= 12; s++) {
    const q = (2 * R) / 25,
      w = 2 * Math.sqrt(R * R - (s * q) ** 2)
    g.floor(x, z + s * q, w, q + 0.0006, y, 'rim')
    g.block(x, z + s * q, w - 0.03, q + 0.0004, 0.273, y - 0.278, 'climb')
  }
  const nextY = ny + 0.341
  g.safe(x, y, z, nx, nextY, nz, 1.564, '浴槽の底　' + (9 - i) + 'の穴')
  if (landing) g.lesson(x, z, 2.919, 2.919, '橙の縁から走って跳ぶ。白い数字を目印に。', 'dry41 !hundred41', y)
  if (g.layoutOnly) return
  g.push(x, y, z)
  g.cyl(0, -0.188, 0, R, 0.231, old, 116, 0.049)
  g.ring(0, -0.246, 0, 1.217, 0.039, metal, 106, 11)
  g.cyl(0, -0.115, 0, 1.065, 0.187, green, 121, 0.037)
  g.ring(0, -0.061, 0, R - 0.047, 0.054, metal, 128, 15)
  g.ring(0, -0.051, 0, 1.19, 0.038, landing ? dull : green, 115, 14)
  g.cyl(0, -0.084, 0, 1.11, 0.161, brass, 116, 0.024)
  g.ring(0, -0.016, 0, 1.029, 0.018, metal, 116, 10)
  g.cyl(0, -0.033, 0, 0.946, 0.058, old, 98, 0.014)
  g.ring(0, -0.017, 0, 0.9, 0.022, brass, 109, 12)
  // Read down the stairs. The arrow on the knurled rim turns towards the
  // next porcelain plate. Turning the camera doesn't turn the lettering.
  const [px, , pz] = i ? dial41[i - 1] : [-7.941, 0, 22.14]
  g.push(0, 0, 0, facing(px - x, pz - z))
  g.disc(0, 0.002, 0, 0.863, decal(P.disc41_0 + 9 - i, 0.36, 0.126), 104, 1, true)
  g.pop()
  let angle = facing(nx - x, nz - z)
  g.push(0, 0, 0, angle)
  for (let q = 0; q < 28; q++) {
    let a = (q * TAU) / 28
    g.push(0, 0, 0, a, -half)
    if (q > 1 && q < 27) {
      g.box(0, -1.155, 0.007, 0.02, 0.101, 0.018, metal, 0.0047)
      g.box(0, -1.082, 0.009, 0.029, 0.024, 0.013, q % 7 === 0 ? p : gun, 0.004)
    }
    if (!(q % 2)) bolt(g, 0, -1.269, -0.004, 0.0174, old, 16)
    g.pop()
  }
  for (let s of [-1, 1]) {
    g.rod([0.184 * s, 0.015, 0.987], [0, 0.021, 1.227], 0.0217, p, 18)
    if (landing) g.rod([0.162 * s, 0.016, 0.903], [0, 0.021, 1.106], 0.019, p, 16)
  }
  g.ring(0, -0.099, 0, 1.314, 0.0164, p, 112, 9)
  g.ring(0, -0.011, 0, 0.875, 0.0133, p, 111, 9, 1.062, -0.531)
  if (landing) g.print(0, 0.008, -1.017, 0.42, 0.141, P.out41, [-1, 0, 0], Z, 0.12)
  g.pop()
  g.pop()
  g.push(x, y - 0.219, z, facing(axis - x, pivot - z))
  const length = Math.hypot(x - axis, z - pivot)
  g.cyl(0, -0.174, 0, 0.278, 0.356, old, 55, 0.037)
  g.ring(0, -0.304, 0, 0.267, 0.042, metal, 52)
  for (let s of [-1, 1]) {
    g.box(s * 0.192, -0.183, length / 2, 0.087, 0.149, length, old, 0.028)
    g.rod([s * 0.195, -0.094, 0], [s * 0.195, -0.094, length], 0.028, ring, 18)
    g.rod([s * 0.121, -0.211, 0.279], [s * 0.121, -0.923, length - 0.131], 0.041, brass, 18)
  }
  for (let h = 0.763; h < length - 0.4; h += 0.394) g.box(0, -0.149, h, 0.376, 0.047, 0.073, green, 0.012)
  g.pop()
  if (landing || i % 3 === 1) {
    g.light(x - 0.179, y + 1.192, z, landing ? 0xffb46a : 0x95efdf, 0.364, 0.424)
    g.glow(x, y - 0.079, z, p === amber ? 0xffae53 : 0x88f5da, 0.914, 0.152)
  }
}
function returnSpring(g: Stage) {
  const rise = 12.412
  g.push(axis, bottom41, pivot)
  g.block(0, 0, 2.179, 2.179, rise + 0.871)
  if (!g.layoutOnly) {
    g.cyl(0, rise * 0.5, 0, 1.061, rise, old, 111, 0.099)
    for (let h = 1.733; h < rise; h += 1.473) {
      g.ring(0, h, 0, 1.051, 0.047, green, 90, 11)
      g.ring(0, h - 0.147, 0, 1.049, 0.021, brass, 90, 11)
    }
    let path: Path = []
    for (let n = 0; n <= 824; n++) {
      const t = n / 824,
        a = t * TAU * 12.714
      path.push([1.138 * sin(a), 0.681 + (rise - 0.669) * t, 1.138 * cos(a)])
    }
    g.tube(path, 0.053, metal, 15)
    g.cyl(0, rise, 0, 1.284, 0.456, green, 110, 0.051)
    g.ring(0, rise + 0.188, 0, 1.256, 0.042, metal, 117)
    g.cyl(0, rise + 0.212, 0, 0.981, 0.171, ink, 115, 0.048)
    g.ring(0, rise + 0.262, 0, 0.935, 0.044, ring, 113)
    g.push(0, 0, 0, PI - 0.191)
    for (let j = 0; j < 19; j++) {
      g.push(0, rise + 0.294, 0, (j * TAU) / 19)
      g.box(0, 0, 0.509, 0.135, 0.039, 0.688, green, 0.018)
      g.cyl(0, 0.029, 0.739, 0.032, 0.037, metal, 12, 0.005)
      g.pop()
    }
    g.cyl(0, rise + 0.341, 0, 0.244, 0.281, metal, 12, 0.027)
    g.ring(0, rise + 0.494, 0, 0.155, 0.056, old, 49, 14)
    g.cyl(0, rise + 0.512, 0, 0.083, 0.111, brass, 53, 0.031)
    g.pop()
    for (let s = 0; s < 24; s++) {
      g.push(0, 0, 0, (TAU * s) / 24)
      g.box(0, rise - 0.061, 1.254, 0.168, 0.232, 0.167, ring, 0.027)
      g.pop()
    }
  }
  g.pop()
}
function wall41(g: Stage) {
  // The last 1.9 m curve up. Keep her feet off the concave part of the casting.
  const w = 27.162,
    d = 14.372
  g.floor(0, middle41, w, d, bottom41, 'wet')
  for (let s of [-1, 1]) {
    g.block(s * (w * 0.5 + 0.169), middle41, 0.341, d + 1.836, 1.024, bottom41 - 0.047)
    g.block(0, middle41 + s * (d * 0.5 + 0.169), w + 1.874, 0.341, 1.024, bottom41 - 0.047)
    const pole = s * 1.717
    g.block(pole, 13.136, 0.571, 0.571, 16.065, bottom41)
    if (!g.layoutOnly) {
      g.cyl(pole, bottom41 + 0.114, 13.136, 0.542, 0.226, metal, 63, 0.046)
      g.ring(pole, bottom41 + 0.21, 13.136, 0.403, 0.046, ink, 58)
      for (let n = 0; n < 6; n++)
        g.cyl(
          pole + sin((n * TAU) / 6) * 0.46,
          bottom41 + 0.229,
          13.136 + cos((n * TAU) / 6) * 0.46,
          0.048,
          0.077,
          old,
          12,
          0.006
        )
    }
  }
  const [x, y, z] = dial41[9]
  g.safe(x - 0.51, y, z - 0.551, x + 6, y + 0.35, z - 1.12, 2.665, '浴槽の底　排水口')
  // The plug is the last inset. The mouth behind the spokes leads to 14.
  g.push(x, bottom41, z)
  g.floor(0, 0, 1.697, 1.697, 0.087, 'rim')
  g.pin('zeroRing41', 0, 0.176, 0)
  g.item('drainCover41', 0, 0.189, 0.319, 0.381, 2.655)
  g.pop()
}
export function numberDial(g: Stage) {
  for (let i = 0; i < 9; i++) stair(g, i)
  returnSpring(g)
  wall41(g)
}

export const bathMechanism41 = {
  bung41: (g: Mesh) => sinkPlug41(g),
  metalPearl41(g: Mesh) {
    g.ball(0, 0, 0, 0.072, 0.072, 0.072, chrome, 18, 12)
    g.cyl(0, 0.108, 0, 0.018, 0.159, gun, 10)
  }
}
export function chainCurve41(empty: number) {
  const up = smooth(0, 0.727, empty)
  const slide = smooth(0.108, 1.141, empty)
  const relax = smooth(0.48, 1.515, empty)
  const higher = up * 1.434 - relax * 1.434
  const pull: V3 = [-10.3516 - slide * 1.066, bottom41 + higher + 0.014 * slide, 16.0122 + slide * 1.317]
  const error = empty - 1.462
  const roll = 0.476 * sin(slide * PI) + 0.104 * relax * Math.exp(-4.5 * Math.max(0, error)) * sin(14.146 * error)
  const q = inside41([0.552, 0.68, 0.591 - 0.193])
  const start: V3 = [pull[0] + 0.514 * sin(-roll), pull[1] + 0.544 * cos(roll), pull[2]]
  return { pull, roll, start, q, up, relax }
}
export function drainMotion41(put: (id: string, m: mat4) => void, empty = -1) {
  const { pull, roll, start, q, up, relax } = chainCurve41(empty)
  put('bung41', pose(pull, 0, 0, roll, 28))
  // The light chain is pulled up through the roller, then rebounds.
  // Equal arc-distance samples keep the metal pearls from stretching.
  const steps = 156
  const curve: V3[] = []
  const u = 0.519 * (1 - up) + 0.338 * relax
  const sway = 0.48 * Math.exp(-1.711 * Math.max(0, empty - 0.281)) * sin(5.243 * empty) * up
  let previous = start,
    gone = 0,
    next = 0
  for (let i = 1; i <= steps; i++) {
    const t = i / steps,
      s = sin(PI * t)
    const p: V3 = [
      mix(start[0], q[0], t) - u * s,
      mix(start[1], q[1], t) - 1.964 * u * s,
      mix(start[2], q[2], t) - s * (u + sway)
    ]
    const dist = Math.hypot(p[0] - previous[0], p[1] - previous[1], p[2] - previous[2])
    if (next <= gone + dist) {
      const r = (next - gone) / dist
      curve.push([mix(previous[0], p[0], r), mix(previous[1], p[1], r), mix(previous[2], p[2], r)])
      next += 0.194
    }
    previous = p
    gone += dist
  }
  curve.push(q)
  for (let i = 0; i + 1 < curve.length; i++) {
    const p = curve[i],
      b = curve[i + 1],
      x = b[0] - p[0],
      z = b[2] - p[2],
      y = b[1] - p[1]
    put('metalPearl41', pose(p, atan2(x, z), atan2(Math.hypot(x, z), y)))
  }
}
