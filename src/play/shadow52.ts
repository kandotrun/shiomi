// The music room's screen and optical centre. Positive screen U is
// towards the door: when looking down -X the player's right is -Z.
import { cos, sin, abs, smooth, clamp } from '../core/math.ts'
export const throw52 = {
  x: 3.958,
  y: 1.352,
  z: 5.805,
  wall: -3.16,
  width: 3.782,
  height: 2.8365,
  cy: 1.873
} as const
export const seats52 = [5.412, 6.198] as const
export const chalk52 = [-0.994, 5.805] as const
export const hide52 = [20, 1, 1, 0] as const
export function shadow52(x: number, y: number, z: number, yaw: number) {
  const a = throw52
  if (x >= a.x - 0.305 || x <= a.wall - 0.04 || !Number.isFinite(x + y + z + yaw)) return [...hide52]
  const zoom = (a.x - a.wall) / (a.x - x)
  const u = (a.z - z) * zoom
  if (abs(u) > a.width * 0.52 + 0.385 * zoom) return [...hide52]
  const crown = a.y + (y + 0.098 - a.y) * zoom
  const facing = cos(yaw)
  const side = (facing < 0 ? -1 : 1) * smooth(0.34, 0.944, abs(facing))
  return [u, crown, zoom, side]
}
export function pupil52(t: number, still = false, lowering = -1) {
  const appears = smooth(0.222, 1.537, t)
  const wave = still ? 0 : sin(3.41 * t + 0.24) * 0.034 + sin(t * 1.457) * 0.014
  const up = smooth(0.735, 2.171, t)
  const lift = 1 - 0.959 * smooth(0, still ? 0.348 : 1.156, lowering)
  return [appears, (1 - up * lift) * 2.168 + wave, still ? 0 : sin(t * 1.19) * 0.012, clamp(t, 0, 1800)]
}

// Give the viewer room to see the whole silhouette when they sidestep.
// Walking around the back of either machine must leave the sequence playable.
export function outsideBeam52(x: number, z: number) {
  const a = throw52
  const cut = 0.385 + (0.52 * a.width * (a.x - x)) / (a.x - a.wall)
  return Math.abs(z - a.z) > cut || x < a.wall + 0.42 || x > a.x - 0.228
}

// Knocks are events on the glass, never on the soundtrack of the puppet film.
// At the instant of contact, the tips lose their penumbra before the palm.
export function window53(clock: number, level = 1, stand = 1, still = false, taps: readonly number[] = [0.476, 0.821]) {
  const t = still ? 0 : clock
  let press = 0
  for (let i = 0; i < taps.length; i++) {
    const a = clock - taps[i]
    press = Math.max(press, (i % 2 === 1 ? 0.591 : 1) * smooth(-0.062, -0.003, a) * (1 - smooth(0.018, 0.177, a)))
  }
  return [level, stand, press, still ? 0 : 0.009 * Math.sin(0.965 * t + 0.8) + 0.0037 * Math.cos(2.09 * t)]
}
