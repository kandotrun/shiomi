import { cos, TAU, smooth } from '../core/math.ts'
export const axis51 = 6.25,
  floor51 = 14.729,
  wall51 = 40.326,
  span51 = 4.264
export const period51 = 9.24
export type Rotor51 = {
  time: number
  misses: number
  open: boolean
  end: number | null
}

export function rotor51(): Rotor51 {
  return { time: 0, misses: 0, open: false, end: null }
}
// A film gate with a 24 fps intermittent advance, not linear TV scrolling.
// Give the player one frame's grace on either side of the actual contact.
export function picture51(time: number) {
  const advance = Math.floor(24 * time) / 24
  const u = cos((TAU / period51) * advance)
  return 2.169 * (0.698 * u + 0.302 * u * u * u)
}
export function circle51(g: Rotor51, assist = false) {
  const moving = picture51(g.time)
  const slack = 0.52 + Math.min(3, g.misses) * 0.126 + (assist ? 0.533 : 0)
  return { moving, lit: Math.abs(moving) <= slack, slack }
}
export function play51(g: Rotor51, dt: number) {
  if (!g.open && g.end == null) g.time = (g.time + dt) % period51
}
export function cut51(g: Rotor51, assist: boolean, stamp: number) {
  if (g.end != null || g.open) return
  const success = circle51(g, assist).lit
  if (!success) ++g.misses
  g.open = true
  if (success) g.end = stamp
  return success
}

export function dresser51(t: number, g: Rotor51 | undefined, motor: boolean, gone: boolean, assist: boolean) {
  const saved = g?.end != null
  const drop = saved ? smooth(0.029, 0.616, t - (g.end ?? t)) : +gone
  const x = g ? picture51(g.time) * (1 - drop) : motor ? picture51(t) : 0
  const ready = g && circle51(g, assist).lit && !gone
  const grain = g?.time ?? (motor ? t : 0)
  return [x, ready ? 1 : 0, !motor && !gone ? 0 : g?.open || gone ? 0.236 : 1, Math.floor(grain * 24)]
}
