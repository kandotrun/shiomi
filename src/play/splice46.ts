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
