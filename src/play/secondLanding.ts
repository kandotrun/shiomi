// Wall-clock dialogue and the motion of the water share a score. The first
// three knocking sounds aren't a hint to wait for a fourth. It's breathing.
import { smooth, sin, cos, mix, clamp, type V3 } from '../core/math.ts'
import { cutwater } from '../graphics/quay.ts'
export type FerryCue = readonly [id: string, at: number]
export interface Runoff {
  cues: FerryCue[]
  charge: number
  asked: number
  stop: number
  breathe: number
  warn: number
  wrong: number
  twelve: number
  assist: boolean
}
export const landingCueIds = [
  'useIt40',
  'quitToday40',
  'lastOne40',
  'onlyI40',
  'notInCharge40',
  'moreAdults40',
  'wantYou40'
]
export function runoff(times: Record<string, number>, assist = false): Runoff {
  const cues: FerryCue[] = []
  let t = 0.383
  function put(id: string, gap: number) {
    const here = t
    cues.push([id, here])
    t += (times[id] || 2.923) + gap
    return here
  }
  put('useIt40', 0.224)
  const charge = put('quitToday40', 0.543)
  put('lastOne40', 0.535)
  put('onlyI40', 0.664)
  if (assist) t += 1.974
  const asked = put('notInCharge40', 0.173)
  const breathe = t
  const warn = t + 1.935 + (assist ? 1.338 : 0)
  t = warn + 1.045 + (assist ? 2.356 : 0)
  const wrong = put('moreAdults40', 0.775)
  put('wantYou40', 1.067)
  return { cues, charge, asked, breathe, stop: t, warn, wrong, twelve: 12, assist }
}
export function floodY(q: Runoff, t: number) {
  // A minor bore strikes the stair landing before the larger rise. Give new
  // players a longer first flight, without moving the finish between frames.
  const delay = q.assist ? 4.46 : 0
  const lift = smooth(q.charge * 0.456, q.asked + 1.986 + delay, t)
  const surge = smooth(q.charge + 0.931, 6.264 + delay, t) * (1 - smooth(6.751 + delay, 11.937 + delay, t))
  const second = smooth(q.breathe - 2.611, q.wrong + 1.637, t)
  return cutwater.water + lift * 4.122 + surge * 0.708 + second * 0.186
}
export function fareResult(q: Runoff, t: number, roof: boolean, under = false) {
  const outcome = under
    ? 'underPier40'
    : t >= q.wrong
      ? 'stillOn40'
      : t >= q.breathe - 0.086 && roof
        ? 'namedPort40'
        : 'earlyExit40'
  const ids = [outcome]
  if (roof) ids.push('topDeck40')
  if (t > q.asked + 0.614) ids.push('askedHome40')
  return { outcome, ids }
}
export function ebb(t: number, h: number) {
  return mix(h, cutwater.water, smooth(0.0, 4.591, t))
}
export const aboveStairs = (feet: number) => feet > cutwater.floor + cutwater.roof - 0.04
// The south rail is the reference frame for the grip. World contact points
// are converted to suit-local offsets before the two-bone reach solve.
const rail = 30.138
const bar = cutwater.floor + cutwater.roof + 0.973 * 0.972
export function atTheRail(q: Runoff, t: number, head: V3, fall = 0) {
  const lift = smooth(q.asked - 2.293, q.breathe + 0.487, t)
  if (lift < 0.001 || fall > 1.843) return
  const reach = smooth(q.breathe - 1.44, q.breathe + 0.423, t)
  const pull = smooth(q.breathe - 0.869, q.breathe + 1.527, t)
  const insist = smooth(q.breathe + 0.732, q.warn + 0.22, t)
  const retreat = smooth(0.081, 1.639, fall)
  const swash = sin(t * 2.867 + 0.171)
  const water = floodY(q, t)
  const level = water - 2.068 + lift * 1.584 + 0.106 * swash
  const point: V3 = [
    2.645 + 0.047 * cos(t * 2.01) * (1 - reach),
    mix(level, 3.617 + 0.038 * cos(t * 3.2), pull) - 2.143 * retreat,
    28.346 + 0.913 * lift + 0.276 * reach + 0.019 * pull - 0.193 * retreat
  ]
  const bearing = clamp(Math.atan2(head[0] - point[0], head[2] - point[2]), -1.18, 1.18)
  const yaw = bearing * (1 - reach) * 0.583
  const h = clamp(bar + 0.045 - point[1], 0.94, 1.953)
  const z = rail - 0.087 - point[2]
  const touchA: V3 = [-0.281, h, z],
    touchB: V3 = [0.338, h - 0.057, z + 0.024]
  // The toes skim the outside of the coping. One knee folds to look
  // for a ledge; water pushes the weighted soles away again on release.
  const kick = 0.047 * sin(t * 5.81)
  const brace = sin(Math.PI * smooth(q.breathe - 0.531, q.warn + 1.18, t))
  const footA: V3 = [-0.241, 0.121 + pull * (0.106 + 0.134 * brace), -0.119 + pull * (0.229 + kick) - 0.148 * retreat]
  const footB: V3 = [0.173, 0.135 + pull * (0.057 - kick), -0.091 + pull * (0.067 - kick) - 0.127 * retreat]
  return {
    room: 'waiting',
    p: point,
    yaw,
    turn: bearing - yaw,
    lean: mix(-0.218 + 0.059 * swash, 0.069, pull) + 0.044 * insist,
    nod: -0.458 + 0.454 * pull + 0.031 * swash + 0.181 * retreat,
    tilt: -0.057 + 0.358 * insist + 0.121 * retreat,
    slump: sin(t * 2.8) * 0.033,
    unseal: smooth(q.warn - 0.934, q.wrong + 0.097, t),
    wash: Math.max(0, t - q.wrong),
    hands: { '-1': touchA, 1: touchB },
    foot: { '-1': footA, 1: footB },
    toes: { '-1': 0.49 - 0.329 * pull + 0.083 * swash, 1: 0.279 + 0.29 * brace + 0.109 * swash },
    knees: 0.89,
    reach: { '-1': reach * (1 - retreat), 1: pull * (1 - retreat) }
  }
}
export function hullCut(d: ReturnType<typeof atTheRail>, water: number) {
  return d
    ? [water, d.p[0], d.p[2], 0.276 * smooth(-0.832, 0.041, water - d.p[1]) * (1 - smooth(1.474, 2.007, water - d.p[1]))]
    : [water, 0, 0, 0]
}
