// Father brought the girls' borrowed shirt back to the washing pole.
// The same contour drives the cut, the ribbing and the darn on the neck.
import { type Mesh, type Material, M, lamp } from '../graphics/mesh.ts'
import {
  type V3,
  PI,
  TAU,
  half,
  sin,
  cos,
  sqrt,
  smooth,
  mix,
  min,
  max,
  clamp,
  abs,
  norm,
  cross,
  sub,
  rand
} from '../core/math.ts'
import {
  type Stage,
  gun,
  coal,
  rubber,
  chrome,
  brass,
  ivory,
  marine,
  cream,
  wood,
  bark,
  zinc,
  cloth,
  red
} from './stage.ts'
import { clothesPin } from './console03.ts'
const denim = M(17, [0.241, 0.621, 1.275], 0.171, 0.858),
  indigo = M(17, [0.061, 0.155, 0.427], 0.169, 0.855),
  edge = M(17, [0.811, 1.133, 1.633], 0.177, 0.788),
  ochre = M(17, 0xffc244, 0.228, 0.793),
  cotton = M(18, 0xffecd2, 0.189, 0.793)
const bone = M(7, 0xfff4c9, 0.133, 0.411),
  sky = M(7, 0x195884, 0.143, 0.312),
  marigold = M(7, 0xffb312, 0.157, 0.336)
type Cut = (u: number, v: number) => V3
function garment(g: Mesh, m: Material, w: number, h: number, n: number, k: number, f: Cut, side = 1) {
  const d = 0.00037
  g.grid(n, k, w, h, m, (x, y) => {
    const u = side > 0 ? x : 1 - x
    const a = sub(f(min(u + d, 1), y), f(max(u - d, 0), y))
    const b = sub(f(u, min(y + d, 1)), f(u, max(y - d, 0)))
    const normal = norm(side > 0 ? cross(a, b) : cross(b, a))
    return [...f(u, y), ...normal, u * w, y * h]
  })
}
const path = (count: number, f: (t: number) => V3) => Array.from({ length: count + 1 }, (_, i) => f(i / count))
const welt = (g: Mesh, f: (t: number) => V3, r: number, m: Material, n = 62) => g.tube(path(n, f), r, m, 7)
function neckline(t: number) {
  const x = t - 0.453
  const u = clamp(x < 0 ? (-x - 0.016) / 0.323 : (x - 0.016) / 0.369)
  return Math.pow(max(0, sin(PI * u)), 0.669)
}
function bodice(d: number): Cut {
  return (u, v) => {
    // Both of the neck openings taper to a single pinched point.
    const lower = 1 - v,
      opening = neckline(u),
      sag = (u < 0.453 ? 0.093 : 0.132) * opening
    const s = 2 * u - 1,
      lift = smooth(0.438, 0.962, v)
    const x =
      s * (0.214 + 0.025 * lift + 0.017 * lower * lower) +
      0.0061 * sin(19.46 * v + 0.49) * lower * lower +
      0.0076 * sin(v * 7.673 + 1.76 * s) * lower
    const top = -0.019 - 0.011 * sin(PI * u) - sag * (d > 0 ? 1 : 0.342)
    const hem = -0.638 + 0.013 * cos(s * 4.42 + 0.752) + 0.0052 * sin(s * 10.55) - 0.0052 * s
    const y = mix(hem, top, v) + 0.0056 * sin(19.62 * u + 7.33 * v) * sin(v * PI)
    const rip =
      sin(29.61 * u + 2.871 * v + 3.52 * d + sin(5.27 * v + 0.577) * 1.137) +
      0.571 * sin(56.42 * u - 5.17 * v + 0.436 * d + 1.266 * cos(6.44 * u + 4.397 * v))
    const pull = sin((abs(s) - 0.053) * 41.128 - 10.24 * v + sin(v * 7.83) * 1.55) * 0.0051 * lift
    const loose =
      0.0137 * sin(4.75 * u + 4.21 * v) * lower +
      0.013 * sin(8 * u - 4.81 * v) * sin(v * PI) +
      0.022 * lower * lower +
      0.008 * s
    const width = (0.065 + 0.025 * sin(5.38 * v) + 0.014 * lower) * Math.pow(max(0, sin(PI * u)), 0.37)
    const neck = mix(width, 0.005 + sag * 0.46, smooth(0.752, 1, v))
    return [x, y, loose + d * neck + (pull + 0.011 * rip) * smooth(0.0, 0.147, 1 - abs(s)) * (1 - 0.82 * lift)]
  }
}
function sleeve(g: Mesh, k: number) {
  const cuff: Cut = (u, t) => {
    const a = TAU * u
    const f = cos(a),
      l = sin(a),
      top = 1 - t
    const width = 0.093 + 0.011 * t
    const x = k * (0.197 + 0.174 * t + f * (0.023 + t * 0.024) + 0.008 * sin(9.7 * t) * top)
    const y = -0.116 - 0.147 * t + width * f - 0.009 * sin(14.77 * t + 3.98) * t - 0.004 * sin(7.23 * a) * t
    const z =
      (0.066 + 0.018 * top + 0.008 * cos(a * 5 + 1.94 * t) + 0.005 * cos(7 * a - 4 * t)) * l +
      0.021 * sin(5.67 * t) +
      0.017 * t
    return [x, y, z]
  }
  const shell = (a: number, b: number, m: Material, n: number) =>
    garment(g, m, 0.484, 0.214 * (b - a), 64, n, (u, t) => cuff(u, mix(a, b, t)), k)
  shell(0.001, 0.806, denim, 30)
  shell(0.806, 0.836, edge, 2)
  shell(0.836, 0.928, indigo, 5)
  shell(0.928, 0.954, edge, 2)
  shell(0.954, 1, denim, 3)
  welt(g, (t) => cuff(t, 1), 0.0026, indigo)
  welt(g, (t) => cuff(t, 0.806), 0.0013, edge)
}
export function pair00(g: Mesh) {
  g.push().detail(88)
  for (const d of [1, -1]) {
    const f = bodice(d)
    garment(g, denim, 0.472, 0.619, 124, 74, f, d)
    welt(g, (t) => f(t, 0), 0.0028, indigo, 94)
    welt(g, (t) => f(t, 0.013), 0.0012, edge, 96)
    welt(g, (t) => f(t, 1), 0.0091, indigo, 140)
    welt(g, (t) => f(t, 0.988), 0.0029, edge, 143)
    welt(g, (t) => f(t, 0.978), 0.0022, indigo, 145)
    for (const j of [0, 1]) welt(g, (t) => f(j, t * 0.829), 0.00189, indigo)
  }
  for (const k of [1, -1]) sleeve(g, k)
  const face = bodice(1)
  // Seven loops that alternate from front to back, followed by a reverse
  // stitch and the loose thread the player notices in close-up.
  const cx = face(0.453, 1)[0]
  for (let i = 0; i < 8; i++) {
    const x = cx + (i - 3.3) * 0.0046
    const reverse = i === 7 ? -0.011 : 0.0026
    welt(
      g,
      (t) => [x + t * reverse, -0.039 + 0.0163 * cos(TAU * t) + t * 0.0012, 0.0206 * sin(TAU * t) - 0.002],
      0.00138,
      cotton,
      31
    )
  }
  welt(
    g,
    (t) => [
      cx + 0.016 + 0.038 * sin(5.341 * t) * t,
      -0.036 - 0.103 * t + 0.0023 * sin(t * 18),
      0.019 + 0.049 * sin(t * 1.36) + 0.007 * sin(t * 12)
    ],
    0.00091,
    cotton
  )
  welt(
    g,
    (t) => [cx + 0.016 + 0.031 * sin(2.57 * t) * t, -0.036 - 0.061 * t, 0.019 + 0.026 * sin(t * 1.32)],
    0.00073,
    cotton
  )
  // The little evening ferry from the summer athletic meet, embroidered
  // on one side. Keep the outline attached to the fold under it.
  function patch(t: number, q: number): V3 {
    const u = 0.682 + 0.183 * t
    const target = -0.298 + 0.081 * q + 0.004 * t
    let v = 0.583
    for (let n = 0; n < 4; n++) v += (target - face(u, v)[1]) / 0.568
    const [x, y, z] = face(u, v)
    return [x, y, z + 0.002]
  }
  garment(g, indigo, 0.083, 0.076, 31, 9, (t, q) => patch((t - 0.5) * (0.67 + 0.33 * q) + 0.5, 0.149 * q + 0.104))
  garment(g, cotton, 0.054, 0.021, 19, 5, (t, q) => patch(0.123 + 0.581 * t, 0.253 + 0.231 * q))
  garment(g, ochre, 0.019, 0.021, 6, 5, (t, q) => patch(0.214 + 0.114 * t, 0.484 + 0.237 * q))
  for (let i = 0; i < 3; i++)
    garment(g, denim, 0.008, 0.007, 4, 3, (t, q) => {
      const p = patch(0.173 + i * 0.187 + 0.107 * t, 0.326 + 0.094 * q)
      p[2] += 0.0013
      return p
    })
  for (let i = 0; i < 2; i++) welt(g, (t) => patch(t, 0.041 + 0.021 * sin(t * 20) - i * 0.093), 0.00178, edge, 46)
  g.pop()
}
const wind = (m: Material): Material => ({ ...m, fx: 52 })
const muslin = wind(M(17, 0xf3efdd, 0.206, 0.914)),
  redBand = wind(M(17, 0xbb4636, 0.242, 0.817)),
  navyBand = wind(M(17, 0x465690, 0.319, 0.837))
const mend = wind(M(17, 0xfc7f38, 0.2, 0.893))
const lip = 1.839
function drying(g: Stage, x: number, y: number, z: number, w: number, h: number, phase: number, ribbon: Material) {
  g.push(x, y, z)
  const towel: Cut = (u, t) => {
    const a = 1 - t,
      s = u - 0.5
    return [
      s * w + 0.021 * a * sin(phase + t * 6.653),
      -a * h - 0.027 * sin(PI * u) * t * t + 0.0132 * sin(u * 8.95 + phase) * a * a,
      (0.037 * sin(u * PI * 5.71 + phase + 1.52 * t) + 0.013 * sin(u * PI * 11.14 + phase - t * 1.964)) *
        (0.155 + 0.845 * a) +
        a * (0.021 * cos(u * 5 + t * 8) + 0.034)
    ]
  }
  let base = 0
  for (const [end, m] of [
    [0.015, ribbon],
    [0.087, muslin],
    [0.104, ribbon],
    [0.133, muslin],
    [0.145, ribbon],
    [0.838, muslin],
    [0.853, ribbon],
    [0.893, muslin],
    [1, muslin]
  ] as const) {
    const a = base
    garment(g, m, w, h * (end - a), 42, max(2, Math.ceil((end - a) * 32)), (u, t) => towel(u, mix(a, end, t)))
    base = end
  }
  welt(g, (t) => towel(t, 0), 0.004, ribbon, 44)
  for (const edge of [0, 1]) welt(g, (t) => towel(edge, t), 0.0024, muslin, 23)
  g.pop()
}
function left(g: Stage, n: number) {
  const x = 0.576 + 0.148 * n,
    y = 1.511 - 0.041 * sin(n * 0.51),
    z = 0.067
  const h = 0.251 + 0.036 * sin(2.7 * n)
  g.rod([x, y - 0.015, 0.004], [x, y + 0.011, z + 0.019], 0.004, gun, 12)
  g.ball(x, y + 0.011, z + 0.019, 0.007, 0.007, 0.006, zinc, 12, 8)
  g.push(x, y, z, 0, 0, -0.059 + 0.052 * sin(4 * n))
  const f: Cut = (u, t) => {
    const a = TAU * u,
      b = 1 - t,
      leg = smooth(0.049, 0.31, t)
    const w = 0.037 + 0.012 * (1 - leg) + 0.008 * smooth(0.78, 1, t)
    const toe = (0.976 + 0.026 * sin(9 * a + 1.688 * t)) * sqrt(1 - smooth(0.858, 1, b) ** 2)
    return [
      -0.054 * (1 - leg) + cos(a) * w * toe + 0.006 * sin(9 * t),
      -h * b - 0.0052 * cos(a) * leg,
      0.023 * sin(a) * toe + 0.005 * sin(6.31 * t)
    ]
  }
  let start = 0
  for (const [end, m] of [
    [0.115, navyBand],
    [0.796, muslin],
    [0.832, navyBand],
    [0.879, muslin],
    [0.905, redBand],
    [1, muslin]
  ] as const) {
    const a = start
    garment(g, m, 0.211, h * (end - a), 32, max(3, Math.ceil((end - a) * 32)), (u, t) => f(u, mix(a, end, t)), -1)
    start = end
  }
  welt(g, (t) => f(t, 1), 0.0027, muslin, 29)
  for (let j = 0; j < 4; j++)
    welt(g, (t) => f(0.302 + 0.151 * t, 0.084 + j * 0.018 + (j === 3 ? -0.031 * t : 0.016 * t)), 0.00141, mend, 7)
  g.pop()
}
// Keep hand-sewn cotton completely still until Mio frees her hand.
// Motion thereafter takes place about the two pegs, not the centroid.
export function afterWind(t: number, elapsed: number) {
  if (elapsed <= 0) return 0
  const gust = smooth(0, 0.631, elapsed) * (0.098 + 0.079 * sin(t * 1.976) + 0.037 * cos(t * 3.727))
  return gust + 0.416 * sin(5.141 * elapsed) * Math.exp(-2.068 * elapsed)
}
function peg(g: Mesh, x: number, y: number, z: number, d: number, m: Material) {
  g.push(x, y + 0.031, z, half, 0, half + d * 0.118)
  clothesPin(g, 0, -0.016, 0, 0, 1.224, m)
  g.pop()
}
function rack(g: Stage) {
  g.push(-2.12, 0, 0, half).detail(52)
  g.block(0, 0, 3.649, 0.582, 1.952)
  for (const d of [1, -1]) {
    const x = d * 1.745
    g.box(x, 0.093, 0, 0.236, 0.193, 0.738, zinc, 0.038)
    g.cyl(x, 1.008, 0, 0.03, 1.897, marine, 28, 0.005)
    g.cyl(x, 1.525, 0, 0.022, 0.971, gun, 22, 0.002)
    for (const k of [-1, 1]) {
      g.rod([x, 0.204, k * 0.261], [x, 0.742, 0], 0.014, marine, 16)
      g.cyl(x, 0.197, k * 0.27, 0.021, 0.031, coal, 12, 0.004)
    }
    for (const y of [0.213, 0.723, 1.439, 1.854, 1.972]) {
      g.cyl(x, y, 0, 0.037, 0.039, ivory, 24, 0.006)
      g.rod([x, y, 0.026], [x, y, 0.052], 0.009, brass)
    }
    for (let i = 0; i < 6; i++) g.ring(x, lip - 0.042 + i * 0.009, 0, 0.04, 0.004, rubber, 20, 6)
  }
  g.rod([-1.908, lip, 0], [1.908, lip, 0], 0.0161, chrome, 24)
  for (const d of [1, -1]) g.rod([1.869 * d, lip, 0], [1.923 * d, lip, 0], 0.021, d === 1 ? sky : marigold, 21)
  g.box(1.109, 1.472, 0, 1.266, 0.129, 0.052, bark, 0.009)
  for (const x of [0.517, 1.695]) {
    g.rod([x, 1.472, 0.018], [x, lip, -0.035], 0.011, gun)
    g.rod([x, lip, -0.026], [x, lip, 0.025], 0.012, gun)
    g.rod([x, 1.472, 0.018], [x, 1.472, 0.033], 0.009, brass)
  }
  for (let i = 0; i < 7; i++) left(g, i)
  for (const [x, w, h, n, m] of [
    [-1.313, 0.555, 0.919, 2.11, redBand],
    [-0.734, 0.456, 0.787, 1.34, navyBand]
  ] as const) {
    drying(g, x, lip, 0, w, h, n, m)
    for (const d of [1, -1]) peg(g, x + d * w * 0.472, lip, 0, d, bone)
  }
  g.actor('tee00', 'tee00', 0, lip - 0.009, 0.019)
  for (const d of [-1, 1]) peg(g, d * 0.222, lip - 0.011, 0.01, d, d === 1 ? marigold : sky)
  g.pin('collar00', -0.031, lip - 0.1, 0.104)
  g.pin('cuffs00', 0.397, lip - 0.223, 0.116)
  g.pin('leftHand00', -0.268, lip - 0.354, 0.084)
  g.item('shirt00', 0, 1.517, 0.125, 0.382, 2.336)
  g.item('hook00', 1.129, 1.307, 0.096, 0.251, 2.35)
  const cable: V3[] = [
    [-1.746, 0.041, -0.127],
    [-1.77, 1.822, -0.037],
    [-1.726, 1.857, -0.02]
  ]
  for (let i = 0; i <= 8; i++) cable.push([-1.73 + i * 0.274, lip - 0.021 * sin((i * PI) / 8), -0.029])
  cable.push([0.484, lip, -0.051], [0.493, 2.129, 0.389], [0.419, 2.184, 0.468], [0.411, 2.057, 0.476])
  g.tube(cable, 0.0062, rubber, 8)
  g.rod([0.495, lip, -0.051], [0.486, 2.12, 0.386], 0.012, chrome, 17)
  g.rod([0.486, 2.12, 0.386], [0.41, 2.145, 0.469], 0.013, chrome, 17)
  g.push(0.411, 2.021, 0.476, 0, -0.116, 0.253)
  g.cyl(0, 0.037, 0, 0.039, 0.078, rubber, 29, 0.003)
  for (let i = 0; i < 4; i++) g.ring(0, i * 0.011, 0, 0.038, 0.0047, coal, 31, 8)
  g.cyl(0, -0.006, 0, 0.041, 0.019, brass, 29, 0.003)
  g.ball(0, -0.065, 0, 0.044, 0.066, 0.044, lamp(0xffdf93, 4.5), 36, 23)
  for (let i = 0; i < 8; i++) {
    const a = (TAU * i) / 8
    welt(
      g,
      (t) => {
        const r = 0.041 + 0.022 * sin(PI * t) - 0.038 * t ** 6
        return [r * cos(a), -0.008 - t * 0.142, r * sin(a)]
      },
      0.0024,
      gun,
      14
    )
  }
  g.ring(0, -0.103, 0, 0.057, 0.0029, gun, 29, 6)
  g.light(-0.056, -0.095, 0, 0xffe4c2, 1.311, 0.165)
  g.glow(0, -0.069, 0, 0xffc474, 0.254, 0.17)
  g.pop()
  g.shaft([0.426, 1.969, 0.471], [0.31, 0.066, 0.138], 0.054, 0.713, 0xffc783, 0.031)
  g.pop()
}
function condenser(g: Stage) {
  g.push(2.945, 0, -0.261, -half)
  g.block(0, 0, 1.481, 0.605, 0.926)
  for (const x of [-0.462, 0.462]) {
    g.box(x, 0.058, 0, 0.107, 0.116, 0.557, gun, 0.018)
    g.box(x, 0.08, 0, 0.113, 0.057, 0.589, rubber, 0.009)
  }
  g.box(0, 0.477, 0, 1.336, 0.734, 0.468, cream, 0.039)
  g.box(0, 0.831, 0, 1.364, 0.059, 0.487, ivory, 0.023)
  g.box(0.421, 0.439, 0.241, 0.018, 0.675, 0.019, gun, 0.004)
  g.box(-0.222, 0.481, 0.239, 0.826, 0.656, 0.02, coal, 0.017)
  g.push(-0.222, 0.481, 0.253, 0, half)
  for (let i = 0; i < 5; i++) {
    g.push(0, 0, 0, (TAU * i) / 5)
    g.ball(0.135, 0, 0, 0.152, 0.017, 0.064, rubber, 19, 9)
    g.pop()
  }
  for (let i = 0; i < 11; i++) g.ring(0, 0.041, 0, 0.071 + 0.0227 * i, 0.0039, zinc, 48, 6)
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12
    g.rod([0, 0.044, 0], [0.3 * sin(a), 0.044, 0.3 * cos(a)], 0.0039, gun, 7)
  }
  g.cyl(0, 0.041, 0, 0.077, 0.043, cream, 36, 0.011)
  g.pop()
  for (let i = 0; i < 8; i++) g.box(0.306, 0.268 + 0.055 * i, 0.24, 0.144, 0.017, 0.026, zinc, 0.005)
  for (const x of [0.476, 0.625]) for (const y of [0.171, 0.776]) g.rod([x, y, 0.224], [x, y, 0.245], 0.008, gun, 12)
  for (const i of [0, 1]) {
    const x = 0.713 + i * 0.079,
      y = 0.318 + i * 0.153
    g.tube(
      [
        [0.618, y, 0],
        [x - 0.047, y, 0],
        [x, y - 0.008, -0.025],
        [x, y - 0.019, -0.213],
        [x, 0.114, -0.552],
        [x, -0.106, -0.573],
        [x, -1.849, -0.573]
      ],
      0.027,
      i ? coal : cloth,
      14
    )
  }
  for (const d of [-1, 1]) {
    g.cyl(d * 2.056, 0.42, -0.262, 0.025, 0.87, gun, 21, 0.005)
    g.cyl(d * 2.056, 0.814, -0.262, 0.029, 0.091, marine, 21, 0.006)
  }
  for (const y of [0.284, 0.805]) welt(g, (t) => [-2.056 + 4.112 * t, y - 0.089 * sin(PI * t), -0.262], 0.0091, gun, 32)
  g.block(0, -0.278, 4.136, 0.081, 0.864)
  g.pop()
}
export function clothesline(g: Stage) {
  rack(g)
  condenser(g)
  g.push(0, -0.814, 0).detail(18)
  g.box(0, -0.197, 0, 6.253, 1.69, 4.338, zinc, 0.058)
  for (let k of [-1, 1]) {
    g.push(0, 0, k * 2.187, k < 0 ? PI : 0)
    for (let i = 0; i < 9; i++) {
      g.box(0, 0.596 - i * 0.09, 0.011, 5.934, 0.087, 0.073, i === 3 ? marine : gun, 0.008)
      g.box(0, 0.56 - i * 0.09, 0.033, 5.936, 0.026, 0.058, zinc, 0.005)
    }
    g.box(k * 3.011, 0.146, 0.027, 0.104, 0.931, 0.085, coal, 0.013)
    g.pop()
  }
  g.pop()
}
