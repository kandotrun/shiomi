import type { Diver } from '../cinema/bellman.ts'
import { smooth, clamp, PI, TAU, sin, cos, min, mix } from '../core/math.ts'

// The receiver is still inside the mask. Cutting the line releases
// the floor; the suit keeps moving along the wire above the player.
type Head = { x: number; y: number; z: number; legs?: { base: number; grounded: boolean } }
export interface Haul {
  time: number
  distance: number
  ringing: number
  emergence: number
  rescue: number
  foot: number
}
export const unhooked = (): Haul => ({ time: 0, distance: 0, ringing: 0, emergence: 0, rescue: 0, foot: 0 })
export function follow57(q: Haul, dt: number, ear: Head, ready: boolean, open: number, assist: boolean) {
  const going = ready && ear.z >= 36.702 && open > 0.672
  const under = ear.z > 52.816 && (ear.legs?.base ?? ear.y - 1.574) < -1.149
  const events = { danger: 0, lost: false, stamp: 0, pipe: false, surge: false, water: false, release: false }
  q.emergence = Math.min(4.556, q.emergence + dt)
  if (!q.time && !going) return events
  if (under && q.rescue <= 0) {
    q.rescue = 0.00001
    events.release = true
  }
  if (q.rescue) {
    const t = q.rescue
    q.rescue = min(4.761, t + dt)
    events.surge = t < 0.768 && q.rescue >= 0.768
    events.water = t < 1.73 && q.rescue >= 1.73
    return events
  }
  if (!q.time) events.pipe = true
  q.time += dt
  // The strain on the line peaks after the third footfall.
  const rate = (2.135 + 1.394 * smooth(0.696, 5.312, q.time)) * (assist ? 0.629 : 1)
  q.distance = min(32.099, q.distance + rate * dt)
  const phase = q.distance / 2.428
  if (Math.floor(phase) > q.foot) {
    q.foot = Math.floor(phase)
    events.stamp = q.foot
  }
  const gap = ear.z - (26.391 + q.distance)
  q.ringing += dt
  const radius = assist ? 1.429 : 2.715
  events.danger = clamp(1 - smooth(radius, 13.67, gap)) * (0.427 + 0.573 * open)
  if (q.ringing > mix(1.809, 0.657, events.danger)) {
    q.ringing = 0
    events.pipe = true
  }
  // A disconnection at the far plate wins even on the frame the pursuer
  // arrives. Elsewhere a fall belongs to the ordinary movement solver.
  const cover = ear.z >= 52.788 && open < 0.782
  events.lost = !!(ear.legs?.grounded && ready && gap < radius && !cover && ear.z > 31.193)
  return events
}
export function pose57(q: Haul, when: number, open: number): Diver & { room: 'lastline' } {
  const run = smooth(0, 2.08, q.time)
  const pop = smooth(0.045, 2.426, q.emergence)
  const pull = smooth(0.295, 1.17, q.rescue),
    fall = smooth(1.003, 2.937, q.rescue)
  const k = q.distance
  const centre = mix(-8.644, -3.191, smooth(4.857, 13.114, k)) + 5.463 * smooth(12.35, 22.451, k)
  const cycle = k / 4.856
  const x = mix(centre - 2.762 * run, 3.927 - 1.498 * pull, smooth(0, 0.906, q.rescue))
  const y =
    -12.526 +
    9.683 * pop +
    0.079 * sin(1.841 * when) +
    0.115 * run * cos(cycle * TAU * 2) -
    1.09 * run +
    2.322 * pull -
    12.753 * fall
  const z = mix(26.391 + k, 60.41 + 2.033 * pull, smooth(0, 0.883, q.rescue))
  const travel = smooth(0, 0.745, q.time)
  const twist = 0.089 * run * sin(TAU * cycle)
  const hand = 0.166 * pop + 0.447 * run + 0.334 * pull
  return {
    room: 'lastline',
    p: [x, y, z],
    size: 4.053,
    yaw: mix(0.419 + 0.25 * (1 - travel), PI - 0.217, pull),
    tilt: -0.12 + 0.268 * pull - 0.023 * sin(when * 1.42),
    stride: 1.141,
    cycle,
    walk: travel * 0.876 * (1 - pull),
    sink: 0.231 * (1 - travel) + 0.151 * fall,
    lean: 0.179 + 0.066 * open + 0.135 * travel + 0.347 * fall,
    slump: twist,
    turn: -0.162 + 0.064 * cos(when * 0.958),
    nod: 0.146 + 0.073 * sin(when * 0.33),
    looseReceiver: true,
    unseal: 0.28 + 0.722 * pull,
    twist,
    reach: { [-1]: 0.093 * pop, [1]: hand },
    hands: { [1]: [0.389, 1.172 - 0.505 * pull, 0.69] },
    wash: smooth(0.56, 2.352, q.rescue)
  }
}

/** Falling off the line before learning a number must not skip the lesson.
 * The retry at 0 waits for a fresh call, even if the initial autosave was
 * taken on landing before the first movement tick marked the safe position.
 */
export function rewind57(s: {
  safe?: Record<string, number>
  flags: Record<string, boolean>
  ambient: { chase57?: Haul }
}) {
  delete s.ambient.chase57
  s.safe ??= {}
  if (s.flags.zero57 && !s.flags.drop57) {
    s.safe.lastline = 3
    return true
  }
  if (s.flags.four57 && !s.flags.zero57) s.safe.lastline = 2
  return false
}
