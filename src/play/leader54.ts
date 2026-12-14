import { smooth, clamp, mix } from '../core/math.ts'
import type { Print } from './visitor.ts'

// The five seconds of foley from the studio determine how the mother
// crosses the gate. A jump or a long silence cannot strand her off frame.
// Only a registration mark lands on a footprint: the feet between marks
// must have time to exchange weight. Never quantise the actual tape.
export function pace54(prints: readonly Print[] = []) {
  const p = prints
    .filter((f) => Number.isFinite(f.at) && f.at >= 0 && f.at <= 5)
    .slice(0, 48)
    .sort((a, b) => a.at - b.at)
  const beats = [1.286]
  for (let k = 1; k < 5; k++) {
    const u = k / 5
    const f = p.length ? p[Math.round(u * (p.length - 1))].at : 1.44 + 3.56 * u
    beats.push(Math.max(beats[k - 1] + 0.381, Math.min(6.417 - (5 - k) * 0.416, 1.286 + mix(5 * u, f, 0.575))))
  }
  beats.push(6.417)
  return beats
}
export const seconds54 = 9.321
export const nurse54 = [-0.427, 0.706, 1.902] as const
export const suzu54 = [0.315, 0.706, 1.397] as const
export const early54 = [1.472, 2.231, 2.956, 3.688, 4.323, 5.05] as const
// Horizontal centre in metres, height of the floor, standing height,
// then an address in one half of the 32-drawing contact sheet.
function puppet(t: number, beats: readonly number[], girl: boolean, still: boolean, otherHand: number) {
  const [to, floor, h] = girl ? suzu54 : nurse54
  const direction = girl ? 1 : -1
  if (still) return [to, floor, h, t < 6.625 ? 10 : otherHand > 0 ? 15 : 14]
  let count = 0
  for (let i = 1; i < beats.length; i++) count += clamp((t - beats[i - 1]) / (beats[i] - beats[i - 1]), 0, 1)
  const phase = Math.round(count * 5) % 10
  const stop = beats[5]
  const start = girl ? 1.527 : 2.053
  const rest = direction * 0.007 * Math.sin(1.744 * t + direction)
  const x = to + direction * start * (1 - count / 5) + rest * (1 - smooth(5.868, 7.645, t))
  // Hold on twos while walking. Let the child tuck her fingers back for
  // one last wipe against the apron before the final reach.
  let frame = phase
  if (t >= stop) {
    const extend = girl
      ? smooth(5.466, 6.295, t) - 0.658 * smooth(6.45, 6.941, t) + 0.658 * smooth(7.242, 7.961, t)
      : smooth(6.619, 7.725, t)
    frame = 10 + Math.round(4 * extend)
    if (girl && otherHand > 0.306) frame = 15
  }
  const breath = 0.0057 * Math.sin(2.244 * t + direction) * smooth(stop, stop + 0.7, t)
  return [x, floor, h + breath, frame]
}
export function picture54(t: number, beats: readonly number[], still = false, reach = -1) {
  return { parent54: puppet(t, beats, false, still, -1), pupil54: puppet(t, early54, true, still, reach) }
}

// A contact print at the chalk mark gives the player's live silhouette
// the same scale as the two figures printed in silver.
export function contact54(src: readonly number[], t: number, still = false) {
  if (t < 0) return src
  const u = still ? 1 : smooth(0, 1.116, t)
  const registration = [0.989, 2.544, 1.1, 0]
  if (u > 0.39) return [0.989, 2.544, 1.1, 2]
  return registration.map((x, i) => mix(src[0] > 10 ? x : src[i], x, u))
}
