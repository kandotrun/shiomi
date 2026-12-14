// The last morning edition. Its two folds lift clear of the parquet.
// Printed ink and the dark water caught by the shoe share one surface.
import { type V3, lookAt, angleDiff, mix, rand, PI, cos, sin, pose, norm, smooth } from '../core/math.ts'
import { type Mesh, type Material, M, decal } from '../graphics/mesh.ts'
import { type Print } from '../play/visitor.ts'
import { P } from './type.ts'
const w = 1.186,
  h = w / 1.386
const grey = M(17, [1.08, 0.974, 0.813], 0.71, 0.954)
const salt = M(0, [0.179, 0.135, 0.094], 0.771, 0.19, 0.082, 0, 1)
function crease(x: number, z: number) {
  const ridge = 0.023 * Math.exp(-Math.abs(x) * 19) + 0.0081 * Math.exp(-Math.abs(z + 0.022) * 44)
  const corner = 0.047 * (x / 0.613) ** 8 * (z / 0.437) ** 6
  const ripples = 0.0037 * sin(x * 31 + z * 11) * cos(x * 26 - z * 41)
  return 0.0133 + ridge + corner + ripples
}
function sheet(g: Mesh) {
  for (const f of [-1, 1]) {
    const x = f * 0.622,
      z = 0.766
    for (let i = 0; i < 5; i++) {
      g.push(x + 0.004 * i, 0.0005 + i * 0.0017, z - 0.0031 * i, f * 0.012 * Math.sin(0.951 * i))
      g.box(0, 0.001, 0, w + 0.0089, 0.0017, h + 0.0081, grey)
      g.pop()
    }
    g.grid(68, 42, w, h, decal(P.morning572, 0.719, 0.038), (u, v) => {
      const a = (u - 0.5) * w,
        b = (0.5 - v) * h
      const n = norm([crease(a - 0.003, b) - crease(a + 0.003, b), 0.006, crease(a, b - 0.003) - crease(a, b + 0.003)])
      return [x + a, crease(a, b), z + b, ...n, u, v]
    })
  }
}
// Footprints follow the newsprint even along a raised fold. The left and
// right sheets have different heel widths; one tread is inside out.
function stain(g: Mesh, hand: number) {
  const r = rand(hand === 1 ? 4657 : 3380)
  const cx = hand * 0.771,
    cz = 0.614
  const angle = hand * 0.314
  function patch(dx: number, dz: number, rx: number, rz: number, mat: Material, detail = 13) {
    g.grid(detail, 3, rx * 2, rz * 2, mat, (u, v) => {
      const a = 2 * PI * u,
        edge = 1 + 0.037 * sin(9 * a + dx * 30) + 0.018 * cos(19 * a)
      const xx = dx + rx * v * cos(a) * edge,
        zz = dz + rz * v * sin(a) * edge
      const x = cx + xx * cos(angle) + zz * sin(angle),
        z = cz + zz * cos(angle) - xx * sin(angle)
      return [x, crease(x - 0.622 * hand, z - 0.766) + 0.00147 + 0.0002 * rz, z, 0, 1, 0, xx, zz]
    })
  }
  patch(0, -0.107, 0.069, 0.064, salt, 43)
  patch(0, 0.076, 0.078, 0.099, salt, 47)
  for (let i = 0; i < 9; i++) {
    const z = -0.149 + i * 0.035
    for (const f of [-1, 1]) patch(0.079 * f, z, 0.0131, 0.0123, salt, 19)
  }
  for (let i = 0; i < 88; i++) {
    const a = r(0, PI * 2),
      rad = r(1.095, 1.721)
    const size = r(0.002, 0.0112)
    patch(rad * 0.113 * sin(a), rad * 0.181 * cos(a), size, size * 0.837, salt)
  }
}
// Coral 08. The very last of a lipstick is still visible down in the cup.
// Teeth left two shallow notches in the rolled edge of the cover.
const brass572 = M(0, [1.06, 0.594, 0.252], 0.141, 0.319, 0.843)
const light572 = M(0, [1.29, 0.946, 0.472], 0.156, 0.232, 0.919)
const lipRed = M(0, [0.519, 0.048, 0.042], 0.36, 0.378, 0.164)
const lipGold = M(0, [0.361, 0.203, 0.072], 0.247, 0.487, 0.657)
const coral = M(0, [0.752, 0.102, 0.061], 0.213, 0.332, 0.03)
function lipstick(g: Mesh) {
  g.cyl(0, 0.0164, 0, 0.017, 0.0328, lipRed, 52, 0.0022)
  g.cyl(0, 0.0026, 0, 0.0177, 0.0039, brass572, 52, 0.0011)
  for (let i = 0; i < 5; i++)
    g.ring(0, 0.0094 + 0.0027 * i, 0, 0.01676, 0.00041, i === 1 || i === 3 ? lipGold : brass572, 56, 6)
  g.cyl(0, 0.03, 0, 0.0181, 0.0061, light572, 56, 0.0012)
  g.cyl(0, 0.0491, 0, 0.0143, 0.035, brass572, 52)
  g.cyl(0, 0.065, 0, 0.0121, 0.004, lipGold, 48)
  g.cyl(0, 0.0669, 0, 0.0102, 0.0011, coral, 52)
  g.ring(0, 0.0665, 0, 0.0113, 0.0012, light572, 60)
  g.ring(0, 0.0673, 0, 0.0081, 0.00109, lipRed, 40)
  g.lathe(
    0,
    0,
    0,
    [
      [0.0001, 0.0669],
      [0.0051, 0.067],
      [0.0073, 0.068],
      [0.0081, 0.06977],
      [0.0087, 0.068],
      [0.0091, 0.0671]
    ],
    coral,
    42,
    2.317
  )
}
function cap(g: Mesh) {
  g.cyl(0, 0.029, 0, 0.019, 0.0365, lipRed, 64, 0.0011)
  g.cyl(0, 0.0463, 0, 0.0193, 0.007, brass572, 64, 0.0013)
  g.cyl(0, 0.0498, 0, 0.016, 0.001, lipRed, 60)
  g.cyl(0, 0.0067, 0, 0.015, 0.0101, lipGold, 60)
  g.ring(0, 0.00071, 0, 0.016, 0.00068, brass572, 58)
  for (let i of [-1, 1])
    g.push(0, 0.0504, i * 0.0038, 0, 0)
      .ring(0, 0, 0, 0.0041, 0.00077, light572, 28, 6)
      .pop()
  g.grid(88, 14, 0.123, 0.012, light572, (u, v) => {
    const a = u * PI * 2,
      q = a - PI
    const l = Math.min((q - 0.266) ** 2, (q + 0.277) ** 2)
    const t = Math.exp(-l * 22) * (1 - v) ** 2
    const r = 0.01936 + 0.0004 * sin(v * PI * 3) - 0.00322 * t
    return [r * sin(a), 0.0119 * v + 0.0039 * t, r * cos(a), sin(a), 0.041 - t * 0.733, cos(a), u, v]
  })
  for (let i = 0; i < 2; i++) g.ring(0, 0.014 + i * 0.0026, 0, 0.019, 0.00052, brass572, 58)
}
const brine572 = M(0, [0.091, 0.076, 0.066], 0.514, 0.13, 0.219, 0.004, 1)
const wet572 = M(0, [0.452, 0.413, 0.362], 0.352, 0.16, 0.141, 0.002, 1)
// The mother is barefoot. Arch, pad of the foot, toes and scattered grains
// leave a very different print from the two metal boots on the same page.
function bare572(g: Mesh) {
  const rng = rand(3912)
  const ellipse = (x: number, z: number, rx: number, rz: number, angle: number, hue: Material = brine572) => {
    const level = 0.00014 + 0.006 * rx
    g.grid(rx > 0.008 ? 23 : 10, 2, rx * 2, rz * 2, hue, (u, v) => {
      const a = u * 2 * PI
      const w = v * (1 + 0.041 * sin(11 * a + 0.98 * z) + 0.072 * cos(7 * a + x))
      const b = rx * cos(a) * w,
        h = rz * sin(a) * w
      return [
        x + b * cos(angle) + h * sin(angle),
        level + 0.00051 * (1 - v),
        z + h * cos(angle) - b * sin(angle),
        0.11 * v * cos(a),
        1,
        0.11 * v * sin(a),
        u,
        v
      ]
    })
  }
  ellipse(-0.003, 0.073, 0.036, 0.046, -0.16)
  ellipse(0.02, 0.019, 0.017, 0.058, 0.183)
  ellipse(0.001, -0.044, 0.048, 0.043, -0.441)
  ellipse(-0.034, -0.104, 0.0168, 0.021, 0.073)
  for (let i = 0; i < 4; i++)
    ellipse(-0.004 + i * 0.018, -0.104 + 0.008 * i, 0.0101 - 0.00091 * i, 0.0162 - i * 0.00161, -0.181)
  for (let i = 0; i < 41; i++) {
    const s = i % 2 ? 1 : -1
    const k = rng(0.001, 0.005)
    ellipse(s * rng(0.033, 0.077), rng(-0.149, 0.142), k, k * rng(1, 1.83), 0, rng() < 0.5 ? brine572 : wet572)
  }
}
function card572(g: Mesh) {
  for (const sign of [-1, 1]) {
    g.push(0, 0.046, 0.019 * sign, sign === 1 ? 0 : PI, -0.391)
    g.box(0, 0, 0, 0.309, 0.098, 0.0019, grey, 0.0004)
    g.print(0, 0, 0.00138, 0.301, 0.095, P.lip572)
    g.pop()
  }
}
export const morningParts = {
  bare572,
  card572,
  lipstick572: lipstick,
  cover572: cap,
  news572: sheet,
  first572: (g: Mesh) => stain(g, -1),
  last572: (g: Mesh) => stain(g, 1)
}
type PaperState = {
  ghostSteps?: { prints: Print[]; t: number }
  flags?: Record<string, boolean>
  lipTime?: number
  unroll572?: number
  mark572?: number
  one572?: number
  two572?: number
}
type Put = (
  id: string,
  m: ReturnType<typeof pose>,
  o: { kind: number; occluder?: [number, number, number, number] }
) => unknown
export function wetPaper(obj: Put, o: PaperState) {
  const f = o.flags
  if (!f?.farEnd14) return
  obj('card572', pose([-1.967, 0.4784, 2.864], 1.152), { kind: 53, occluder: [0, 0.033, 0, 0.047] })
  if (f.visitor572 || typeof o.lipTime === 'number' || o.unroll572 !== undefined) {
    const r = smooth(0.0, 0.693, o.lipTime ?? (f.lip572 ? 2 : -1))
    const a = smooth(0.398, 1.008, o.lipTime ?? (f.lip572 ? 2 : -1))
    const floor = 0.7772,
      height = 0.0398 * sin(r * PI)
    const elevation = f.lip572 ? 1 : (o.unroll572 ?? 1)
    const roll = (1 - smooth(0, 1, elevation)) * 0.282
    const z = 3.749 + roll * 0.326
    obj(
      'lipstick572',
      pose(
        [-0.816 + 0.071 * (1 - r) - 0.061 * roll, floor + 0.01794 * (1 - r) + height, z],
        -0.426 + 0.127 * r,
        0.0,
        (1 - r) * PI * 0.5
      ),
      { kind: 53, occluder: [0, 0.01673, 0, 0.0176] }
    )
    obj(
      'cover572',
      pose(
        [-0.83 + 0.059 * a - 0.036 * roll, floor + 0.01968 * (1 - a) + 0.0271 * sin(a * PI), z + 0.029 + 0.0012 * a],
        0.13 - 0.17 * a,
        0,
        (1 - a) * PI * 0.5
      ),
      { kind: 53, occluder: [0, 0.01618, 0, 0.0191] }
    )
  }
  if (o.ghostSteps) {
    const { t, prints } = o.ghostSteps
    for (const [i, v] of prints.entries()) {
      const age = t - v.at
      if (age <= 0 || age > 24) continue
      const side = i % 2 === 0 ? 1 : -1
      const size = (0.41 + 0.59 * smooth(0, 0.12, age)) * (1 - smooth(16, 24, age))
      const x = v.x + side * 0.091 * cos(v.yaw)
      const z = v.z - side * 0.091 * sin(v.yaw)
      const dx = x - (x < 0 ? -0.622 : 0.622),
        dz = z - 0.766
      const page = Math.abs(dx) < 0.626 && Math.abs(dz) < 0.477
      const h = page ? Math.max(0.025, crease(dx, Math.min(0.404, Math.max(-0.404, dz))) + 0.009) : 0.0043
      obj(
        'bare572',
        pose([x, Math.max(v.h + 0.0031, h) + 0.00036 * i, z], v.yaw - side * 0.087, 0, 0, [size * side, 1, size]),
        { kind: 53 }
      )
    }
  }
  obj('news572', pose([0, 0, 0]), { kind: 53 })
  if (f.fatherHere572 || f.guestHere572 || (o.mark572 ?? 0) >= (o.one572 ?? 100))
    obj('first572', pose([0, 0, 0]), { kind: 53 })
  if (f.guestHere572 || (o.mark572 ?? 0) >= (o.two572 ?? 100)) obj('last572', pose([0, 0, 0]), { kind: 53 })
}

// An insert through the same lens as the room. The playable capsule stays
// beside the desk so skipping speech or restoring never displaces the player.
export function coralInsert(
  world: { lipClose?: number; lipAway?: number },
  x: number,
  y: number,
  z: number,
  yaw: number,
  pitch: number,
  fov: number,
  still: boolean
) {
  const t = world.lipClose
  if (t === undefined) return
  const u = world.lipAway ?? -1
  const hold = still ? (u >= 0 ? 0 : 1) : smooth(0, 1.397, t) * (1 - smooth(0.061, 1.111, u))
  if (hold <= 0) return
  const slide = still ? 0.5 : smooth(1.411, 11.1, t)
  const aim: V3 = [-0.797 + 0.016 * slide, 0.811 - 0.007 * slide, 3.781]
  const eye: V3 = [
    mix(x, -0.724 - 0.079 * slide, hold),
    mix(y, 0.919 - 0.077 * slide, hold),
    mix(z, 3.572 + 0.031 * slide, hold)
  ]
  const [a, b] = lookAt(eye, aim)
  const k = smooth(0, 0.57, hold)
  return { eye, yaw: yaw + angleDiff(a, yaw) * k, pitch: mix(pitch, b, k), lens: mix(fov, 31 + 3 * slide, hold), hold }
}
