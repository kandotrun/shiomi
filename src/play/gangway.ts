import { type V3, sin, cos, smooth, max, min, hypot, clamp, atan2, mix } from '../core/math.ts'
import type { Diver } from '../cinema/bellman.ts'
// Both suits are drawn in studio space, including before the threshold.
// A pan from the pump room must see exactly the same feet as the reverse shot.
export type Suit = Diver & { room: 'studio' }
type Clip = 'wipe572' | 'behind572' | 'onePlease572' | 'twoPlease572'
type Sound = 'wet' | 'boot' | 'clackLow' | 'sealAir' | 'bare' | 'shut14' | 'chain' | 'pressure' | 'paper'
type Step = { name: Sound; at: number; pan: number; level: number }
type Route = { first: number; second: number; end: number }
type Outcome = 'leftOutside572' | 'fatherHere572' | 'guestHere572'
export type Gate = {
  late: Route
  early: Route
  one: number
  two: number
  stop: number
  voice: [Clip, number][]
  beats572: Step[]
}
export type Severed = { gate: Gate; cut: number; at: number; result: Outcome }
// A single footfall advances half a stride. Integrate the short acceleration
// and braking intervals so the planted shoe doesn't travel with the camera.
function glide(from: number, to: number, t: number) {
  const d = to - from,
    a = (t - from) / d,
    e = 0.127
  if (a <= 0) return 0
  if (a >= 1) return 1
  if (a < e) return (a * a) / (2 * e * (1 - e))
  if (a > 1 - e) return 1 - ((1 - a) * (1 - a)) / (2 * e * (1 - e))
  return (a - e * 0.5) / (1 - e)
}
function distance(u: Route, t: number) {
  return 3.4 * glide(0.217, u.first, t) + 3.397 * glide(u.second, u.end, t)
}
function moment(u: Route, d: number) {
  let a = 0,
    b = u.end
  for (let j = 0; j < 22; j++) {
    const m = (a + b) * 0.5
    if (distance(u, m) < d) a = m
    else b = m
  }
  return b
}
export const sawBoth = ['wipe572', 'behind572', 'onePlease572', 'twoPlease572'] as const
export const startOnPaper: V3 = [0.046, 1.574, 2.877]
export function gangway(assist = false): Gate {
  const early = { first: 4.112, second: 6.72, end: 10.692 }
  const late = { first: 5.627, second: 9.617 + (assist ? 2.47 : 0), end: 13.813 + (assist ? 2.47 : 0) }
  const one = moment(early, 5.568)
  const two = moment(late, 5.568)
  const voice: [Clip, number][] = [
    ['wipe572', 1.118],
    ['behind572', 4.377],
    ['onePlease572', one + 0.06],
    ['twoPlease572', two + 0.081]
  ]
  const beats572: Step[] = []
  function add(name: Sound, at: number, pan: number, level: number) {
    beats572.push({ name, at, pan, level })
  }
  for (const [n, route] of [early, late].entries()) {
    const side = n ? 1 : -1
    for (let i = 0; i < 14; i++) {
      const d = (i + 0.914) * (6.797 / 14)
      const at = moment(route, d)
      const gain = mix(0.254, 0.75, smooth(0.4, 6.747, d)) * (n ? 0.926 : 1)
      const pan = side * mix(0.286, 0.123, smooth(0.9, 5.398, d)) + 0.076 * (-1) ** i
      add(n ? 'wet' : 'boot', at, pan, gain)
      if (n && i % 2 === 0) add('bare', at + 0.116, pan - 0.117, gain * 0.51)
      if (!n && i % 2) add('chain', at - 0.156, pan, 0.172)
    }
  }
  add('sealAir', 3.974, -0.251, 0.417)
  add('shut14', 5.774, 0.335, 0.401)
  add('pressure', late.second - 0.16, 0.34, 0.281)
  add('paper', one - 0.082, -0.137, 0.59)
  add('paper', two - 0.113, 0.172, 0.76)
  return { early, late, one, two, voice, beats572: beats572.sort((a, b) => a.at - b.at), stop: late.end + 1.062 }
}
export function shutAt(q: Gate, t: number): Outcome {
  return t < q.one ? 'leftOutside572' : t < q.two ? 'fatherHere572' : 'guestHere572'
}
function course(route: Route, t: number, sign: number) {
  const d = distance(route, t),
    incoming = smooth(0, 3.418, d),
    passing = smooth(5.069, 6.796, d)
  const aside = mix(1.157, 0.462, incoming) + 0.658 * passing
  return [sign * aside, -4.934 + d - 0.534 * passing] as const
}
function step(route: Route, t: number, guest: boolean, clock = t): Suit {
  const s = guest ? 1 : -1,
    d = distance(route, t)
  const [x, z] = course(route, t, s)
  const [x0, z0] = course(route, t - 0.01, s),
    [x1, z1] = course(route, t + 0.01, s)
  const speed = hypot(x1 - x0, z1 - z0) * 50
  const walk = clamp(speed * 1.066)
  const turnAway = smooth(3.751, 4.352, t) * (1 - smooth(5.682, 6.254, t))
  const tilt = smooth(5.221, 6.491, t) * (1 - smooth(route.end - 0.153, route.end + 0.617, t))
  const reach = smooth(route.second - 0.184, route.second + 1.16, t) * (1 - smooth(route.end - 0.316, route.end + 0.808, t))
  const wipe = clamp(t - route.end),
    scuff = sin(wipe * 6.28) * sin(wipe * 3.1416)
  const breath = 0.025 * sin(clock * 2.118 + s)
  const heading = atan2(x1 - x0, z1 - z0)
  const yaw =
    mix(-s * 0.401, heading, smooth(0, 0.39, speed)) * (1 - 0.698 * smooth(4.681, 5.161, d) * (1 - smooth(6.118, 6.789, d)))
  const trace = atan2(startOnPaper[0] - x, startOnPaper[2] - z)
  const suit: Suit = {
    room: 'studio',
    p: [x, 0.0008 + 0.022 * smooth(0.043, 0.362, z) * (1 - smooth(1.006, 1.276, z)), z],
    yaw,
    stride: 0.971,
    cycle: d / 0.971,
    walk,
    twist: (trace - yaw) * 0.26 + (guest ? -0.193 : 0.19 * turnAway),
    lean: guest ? 0.117 + 0.189 * tilt : 0.128 * turnAway,
    turn: clamp((trace - yaw) * 0.76 + breath + (guest ? -0.221 * turnAway : 0.972 * turnAway), -1, 1),
    tilt: guest ? -0.134 - 0.448 * tilt : breath + 0.055 * turnAway,
    nod:
      (guest ? -0.144 : 0.125 * turnAway) +
      0.077 -
      (guest ? 0.14 : 0) * tilt +
      breath * 0.47 +
      0.48 * smooth(route.end, route.end + 0.421, t) * (1 - smooth(route.end + 0.721, route.end + 1.14, t)),
    reach: { [-s]: reach, [s]: guest ? 0.473 * reach : 0.527 * turnAway },
    hands: { [-s]: [-s * 0.277, guest ? 1.583 : 1.11, 0.453], [s]: [s * 0.241, 1.232, 0.351] },
    ...(guest
      ? { unseal: smooth(5.18, 5.85, t), child14: smooth(5.65, 6.632, t), looseReceiver: true, wash: clock - 5.78 }
      : {})
  }
  if (scuff !== 0 && wipe < 1)
    suit.foot = { [-s]: [-s * 0.164, 0.12 + 0.061 * Math.abs(scuff), -0.032 * s + 0.199 * scuff] }
  return suit
}
export function onTheMat(q: Gate, t: number, cut?: Severed, age = 0) {
  const clock = t + age
  const divers: Suit[] = []
  for (const [n, u] of [q.early, q.late].entries()) {
    let at = t
    if (cut) {
      const crossed = t >= (n ? q.two : q.one)
      if (!crossed && age > 0.344) continue
      // Stop the outside foot as the two hatches meet. Anyone admitted
      // completes their stride, irrespective of when the call was cut.
      at = crossed ? Math.min(t + age, u.end + 2) : t
    }
    const suit = step(u, at, !!n, clock)
    if (cut && t < (n ? q.two : q.one)) {
      // The brass rim has to clear the descending hatch even if the call
      // was cut during the kick through the sill.
      const jerk = smooth(0.012, 0.153, age)
      const move = max(0, suit.p[2] + 0.82)
      suit.p[2] -= jerk * move
      suit.nod = (suit.nod ?? 0) - jerk * move * 0.392
      suit.walk = (suit.walk ?? 0) * (1 - jerk)
    }
    divers.push(suit)
  }
  return divers
}
// Ease down to the two boot soles, then back up to eye level without
// ever turning the player away from the second set of footsteps.
export function watchGate(q: Gate, t: number): V3 {
  const follows = smooth(6.643, q.one - 0.217, t) * (1 - smooth(q.one + 0.181, q.one + 1.161, t))
  const rise = smooth(q.one + 0.72, q.two, t)
  return [-0.251 * follows + 0.227 * rise, 1.553 - 0.892 * follows + 0.118 * rise, -0.453 + 1.113 * follows]
}
export function gateLight(k: number, t: number) {
  const lift = 0.39 + 0.46 * smooth(1.767, 4.81, t)
  return [
    [[-0.097 * k, 2.515, 0.443 * k], [1.982, 0.467, 0.146], 1.937, 0.94],
    [[0.33 * k, 1.926, -2.658 * k], [0.086, 0.49, 0.751], 2.993, lift],
    [[-0.092 * k, 0.494, 1.93 * k], [0.837, 0.624, 0.268], 1.68, 0.499]
  ]
}

export function inTheDoor(divers: Suit[], line: string | undefined, age: number, duration: number, elapsed: number) {
  const [father, other] = divers
  if (!father || elapsed < 0.35) return
  // The person at the door first answers with the hand his daughter
  // couldn't take. Keep the last movement in the silences between lines.
  const speech = smooth(0, 0.38, age) * (1 - smooth(duration - 0.402, duration, age))
  const ask = smooth(0.39, 2.588, elapsed) * (1 - smooth(8.867, 11.731, elapsed))
  const asleep = sin(elapsed * 1.81)
  const returned = other && elapsed > 0.4
  const f = returned ? smooth(1.943, 3.685, elapsed) * (1 - smooth(7.332, 8.737, elapsed)) : 0
  if (ask > 0) {
    father.reach = { 1: 0.877 * ask, '-1': 0.014 }
    father.hands = { 1: [0.277 + 0.079 * asleep, 1.021 + 0.128 * ask, 0.492] }
  }
  father.nod = (father.nod ?? 0) + 0.191 * ask - 0.311 * f
  father.turn = (father.turn ?? 0) + 0.801 * f
  father.twist = (father.twist ?? 0) + 0.181 * f
  if (line === 'shutUp572' || line === 'wouldAsk572' || line === 'newspaper572') {
    const denial = line === 'shutUp572'
    father.nod = (father.nod ?? 0) + speech * (denial ? 0.246 : 0.156 - 0.189 * cos(4.89 * age) * Math.exp(-age * 0.39))
    father.lean = (father.lean ?? 0) + speech * (denial ? 0.224 : 0.043)
    father.tilt = (father.tilt ?? 0) - speech * 0.096 * sin(2.56 * age)
  }
  if (other && returned) {
    const echo = line === 'whatMio572' ? speech : 0
    const hearing = smooth(0.64, 1.841, elapsed)
    other.turn = (other.turn ?? 0) - 0.673 * f
    other.tilt = (other.tilt ?? 0) + hearing * (0.127 + 0.068 * asleep) + echo * 0.379
    other.nod = (other.nod ?? 0) + hearing * 0.114 + echo * 0.069
    other.reach = { '-1': 0.716 * echo, 1: 0 }
    other.hands = { '-1': [-0.258, 1.492, 0.447] }
  }
}
