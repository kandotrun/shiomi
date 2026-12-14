// An unloaded pressure gantry is parked at the last skip, beyond the lamp
// on the upper walk. When the contact opens the motor brakes, but the
// suspended body continues to swing. All state here can survive a save.
import { type V3, cos, sin, min, max, smooth, clamp, mix, hypot, atan2 } from '../core/math.ts'
import type { Diver } from '../cinema/bellman.ts'
export const gantry14 = { x: 2.787, top: 5.865, load: 18.997, end: 4.715, length: 14.282, run: 1.992 }
export type Car14 = {
  distance: number
  speed: number
  angle: number
  angular: number
  arm: number
  drive: boolean
  onMark?: boolean
  rest: number
  hit: boolean
  t: number
}
export function park14(): Car14 {
  return { distance: 0, speed: 0, angle: 0, angular: 0, arm: 0, drive: false, rest: 0, hit: false, t: 0 }
}
export function reset14(f: Record<string, unknown>, a: { rail14?: Car14 }, n: number | undefined) {
  if (n !== 11 || !f.dash14 || f.farEnd14) return false
  a.rail14 = { ...park14(), onMark: true }
  return true
}
export function roll14(q: Car14, dt: number, operate: boolean, easy = false) {
  const n = max(1, Math.ceil(dt * 144 - 1e-7)),
    h = dt / n
  const ll = gantry14.length
  const sound = { gear: false, brake: false, thump: false, land: false }
  for (let i = 0; i < n; i++) {
    q.t += h
    const was = q.drive
    q.drive = operate && !q.hit
    q.arm += clamp(+q.drive - q.arm, -5.417 * h, 4.35 * h)
    if (!was && q.drive) sound.gear = true
    if (was && !q.drive) sound.brake = true
    const old = q.speed,
      prev = q.distance
    const rate = easy ? 1.006 : gantry14.run
    const stop = max(0, ll - prev)
    const target = min(rate, Math.sqrt(4.651 * stop))
    const next = q.drive ? target : 0
    q.speed = max(0, old + clamp(next - old, -4.67 * h, 2.106 * h))
    q.distance = min(ll, prev + (q.speed + old) * 0.5 * h)
    if (!q.hit && q.distance >= ll - 0.0001) {
      sound.land = q.hit = true
      q.speed = 0
      q.distance = ll
    }
    if (Math.floor(prev / 1.297) !== Math.floor(q.distance / 1.297)) sound.thump = true
    if (q.hit) q.rest += h
    // Angular impulse is integrated as a velocity jump. A hard stop
    // produces the same load deflection at 10 Hz and 240 Hz.
    q.angular += h * (-6.457 * sin(q.angle) - 1.036 * q.angular) + 0.557 * (q.speed - old)
    q.angle += h * q.angular
  }
  return sound
}
export function freight14(q: Car14, player: V3) {
  const { top, x, load } = gantry14
  const z = load - q.distance
  const t = q.t,
    rest = q.rest
  const sweep = sin(q.angle) * 1.181
  const lift = (1 - cos(q.angle)) * 1.181
  const descend = smooth(0.609, 3.934, rest)
  const drop = descend * (0.634 + 0.056 * Math.exp(-max(0, rest - 3.933) * 2.13) * sin(max(0, rest - 3.934) * 6))
  const p: V3 = [x + 0.048 * sin(2.291 * t), 2.813 + lift - drop, z + sweep]
  const hook: V3 = [x, top - 0.482 - drop, z]
  const pitch = -q.angle * 0.813
  // His head tries to keep looking at the runner after they pass each other.
  const dx = player[0] - p[0],
    dz = player[2] - p[2],
    d = hypot(dx, dz)
  const face = atan2(dx, dz)
  const wake = smooth(0.177, 3.617, q.t)
  // Cross behind the operator without flipping from one angle limit to the other.
  const angle = clamp(face, -1.032, 1.032) * smooth(-1.658, -0.062, dz)
  const turn = angle * 0.87 + 0.053 * sin(t * 3.178)
  const gaze = clamp(atan2(p[1] + 1.693 - player[1], d), 0.089, 1.151)
  const boot = q.angle * 0.503
  const body: Diver & { room: 'shaft' } = {
    room: 'shaft',
    p,
    bail: hook,
    spreaderAxis: [1, 0, 0],
    yaw: 0.031 * sin(t * 1.463),
    pitch,
    roll: 0.026 * sin(t * 1.611),
    twist: angle * 0.12,
    lean: 0.164 + 0.197 * descend,
    tilt: 0.292 - 0.197 * wake,
    nod: mix(0.592, gaze - 0.195 - pitch, wake),
    turn: turn * wake,
    smallHands: true,
    foot: { 1: [0.156, 0.108, 0.034 - boot], '-1': [-0.138, 0.126, -0.096 - boot] },
    toes: { 1: 0.396 + boot, '-1': 0.537 - boot },
    reach: { '-1': smooth(1.487, 4.421, t) * 0.962 },
    hands: { '-1': [-0.456, 0.927, 0.54] },
    ...(rest > 0.532 ? { unseal: smooth(0.532, 1.983, rest), wash: max(0, rest - 1.931) } : {})
  }
  return { body, hook, slot: [x, top, z] as V3, drop }
}
