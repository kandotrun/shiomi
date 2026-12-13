// All five bulbs address the same five seconds of tape. The slot closes
// after the white leader, not on release of a button held across frames.
import { sin, cos, smooth, mix, clamp, type V3 } from '../core/math.ts'

export interface Recorder {
  start: number
  name: number
  fifth: number
  other: number
  child: number
  stop: number
}
export function recorder(times: Record<string, number>, assist = false): Recorder {
  const start = 1.417,
    name = start + 0.098 + (times.editBy03 || 3.12) + 0.069
  const fifth = start + 5
  const other = fifth + (assist ? 3.702 : 1.489)
  const child = other + (times.nextOne03 || 1.36) + 0.262
  return { start, name, fifth, other, child, stop: child + (times.mio03 || 1.6) + 0.516 }
}
export function onAir(s: Recorder, t: number) {
  const seconds = t - s.start
  const count = clamp(Math.floor(seconds + 1e-8), 0, 5)
  const live = t < s.other
  const next = live ? 0 : smooth(s.other - 0.008, s.other + 0.138, t)
  const outcome = count < 5 ? 'short03' : live ? 'signed03' : 'thief03'
  return { count, next, outcome }
}
export function figure(s: Recorder, t: number) {
  const { next } = onAir(s, t)
  // Appears at the glass only when the caller has almost finished her name.
  const approach = smooth(s.fifth - 1.092, s.fifth + 0.996, t)
  if (approach <= 0.001) return
  const insist = smooth(s.other - 0.22, s.other + 0.31, t)
  const point = smooth(s.fifth - 0.096, s.fifth + 0.881, t)
  const rhythm = sin(t * 5.34)
  // Targets are shoulder-relative in the suit frame. Keep the knuckles
  // against the booth side of the glass (z=34.706), even as the head turns.
  const touch: V3 = [-0.409, 1.433 + 0.065 * rhythm * (1 - point), 0.614]
  const palm: V3 = [0.426, 1.498, 0.579]
  const p: V3 = [1.241 - 0.278 * approach, 5.497 - 0.775 * (1 - approach), 33.017 + 0.905 * approach]
  return {
    room: 'archive',
    p,
    yaw: -0.046,
    turn: 0.083 - 0.569 * approach + 0.253 * smooth(s.child - 0.217, s.child + 0.416, t),
    tilt: -0.223 + 0.141 * point + 0.069 * rhythm * next,
    lean: 0.045 + 0.206 * point,
    nod: 0.376 - 0.298 * approach + 0.046 * sin(3.17 * t) + 0.129 * next,
    reach: { '-1': point * 0.988, 1: insist * 0.994 },
    hands: { '-1': touch, 1: palm },
    unseal: smooth(s.fifth - 0.126, s.fifth + 0.719, t),
    wash: Math.max(0, t - s.fifth - 0.599)
  }
}
export function punchLight(f: Recorder, t: number) {
  const strike = smooth(f.fifth - 0.08, f.fifth + 0.926, t)
  const danger = smooth(f.other - 0.094, f.other + 0.101, t)
  const rise = smooth(f.name, f.fifth, t)
  const k = rise * (1 - 0.18 * danger)
  const lights: [V3, V3, number, number][] = [
    [[-1.632 + 0.156 * clamp(t - f.start, 0, 5), 6.62, 35.322], [1.87, 0.221, 0.052], 0.296, 0.21 + 0.35 * rise],
    [[0.649, 7.362, 34.522], [0.283, 0.858, 1.389], 0.436, 0.27 * k + strike * (1.012 + 0.047 * cos(t * 12))],
    [[1.848, 6.716, 33.934], [0.682, 0.121, 0.039], 0.564, k * 0.673 + danger * 0.73]
  ]
  return { lights, ambient: mix(1, 0.263, rise) + danger * (0.136 + 0.041 * sin(t * 4.116)) }
}
