// The game uses positive Y and 17.08 m/s² gravity. Angles grow in
// the athlete's direction of travel. The hand target and the renderer
// follow exactly the same constrained point, even in the linked room.
import { abs, cos, sin, smooth, clamp, mix } from '../core/math.ts'
import type { V3 } from '../core/math.ts'
import { cable49, lift49, unloaded49 } from './hoist49.ts'
import { grip, rideCart, type FreightLine, type Travel } from './trolley.ts'
export type FallLine = {
  lift?: boolean
  cable?: FreightLine
  id: string
  at: V3
  dir: number
  across?: boolean
  length: number
  rest: number
  end: number
  width: number
}
export type LineRide = {
  visit49?: boolean
  answered49?: boolean
  cart?: Travel
  line: FallLine
  side: number
  start: V3
  angle: number
  angularSpeed: number
  elapsed: number
  hold: V3
}
export type Body = {
  delivery?: string
  base: number
  vx: number
  vy: number
  vz: number
  lean: number
  eye: number
  hand: number
  airtime: number
  grounded: boolean
  coyote: number
  slide: number
  land: number
  thrust: number
  cool: number
  ride?: LineRide | null
  released?: { id: string; t: number; angle: number; speed: number }
}
export type Point = { x: number; y: number; z: number }
const G = 17.08
export function barPos(line: FallLine, angle: number, k: number): V3 {
  if (line.lift) return cable49(angle, k)
  if (line.cable) return grip(line.cable, 0, k)
  const { at, length: L, dir } = line
  const d = dir * L * sin(angle)
  return [k * (at[0] + (line.across ? d : 0)), at[1] - L * cos(angle), k * (at[2] + (line.across ? 0 : d))]
}
export function barTilt(line: FallLine, m?: Body): number {
  const ride = m?.ride
  if (ride?.line.id === line.id) return -ride.angle * line.dir
  const loose = m?.released
  if (loose && loose.id === line.id && loose.t < 2.7) {
    // A spring pulls the unloaded beam back to the stop.
    const a = loose.angle - line.rest,
      d = loose.t
    return (
      -line.dir *
      (line.rest + Math.exp(-2.74 * d) * (a * cos(3.42 * d) + ((loose.speed + 2.74 * a) * sin(3.42 * d)) / 3.42))
    )
  }
  return -line.dir * line.rest
}
export function tryLine(lines: FallLine[], p: Point, m: Body, k: number, assist: boolean): boolean {
  for (const line of lines) {
    if (m.released?.id === line.id && m.released.t < (line.lift ? unloaded49 : 1.84)) continue
    const hold = barPos(line, line.rest, k)
    const dx = hold[0] - p.x,
      dz = hold[2] - p.z
    const ahead = k * line.dir * (line.across ? dx : dz),
      reach = hold[1] - p.y
    const velocity = (line.across ? m.vx : m.vz) * k * line.dir
    if (velocity < (assist ? 0.65 : 1.41) || abs(line.across ? dz : dx) > line.width + (assist ? 0.34 : 0)) continue
    if (ahead < -0.245 || ahead > (assist ? 1.015 : 0.713) || reach < -0.45 || reach > (assist ? 1.14 : 0.887)) continue
    const vt = velocity * cos(line.rest) + m.vy * sin(line.rest)
    m.ride = {
      line,
      cart: line.cable ? { u: 0, speed: clamp(vt, 4.89, 5.764), sway: 0, angular: 0 } : undefined,
      side: k,
      angle: line.rest,
      angularSpeed: clamp(vt, 5.187, 6.323) / line.length,
      elapsed: 0,
      hold,
      start: [p.x, p.y, p.z]
    }
    m.slide = 0
    m.grounded = false
    m.land = 0
    m.coyote = 0
    m.hand = 0
    return true
  }
  return false
}
export function advanceLine(p: Point, m: Body, dt: number): boolean {
  const c = m.ride!
  const { line, side, start } = c
  const L = line.length,
    k = line.dir * side
  c.elapsed += dt
  if (line.lift) return lift49(p, m, c, dt)
  if (line.cable && c.cart) return rideCart(p, m, c, line.cable, c.cart, dt)
  c.angularSpeed -= dt * ((G / L) * sin(c.angle) + 0.041 * c.angularSpeed)
  c.angle += dt * c.angularSpeed
  c.hold = barPos(line, c.angle, side)
  const f = smooth(0, 0.154, c.elapsed),
    h = smooth(0, 0.266, c.elapsed)
  const u = clamp((c.angle - line.rest) / (line.end - line.rest))
  const trailing = k * (0.468 - 0.054 * u)
  p.x = mix(start[0], c.hold[0] - (line.across ? trailing : 0), line.across ? f : h)
  p.y = mix(start[1], c.hold[1] - 0.19 - 0.053 * sin(u * Math.PI), f)
  p.z = mix(start[2], c.hold[2] - (line.across ? 0 : trailing), line.across ? h : f)
  m.eye = 1.574
  m.base = p.y - m.eye
  m.airtime = c.elapsed
  m.lean = -0.037 * k * sin(Math.PI * u)
  const speed = k * L * c.angularSpeed * cos(c.angle)
  m.vz = line.across ? 0 : speed
  m.vx = line.across ? speed : 0
  m.vy = L * c.angularSpeed * sin(c.angle)
  if (c.angle < line.end) return false
  m.released = { id: line.id, t: 0, angle: c.angle, speed: c.angularSpeed }
  m.ride = null
  m.airtime = 0.12
  m.cool = 0.126
  m.thrust = 0.49
  m.vy += 1.871
  return true
}
