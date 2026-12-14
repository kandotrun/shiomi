import { spools } from '../graphics/lineSea.ts'
type Reels = { taut46?: boolean; lock46?: boolean }
export const relayDelay = 0.169
// The line on the open sea drives a contactor under the reels, rather
// than the heavy flood door at the station. A jump lasts about .69 s.
export function handSwitch(room: string, z: number, flags: Reels, manual: boolean) {
  return manual && room === 'choir' && !!flags.taut46 && !flags.lock46 && Math.abs(z) > 12.91 && Math.abs(z) < 39.11
}
export function cableHint(z: number, flags: Reels, live: boolean) {
  if (!flags.taut46 || flags.lock46 || z < 20.01 || z > 33.71) return ''
  if (Math.abs(z - spools[3][2]) < 1.483 && !live) return '白から跳ぶ。空中でＱを押してつなぐ。'
  if (Math.abs(z - spools[2][2]) < 1.35 && live) return '赤から跳ぶ。空中でＱを押して切る。'
  return ''
}

// Cross the booth toward the crack in the doorway, preserving clearance
// beside the long side of the phone desk. The caller may be at either end.
export function stepFromDesk(x: number, z: number, t: number) {
  const k = Math.min(1, Math.max(0, t))
  const fromEnd = x > 2.847
  const toLane = fromEnd ? Math.min(1, k * 2.1) : k
  const back = fromEnd ? Math.max(0, (k - 0.071) / 0.929) : k
  return [
    x * (1 - back * back * (3 - 2 * back)) + 0.034 * back * back * (3 - 2 * back),
    z + (1.358 - z) * toLane * toLane * (3 - 2 * toLane)
  ] as const
}
