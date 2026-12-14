import { type V3, sin, cos, TAU, PI, smooth, mix, hypot, atan2, clamp, blend } from '../core/math.ts'
import type { Diver } from '../cinema/bellman.ts'

export type Admission59 = 'locked59' | 'dad59' | 'both59'
export type Earlier59 = { guestHere572?: boolean; fatherHere572?: boolean }
type Leg = { from: number; to: number; start: number; stop: number; shift: number }
type Cue59 = 'keyMio59' | 'rule' | 'leftHand59' | 'one59' | 'two59'
type Boot = {
  name: 'boot' | 'wet' | 'chain' | 'below14' | 'shut14' | 'jingle59' | 'grateMask' | 'sealAir' | 'shutter' | 'chime'
  at: number
  pan: number
  gain: number
}
type Visitor = Diver & { room: 'table58' }
export type Score59 = {
  first: Leg[]
  echo: Leg[]
  one: number
  two: number
  stop: number
  lines: [Cue59, number][]
  fx59: Boot[]
}
export type Cut59 = { who: Admission59; when: number; at: number; score: Score59 }

// Legs are measured in metres from the sill. A head, a shoulder or an
// outstretched wrist cannot trip the switch before the boots come inside.
const glide = (w: Leg, t: number) => {
  const u = clamp((t - w.start) / (w.stop - w.start)),
    e = 0.156
  if (u < e) return (u * u) / (2 * e * (1 - e))
  if (u > 1 - e) return 1 - ((1 - u) * (1 - u)) / (2 * e * (1 - e))
  return (u - e * 0.5) / (1 - e)
}
function pos(legs: Leg[], t: number) {
  let z = legs[0].from,
    x = legs[0].shift
  for (const [i, w] of legs.entries()) {
    const u = glide(w, t)
    z += u * (w.to - w.from)
    x += smooth(0, 1, u) * (w.shift - (i === 0 ? legs[0].shift : legs[i - 1].shift))
  }
  return [x, z]
}
function moment(w: Leg, z: number) {
  let a = w.start,
    b = w.stop
  for (let j = 0; j < 28; j++) {
    const t = (a + b) / 2
    if (mix(w.from, w.to, glide(w, t)) < z) a = t
    else b = t
  }
  return b
}
export const porchCues = ['keyMio59', 'rule', 'leftHand59', 'one59', 'two59'] as const
export function homecoming59(flags: Earlier59, assist = false): Score59 {
  // One pace, half a pace, nothing. The extra steps are the ones that
  // crossed into the studio with the player half an hour ago.
  const gap = flags.guestHere572 ? 0 : flags.fatherHere572 ? 0.83 : 1.516
  const more = gap + (assist ? 3.426 : 0)
  const first = [
    { from: -6.976, to: -1.443, start: 0.153, stop: 6.581, shift: -0.447 },
    { from: -1.443, to: -0.783, start: 7.041, stop: 8.183, shift: -0.406 },
    { from: -0.783, to: 0.731, start: 12.361, stop: 14.551, shift: -0.477 }
  ]
  const echo = [
    { from: -10.529 - gap, to: -3.142 - gap * 0.671, start: 0.373, stop: 8.824, shift: 0.477 },
    { from: -3.142 - gap * 0.671, to: -1.392, start: 9.572, stop: 11.829 + gap * 0.691, shift: 0.447 },
    { from: -1.392, to: -0.942, start: 12.658 + gap * 0.822, stop: 13.821 + gap, shift: 0.446 },
    { from: -0.942, to: 0.758, start: 15.899 + more, stop: 18.124 + more, shift: 0.518 }
  ]
  const one = moment(first[2], 0.394),
    two = moment(echo[3], 0.436)
  const fx59: Boot[] = []
  const tap = (name: Boot['name'], at: number, pan: number, gain: number) => fx59.push({ name, at, pan, gain })
  for (const legs of [first, echo]) {
    for (const w of legs) {
      for (let z = w.from + 0.397; z < w.to + 0.08; z += 0.491) {
        const at = moment(w, z)
        const gain = 0.912 - 0.59 * clamp(-z / 8.81)
        tap('boot', at, w.shift * 0.729, gain)
        tap('wet', at + 0.146, w.shift * 0.62, gain * 0.541)
      }
    }
  }
  tap('chain', 3.878, 0.263, 0.632)
  tap('sealAir', 5.426, 0.167, 0.533)
  tap('jingle59', 7.747, -0.128, 0.978)
  tap('jingle59', 9.294, -0.143, 0.427)
  tap('jingle59', 10.908 + gap * 0.413, 0.216, 0.513)
  tap('below14', 12.17, -0.328, 0.667)
  tap('shut14', one, -0.137, 0.693)
  tap('grateMask', two, 0.29, 0.984)
  tap('chain', two + 0.142, -0.214, 0.816)
  return {
    first,
    echo,
    one,
    two,
    stop: two + 2.632,
    fx59,
    lines: [
      ['keyMio59', 0.682],
      ['rule', 3.348],
      ['leftHand59', 8.635],
      ['one59', one + 0.043],
      ['two59', two + 0.05]
    ]
  }
}
export function arrival59(q: Score59, t: number): Admission59 {
  return t < q.one ? 'locked59' : t < q.two ? 'dad59' : 'both59'
}
export function caption59(q: Score59, t: number) {
  if (t < 6.829) return '鍵を持つ手を見る。Ｑで戸が閉まる。'
  if (t < 10.654) return '手前の人が、左手に鍵を持っている。'
  if (t < q.one) return 'もう一人は、右手。'
  if (t < q.two) return '一人、入った。'
  return '二人。'
}
function person(legs: Leg[], t: number, copy: boolean, act: number, age: number): Visitor {
  const [x, z] = pos(legs, t)
  const [x0, z0] = pos(legs, t - 0.01)
  const [x1, z1] = pos(legs, t + 0.01)
  const speed = hypot(x1 - x0, z1 - z0) * 50
  const walk = clamp(speed * 1.327)
  const gait = (z - legs[0].from) / 0.982
  const reach = copy
    ? smooth(9.687, 11.314, t) * (1 - smooth(14.374, 16.214, t))
    : smooth(6.332, 8.433, t) * (1 - smooth(11.793, 13.711, t))
  const left = copy ? -1 : 1
  const atDoor = smooth(-2.632, -1.21, z)
  const entered = smooth(0.084, 0.734, z)
  const look = atan2(-x, 1.69 - z)
  const heading = atan2(x1 - x0, z1 - z0)
  const yaw = mix(look * (0.552 + 0.213 * entered), heading, walk * 0.971)
  const trace = smooth(6.389, 7.621, t) * (1 - smooth(9.936, 11.788, t))
  const slow = sin(age * 2.428) * 0.0237
  const tilt = copy ? 0.13 * atDoor : -0.085 * trace
  const kw = copy ? -0.504 : 0.451
  const step = copy ? 0 : smooth(1.39, 2.984, act)
  const glance = copy ? 0 : smooth(0.236, 0.871, act) * (1 - smooth(1.428, 2.372, act))
  const breathe = 1 + sin(3.072 * age) * 0.0063
  const guest: Visitor = {
    room: 'table58',
    p: [x, 0.079, z],
    yaw,
    cycle: gait,
    stride: 0.982,
    walk,
    reach: { [left]: reach },
    hands: { [left]: [left * 0.234, 1.344 * breathe + slow, 0.536] },
    twist: kw * reach * 0.534 - 0.13 * entered,
    lean: (copy ? 0.06 : 0.013) + 0.072 * trace + 0.047 * glance,
    turn: (look - yaw) * 0.71 + slow - 0.12 * kw * trace + (copy ? 0.06 : -0.156) * glance,
    nod: 0.04 + 0.145 * trace + 0.107 * entered - 0.149 * step + 0.329 * glance,
    tilt: tilt + 0.051 * cos(age * 0.731),
    slump: kw * 0.081 * atDoor,
    key59: { side: left, wave: sin(age * 5.697) * (0.086 + 0.235 * walk) + 0.144 * reach + 0.039 * sin(21.404 * t), reach }
  }
  if (copy && entered > 0.001) guest.unseal = entered * 0.167 + 0.783 * smooth(0.032, 2.221, act)
  return guest
}
export function guests59(q: Score59, t: number, age: number, shut?: Cut59) {
  const act = shut ? Math.max(0, age - shut.at) : 0
  const a = person(q.first, t, false, act, age)
  const b = person(q.echo, t, true, Math.max(0, t - q.two) + act, age)
  if (!shut) return [a, b]
  const have = shut.who === 'locked59' ? 0 : shut.who === 'dad59' ? 1 : 2
  // On a cut, the door closes along the old mat seam. Once the blades
  // reach the jamb, no vertex from either suit straddles them.
  const f = smooth(0, 0.148, act)
  const hide = smooth(0, 0.283, act)
  for (const [i, p] of [a, b].entries()) {
    if (i < have) {
      p.p[2] = mix(p.p[2], Math.max(0.644, p.p[2]), f)
    } else {
      p.p[2] = mix(p.p[2], Math.min(-1.124, p.p[2]), f)
      if (hide >= 1) break
    }
    p.walk = (p.walk || 0) * (1 - f)
  }
  return hide >= 1 ? [a, b].slice(0, have) : [a, b]
}
export function glow59(t: number, q: Score59, off: boolean) {
  const little = 1 - smooth(11.691, 14.226, t)
  return [
    [[-0.128, 1.039, 1.47], [1.626, 0.679, 0.253], 1.862, 0.633 + 0.212 * little],
    [[0.474, 2.138, -0.617], [0.241, 0.716, 0.947], 2.047, off ? 0 : 1.216],
    [[-0.443, 1.675, -2.953], [1.577, 0.327, 0.083], 2.198, off ? 0 : 0.792]
  ]
}
