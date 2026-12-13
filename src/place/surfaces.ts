import {tread} from './finishing.ts'
import { M, type Material, type Mesh } from '../graphics/mesh.ts'
import { PI, TAU, sin, cos, max, min, abs, ceil, clamp, rand, X } from '../core/math.ts'

const scale = M(4, [0.773, 0.923, 0.952], 0.32, 0.44, 0.62)
const head = M(3, [1.18, 1.16, 1.14], 0.5, 0.329, 0.721)
const tar = M(8, 0x342d26, 0.746, 0.57)
const rim = M(1, 0xb59e7b, 0.41, 0.556, 0.613)

// Countersunk head in its individual ferrule. No coplanar faces across the boards.
function fastener(g: Mesh, x: number, y: number, z: number, a: number, r = 0.016) {
  g.push(x, y, z, a).detail(6)
  g.disc(0, 0.0003, 0, r * 1.59, tar, 12)
  g.cyl(0, 0.0002, 0, r * 1.287, 0.0029, scale, 14, 0.00049, 2)
  g.cyl(0, 0.0028, 0, r, 0.0038, head, 12, 0.0008, 2)
  g.box(0, 0.0048, 0, r * 1.45, 0.0003, r * 0.216, tar)
  g.pop()
}

// The longitudinal grain continues over a curled edge. Use the physical
// surface slope for normals, even on a worn board with a torn-out piece.
export function boarding(g: Mesh, w: number, d: number, seed = 83, count = ceil(d / 0.211)) {
  const rng = rand(seed),
    pitch = d / count,
    half = w * 0.5 - 0.021
  g.push().detail(8)
  g.box(0, -0.057, 0, w, 0.038, d, tar, 0.004, 1)
  for (let j = 0; j < count; j++) {
    const z = (d - pitch) * 0.5 - j * pitch
    const halfWidth = pitch * 0.5 - rng(0.0026, 0.0047)
    const bow = rng(-0.0024, 0.0023),
      phase = rng(0, TAU),
      u0 = rng(0, 3),
      v0 = rng(0, 2)
    const high = rng(0.0006, 0.0034),
      split = rng(-half * 0.86, half * 0.86),
      nick = rng(0.021, 0.113)
    const aged = rng(0.83, 1.18)
    const mat =
      j % 6 === 2
        ? M(13, [0.931 * aged, 1.013 * aged, 1.057 * aged], 1.712, 0.386, 0.07, 0, 18)
        : M(14, [1.62 * aged, 1.903 * aged, 2.167 * aged], 1.296, 0.391, 0.041, 0, 18)
    const R = 0.0051
    function height(x: number, t: number) {
      return high + bow * (1 - (x / half) ** 2) + 0.00098 * sin(phase + x * 4.731 + t * 1.47) - t * t * 0.00073
    }
    g.push().detail(19)
    const edge = 0.38 * rng(-1, 1)
    const tooth = sin(phase) > 0 ? 1 : -1
    g.grid(52, 14, w, pitch, mat, (u, v, i, k) => {
      const side = k < 7 ? -1 : 1
      const foot = max(0, (abs(k - 7) - 2) / 5)
      const angle = min(1, foot / 0.8) * PI * 0.5
      const x = (u * 2 - 1) * half
      const chip = clamp(1 - abs(x - split) / nick) * (side === tooth ? 1 : 0.05) * (0.019 + 0.009 * sin(i * 5.97))
      const run = halfWidth - 0.0014 * sin(phase + x * 15.73 + edge) - 0.022 * clamp((abs(x) - half + 0.018) * 51)
      const cross = foot > 0 ? side * (run - R + R * sin(angle) - chip * foot) : (k - 7) * 0.5 * (run - R)
      const t = cross / halfWidth
      const y = height(x, t) - R * (1 - cos(angle)) - (foot >= 1 ? 0.039 : 0) - chip * foot * 0.77
      const nx = (2 * bow * x) / (half * half) - 0.00463 * cos(phase + x * 4.731 + t * 1.47)
      const nz = 0.013 * cos(phase + x * 4.731 + t * 1.47) - 0.016 * t
      const ty = cos(angle)
      const uv = mat.id === 13 ? [cross + u0, x + v0] : [x + u0, cross + v0]
      return [x, y, z - cross, nx * ty, ty, -side * sin(angle) + nz * ty, uv[0], uv[1]]
    })
    g.pop()
    for (const x of [-half + 0.184, -half * 0.31, half * 0.39, half - 0.178]) {
      const t = rng(-0.271, 0.34)
      fastener(g, x, height(x, t), z - t * halfWidth, phase + x, 0.0116)
    }
  }
  g.pop()
}

const gridIron = M(3, [1.078, 1.021, 0.961], 0.441, 0.41, 0.47, 0, 18)
const shadow = M(0, 0x141311, 1, 0.793, 0.225)
export function sluice(g: Mesh, x: number, z: number, len: number, width = 0.184) {
  g.push(x, 0.0003, z).detail(11)
  g.box(0, -0.008, 0, len, 0.012, width, shadow)
  const N = ceil(len / 0.044)
  for (let j = 0; j < N; j++) g.box(((j + 0.5) / N - 0.5) * len, -0.003, 0, 0.019, 0.014, width, gridIron, 0.0027)
  for (const k of [-1, 1]) {
    g.box(0, 0.0011, width * k * 0.5, len + 0.034, 0.009, 0.026, scale, 0.0024)
    g.box((len + 0.015) * k * 0.5, 0.0008, 0, 0.027, 0.009, width, head, 0.0027)
  }
  g.box(0, -0.001, 0, len, 0.011, 0.011, rim, 0.002)
  g.pop()
}

// Asphalt is crowned to shed rain to either edge. Coarse damage is modelled
// in metres. The material handles aggregate, water films and fine cracks.
export function quay(g: Mesh, w: number, d: number, m: Material, seed = 470) {
  const rng = rand(seed),
    half = w * 0.5 - 0.073,
    end = d * 0.5 - 0.016
  const dx = 2 * ceil(half / 0.035),
    dz = 2 * ceil(end / 0.035)
  const shift = rng(0, TAU)
  const voids = Array.from(
    { length: 18 },
    () => [rng(-half, half), rng(-end, end), rng(0.027, 0.126), rng(0.51, 1.63)] as const
  )
  function relief(x: number, z: number) {
    const e = min(half - abs(x), end - abs(z))
    let h = 0.0016 * sin(x * 5.132 + shift) * sin(z * 3.168) + 0.00104 * sin(x * 16.71 - 3.1 * z + shift)
    h += 0.0032 * (1 - (x / half) ** 2)
    for (const [a, b, r, j] of voids) {
      const u = abs(x - a),
        v = abs(z - b)
      if (u > r || v > r * j) continue
      const m = clamp(1 - (u * u + (v * v) / (j * j)) / (r * r))
      h -= 0.009 * m * m
    }
    return h - 0.022 * (1 - clamp(e / 0.044)) ** 2
  }
  g.push().detail(29)
  g.grid(dx, dz, w, d, { ...m, fx: 18 }, (u, v) => {
    const x = (2 * u - 1) * half,
      z = (1 - 2 * v) * end
    const h = relief(x, z),
      nx = relief(x - 0.018, z) - relief(x + 0.018, z),
      nz = relief(x, z - 0.018) - relief(x, z + 0.018)
    return [x, h, z, nx, 0.036, nz, x + shift + z * 0.084, -z + shift + x * 0.095]
  })
  for (const k of [-1, 1]) {
    g.box(k * (half - 0.011), -0.006, 0, 0.034, 0.019, end * 2, gridIron, 0.0045)
    for (let j = -1; j <= 1; j++) {
      g.box(k * (half - 0.101), 0.0019, j * end * 0.611, 0.06, 0.004, end * 0.333, rim, 0.002)
    }
  }
  if (d > 2.88) sluice(g, 0, -end + 0.68, w * 0.64)
  g.pop()
}

// A formed lip catches the light and leaves a dark joint around the plate.
export function panelFloor(g: Mesh, w: number, d: number, m: Material) {
  const nx = ceil(w / 1.19),
    nz = ceil(d / 1.38)
  const dx = w / nx,
    dz = d / nz
  g.push().detail(13)
  for (let ix = 0; ix < nx; ix++)
    for (let iz = 0; iz < nz; iz++) {
      const x = (ix - (nx - 1) * 0.5) * dx,
        z = (iz - (nz - 1) * 0.5) * dz
      g.push(x, 0, z)
      g.tier(1,h=>h.box(0, -0.016, 0, dx - 0.007, 0.033, dz - 0.008, { ...m, fx: 18 }, 0.006, 1))
      g.tier(6,h=>tread(h,dx-.007,dz-.008,ix*3+iz))
      g.box(0, -0.004, dz * 0.5 - 0.032, dx - 0.008, 0.014, 0.047, scale, 0.003)
      for (const k of [-1, 1]) fastener(g, (dx * 0.5 - 0.089) * k, 0.003, dz * 0.5 - 0.032, k * iz, 0.012)
      g.pop()
    }
  g.pop()
}
