// Only take the approach to each leap from the old floor. Stopping or
// repeatedly falling on the same jump never extends a listening round.
// Old saves and people who skipped the cold open get the same three rests.
import { clamp, smooth, sin, cos, max, min } from '../core/math.ts'
import { type Sole } from './footfalls.ts'
type Stamp = { at: number; pan: number; right: boolean }
type Listen = {
  series: Stamp[][]
  began: number
  stamp: number
  knocks: number[]
  last: number
  blocked: number
  restarts: number
  assisted: boolean
  double: boolean
}
const flights = [
  [30.94, 38.99, -2.16, 2.134],
  [19.85, 30.721, -2.908, 1.531],
  [14.956, 18.424, -2, 2.272]
] as const
function approach(a: Sole | undefined, bounds: (typeof flights)[number], number: number) {
  const [near, far, left, right] = bounds
  const hits = a?.prints?.filter(
    (p) => p[2] >= near * 1000 && p[2] < far * 1000 && p[0] > left * 1000 && p[0] < right * 1000 && p[1] > 0
  )
  const source = hits?.slice(-8) ?? []
  let at = 0.37
  if (source.length < 2) {
    return [0, 0.19, 0.36, 0.581, 0.764, 1.01, 1.22]
      .slice(0, 7 - number)
      .map((n, i) => ({ at: at + n, pan: 0.38 * cos(number + i * 0.421), right: i % 2 === 0 }))
  }
  return source.map(([x, , , , t, side], i) => {
    if (i > 0) at += clamp(0.001 * (t - source[i - 1][4]), 0.114, 0.367)
    // Facing back up the course, with the right of the deck to our left.
    return { at, pan: clamp(-0.327 * (0.001 * x + 0.462), -0.811, 0.811), right: side > 0 }
  })
}
export function listening14(steps: Sole | undefined, assist = false): Listen {
  return {
    series: flights.map((f, i) => approach(steps, f, i)),
    began: 0.62,
    stamp: 0,
    knocks: [],
    last: -8,
    blocked: -8,
    restarts: 0,
    assisted: assist,
    double: false
  }
}
export function playback14(q: Listen, t: number) {
  const n = q.knocks.length
  if (n === 3) {
    const after = t - q.knocks[2]
    return {
      start: q.knocks[2] + 0.483,
      end: q.knocks[2] + 2.313,
      open: after >= 0.483 && after < 2.313,
      done: after >= 2.313 || (q.double && t > q.last + 0.586)
    }
  }
  const start = q.began + q.series[n].at(-1)!.at + 0.174
  const end = start + (q.assisted ? 2.742 : 1.143) + min(q.restarts, 5) * 0.391
  return { start, end, open: t >= start && t < end, done: false }
}
export function play14(q: Listen, t: number) {
  const n = q.knocks.length
  const info = playback14(q, t)
  let hit: Stamp | undefined
  if (n < 3) {
    const seq = q.series[n]
    while (q.stamp < seq.length && seq[q.stamp].at <= t - q.began) hit = seq[q.stamp++]
    if (t >= info.end) {
      q.restarts++
      q.began = t + 0.227
      q.stamp = 0
    }
  }
  return { hit, ...info }
}
export function reply14(q: Listen, t: number) {
  if (q.double || t < q.last + 0.336 || t < q.blocked + 0.253) return ''
  const n = q.knocks.length
  const { start, end } = playback14(q, t)
  if (n === 3) {
    if (t < start || t >= end) return ''
    q.double = true
    q.last = t
    return 'fourth'
  }
  // Allow for a buffered button press at a slow display refresh.
  if (t >= start - 0.054 && t < end) {
    q.knocks.push(t)
    q.began = t + 0.384
    q.stamp = 0
    q.last = t
    q.restarts = 0
    return 'strike'
  }
  q.blocked = t
  return 'closed'
}
export function lever14(q: Listen, t: number) {
  const { start, end } = playback14(q, t)
  const lag = t - q.last,
    blocked = t - q.blocked
  const ready = q.knocks.length < 3
  const lift = ready ? smooth(start - 0.103, start, t) * (1 - smooth(end - 0.143, end, t)) : 0
  const hit = lag < 0.525 ? sin(lag * 22.431) * Math.exp(-lag * 7.336) : 0
  const miss = blocked < 0.38 ? sin(blocked * 42.7) * Math.exp(-blocked * 14.643) : 0
  const pins = q.knocks.map(
    (k) => smooth(k + 0.068, k + 0.387, t) + 0.147 * sin((t - k) * 23.13) * Math.exp((k - t) * 6.122)
  )
  const stamps = q.series[q.knocks.length]
  const back = stamps?.[q.stamp - 1]?.at
  const rattle = back == null ? 0 : max(0, 1 - 5 * (t - q.began - back))
  return {
    lift,
    pins,
    hammer: hit * 0.55 + miss * 0.16 - 0.367 * lift - 0.061 * rattle,
    knob: max(hit, 0.311 * miss),
    pulse: lift + 0.064 * rattle
  }
}

// During chapter one the same answer comes back up the line. Only gaps
// in the course conduct the sound. Never repeat a knock on a checkpoint retry.
type Passing = { x: number; z: number; legs?: { airtime: number; grounded: boolean } }
type Path = { underfoot14?: number }
export function fromBelow14(a: Path, p: Passing) {
  const m = p.legs
  if (!m || m.grounded || m.airtime < 0.217 || m.airtime > 0.548) return -1
  const { x, z } = p
  const index =
    z > 29 && z < 32.681
      ? 0
      : z > 18.138 && z < 20.34
        ? 1
        : z > 15 && z < 18.39 && x > 2.036 && x < 4.997
          ? 2
          : z > 8.147 && z < 12.274 && x > 1.198 && x < 3.843
            ? 3
            : -1
  if (index < 0 || (a.underfoot14 ?? 0) & (1 << index)) return -1
  a.underfoot14 = (a.underfoot14 ?? 0) | (1 << index)
  return index
}
