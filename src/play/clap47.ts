import { type V3, half, cos, sin, smooth, mix, clamp, TAU } from '../core/math.ts'

// The miniature on the pier is the actual prop from the town film, now
// driven by the tape. The red pin drops in the pause after 「ところが」.
export const cabinetOrigin: V3 = [3.913, 0.741, 45.361]
export const cabYaw = -half
export const stageFloor = 1.126
export const voiceAt47 = 1.288
export const firstRed47 = voiceAt47 + 0.777
export const lastRed47 = voiceAt47 + 3.774
export const return47 = voiceAt47 + 5.938
export const stop47 = return47 + 3.589
export const speech47 = [
  [voiceAt47, 'ところが。'],
  [voiceAt47 + 1.498, '女の子は、'],
  [voiceAt47 + 2.573, 'また、ひとりで、'],
  [voiceAt47 + 3.786, '外に出てしまったのです。'],
  [voiceAt47 + 5.641, ''],
  [return47, 'それきり、'],
  [return47 + 0.908, '女の子は、'],
  [return47 + 1.819, '帰ってきませんでした。']
] as const
export type ClapResult = 'firstClap47' | 'called47' | 'lastClap47' | 'noClap47'
export type Clockwork = {
  t: number
  assist: boolean
  stop: number
  outcome?: ClapResult
  held?: number
  cutAt?: number
  finished?: boolean
}
export function windUp47(assist = false): Clockwork {
  return { t: 0, assist, stop: assist ? stop47 + 2.47 : stop47 }
}
// Extend only the silent part on assist, so voices never slow down and
// the jaw, the captions and the escapement all use a single clock.
export function scoreTime47(q: Clockwork, t = q.t) {
  const next = q.cutAt ?? t
  if (!q.assist) return next
  return next - Math.max(0, Math.min(next - voiceAt47 - 5.614, 2.47))
}
export function clapResult47(q: Clockwork, timeout = false): ClapResult {
  if (timeout) return 'noClap47'
  const t = scoreTime47(q)
  if (t < firstRed47 - (q.assist ? 0.873 : 0)) return 'firstClap47'
  return t < (q.assist ? return47 : lastRed47) ? 'called47' : 'lastClap47'
}
export function strike47(q: Clockwork, timeout = false) {
  if (q.outcome) return false
  q.outcome = clapResult47(q, timeout)
  q.cutAt = q.t
  q.held = scoreTime47(q)
  return true
}
export const afterStrike47 = (q: Clockwork) => (q.cutAt == null ? -1 : q.t - q.cutAt)
export function advanceTo47(x: number, z: number, t: number): [number, number] {
  // Step clear of the transmitter jamb before moving across the pier.
  const byRack = z > 46.398
  const u = smooth(byRack ? 0.392 : 0, 0.904, t)
  return [mix(x, 1.431, u), mix(z, cabinetOrigin[2] + 0.039, smooth(0, byRack ? 0.779 : 0.904, t))]
}
export const cabinetPoint = (x: number, y: number, z: number): V3 => [
  cabinetOrigin[0] - z,
  cabinetOrigin[1] + y,
  cabinetOrigin[2] + x
]
const haul = (t: number) => smooth(voiceAt47 + 0.293, voiceAt47 + 4.798, t)
export function clockwork47(t: number, after = -1, outcome?: ClapResult) {
  const progress = haul(t)
  const step = TAU * 3.791 * progress
  const startled = smooth(0, 0.139, after) - smooth(0.142, 0.641, after)
  const swing = sin(after * 14.39) * startled
  const tug = smooth(firstRed47 - 0.196, firstRed47 + 0.218, t) * (1 - smooth(0, 0.396, after))
  const free = smooth(0.311, 0.996, after)
  const home = smooth(0.973, 2.671, after)
  const turn = smooth(0.151, 1.045, after)
  const missed = outcome === 'noClap47'
  const stop = missed ? 0 : home
  const dx = -0.218 + progress * 1.005 - 0.038 * startled
  const x = mix(dx, -0.368, stop)
  const stepping = clamp(
    (smooth(firstRed47 - 0.362, firstRed47 + 0.311, t) - smooth(lastRed47 + 0.171, lastRed47 + 1.044, t)) *
      (1 - smooth(0, 0.099, after)) +
      (missed ? 0 : sin(Math.PI * stop))
  )
  const pace = step + (missed ? 0 : stop * TAU * (2.141 + progress * 2.61))
  const jolt = (0.731 + 0.269 * cos(after * 54)) * startled
  const hop = 0.055 * jolt
  const late = smooth(lastRed47 + 0.192, return47 + 0.722, t)
  const bowed = missed ? late : late * (1 - turn)
  const coil = progress * 9.43 + 0.117 * sin(t * 5.46) + stop * 3.31
  const yaw = 0.199 + 0.743 * progress - 0.827 * stop - 0.613 * sin(Math.PI * stop)
  const orient = sin(2.31 * after) * free * 0.11 * (1 - smooth(2.771, 4.17, after))
  const chin = 0.118 + 0.346 * bowed + 0.131 * stepping * sin(pace) - 0.293 * startled - 0.288 * free + 0.11 * orient
  const foot = stageFloor + 0.171 + hop
  return {
    x,
    foot,
    hop,
    coil,
    yaw,
    orient,
    pace,
    walking: stepping,
    chin,
    tug,
    progress,
    turn,
    nod: bowed,
    palm: clamp(0.219 + 0.719 * tug - 0.178 * free + 0.17 * jolt),
    wave: clamp((missed ? 0 : smooth(0.241, 0.872, after)) * (1 - 0.573 * smooth(1.372, 2.11, after)) + 0.117 * swing),
    blink: outcome
      ? 0
      : smooth(firstRed47 - 0.082, firstRed47 + 0.049, t) * (1 - smooth(lastRed47 - 0.009, lastRed47 + 0.091, t)),
    gate: smooth(0.611, 0.991, t) * (missed ? 1 : 1 - smooth(2.053, 2.584, after)),
    bell: 0.391 * sin(after * 26.47) * jolt,
    pulley: mix(0.289, 0.87, progress) - 0.148 * free,
    loose: free,
    home: stop
  }
}
