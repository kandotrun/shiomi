import { plaster, coins } from './fare.ts'
import { clamp } from '../core/math.ts'

// A return chute has one pocket per coin. The store answered, so nothing
// comes down the fifth chute. Time stamps denote contact, not emission.
export const drops = [0.723, 1.254, 1.463, 1.892, Infinity, 2.774, 3.417] as const
export const refunds = coins.filter((i) => i !== plaster)
export const returnsX = (i: number) => (i - 3) * 0.0346
export function fallingCoin(i: number, t: number) {
  const time = t - drops[i]
  if (!Number.isFinite(time) || time < -0.133) return
  const fall = Math.min(0, time)
  const z = clamp((time + 0.133) / 0.133)
  const rebound = Math.max(0, time)
  const yaw = (i - 3) * 0.527 + Math.min(1, 3.108 * rebound) * 1.61
  const bounce = Math.abs(Math.sin(rebound * 38)) * Math.exp(-rebound * 17)
  const tilt = (1 - z) * 1.047 + bounce * 0.387
  // Exit velocity follows the polished sloping floor. The last 3mm of
  // rubber stop the slide. Keep the raised rim above the floor through roll.
  const glide = 1 - Math.exp(-rebound * 21)
  const lift = 0.087 - 4.905 * (fall + 0.133) ** 2 + 0.013 * bounce
  return { x: returnsX(i), y: lift, z: 0.013 + z * 0.047 + 0.016 * glide, tilt, yaw }
}
