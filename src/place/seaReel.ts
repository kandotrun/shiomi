import { type Stage, ink, gun, zinc, chrome, brass, rubber, red, ivory, cream, fire } from './stage.ts'
import { type Mesh, type Material, M, lamp } from '../graphics/mesh.ts'
import { type V3, TAU, sin, cos, sqrt, rand } from '../core/math.ts'
import { spools } from '../graphics/lineSea.ts'
import { P } from './type.ts'
const blackCable = M(8, 0x232629, 0.472, 0.297, 0.061)
const wetRim = M(3, [0.691, 0.722, 0.781], 0.482, 0.247, 0.735)
const sealer = M(1, 0x30291d, 0.479, 0.321, 0.193)
const planks = M(14, [1.642, 1.285, 0.937], 0.903, 0.392, 0.06)
const back: V3 = [0, 0, -1]
const R = 1.278

// Sawn boards trimmed together on a circular saw. The vertical curvature
// belongs to the drum, while the grain belongs to each individual plank.
function flange(g: Mesh, tint: Material, hot: boolean, seed: number) {
  const roll = rand(seed)
  g.push().detail(13)
  g.cyl(0, -0.083, 0, R, 0.103, wetRim, 99, 0.014)
  g.cyl(0, -0.043, 0, R - 0.017, 0.054, sealer, 99, 0.002)
  const w = 2 * (R - 0.028)
  const sheets = 13
  const step = w / sheets
  for (let i = 0; i < sheets; i++) {
    const c = roll(0.812, 1.147),
      m = M(planks.id, [1.837 * c, 1.43 * c, 0.997 * c], 1.299, 0.343, 0.12)
    const x0 = -w / 2 + i * step + 0.002
    const v0 = roll(0.5, 1.78),
      u0 = roll(0.09, 2.23)
    const y = roll(-0.003, 0)
    const lower = i === 0 || i === sheets - 1 ? 26 : 8
    g.grid(lower, 5, step, w, m, (u, v, _k, j) => {
      const lip = j === 0 || j === 5 ? 0.004 : j === 1 || j === 4 ? 0.0015 : 0
      const x = x0 + u * (step - 0.004),
        length = sqrt(w * w * 0.25 - x * x)
      const z = j < 3 ? length - 0.004 + lip : -length + 0.004 - lip
      const end = j < 3 ? 1 : -1
      const nx = x / (w * 0.5),
        nz = (end * length) / (w * 0.5)
      const a = j === 0 || j === 5 ? 1.541 : j === 1 || j === 4 ? 0.61 : 0
      return [
        x,
        y - (j === 0 || j === 5 ? 0.023 : j === 1 || j === 4 ? 0.003 : 0),
        z,
        sin(a) * nx,
        cos(a),
        sin(a) * nz,
        u0 + u * step,
        v0 + z
      ]
    })
    for (const side of [-1, 1]) {
      const x = x0 + 0.5 * step - 0.002,
        z = side * (sqrt(w * w * 0.25 - x * x) - 0.087)
      g.cyl(x, y + 0.0001, z, 0.0104, 0.004, gun, 9)
      g.cyl(x, y + 0.002, z, 0.0063, 0.0027, zinc, 7)
    }
  }
  g.ring(0, -0.039, 0, R - 0.008, 0.031, tint, 95, 13)
  g.ring(0, -0.124, 0, R - 0.001, 0.0165, gun, 103, 10)
  for (let i = 0; i < 6; i++) {
    const a = ((i + 0.5) * TAU) / 6
    g.push(0, 0, 0, a)
    g.ring(0, -0.005, 0, R - 0.116, 0.011, tint, 87, 6, 0.731, -0.365)
    g.box(0, -0.057, R + 0.001, 0.117, 0.091, 0.031, tint, 0.006)
    g.cyl(0, 0.006, 0.817, 0.061, 0.021, ink, 27, 0.004)
    g.cyl(0, 0.016, 0.817, 0.053, 0.012, wetRim, 29, 0.003)
    g.cyl(0, 0.024, 0.817, 0.036, 0.029, gun, 6, 0.002)
    g.cyl(0, 0.042, 0.817, 0.018, 0.012, zinc, 16, 0.001)
    g.pop()
  }
  // The core is closed by a riveted hub instead of an invisible walkable hole.
  g.cyl(0, 0.004, 0, 0.433, 0.034, gun, 79, 0.008)
  g.cyl(0, 0.021, 0, 0.419, 0.014, tint, 82, 0.005)
  g.ring(0, 0.028, 0, 0.364, 0.003, chrome, 74, 6)
  g.cyl(0, 0.034, 0, 0.243, 0.022, wetRim, 66, 0.007)
  g.cyl(0, 0.046, 0, 0.216, 0.012, ink, 65, 0.005)
  g.cyl(0, 0.054, 0, 0.177, 0.011, sealer, 50, 0.005)
  g.ring(0, 0.059, 0, 0.169, 0.013, brass, 61, 10)
  for (let i = 0; i < 9; i++) {
    const a = (TAU * i) / 9
    const x = sin(a) * 0.3,
      z = cos(a) * 0.3
    g.cyl(x, 0.03, z, 0.024, 0.014, zinc, 13, 0.002)
    g.cyl(x, 0.039, z, 0.019, 0.016, gun, 6, 0.002)
  }
  if (hot) {
    const on = tint === red
    const light = lamp(on ? 0xff3c13 : 0xc6edff, 2.564)
    for (let i = 0; i < 15; i++) {
      const a = (TAU * i) / 15
      g.push(0, 0, 0, a)
      g.box(0, -0.099, R + 0.002, 0.158, 0.049, 0.039, ink, 0.016)
      g.box(0, -0.099, R + 0.019, 0.139, 0.039, 0.016, light, 0.007)
      g.pop()
    }
    g.box(0, 0.002, -0.623, 0.538, 0.027, 0.21, gun, 0.008)
    g.print(0, 0.0165, -0.623, 0.527, 0.196, on ? P.red46 : P.sea46, [-1, 0, 0], [0, 0, 1], 0.221)
  } else {
    g.cyl(0, 0.058, 0, 0.11, 0.01, blackCable, 47, 0.002)
    g.cyl(0, 0.064, 0, 0.082, 0.014, gun, 28, 0.002)
  }
  g.pop()
}
function drum(g: Mesh, tint: Material, hot = true, seed = 561) {
  flange(g, tint, hot, seed)
  g.push().detail(7)
  g.cyl(0, -0.721, 0, 0.951, 1.159, blackCable, 82, 0.012)
  // A single descending helix shadows itself between neighbouring turns.
  for (let i = 0; i < 14; i++) g.ring(0, -0.181 - i * 0.0812, 0, 0.968, 0.0416, blackCable, 78, 9)
  for (const k of [-1, 1]) {
    g.push(0, 0, 0, k * 0.718)
    g.box(0, -0.704, 1.008, 0.062, 1.167, 0.013, wetRim, 0.006)
    g.box(0, -0.423, 1.017, 0.088, 0.134, 0.014, brass, 0.004)
    g.pop()
  }
  g.cyl(0, -1.337, 0, R, 0.123, tint, 85, 0.013)
  g.ring(0, -1.297, 0, R - 0.001, 0.014, gun, 87, 8)
  g.cyl(0, -1.431, 0, 0.524, 0.123, gun, 44, 0.024)
  g.pop()
}
function press(g: Mesh, m: Material) {
  g.cyl(0, 0, 0, 0.121, 0.043, gun, 36, 0.009)
  g.cyl(0, 0.026, 0, 0.108, 0.032, brass, 35, 0.009)
  g.cyl(0, 0.056, 0, 0.086, 0.056, rubber, 32, 0.007)
  g.cyl(0, 0.091, 0, 0.096, 0.072, m, 41, 0.027)
  g.ring(0, 0.092, 0, 0.096, 0.003, ivory, 42)
}
export const choirParts = {
  switchRed46: (g: Mesh) => press(g, red),
  switchIce46: (g: Mesh) => press(g, cream),
  redWinding46: (g: Mesh) => drum(g, red, true, 173),
  whiteWinding46: (g: Mesh) => drum(g, cream, true, 393)
}
function landing(g: Stage) {
  const z = R - 0.018
  const n = 11,
    step = (2 * z) / n
  // Overlapping horizontal strips keep the toe contact error below 5 cm
  // along the course axis and don't leave an invisible square over water.
  for (let i = 0; i < n; i++) {
    const centre = (i - (n - 1) / 2) * step
    const depth = 2 * sqrt(z * z - centre * centre)
    g.floor(centre, 0, step + 0.002, depth, 0, 'wood')
    g.block(centre, 0, step, depth, 0.134, -0.136, 'climb')
  }
}
export function cableRoute(g: Stage) {
  for (const [i, [x, y, z, test]] of spools.entries()) {
    const live = test === 'linked'
    g.pin('wind' + i + 'at46', x, y + 0.064, z)
    if (test) {
      g.phase(test + '|lock46', live ? 'redWinding46' : 'whiteWinding46', [x, y, z], 0, landing, [0, -3.13, 0])
    } else {
      g.push(x, y, z)
      landing(g)
      g.push(0, 0, 0, (i - 1) * 0.597)
      if (!g.layoutOnly) drum(g, fire, false, 3491 - i * 51)
      g.pop()
      g.pop()
    }
  }
}
