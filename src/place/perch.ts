// One rockfish waits outside the night watch window. The bend is evaluated
// in body coordinates in the vertex stage, including the rays of every fin.
import { M, type Mesh, type Material, lamp, tint } from '../graphics/mesh.ts'
import { type V3, PI, TAU, half, rand, cos, sin, smooth, max, min, mix, cross, norm, sub, clamp } from '../core/math.ts'
const body = M(-1, 0xc4d3bf, 1, 0.243, 0.312, 0.017, 59)
const shell = M(-1, 0x887851, 1, 0.342, 0.313, 0.031, 60)
const rose = M(-1, 0x754d3f, 1, 0.248, 0.133, 0.034, 60)
const gill = M(-1, 0x2a211a, 1, 0.221, 0.173, 0.014, 60)
const iris = M(-1, 0xdbae45, 1, 0.311, 0.446, 0.087)
const ring = M(-1, 0x5e4c26, 1, 0.152, 0.571, 0.014)
const black = M(-1, 0x060e0c, 1, 0.139, 0.081)
const rim = M(-1, 0xd8d8af, 1, 0.265, 0.364, 0.087, 60)
const web = M(-1, 0x564933, 1, 0.283, 0.216, 0.046, 60)
const porter = M(-1, 0x726140, 1, 0.329, 0.218, 0.069, 61)
const darkFin = M(-1, 0x352f23, 1, 0.238, 0.126, 0.046, 61)
const fray = M(-1, 0xb2a275, 1, 0.317, 0.316, 0.046, 61)
type Sheet = (u: number, v: number) => V3
function net(g: Mesh, nx: number, ny: number, m: Material, point: Sheet) {
  const h = 0.00013
  g.grid(nx, ny, 0.218, 0.291, m, (u, v) => {
    const p = point(u, v)
    const du = sub(point(u + h, v), point(u - h, v)),
      dv = sub(point(u, v + h), point(u, v - h))
    return [...p, ...norm(cross(du, dv)), u, v]
  })
}
function shape(t: number) {
  const u = clamp(t)
  const top = 0.0457 * Math.pow(max(0, sin(PI * Math.pow(u, 0.799))), 0.739)
  const bottom = 0.0359 * Math.pow(max(0, sin(PI * Math.pow(u, 0.748))), 0.813)
  const tail = 0.0106 * smooth(0.84, 0.998, u)
  const breadth = 0.0275 * Math.pow(max(0, sin(PI * Math.pow(u, 0.698))), 0.617) + tail * 0.418
  return {
    x: -0.139 + 0.276 * t,
    y: 0.0067 * smooth(0, 0.317, u) - 0.0098 + 0.0046 * smooth(0.672, 0.863, u),
    top: top * (1 - 0.37 * smooth(0.62, 0.979, u)) + 0.0038 * smooth(0, 0.1, u) * (1 - smooth(0.11, 0.207, u)) + tail,
    bottom: bottom * (1 + 0.119 * smooth(0.176, 0.453, u) - 0.487 * smooth(0.347, 0.816, u)) + tail,
    width: breadth
  }
}
const scales: Sheet = (u, v) => {
  const { x, y, top, bottom, width } = shape(u),
    d = v * TAU
  return [x, y + cos(d) * (cos(d) > 0 ? top : bottom), -sin(d) * width]
}
function ray(g: Mesh, line: (t: number) => V3, r: number, m: Material, n = 18) {
  g.tube(
    Array.from({ length: n + 1 }, (_, i) => line(i / n)),
    r,
    m,
    9
  )
}
function fin(g: Mesh, line: Sheet, count: number, m = web, spine = shell, r = 0.000571) {
  net(g, count * 6, 18, m, line)
  for (let i = 0; i <= count; i++) {
    const a = i / count
    ray(g, (t) => line(a, t), r * (1 - 0.49 * a), spine, 14)
    if (i < count) ray(g, (t) => line(a + (0.04 + 0.316 * t) / count, 0.34 + 0.66 * t), r * 0.302, spine, 12)
  }
}
export function kelpBass14(g: Mesh) {
  const rng = rand(2114)
  net(g, 173, 118, body, scales)
  // Rayed anal and dorsal fans. The spines interrupt the fin membrane.
  for (let [from, to, count, height] of [
    [0.217, 0.623, 12, 0.0268],
    [0.595, 0.834, 17, 0.0197],
    [0.547, 0.819, 12, -0.018]
  ]) {
    fin(
      g,
      (u, v) => {
        const t = mix(from, to, u)
        const q = shape(t)
        const crest = (0.41 + 0.59 * Math.pow(max(0, sin(PI * clamp(u))), 0.472)) * (0.951 + 0.049 * cos(u * count * TAU))
        return [
          q.x + v * (0.009 + 0.021 * smooth(0.173, 1, u)),
          q.y + (height > 0 ? q.top - 0.002 : 0.002 - q.bottom) + height * v * crest,
          0.003 * v * sin(u * 4.38) + 0.00041 * sin(TAU * u * count)
        ]
      },
      count
    )
  }
  fin(
    g,
    (u, v) => {
      let h = 2 * u - 1
      return [
        0.124 + v * (0.0394 + 0.0164 * h * h - 0.0058 * Math.pow(h, 12) + 0.00046 * cos(u * 17 * TAU)),
        0.001 + h * (0.008 + 0.028 * v),
        0.005 * cos(u * PI) * v * v
      ]
    },
    17,
    web,
    shell,
    0.000528
  )
  for (let s of [-1, 1]) {
    // Pelvic fin tucked behind the operculum.
    fin(
      g,
      (u, v) => [-0.048 + v * (0.034 + 0.014 * u), -0.029 - v * (0.023 - 0.011 * u), s * (0.01 + 0.016 * v * u)],
      7,
      darkFin,
      porter,
      0.000347
    )
    fin(
      g,
      (u, v) => [
        -0.045 + 0.008 * u + v * (0.033 + 0.016 * u) * (0.87 + 0.13 * sin(PI * u)),
        0.003 - 0.017 * u + 0.004 * v - 0.022 * u * v,
        s * (0.021 + 0.01 * u + 0.031 * v * sin(0.22 + u * 2.418))
      ],
      12,
      porter,
      fray,
      0.000496
    )
    // Operculum follows the changing radius of the head. The rear edge
    // overhangs a recessed slit. The chin closes again under the lip.
    function sideAt(u: number, a: number, d: number): V3 {
      const q = shape(u)
      return [q.x, q.y + (a < 0 ? q.bottom : q.top) * sin(a), s * (q.width * cos(a) + d)]
    }
    const raker = (v: number) => 0.24 + 0.041 * sin(v * 3.76) - 0.043 * max(0, 1 - v * 3) + 0.0008 * cos(38 * v)
    const arc = (v: number) => -1.16 + 2.09 * v
    net(g, 38, 66, M(-1, 0x847551, 1, 0.291, 0.32, 0.038, 62), (u, v) =>
      sideAt(raker(v) * 0.525 + 0.475 * u * raker(v), arc(v), -0.0015 + 0.00534 * u * sin(v * PI))
    )
    ray(g, (t) => sideAt(raker(t) + 0.005, arc(t), 0.00168 * sin(t * PI)), 0.00073, gill)
    ray(g, (t) => sideAt(raker(t), arc(t), 0.003128 * sin(t * PI)), 0.000717, shell)
    ray(g, (t) => sideAt(raker(t) - 0.021, arc(t) - 0.14, 0.003267 * sin(t * PI)), 0.000516, ring)
    ray(g, (t) => sideAt(raker(t) - 0.023, arc(t) - 0.145, 0.00327 * sin(t * PI)), 0.000329, rim)
    for (let i = 0; i < 105; i++) {
      const t = rng(0, 1)
      const p = sideAt(raker(t) - rng(0.001, 0.068), arc(t), 0.00335 * sin(t * PI))
      g.ball(...p, 0.00089, 0.00057, 0.000416, i % 5 ? gill : rim, 12, 8)
    }
    const mouth = (t: number, h: number) =>
      sideAt(
        0.003 + 0.128 * t,
        0.027 - 0.893 * t + 0.382 * t * t - 0.053 * sin(PI * 2 * t) + h,
        0.00048 - 0.00278 * smooth(0.546, 1, t)
      )
    ray(g, (t) => mouth(t, 0), 0.00078, gill)
    ray(g, (t) => mouth(t, 0.1), 0.00141, shell)
    ray(g, (t) => mouth(t, -0.115), 0.00182, rose)
    // Annular iris, darker limbus and a deep, wet pupil.
    g.push(-0.109, 0.00488, s * 0.0177, s > 0 ? -0.301 : PI + 0.301, 0, 0, 0.705)
    g.ball(0, 0, 0, 0.0149, 0.0148, 0.00582, ring, 75, 32)
    g.ball(0, 0, 0.00271, 0.01283, 0.01233, 0.00511, iris, 76, 39)
    for (let i = 0; i < 121; i++) {
      const a = (TAU * i) / 121,
        rr = rng(0.0063, 0.0087)
      ray(
        g,
        (t) => {
          const r = rr + (0.0119 - rr) * t
          return [cos(a) * r, sin(a) * r, 0.00283 + 0.00515 * Math.sqrt(1 - (r / 0.0127) ** 2)]
        },
        rng(0.000071, 0.000196),
        i % 5 ? ring : rim,
        7
      )
    }
    g.ball(-0.00088, -0.00049, 0.00632, 0.00824, 0.00807, 0.00312, black, 93, 48)
    g.ball(-0.0037, 0.00309, 0.00895, 0.00134, 0.00158, 0.00073, lamp(0xcaf6ff, 1.763), 31, 18)
    g.ball(-0.00058, 0.00452, 0.00889, 0.00046, 0.000411, 0.00014, lamp(0x8ad3e2, 0.93), 19, 12)
    g.pop()
    g.ball(-0.12519, 0.00023, s * 0.012, 0.00149, 0.000884, 0.0011, gill, 28, 18)
  }
  g.ball(-0.1368, -0.00684, 0, 0.00456, 0.00179, 0.0074, shell, 54, 23)
  g.ball(-0.1379, -0.00998, 0, 0.00429, 0.00243, 0.0076, rose, 54, 24)
}
export function oneFish14(t: number) {
  const linger = t - 26
  const arc = smooth(31.442, 34.871, t),
    escape = smooth(33.319, 38.144, t)
  const p: V3 = [
    -3.208 + 0.263 * smooth(-4, 2.117, linger) - 1.758 * escape,
    1.71 + 0.043 * sin(1.191 * linger) + 0.557 * escape,
    1.273 + 0.191 * smooth(-2, 5, linger) + 0.824 * escape
  ]
  return {
    room: 'ocean',
    mesh: 'window14',
    p,
    yaw: half + 0.354 + 0.087 * sin(1.247 * linger) - 2.013 * arc,
    pitch: 0.056 * sin(1.621 * linger) - 0.17 * arc,
    roll: -0.084 * sin(2.181 * linger) - 0.327 * escape,
    size: 1.15
  }
}
