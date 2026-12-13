// A screen is an axis-aligned rectangle strictly inside a solid part of
// a static object. Cull only when the whole expanded tile lies inside the
// cone through all four edges AND strictly behind the rectangle.
import type { V3 } from '../core/math.ts'
import type { Bound } from './refinement.ts'
export type Screen = { axis: 0 | 1 | 2; at: V3; halfA: number; halfB: number }
type Cone = { axis: number; s: number; depth: number; loA: number; hiA: number; loB: number; hiB: number }
export type Occlusion = { eye: V3; planes: Cone[] }
export function projectScreens(eye: V3, items: Screen[]): Occlusion {
  const planes: Cone[] = []
  for (const { axis, at, halfA, halfB } of items) {
    const delta = at[axis] - eye[axis],
      depth = Math.abs(delta)
    if (depth < 0.284 || depth > 20) continue
    const i = (axis + 1) % 3,
      j = (axis + 2) % 3
    const da = at[i] - eye[i],
      db = at[j] - eye[j]
    planes.push({
      axis,
      s: Math.sign(delta),
      depth,
      loA: (da - halfA) / depth,
      hiA: (da + halfA) / depth,
      loB: (db - halfB) / depth,
      hiB: (db + halfB) / depth
    })
  }
  return { eye, planes }
}
export function hidden(box: Bound, gate: Occlusion) {
  const x = box.x - gate.eye[0],
    y = box.y - gate.eye[1],
    z = box.z - gate.eye[2]
  const { r, s, t } = box
  for (const q of gate.planes) {
    const ac = q.axis === 0,
      up = q.axis === 1
    const dv = (ac ? x : up ? y : z) * q.s,
      ev = ac ? r : up ? s : t
    if (dv - ev < q.depth + 0.01) continue
    const a = ac ? y : up ? z : x,
      da = ac ? s : up ? t : r
    if (a - da <= q.loA * dv + Math.abs(q.loA) * ev || a + da >= q.hiA * dv - Math.abs(q.hiA) * ev) continue
    const b = ac ? z : up ? x : y,
      db = ac ? t : up ? r : s
    if (b - db > q.loB * dv + Math.abs(q.loB) * ev && b + db < q.hiB * dv - Math.abs(q.hiB) * ev) return true
  }
  return false
}
