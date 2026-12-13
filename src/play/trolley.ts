import { clamp, mix, sin, cos, smooth, type V3 } from '../core/math.ts'
import type { Body, Point, LineRide } from './line.ts'

/** Unloaded wire centre line. All distances in metres. A cart and its
 * entire linkage share one arc-length coordinate even during a frame drop.
 * The route runs along local +X. A room joined by phone reverses X and Z.
 */
export interface FreightLine {
  start: V3
  tension: number
  low: number
  initialSlope: number
  length: number
}
export interface Travel {
  u: number
  speed: number
  sway: number
  angular: number
}
export function wire(start: V3, endX: number, endY: number, tension: number): FreightLine {
  const L = endX - start[0]
  const low = 0.5 * L - tension * Math.asinh((endY - start[1]) / (2 * tension * Math.sinh((0.5 * L) / tension)))
  const initialSlope = Math.sinh(-low / tension)
  const length = tension * (Math.sinh((L - low) / tension) - initialSlope)
  return { start, tension, low, initialSlope, length }
}
export const sling = 0.674
export const wheelRadius = 0.119
export const axleHeight = wheelRadius + 0.018
export const freight90 = wire([10.37, 23.444, 27], 52.29, 3.583, 76.25)
export function wirePoint(c: FreightLine, u: number): V3 {
  const { tension: a, low, initialSlope: b, start } = c,
    q = u / a + b
  return [start[0] + low + a * Math.asinh(q), start[1] + a * (Math.hypot(1, q) - Math.hypot(1, b)), start[2]]
}
export function grip(c: FreightLine, u: number, k = 1, sway = 0): V3 {
  const p = wirePoint(c, u)
  p[0] = k * (p[0] + sling * sin(sway))
  p[1] -= sling * cos(sway)
  p[2] *= k
  return p
}
export function travel(m: Body | undefined, id: string, docked: boolean) {
  if (m?.ride?.line.id === id && m.ride.cart) return m.ride.cart
  const loose = m?.released
  if (loose?.id === id) {
    const t = loose.t
    const sway =
      Math.exp(-2.227 * t) * (loose.angle * cos(t * 3.869) + ((loose.speed + 2.227 * loose.angle) / 3.869) * sin(t * 3.869))
    return { u: freight90.length, sway, speed: 0, angular: 0 }
  }
  return { u: m?.delivery === id || docked ? freight90.length : 0, sway: 0, speed: 0, angular: 0 }
}
// Cart brakes progressively with a dashpot in the arrival section.
// The hanging yoke swings forward under braking. Use true arc speed for
// both rolling friction and wheel spin, projected speed at detachment.
export function rideCart(p: Point, m: Body, r: LineRide, line: FreightLine, c: Travel, dt: number) {
  const k = r.side
  const grade = c.u / line.tension + line.initialSlope
  const level = 1 / Math.hypot(1, grade)
  const remaining = line.length - c.u
  const brake = smooth(15.1, 9.86, remaining)
  const raw = -9.81 * grade * level - 0.229 - 0.0077 * c.speed * c.speed
  const stopping = Math.max(0, c.speed * c.speed - 4.671 ** 2) / (2 * Math.max(remaining - 0.46, 0.259))
  const acc = raw - brake * clamp(raw + stopping, -0.513, 13.841)
  c.speed = Math.max(4.06, c.speed + dt * acc)
  c.u = Math.min(line.length, c.u + dt * c.speed)
  c.angular += dt * (-16.39 * sin(c.sway) - 2.587 * c.angular - 0.442 * level * acc * cos(c.sway))
  c.sway += dt * c.angular
  r.hold = grip(line, c.u, k, c.sway)
  const v = c.u / line.length
  const f = smooth(0, 0.154, r.elapsed)
  const bounce = 0.008 * sin(c.u * 8.29) + 0.0019 * cos(c.u * 21.321)
  p.x = mix(r.start[0], r.hold[0] - k * (0.471 - 0.051 * brake + 0.031 * sin(v * 6.8)), f)
  p.y = mix(r.start[1], r.hold[1] - 0.237 - bounce - 0.033 * brake, f)
  p.z = mix(r.start[2], r.hold[2] + k * 0.082 * sin(3.92 * r.elapsed) * sin(Math.PI * v), smooth(0, 0.37, r.elapsed))
  m.eye = 1.574
  m.base = p.y - m.eye
  m.airtime = r.elapsed
  m.lean = k * 0.032 * sin(Math.PI * v) * sin(3.92 * r.elapsed + 0.174)
  m.vx = k * c.speed * level
  m.vy = c.speed * grade * level
  m.vz = 0
  if (c.u < line.length) return false
  m.delivery = r.line.id
  m.released = { id: r.line.id, t: 0, angle: c.sway, speed: c.angular }
  m.ride = null
  m.airtime = 0.12
  m.cool = 0.172
  m.thrust = 0.71
  m.vy -= 0.18
  return true
}

// The second bell uses the same catenary. Only the eye at the top of
// the hanger touches it; the empty suit has a different centre of mass.
export interface FreightClock {
  t: number
  lid?: number
  out?: number
}
export function consignment(f: FreightClock) {
  const back = f.out == null ? 0 : clamp(f.out / 2.796)
  const t = clamp(f.t / 4.692)
  const s = t - sin(Math.PI * 2 * t) / (Math.PI * 2)
  const u = (freight90.length - 1.284) * s * (1 - back ** 1.811)
  const hook = wirePoint(freight90, u)
  const after = Math.max(0, f.t - 4.412)
  const hang = sin(4.71 * after) * Math.exp(-1.147 * after)
  const swing = 0.129 * hang + 0.069 * sin(f.t * 2.716) + 0.031 * sin(f.t * 5.117)
  const slide = 0.242 * back + 0.089 * hang
  const reach = smooth(3.682, 4.787, f.t) * (1 - smooth(0.0, 0.71, f.lid || 0))
  const start = f.lid == null ? 0 : smooth(0.29, 1.209, f.lid)
  const p: V3 = [
    hook[0] + slide - 0.141 * sin(f.t * 1.424),
    hook[1] - 2.81 - 0.089 * hang,
    hook[2] - 0.133 * sin(f.t * 2.15)
  ]
  const head: V3 = [p[0] + 0.227, p[1] + 1.724, p[2]]
  return {
    hook,
    head,
    u,
    diver: {
      room: 'tower',
      p,
      bail: hook,
      yaw: Math.PI * 0.5 + 0.131 * sin(f.t * 2.19),
      smallHands: true,
      roll: swing,
      lean: 0.107 * hang + 0.126 * (1 - t),
      pitch: -0.071 * swing,
      turn: -0.211 * (1 - t) - 0.061 * sin(f.t * 2.717),
      tilt: -0.196 * (1 - start),
      nod: 0.338 * (1 - smooth(4.437, 5.647, f.t)) + 0.274 * start,
      foot: { 1: [0.182, 0.088, -0.029 - 0.25 * (1 - t) - slide], '-1': [-0.132, 0.131, 0.029 - 0.113 * (1 - t) - slide] },
      reach: { 1: reach, '-1': reach },
      hands: { 1: [0.178, 1.743, 0.293], '-1': [-0.156, 1.729, 0.282] },
      unseal: f.lid == null ? undefined : start,
      wash: f.lid == null ? 0 : Math.max(0, f.lid - 1.26) * 0.637
    }
  }
}
