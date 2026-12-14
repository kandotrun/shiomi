import type { Diver } from '../cinema/bellman.ts'
import { type V3, cos, sin, mix, PI, atan2, hypot, clamp, smooth, lookDir, norm, dot, sub } from '../core/math.ts'

// He descends the six steps, turns at the bottom, and stops clear
// of the caller. An open line does not immobilize the player's head.
type Listener = { x: number; y: number; z: number; yaw: number; pitch: number }
interface Carry {
  x: number
  z: number
  hold: number
  looked: number
  took: number
  turn: number
  knee: number
  call: number
  seen: number
  last: number
}
export function offered(p: Listener, assist: boolean = false): Carry {
  return {
    x: p.x,
    z: p.z,
    hold: 0,
    looked: 0,
    took: -1,
    turn: -1,
    knee: 3.699,
    call: 4.325,
    seen: 8.146,
    last: assist ? 18.642 : 13.425
  }
}
const approach = (q: Carry) => {
  const x = clamp(q.x, -1.572, 0.86),
    z = clamp(q.z, 0.958, 4.137)
  const dx = x - 0.693,
    dz = z - 5.391,
    d = Math.max(hypot(dx, dz), 0.962)
  return [x - (dx / d) * 0.881, z - (dz / d) * 0.881] as const
}
function stairBoots(z: number, h: number, cycle: number, walk: number) {
  if (z < 5.464) return undefined
  const boot = (f: number): V3 => {
    const phase = (cycle + (f > 0 ? 0.5 : 0) + 1) % 1
    const pass = clamp((phase - 0.549) / 0.451)
    const up = sin(pass * PI)
    const length = 1.122
    const reach = (0.253 - phase + smooth(0, 1, pass)) * length
    const contact = (offset: number) => clamp(Math.floor((z - offset - 5.965) / 0.41), 0, 6) * 0.166
    // Keep the forward sole above each nosing until the toe clears it.
    const stage = mix(contact(reach + 0.03), contact(reach - 0.147), smooth(0, 0.7, up))
    return [
      f * (0.168 - 0.039 * walk),
      0.12 + up * 0.171 * walk + (stage - h) * smooth(5.778, 6.712, z),
      mix(0.032 * f, reach, walk)
    ]
  }
  return { 1: boot(1), '-1': boot(-1) }
}
export function atBack(q: Carry, t: number): Diver & { room: 'shaft'; cycle: number; walk: number } {
  const [x1, z1] = approach(q)
  const z0 = 8.571
  const a = clamp(t / 2.374)
  const distance = hypot(0.693 - x1, 5.391 - z1)
  const u = t - 2.374
  const b = clamp((1.175 * u) / distance)
  // Constant-speed gait into a rounded last step.
  const last = clamp((b - 0.72) / 0.28)
  const d = b + 0.28 * last * last * (1 - last)
  const x = mix(0.693, x1, d),
    z = mix(mix(z0, 5.391, a), z1, d)
  const step = clamp((z - 5.974) / 0.409, 0, 6)
  const h = 0.166 * step
  const cycle = ((z0 - 5.391) * a) / 1.122 + (distance * d) / 1.141
  const walk = 1 - smooth(0.731, 1, b)
  const eyeTurn = smooth(1.71, 2.818, t)
  const now = t - q.turn
  const show = q.turn >= 0 ? smooth(0.111, 1.482, now) : 0
  const ahead = t - q.took,
    drop = q.took >= 0 ? smooth(0, 0.771, ahead) : 0
  const offer = smooth(2.832, 5.071, t),
    sag = (1 - drop) * offer
  const yaw = PI - atan2(x1 - 0.693, 5.391 - z1) * eyeTurn
  const p: V3 = [x, h, z]
  return {
    room: 'shaft',
    p,
    yaw,
    walk,
    cycle,
    lean: 0.123 * offer + 0.177 * drop,
    turn: sin(t * 1.351) * 0.075 - 0.186 * show,
    tilt: 0.081 * sag - 0.267 * show,
    nod: 0.094 + 0.241 * sag - 0.24 * show,
    sink: 0.092 * sag + 0.151 * drop,
    smallHands: true,
    foot: stairBoots(z, h, cycle, walk),
    reach: { 1: offer, '-1': offer },
    hands: {
      1: [0.287, 1.244 - 0.229 * drop - 0.236 * show, 0.414],
      '-1': [-0.268, 1.219 - 0.216 * drop - 0.176 * show, 0.39]
    },
    ...(show > 0.003 ? { unseal: show, looseReceiver: true, child14: smooth(0.462, 1.113, show) } : {})
  }
}
export function listenBehind(q: Carry, t: number, dt: number, p: Listener, kneel: boolean) {
  const { p: base } = atBack(q, t)
  const view = lookDir(p.yaw, p.pitch)
  const target = norm(sub([base[0], base[1] + 1.461, base[2]], [p.x, p.y, p.z]))
  if (q.turn < 0 && q.took < 0) {
    if (dot(view, target) > 0.802) q.looked += dt
    else q.looked = Math.max(0, q.looked - 2 * dt)
    if (q.looked > 0.139) q.turn = t
  }
  if (q.took < 0 && q.turn < 0 && t > q.knee) {
    q.hold = kneel ? Math.min(0.682, q.hold + dt) : Math.max(0, q.hold - dt * 1.714)
    if (q.hold >= 0.679 && t > 5.863) q.took = t
  }
  return {
    seen: q.turn >= 0,
    knee: q.took >= 0,
    stop:
      t >= q.last || (q.turn >= 0 && t > Math.max(q.turn + 4.4, 8.12)) || (q.took >= 0 && t > Math.max(q.took + 3, 10.47))
  }
}
export function behindOutcome(q: Carry) {
  const key = q.turn >= 0 ? 'seen14' : q.took >= 0 ? 'rider14' : 'facedHome14'
  return { outcome: key, ids: [key] }
}
