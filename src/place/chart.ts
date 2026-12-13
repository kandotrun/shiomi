import { M, type Mesh, lamp } from '../graphics/mesh.ts'
import { pose, type mat4, X, type V3, half, PI, cos, sin, rand } from '../core/math.ts'
import { type Stage, ink, gun, rubber, bark, enamel, copper, brass, paper, chrome, red, fuse } from './stage.ts'
import { P } from './type.ts'

const back: V3 = [0, 0, -1]
const lacquer = M(1, 0x274549, 0.97, 0.19, 0.413),
  dark = M(1, 0x181615, 0.89, 0.24, 0.513),
  roll = M(2, 0xe6d4af, 0.63, 0.052, 0.103),
  face = M(1, 0xd2a158, 0.395, 0.107, 0.717)
const row = 0.022
const col = 0.136
const step = 0.748
const mid = 1
const height = 0.052

function strip(g: Mesh, i: number) {
  g.box(0, -0.00183, 0, 0.124, 0.0033, step, roll, 0.00046)
  g.print(0, 0, 0, 0.124, step, [P.responseBell, P.traceTime, P.firstResponse][i], X, back)
}
function knurl(g: Mesh) {
  g.cyl(0, -0.005, 0, 0.0228, 0.031, gun, 52, 0.002)
  g.cyl(0, 0.006, 0, 0.0206, 0.018, face, 50, 0.0012)
  for (let j = 0; j < 32; j++) {
    const a = (j * PI) / 16
    g.push(0, 0, 0, a).box(0, 0.008, 0.0205, 0.00213, 0.012, 0.00143, dark, 0.00039).pop()
  }
  g.cyl(0, 0.015, 0, 0.0164, 0.0032, dark, 44, 0.001)
  g.box(0, 0.0177, 0.011, 0.0024, 0.00137, 0.0093, paper, 0.00038)
  g.cyl(0, 0.017, 0, 0.0054, 0.00197, chrome, 13)
}
function screw(g: Mesh, x: number, y: number, z: number, r: number) {
  g.push(x, y, z, r)
  g.cyl(0, 0, 0, 0.0052, 0.00291, face, 26, 0.0011)
  g.box(0, 0.00152, 0, 0.0082, 0.00047, 0.00157, dark, 0.00022)
  g.pop()
}
export function chart(g: Stage) {
  const rng = rand(19970831)
  g.push().detail(92).box(0, -0.048, mid, 1.515, 0.088, 1.449, bark, 0.027).pop()
  g.box(0, 0.018, mid, 0.608, 0.049, 1.165, ink, 0.018)
  g.box(0, 0.032, mid, 0.593, 0.017, 1.139, lacquer, 0.008)
  // Solid hoods cover the unused paper; only the exposed run can be compared.
  for (let i of [-1, 1]) {
    g.box(0.237 * i, 0.051, mid, 0.065, 0.047, 1.134, lacquer, 0.013)
    g.box(0.279 * i, 0.049, mid, 0.015, 0.033, 1.091, face, 0.004)
    g.box(0.207 * i, 0.046, mid, 0.012, 0.034, 0.43, brass, 0.002)
    for (let j of [-1, 1]) {
      screw(g, 0.28 * i, 0.066, mid + 0.223 * j, rng(0, 4))
      screw(g, 0.237 * i, 0.075, mid + 0.192 * j, rng(0, 5))
      g.cyl(0.234 * i, 0.077, mid + 0.093 * j, 0.0267, 0.0069, dark, 47, 0.002)
    }
  }
  for (let i = -1; i <= 1; i++) {
    g.box(i * col, 0.045, mid, 0.132, 0.008, 1.009, gun, 0.001)
    if (i === 0) {
      g.push(0, height, mid)
      strip(g, 1)
      g.pop()
    }
    for (let j of [-1, 1]) {
      const z = mid + 0.207 * j
      g.push(i * col, 0.0657, z, 0, 0, half)
      g.cyl(0, 0, 0, 0.012, 0.131, dark, 54, 0.0013)
      for (let k of [-1, 1]) {
        g.cyl(0, 0.057 * k, 0, 0.01346, 0.009, brass, 46, 0.0014)
        g.cyl(0, 0.052 * k, 0, 0.01272, 0.0017, copper, 38)
      }
      g.pop()
    }
  }
  for (const s of [-1, 1]) {
    g.box(0, 0.064, mid + s * 0.392, 0.439, 0.045, 0.373, lacquer, 0.0093)
    g.box(0, 0.078, mid + s * 0.216, 0.423, 0.006, 0.0098, face, 0.0021)
    for (let n = -1; n <= 1; n++) {
      g.push(n * col, 0.088, mid + 0.253 * s)
      if (s < 0) {
        g.box(0, 0, 0, 0.127, 0.009, 0.044, face, 0.0037)
        g.print(0, 0.00496, 0, 0.108, 0.028, [P.label52_0, P.label52_1, P.label52_2][n + 1], X, back)
        for (let k of [-1, 1]) screw(g, 0.057 * k, 0.00488, 0, rng(0.01, 7))
      } else {
        g.box(0, -0.004, 0, 0.128, 0.012, 0.049, dark, 0.007)
        g.box(0, 0.001, 0, 0.122, 0.013, 0.037, gun, 0.005)
        g.box(0, 0.009, 0, 0.091, 0.0046, 0.019, ink, 0.003)
        for (let j = -3; j <= 3; j++) g.box(j * 0.011, 0.0128, 0, 0.0033, 0.006, 0.018, copper, 0.0011)
      }
      g.pop()
    }
  }
  // Counterweighted pens, a worn thermosetting resin handle and ink wells.
  for (const k of [-1, 1]) {
    g.push(k * 0.133, 0.06, 1.143, 0.415 * k)
    g.box(0, 0, 0.026, 0.006, 0.004, 0.15, brass, 0.0006)
    g.rod([0, 0.003, -0.049], [0, -0.007, -0.056], 0.0017, red, 13)
    g.cyl(0, 0.001, -0.047, 0.0047, 0.007, dark, 24, 0.001)
    g.cyl(0, 0.013, 0.096, 0.012, 0.026, brass, 24, 0.001)
    g.cyl(0, 0.023, 0.096, 0.007, 0.014, rubber, 26, 0.0021)
    g.pop()
  }
  g.light(-0.127, 0.308, 0.874, 0xffddba, 0.114, [0.21, 0.042, 0.086])
  g.light(0.23, 0.269, 1.139, 0x82c9fa, 0.047, 0.161)
}
function selected(g: Mesh) {
  g.box(0, 0, 0, 0.094, 0.002, 0.007, lamp(0xf7742e, 2.44), 0.00084)
}
export const chartParts = {
  registerLeft: (g: Mesh) => strip(g, 0),
  registerRight: (g: Mesh) => strip(g, 2),
  chartKnurl: knurl,
  answerGauge: selected
}
export function chartMotion(
  g: Stage,
  obj: (tag: string, model: mat4) => void,
  opt: { macro?: { values?: number[]; real?: number[] } }
) {
  if (g.id !== 'chart') return
  const m = opt.macro || {},
    v = m.values || [0, 0, -1]
  for (let i = 0; i < 2; i++) {
    const x = i * 2 - 1
    obj(i ? 'registerRight' : 'registerLeft', pose([x * col, height, mid + row * ((i ? -3 : 2) - v[i])]))
    for (let k of [-1, 1]) obj('chartKnurl', pose([0.234 * x, 0.093, mid + k * 0.093], -v[i] * 0.514))
  }
  const a = m.real?.[2] ?? v[2]
  if (a >= 0) obj('answerGauge', pose([(a * 2 - 1) * col, 0.102, 1.229]))
}
