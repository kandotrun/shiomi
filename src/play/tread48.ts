import { type V3, mix, smooth } from '../core/math.ts'

// Signal pedals are latched by body weight; neither looking at a bell
// nor merely passing overhead should trigger a chime.
export const line48 = 46.323
export const stair48 = [
  { x: -7.406, h: 1.982, w: 2.62 },
  { x: -10.079, h: 3.236, w: 2.637 },
  { x: -12.807, h: 4.514, w: 2.739 }
] as const
export const hinge48: V3 = [-18.891, 4.712, line48]
export const plank48 = 4.692
export function bellAt48(x: number, z: number, base: number) {
  if (Math.abs(z - line48) > 1.279) return 0
  for (let i = 0; i < stair48.length; i++) {
    const a = stair48[i]
    if (Math.abs(base - a.h) < 0.061 && Math.abs(x - a.x) < a.w * 0.5 + 0.173) return i + 1
  }
  return 0
}
// Holding the grip key while pushing into the next riser continues the
// sequence. Don't turn that held key into a fresh jump at the top.
export function handOver48(x: number, z: number, base: number, forward: number, aim: number) {
  if (forward < 0.378 || aim > -0.713 || Math.abs(z - line48) > 1.147) return false
  for (const step of stair48) {
    const gap = x - step.x - step.w * 0.5
    if (gap > 0.097 && gap < 0.884 && step.h - base > 1.153 && step.h - base < 1.342) return true
  }
  return false
}

// Finish the shot beside the hood, clear of its wing and looking
// straight along the three rungs. The left rear mast and the transmitter
// leave different paths for approaching the phone from opposite sides.
export function towardGate48(x: number, z: number, t: number): [number, number] {
  const clear = x < -1.373
  return [mix(x, -0.941, smooth(0, clear ? 0.387 : 0.911, t)), mix(z, line48, smooth(clear ? 0.341 : 0, 0.957, t))]
}
