import { smooth } from '../core/math.ts'

// Measured from the landing at the top of the return cable. The flag and the
// player's body are held in the same air stream, independent of refresh rate.
export const row50 = 54.773,
  head50 = 14.592,
  period50 = 5.348
export function pressure50(seconds: number) {
  const t = seconds % period50
  return smooth(0.684, 1.226, t) * (1 - smooth(2.571, 3.482, t))
}

export function drift50(x: number, z: number, floor: number, t: number) {
  const open = smooth(-3.648, -2.491, x) * (1 - smooth(2.944, 4.273, x))
  const width = 1 - smooth(1.114, 1.53, Math.abs(z - row50))
  return floor >= head50 - 0.114 ? 3.67 * open * width * pressure50(t) : 0
}

export function sleeveMotion(
  t: number,
  clock: number | undefined,
  signal: number | undefined,
  straight: number | undefined,
  single: number | undefined,
  started: boolean,
  stopped: boolean,
  seen: boolean
) {
  const lift = signal == null ? Number(started) : smooth(0.154, 1.052, t - signal)
  const lean = straight == null ? Number(stopped) : smooth(0.021, 1.895, t - straight)
  const reply = single == null ? Number(seen) : smooth(0.003, 1.54, t - single)
  const gust = clock != null && !stopped ? pressure50(clock) : 0
  return [lift * (1 - lean), gust, reply]
}
