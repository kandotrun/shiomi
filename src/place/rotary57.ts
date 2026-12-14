// Seen from inside the cradle. The ten wells behind the finger plate stay
// still while the brass wheel turns. They must not be a flat spinning decal.
import { type V3, type mat4, PI, TAU, half, cos, sin, atan2, smooth, pose, rand } from '../core/math.ts'
import { M, lamp, type Mesh, type Material } from '../graphics/mesh.ts'
import { type Stage, ink, brass, chrome, copper, bakelite, gun, rust, zinc, rubber } from './stage.ts'
import { P } from './type.ts'
import { receiver } from './objects.js'
const pitch = PI / 6,
  lead = 0.3141,
  dialR = 8.922,
  eyeR = 1.818,
  inner = 6.631,
  outer = 11.323
const hub: V3 = [-1.511, 8.625, 77.841],
  yaw = PI + 0.063,
  tilt = -0.119
const bell = M(1, [0.691, 0.373, 0.205], 1.673, 0.218, 0.78)
const honey = M(3, [2.47, 1.527, 0.766], 1.425, 0.31, 0.716)
const gold = M(1, [2.473, 1.772, 0.994], 1.38, 0.193, 0.665, 0.096)
const deep = M(8, [0.188, 0.213, 0.225], 1.71, 0.285, 0.73)
function trim(g: Mesh, r: number, h: number, t: number, m: Material, n = 192) {
  g.push(0, 0, h, 0, half).ring(0, 0, 0, r, t, m, n, 12).pop()
}
function washer(g: Mesh, x: number, y: number, h: number, r: number, d: number, m: Material) {
  g.push(x, y, h, 0, half)
    .cyl(0, 0, 0, r, d, m, Math.max(24, Math.ceil(16 * r)), Math.min(r * 0.091, d * 0.284), 3)
    .pop()
}
// Parameterise one face by rays from the hole to the four sides of
// the annular sector. The corners are sampled exactly, leaving no T gaps.
function fingerPlate(g: Mesh) {
  const cut = Math.atan2(outer * sin(pitch / 2), outer * cos(pitch / 2) - dialR)
  const cut2 = Math.atan2(inner * sin(pitch / 2), inner * cos(pitch / 2) - dialR)
  const sectors = [-PI, -cut2, -cut, cut, cut2, PI]
  const section = (t: number, k: number): [number, number] => {
    if (k % 2 === 0) return [(k === 2 ? outer : inner) * cos(t), (k === 2 ? outer : inner) * sin(t)]
    const r = inner + t * (outer - inner),
      a = ((k === 1 ? -1 : 1) * pitch) / 2
    return [r * cos(a), r * sin(a)]
  }
  for (let i = 0; i < 10; i++) {
    g.push(0, 0, 0, 0, 0, lead + i * pitch)
    for (let k = 0; k < 5; k++) {
      const span = [24, 24, 48, 24, 24][k]
      for (const sign of [-1, 1]) {
        g.grid(span, 1, eyeR * (sectors[k + 1] - sectors[k]), 0.623, sign > 0 ? honey : bell, (unit, v) => {
          const u = sign > 0 ? 1 - unit : unit,
            a = sectors[k] + u * (sectors[k + 1] - sectors[k])
          if (v === 0) return [dialR + eyeR * cos(a), eyeR * sin(a), sign * 0.197, 0, 0, sign]
          const [x, y] = section(
            k === 0
              ? (-u * pitch) / 2
              : k === 4
                ? ((1 - u) * pitch) / 2
                : k === 2
                  ? (u - 0.5) * pitch
                  : k === 1
                    ? u
                    : 1 - u,
            k
          )
          return [x, y, sign * 0.197, 0, 0, sign]
        })
      }
    }
    g.push(dialR, 0, 0, 0, half)
    g.lathe(
      0,
      0,
      0,
      [
        [eyeR + 0.072, 0.208],
        [eyeR, 0.208],
        [eyeR - 0.055, 0.16],
        [eyeR - 0.081, -0.142],
        [eyeR, -0.197],
        [eyeR + 0.068, -0.197]
      ],
      gold,
      144
    )
    g.ring(0, 0.193, 0, eyeR + 0.038, 0.072, gold, 116, 12)
    g.ring(0, -0.119, 0, eyeR - 0.055, 0.048, bell, 104, 8)
    g.pop()
    g.pop()
  }
  // Solid sector carrying the short end of the stop. Arc faces share
  // the boundary of the last sector, including the trailing half pitch.
  g.grid(96, 1, 2 * pitch * dialR, outer - inner, honey, (u, v) => {
    const r = inner + (outer - inner) * v,
      a = lead + pitch * (11.5 - u * 2)
    return [r * cos(a), r * sin(a), 0.197, 0, 0, 1]
  })
  for (const [r, k] of [
    [outer, 1],
    [inner, -1]
  ]) {
    g.grid(360, 1, TAU * r, 0.401, bell, (u, v) => {
      const a = u * k * TAU
      return [r * cos(a), r * sin(a), 0.197 * (2 * v - 1), cos(a) * k, sin(a) * k, 0]
    })
    trim(g, r, 0.168, 0.108, gold, 238)
    trim(g, r, -0.141, 0.074, bell)
  }
  for (let i = 0; i < 30; i++) {
    const a = lead + pitch * (9.61 + (1.78 * i) / 29)
    g.push(9.224 * cos(a), 9.224 * sin(a), 0.183, 0, 0, a)
    g.box(0, 0, 0, 2.617, 0.071, 0.116, bell, 0.023)
    g.pop()
  }
}
export const dialParts57 = { wheel57: fingerPlate }
export function exchangeWheel(g: Stage) {
  g.push(...hub, yaw, tilt).detail(9)
  washer(g, 0, 0, -1.618, 12.723, 1.338, deep)
  washer(g, 0, 0, -1.067, 12.436, 0.682, bell)
  washer(g, 0, 0, -0.802, 11.984, 0.462, deep)
  for (const r of [12.712, 12.471, 12.196, 11.984, 11.644, 11.522, 6.394, 6.32, 6.19, 5.642])
    trim(g, r, -0.538 - (r > 12.4 ? 0.441 : 0), r === 11.644 ? 0.167 : 0.085, r === 11.644 ? gold : honey)
  washer(g, 0, 0, -0.384, 6.111, 0.416, bell)
  washer(g, 0, 0, -0.154, 5.794, 0.448, deep)
  washer(g, 0, 0, 0.044, 5.629, 0.186, honey)
  g.print(0, 0, 0.269, 11.149, 11.149, P.house57, undefined, undefined, 0.487)
  for (const r of [5.271, 5.578, 5.981]) trim(g, r, 0.257, r === 5.578 ? 0.156 : 0.05, brass)
  for (let j = 0; j < 10; j++) {
    const a = lead + pitch * j
    g.push(dialR * cos(a), dialR * sin(a), 0)
    washer(g, 0, 0, -0.647, 2.086, 0.283, brass)
    const d = (j + 1) % 10
    g.print(
      0,
      0,
      -0.348,
      4.14,
      4.14,
      P[('num57_' + d) as keyof typeof P],
      undefined,
      undefined,
      d === 4 || !d ? 1.121 : 0.398
    )
    trim(g, 1.979, -0.373, 0.071, honey, 84)
    g.pop()
  }
  // Tabs, knurling and evidence of a third-party repair.
  for (let i = 0; i < 96; i++) {
    const a = (i * TAU) / 96
    g.push(12.068 * cos(a), 12.068 * sin(a), -0.643, 0, 0, a)
    if (!(i % 6)) {
      washer(g, 0, 0, 0.022, 0.13, 0.229, i === 18 ? zinc : honey)
      g.box(0, 0, 0.151, 0.183, 0.028, 0.019, ink)
    } else g.box(0, 0, 0.026, 0.314, 0.05, 0.092, brass, 0.011)
    g.pop()
  }
  g.push(0, 0, 0, 0, 0, lead - 1.141)
  g.box(12.416, 0, -0.377, 1.866, 0.735, 1.168, deep, 0.133)
  g.box(11.965, 0, 0.423, 1.017, 0.569, 1.025, chrome, 0.102)
  g.box(9.842, 0.027, 1.02, 5.266, 0.463, 0.268, zinc, 0.09)
  for (const x of [11.802, 12.19]) washer(g, x, 0, 1.168, 0.131, 0.184, rust)
  g.pop()
  g.pop()
  g.pin('ring57', hub[0], hub[1], hub[2] - 0.41)
  g.pin('finger57', hub[0] + 1.628, hub[1] + 8.533, hub[2] - 0.239)
}
// Braided marine phone cord. The centreline is an arc in world space,
// the cable helices are wound around its moving tangent, with tapered ends.
export function cradleCable(g: Mesh, a: V3, b: V3, slack: number, thick = 0.037, turns = 37, m: Material = bakelite) {
  const points: V3[] = []
  const yaw = atan2(b[0] - a[0], b[2] - a[2]),
    ahead = Math.hypot(b[0] - a[0], b[2] - a[2])
  const n = turns * 14
  for (let i = 0; i <= n; i++) {
    const v = i / n,
      k = v * turns * TAU,
      r = thick * 2.454 * smooth(0, 0.065, v) * smooth(0, 0.065, 1 - v)
    const slope = atan2(b[1] - a[1] - 4 * slack * (1 - 2 * v), ahead)
    const t = r * cos(k),
      u = r * sin(k)
    points.push([
      a[0] + (b[0] - a[0]) * v + t * cos(yaw) - u * sin(slope) * sin(yaw),
      a[1] + (b[1] - a[1]) * v - 4 * slack * v * (1 - v) + u * cos(slope),
      a[2] + (b[2] - a[2]) * v - t * sin(yaw) - u * sin(slope) * cos(yaw)
    ])
  }
  g.tube(points, thick, m, 10)
}
export function dialMotion57(
  g: Stage,
  put: (id: string, m: mat4) => void,
  opt: { time: number; flags?: Record<string, boolean> },
  open: number
) {
  if (g.id !== 'lastline') return
  const winding = opt.flags?.zero57 ? -pitch * 4 : -pitch * 2
  const a = opt.flags?.drop57 ? 0 : smooth(0,1,open) * (winding - 0.019 + 0.008 * sin(opt.time * 0.86))
  put('wheel57', pose(hub, yaw, tilt, a))
}
