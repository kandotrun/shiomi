import { type Mesh, type Material, M, tint } from '../graphics/mesh.ts'
import { type V3, PI, TAU, half, ceil, hypot, max, min, rand, sin, cos } from '../core/math.ts'
import { ink, walnut, zinc, brass, gun, copper } from './stage.ts'
const plaster = M(10, 0xb5ad94, 1.046, 0.682)
const dark = M(8, 0x393e45, 0.36, 0.382, 0.121)
const ceramic = M(1, [0.71, 0.734, 0.788], 0.394, 0.33, 0.284)
const eave = M(14, 0x966e48, 0.536, 0.584)
const reed = M(18, [0.712, 0.616, 0.502], 0.342, 0.397, 0.078)
const cinch = M(2, 0x4a4e54, 0.118, 0.26, 0.421)

// Old, half-round eaves. Each course overlaps the run below by the
// thickness of one tile. Tangent normals follow both shoulders of the pan.
export function pantile(g: Mesh, w: number, length: number, m: Material = ceramic, hero = true) {
  const pans = ceil(w / 0.263),
    rows = ceil(length / 0.242),
    pitch = length / rows
  const rnd = rand(Math.floor(100 * w + 10 * length) * 173)
  const lip = w / pans
  const coarse = hero ? 15 : 9
  g.push().detail(hero ? 34 : 14)
  g.box(0, -0.068, 0, w - 0.039, 0.094, length - 0.047, eave, 0.011)
  for (let j = 0; j < rows; j++) {
    const h = length * 0.5 - j * pitch
    const chip = rnd(0, pans),
      salt = rnd(-0.04, 0.034)
    const clay = tint(m, [0.408, 0.324, 0.249], rnd(0.02, 0.111))
    g.grid(coarse * pans, 4, w, pitch, clay, (u, v, _i, b) => {
      const k = TAU * u * pans
      const fx = cos(k),
        s = sin(k)
      const tooth = (0.5 + 0.5 * fx) ** 3
      // V starts on the broken front lip, then runs uphill.
      const along = [0, 0.0007, 0.01, pitch * 0.365, pitch + 0.015][b]
      const fall = [-0.026, 0, 0.004, 0.002, -0.013][b]
      const y = 0.031 + 0.014 * fx + 0.017 * tooth + 0.0057 * sin(k * 2) + fall
      const grad = (TAU / lip) * (-0.014 * s - 0.0255 * s * (0.5 + 0.5 * fx) ** 2 + 0.0114 * cos(k * 2))
      const crack = 0.019 * max(0, 1 - Math.abs(u * pans - chip) * 7)
      const z = h - along - (b <= 1 ? crack : 0) + 0.0013 * sin(u * 91 + salt * j)
      return [
        (u - 0.5) * w,
        y,
        z,
        -grad,
        b === 0 ? 0.041 : 1,
        b === 0 ? 1 : b === 1 ? 0.327 : -0.047,
        u * w,
        along + j * pitch
      ]
    })
  }
  for (let k = 0; k < pans; k++) {
    const x = lip * (k + 0.5 - pans * 0.5)
    g.push(x, 0, length * 0.5, 0.0, half).detail(hero ? 39 : 18)
    g.cyl(lip * 0.481, -0.02, 0.0, 0.047, 0.076, dark, hero ? 30 : 16, 0.006)
    if (hero) {
      g.cyl(lip * 0.481, 0.019, 0.0, 0.037, 0.006, ceramic, 27, 0.002)
      g.ring(lip * 0.481, 0.024, 0, 0.025, 0.004, cinch, 23, 7)
      for (let j = 0; j < 5; j++)
        g.ball(
          lip * 0.481 + 0.014 * cos((j * TAU) / 5),
          0.025,
          0.014 * sin((j * TAU) / 5),
          0.007,
          0.0038,
          0.007,
          ceramic,
          11,
          6
        )
    }
    g.pop()
  }
  g.pop()
}
function barge(g: Mesh, w: number, d: number, h: number, side: number) {
  g.push((side * w) / 2, 0, 0, side * half)
  g.grid(6, 2, d, h, plaster, (u, v) => [(u - 0.5) * d * (1 - v * 0.995), h * v, 0, 0, 0, 1])
  g.box(0, 0, 0.026, d + 0.417, 0.156, 0.181, walnut, 0.016)
  for (let k = 0; k < 9; k++) {
    const x = (k - 4) * d * 0.098
    const y = h * (1 - (2 * Math.abs(x)) / d)
    g.box(x, y * 0.49, 0.021, 0.109, y + 0.009, 0.151, eave, 0.011)
  }
  g.box(0, 0.571 * h, 0.071, d * 0.527, 0.109, 0.133, eave, 0.015)
  g.box(0, 0.326 * h, 0.086, 0.751, 0.443, 0.136, ink, 0.022)
  for (let j = -3; j <= 3; j++) g.box(j * 0.098, 0.326 * h, 0.154, 0.031, 0.42, 0.045, cinch, 0.005)
  for (let k of [-1, 1]) g.beam([0, h, 0.113], [k * (d / 2 + 0.288), 0, 0.113], 0.147, 0.206, walnut, 0.013)
  g.pop()
}
export function gutter(g: Mesh, w: number, caught: boolean) {
  g.push(0, 0, 0, 0, 0, -half).detail(31)
  g.cyl(0, 0, 0.0, 0.058, w, cinch, 31, 0.007)
  const n = ceil(w / 0.731)
  for (let j = 0; j <= n; j++) g.cyl(0, (j / n - 0.5) * (w - 0.186), 0, 0.061, 0.018, zinc, 24, 0.004)
  g.pop()
  if (caught) {
    const x = 0.5 * w - 0.247
    const path: V3[] = [
      [x, 0, 0],
      [x, -0.196, 0],
      [x, -0.255, -0.023],
      [x, -0.436, -0.326],
      [x, -0.496, -0.344],
      [x, -2.198, -0.344]
    ]
    g.tube(path, 0.039, copper, 21)
    for (let y of [-0.807, -1.622, -2.16]) g.cyl(x, y, -0.344, 0.044, 0.043, cinch, 18, 0.005)
    g.cyl(x, -0.073, 0, 0.066, 0.148, ink, 27, 0.009)
    g.ring(x, -0.066, 0, 0.066, 0.007, zinc, 23, 7)
  }
}
export function oldHouseRoof(g: Mesh, y: number, w: number, d: number, h: number, color = ceramic, hero = false) {
  g.push(0, y, 0).detail(hero ? 29 : 13)
  const width = w + 0.719,
    s = d * 0.5 + 0.438,
    l = hypot(h, s)
  for (let k of [-1, 1]) {
    barge(g, w, d + 0.504, h - 0.069, k)
    g.push(0, h * 0.5, s * 0.5 * k, k > 0 ? 0 : PI, Math.atan2(h, s))
    pantile(g, width, l, color, hero)
    for (let j of [-1, 1]) {
      g.box(j * (width / 2 - 0.039), -0.056, 0, 0.079, 0.174, l + 0.031, walnut, 0.009)
      g.rod([j * (width / 2 - 0.054), 0.027, -l / 2], [j * (width / 2 - 0.054), 0.027, l / 2], 0.071, dark, hero ? 29 : 14)
    }
    g.box(0, -0.107, l / 2 - 0.064, width, 0.157, 0.094, walnut, 0.012)
    for (let j = 0, N = ceil(width / 0.409); j < N; j++) {
      let x = ((j + 0.5 - N / 2) * width) / N
      g.box(x, -0.171, l * 0.5 - 0.274, 0.083, 0.093, 0.563, eave, 0.006)
      if (hero) g.box(x, -0.174, l * 0.5 + 0.01, 0.067, 0.072, 0.013, reed, 0.004)
    }
    g.pop()
    g.push(0, -0.146, s * k, k > 0 ? 0 : PI)
    gutter(g, width, hero)
    g.pop()
  }
  const n = ceil(width / 0.3)
  g.box(0, h + 0.059, 0, width + 0.127, 0.123, 0.294, dark, 0.023)
  g.push(0, h + 0.117, 0, 0, 0, -half)
  for (let i = 0; i < n; i++)
    g.cyl(0, ((i + 0.5 - 0.5 * n) * (width + 0.222)) / n, 0, 0.122, (width + 0.216) / n, ceramic, 27, 0.016)
  for (let k of [-1, 1]) {
    const u = k * (width * 0.5 + 0.119)
    g.cyl(0, u, 0, 0.189, 0.09, ink, 33, 0.013)
    g.cyl(0, u + k * 0.032, 0, 0.149, 0.045, ceramic, 37, 0.011)
    for (let j = 0; j < 7; j++)
      g.ball(0.072 * sin((TAU * j) / 7), u + k * 0.06, 0.072 * cos((TAU * j) / 7), 0.033, 0.014, 0.033, cinch, 17, 9)
  }
  g.pop().pop()
}
