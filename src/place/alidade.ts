import { M, type Mesh, lamp } from '../graphics/mesh.ts'
import { pose, type mat4, X, type V3, half, PI, TAU, cos, sin, rand } from '../core/math.ts'
import {
  type Stage,
  ink,
  gun,
  rubber,
  bark,
  enamel,
  copper,
  brass,
  chrome,
  red,
  fuse,
  walnut,
  cream,
  paper
} from './stage.ts'
import { P } from './type.ts'
import { pivot, bank, stepAngle, buoySites } from '../play/bearing.ts'
const back: V3 = [0, 0, -1]
const brassFace = M(1, [1.51, 1.04, 0.491], 1.9, 0.217, 0.76)
const housing = M(2, [0.296, 0.592, 0.577], 1.926, 0.24, 0.415)
const oxblood = M(1, 0x672821, 2, 0.34, 0.25)
const seaGreen = M(1, 0x0c4f41, 2, 0.34, 0.25)
const die = M(2, [1.96, 1.51, 0.91], 1, 0.211, 0.18)
const surface = 0.047
export function alidadeTable(g: Stage) {
  const rng = rand(48128)
  g.push().detail(90).box(0, -0.054, 1, 1.759, 0.105, 1.673, bark, 0.022).pop()
  g.box(0.0, 0.011, 1, 0.696, 0.026, 0.632, walnut, 0.018)
  g.box(0, 0.022, 1, 0.683, 0.021, 0.614, brass, 0.009)
  g.box(0, 0.029, 1, 0.674, 0.021, 0.607, housing, 0.011)
  g.box(0, 0.038, 1, 0.526, 0.013, 0.526, die, 0.004)
  g.print(0, 0.045, 1, 0.512, 0.512, P.navigable, X, back)
  for (let side of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      g.push(0, 0, 1, i * half)
      g.box(0, 0.049, 0.273 * side, 0.556, 0.022, 0.025, brassFace, 0.004)
      g.box(0, 0.056, 0.265 * side, 0.549, 0.009, 0.0043, chrome, 0.001)
      for (let j = -4; j <= 4; j++) {
        g.push(0.061 * j, 0.06, 0.276 * side, rng(0, 5))
        g.cyl(0, 0.0008, 0, 0.0033, 0.0024, gun, 19, 0.0009)
        g.box(0, 0.0021, 0, 0.0049, 0.00027, 0.00086, ink, 0.00014)
        g.pop()
      }
      g.pop()
    }
    for (let k of [-1, 1]) {
      g.push(0.315 * side, 0.041, 1 + 0.202 * k, k * PI * 0.18)
      g.box(0, 0, 0, 0.047, 0.01, 0.069, housing, 0.007)
      for (let s of [-1, 1]) {
        g.cyl(0.014 * s, 0.005, 0.022, 0.0037, 0.0031, chrome, 18, 0.00061)
        g.cyl(0.014 * s, 0.005, -0.022, 0.0037, 0.0031, chrome, 18, 0.00061)
      }
      g.cyl(0, 0.006, 0, 0.021, 0.016, copper, 43, 0.002)
      g.ring(0, 0.013, 0, 0.017, 0.00198, rubber, 53)
      g.cyl(0, 0.018, 0, 0.013, 0.013, brassFace, 43, 0.003)
      g.pop()
    }
    g.cyl(side * pivot, 0.047, 1 + bank, 0.036, 0.011, brassFace, 68, 0.002)
    g.cyl(side * pivot, 0.056, 1 + bank, 0.029, 0.01, side < 0 ? oxblood : seaGreen, 51, 0.0012)
    for (let i = -2; i <= 2; i++) {
      g.box(0.308 * side, 0.045, 1 + i * 0.012, 0.026, 0.017, 0.008, ink, 0.003)
      g.box(0.308 * side, 0.051, 1 + i * 0.012, 0.027, 0.009, 0.004, brass, 0.002)
    }
  }
  g.light(-0.202, 0.403, 0.711, 0xffddb8, 0.159, 0.143)
  g.light(0.224, 0.34, 1.21, 0xb5dee3, 0.102, 0.124)
}
function thread(g: Mesh, red: boolean) {
  const m = red ? oxblood : seaGreen
  g.cyl(0, 0.007, 0, 0.021, 0.017, gun, 44, 0.0014)
  g.cyl(0, 0.017, 0, 0.017, 0.016, m, 44, 0.002)
  for (let j = 0; j < 37; j++) {
    g.push(0, 0, 0, (TAU * j) / 37)
    g.box(0, 0.018, 0.017, 0.0012, 0.011, 0.0016, brassFace, 0.00023)
    g.pop()
  }
  g.cyl(0, 0.024, 0, 0.012, 0.005, brassFace, 44, 0.001)
  g.ring(0, 0.026, 0, 0.009, 0.00087, copper, 37)
  g.box(0, 0.0266, -0.004, 0.0019, 0.0007, 0.01, ink, 0.00028)
  g.box(0, 0, -0.027, 0.01, 0.004, 0.044, m, 0.001)
  g.rod([0, 0, -0.044], [0, 0, -0.413], 0.00152, m, 11)
  g.rod([0, 0.00136, -0.044], [0, 0.00136, -0.413], 0.00071, lamp(red ? 0xff3518 : 0x009d81, 1.27), 9)
  g.rod([0, 0, -0.036], [0, 0, -0.068], 0.00266, brassFace, 13)
  g.ring(0, 0, -0.418, 0.007, 0.00171, m, 39, 9)
  g.cyl(0, 0, -0.409, 0.003, 0.004, brassFace, 21)
  g.box(0, 0.003, -0.031, 0.0025, 0.0012, 0.028, cream, 0.00023)
}
export const bearingParts = {
  watchCord: (g: Mesh) => thread(g, true),
  clinicCord: (g: Mesh) => thread(g, false),
  brassTarget: (g: Mesh) => {
    g.ring(0, 0.002, 0, 0.0167, 0.0026, brassFace, 61, 11)
    g.ring(0, 0.003, 0, 0.0149, 0.0017, lamp(0xff9326, 1.517), 51, 9)
    g.box(0.019, 0.003, 0, 0.011, 0.003, 0.005, brass, 0.001)
    g.ball(0.023, 0.004, 0, 0.004, 0.0046, 0.004, red, 19)
  }
}
export function bearingMotion(
  g: Stage,
  obj: (n: string, m: mat4) => void,
  opt: { macro?: { values?: number[]; real?: number[] } }
) {
  if (g.id !== 'sighting') return
  const m = opt.macro || {},
    values = m.values || [6, 1, -1]
  for (let i = 0; i < 2; i++) {
    const k = i ? 1 : -1
    obj(i ? 'clinicCord' : 'watchCord', pose([k * pivot, surface + 0.017 + i * 0.009, 1 + bank], k * stepAngle(values[i])))
  }
  const j = m.real?.[2] ?? values[2]
  if (j >= 0) {
    const [x, z] = buoySites[j].p
    obj('brassTarget', pose([x, surface + 0.001, 1 + z], 0.176))
  }
}
