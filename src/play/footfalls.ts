// The movie remembers the hook. The pump room remembers only contacts
// with its floor. No gaze, key events or frame-by-frame input are stored.
import { abs, sin, cos, hypot, clamp, smooth, round, type V3 } from '../core/math.ts'

type Plate = { x: number; z: number; w: number; d: number; y: number }
type Contact = [xMm: number, yMm: number, zMm: number, headingMrad: number, atMs: number, side: number]
export type Sole = { elapsed: number; moved: number; n: number; prints: Contact[] }
export const openingSteps = (): Sole => ({ elapsed: 0, moved: 0.235, n: 0, prints: [] })
type Walker = { x: number; z: number; yaw: number }
const mm = (n: number) => round(n * 1000)
const asMetres = (n: number) => n * 0.001
const sideSign = (n: number) => (n % 2 === 0 ? -1 : 1)
function place(p: Walker, plate: Plate, heading: number, reach: number) {
  // Never stamp a tread over the side of a catwalk. Short treads sit
  // entirely on one step even at the foot of the emergency stairs.
  const c = cos(heading),
    s = sin(heading)
  const w = abs(c) * 0.099 + abs(s) * 0.145,
    d = abs(s) * 0.099 + abs(c) * 0.145
  if (plate.w < w || plate.d < d) return
  const x = plate.x + clamp(p.x - plate.x + reach * c, w - plate.w, plate.w - w)
  const z = plate.z + clamp(p.z - plate.z - reach * s, d - plate.d, plate.d - d)
  return [mm(x), mm(plate.y), mm(z)] as V3
}
export function leaveStep(
  a: Sole,
  p: Walker,
  floor: Plate | undefined,
  dt: number,
  distance: number,
  run: boolean,
  land: boolean
) {
  // A long stop at a menu or a failed jump cannot hold the next scene
  // hostage. Close gaps longer than a slow breath, keep the running rhythm.
  const list = a.prints,
    prev = list.at(-1)
  a.elapsed = Math.min((prev ? prev[4] * 0.001 : 0) + 1.871, a.elapsed + dt)
  if (!floor) return
  const stride = run ? 0.777 : 0.609
  a.moved += distance
  if (!land && a.moved < stride) return
  a.moved = land ? 0 : a.moved % stride
  const foot = sideSign(a.n),
    heading = p.yaw - 0.072 * foot
  const q = place(p, floor, heading, 0.108 * foot)
  if (!q || (prev && hypot(prev[0] - q[0], prev[2] - q[2]) < 148)) return
  // Bound local saves even when someone spends an evening pacing. Prefer
  // the first crossing and the most recent steps at the telephone.
  if (list.length >= 184) list.splice(127, 1)
  a.n++
  list.push([...q, mm(Math.atan2(sin(heading), cos(heading))), mm(a.elapsed), foot])
}
type Trace = { room: 'shaft'; mesh: string; p: V3; yaw: number; size: V3; flags: { noShadow: true; noMirror: true } }
const flags = { noShadow: true, noMirror: true } as const
export function onSteel(a: Sole | undefined, at: number, eye: Walker) {
  const decals: Trace[] = []
  if (!a?.prints?.length) return decals
  for (const [x, h, z, angle, t, side] of a.prints) {
    const age = at - t * 0.001
    if (age < 0) break
    const dx = asMetres(x) - eye.x,
      dz = asMetres(z) - eye.z
    if (dx * dx + dz * dz > 117 || age > 17.41) continue
    const yaw = asMetres(angle)
    const wet = (0.343 + 0.657 * smooth(0, 0.146, age)) * (1 - smooth(13.1, 17.41, age))
    const length = (0.843 + 0.057 * sin(t)) * wet
    decals.push({
      room: 'shaft',
      mesh: 'crust' + (side > 0 ? 1 : 0),
      p: [asMetres(x), asMetres(h) + 0.0065, asMetres(z)],
      yaw,
      size: [0.934 * wet, 1, length],
      flags
    })
  }
  return decals
}
export function stepsBetween(a: Sole | undefined, lo: number, hi: number, ear: Walker) {
  if (!a?.prints?.length) return null
  let last
  for (const [x, h, z, , t, side] of a.prints) {
    if (t > hi * 1000) break
    if (t > lo * 1000) last = { x: asMetres(x), y: asMetres(h), z: asMetres(z), side }
  }
  if (!last) return null
  const dx = last.x - ear.x,
    dz = last.z - ear.z,
    d = hypot(dx, dz)
  if (d > 19.5) return null
  const pan = (dx * cos(ear.yaw) - dz * sin(ear.yaw)) / Math.max(0.51, d)
  return { pan: clamp(pan * 0.848, -0.97, 0.97), volume: 0.922 / (1 + 0.046 * d * d), right: last.side > 0 }
}
