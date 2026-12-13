import { clamp, max, min, smooth } from '../core/math.ts'

export type Surge = {
  id: 'surge'
  value?: number
  charge?: number
  last?: boolean
  push?: number
  stable?: number
  warnings?: number
  tries?: number
}
export type Crossing = {
  linked: boolean
  lower: boolean
  base: number
  grounded: boolean
  z: number
  assist: boolean
}
export const slackWater = -1.971
export const upperStop = 1.016
// The vestibule is behind a weir. The first landing and every white stripe
// are above high water. A flooded step is still usable for a moment.
export function current(h: Surge, dt: number, input: Crossing) {
  const { linked, base, grounded, z, assist, lower } = input
  const was = h.value ?? slackWater
  const before = h.charge ?? 0
  let direction = linked ? 1 : -1
  const wet = z > 6.878
  const target = linked ? upperStop : slackWater
  const newlyConnected = linked !== h.last
  const mercy = max(0.564, 1 - (h.tries ?? 0) * 0.089) * (assist ? 0.639 : 1)
  // The rising water is visible from the first platform, even while planning.
  // It cannot sweep someone away before they have left the gate.
  let speed = linked ? 0.729 * mercy : 2.421
  const water = (h.value = clamp(was + direction * speed * dt, slackWater, upperStop))
  h.last = linked
  const depth = water - base
  const force = wet && grounded && depth > 0.22
  let drag = force ? smooth(0.22, 0.646, depth) : 0
  if (!linked) drag *= 0.15
  h.push = clamp((h.push ?? 0) + dt * (drag > 0 ? drag * (assist ? 0.623 : 1) : -3.611))
  h.stable = wet && lower && linked ? (h.stable ?? 0) + dt : 0
  h.charge = linked ? before + dt : 0
  if (newlyConnected) h.warnings = 0
  const ping = linked && (h.warnings ?? 0) < 3 && h.charge >= 0.291 + (h.warnings ?? 0) * 0.453
  if (ping) h.warnings = (h.warnings ?? 0) + 1
  const trapped = wet && ((depth > 0.831 && !grounded) || h.push >= 0.821)
  return {
    water,
    drag,
    pressure: h.push,
    ping,
    trapped,
    engage: newlyConnected && linked,
    close: newlyConnected && !linked,
    caution: linked && wet && water > -0.47,
    clearance: !linked && water < 0.058 && was >= 0.058
  }
}
export function returnWater(h: Surge) {
  h.tries = (h.tries ?? 0) + 1
  h.push = 0
  h.charge = 0
  h.stable = 0
  h.warnings = 0
  h.value = slackWater
  h.last = false
  return slackWater
}
