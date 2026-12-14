import { type V3, clamp, smooth, mix, half, cos, sin, PI } from '../core/math.ts'
import type { LineRide, Body, Point, FallLine } from './line.ts'

// A carrier for the morning shift. Running lines are an arc distance
// coordinate, like the cable car in chapter five. The mechanism here has
// two counterweighted chains and a driven sprocket on either side.
export const z49 = 50.036
export const hoistId = 'basket49'
export const pickup49: V3 = [-15.139, 7.463, z49]
export const wheelRadius49 = 2.524
export const vertical49 = 6.514
export const length49 = vertical49 + wheelRadius49 * half
export const landing49 = 14.172
export const start49 = 4.712
export const lip49 = -16.589
export const centre49: V3 = [pickup49[0] + wheelRadius49, pickup49[1] + vertical49, z49]
export const top49 = centre49[1] + wheelRadius49
export const teeth49 = 64
export const pitch49 = (2 * PI * wheelRadius49) / teeth49
export const unloaded49 = 4.512
const slack = 0.291
const ramp = 1.083
const rate = 3.621
export const journey49 = length49 / rate + ramp / 2 + slack
export const carrier49: FallLine = {
  id: hoistId,
  lift: true,
  at: pickup49,
  across: true,
  dir: 1,
  length: length49,
  rest: 0,
  end: length49,
  width: 0.532
}

export function cable49(s: number, sign = 1): V3 {
  const [x, y, z] = pickup49
  if (s <= vertical49) return [x * sign, y + s, z * sign]
  const a = clamp((s - vertical49) / wheelRadius49, 0, half)
  return [(centre49[0] - wheelRadius49 * cos(a)) * sign, centre49[1] + wheelRadius49 * sin(a), z * sign]
}
export function spool49(t: number) {
  const k = Math.max(0, t - slack)
  // Raised cosine velocity keeps the teeth in mesh and the wrist at
  // finite acceleration when the gravity brake lets go.
  if (k >= ramp) return Math.min(length49, rate * (k - ramp * 0.5))
  return 0.5 * rate * (k - (ramp * sin((PI * k) / ramp)) / PI)
}
// The switch at the kitchen drops a mechanical pawl. A cosine ramp
// brings the yoke to a dead stop and starts it again without a velocity
// discontinuity. Only the ride on which the window is still open stops.
export const detent49 = 3.406
const slowing49 = 0.638
const coast49 = slack + ramp * 0.5 + detent49 / rate - slowing49 * 0.5
export const lockTime49 = coast49 + slowing49
export function stop49(t: number) {
  if (t < coast49) return spool49(t)
  const v = t - lockTime49
  if (v > slowing49) return spool49(t - slowing49)
  return detent49 + 0.5 * rate * (v - (slowing49 * sin((PI * v) / slowing49)) / PI)
}
export function align49(x: number, z: number, t: number, side = 1) {
  // Approach from the sea side of the cabinet without crossing a corner.
  const dz = z * side - z49
  return [
    mix(x, -20.317 * side, smooth(dz > 0.319 ? 0.4 : 0.06, 0.912, t)),
    mix(z, z49 * side, smooth(0.0, dz > 0.319 ? 0.377 : 0.914, t))
  ]
}
export function sheave49(m?: Body) {
  if (m?.ride?.line.lift) return m.ride.angle
  if (m?.released?.id === hoistId) {
    // Empty yoke reverses to the boarding mark once the jumper is clear.
    return length49 * (1 - smooth(0.48, unloaded49, m.released.t))
  }
  return 0
}
export function lift49(p: Point, m: Body, r: LineRide, dt: number) {
  const k = r.side
  if (r.visit49 && !r.answered49 && r.elapsed >= lockTime49) r.elapsed = lockTime49
  const u = r.visit49 ? stop49(r.elapsed) : spool49(r.elapsed)
  const speed = (u - r.angle) / dt
  r.angle = u
  r.angularSpeed = speed
  const hold = (r.hold = cable49(u, k))
  const turn = clamp((u - vertical49) / wheelRadius49, 0, half)
  const swing = sin(turn * 2)
  const grip = smooth(0, 0.192, r.elapsed)
  const relax = Math.exp(-Math.max(0.0, r.elapsed - 0.147) * 4.374)
  const tug = 0.069 * sin(r.elapsed * 15.37) * relax
  const f = u / length49
  const ripple = sin((2 * PI * u) / pitch49) * 0.0018 * sin(PI * f)
  p.x = mix(r.start[0], hold[0] - k * (0.44 + 0.038 * swing + 0.073 * sin(13.7 * r.elapsed) * relax), grip)
  p.y = mix(r.start[1], hold[1] - 0.259 - 0.067 * swing + tug + ripple, grip)
  p.z = mix(r.start[2], hold[2] + k * 0.048 * sin(5 * r.elapsed) * sin(PI * f), smooth(0, 0.43, r.elapsed))
  m.eye = 1.574
  m.base = p.y - m.eye
  m.lean = k * 0.019 * sin(PI * f) * sin(4.317 * r.elapsed + 0.433)
  m.vx = k * speed * sin(turn)
  m.vy = speed * cos(turn)
  m.vz = 0
  m.airtime = r.elapsed
  if (u < length49 - 1e-7) return false
  m.ride = null
  m.released = { id: hoistId, t: 0, angle: u, speed: rate }
  m.vx = k * rate
  m.vy = 1.554
  m.cool = 0.212
  m.thrust = 0.579
  m.airtime = 0.128
  return true
}
