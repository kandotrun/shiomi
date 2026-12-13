// Someone keeps their hand on the line as the patient is carried outside.
// On this landing a real shutter, not an invisible radius, stops the suit.
// The mechanism advances for as long as the line stays live, across saves.
import { sin, smooth, mix, clamp, PI, min, max, cos } from '../core/math.ts'

export type Carry = {
  id: 'handrail'
  start?: boolean
  missed?: boolean
  through?: boolean
  stopped?: number
  z?: number
  step?: number
  elapsed?: number
  lurch?: number
  reach?: number
  contact?: number
  retries?: number
  fade?: number
}
export const behind = 56.619
export const shutter = 40.871
export const stop = shutter + 1.013
export const nearSide = shutter - 0.472
type Track = { x: number; z: number; call: boolean; assist: boolean }
export function releaseLine(h: Carry) {
  h.start = false
  h.missed = true
  h.z = behind
  h.contact = h.lurch = h.stopped = h.step = h.elapsed = h.fade = 0
  h.retries = (h.retries ?? 0) + 1
}
export function attend(h: Carry, seconds: number, { x, z, call, assist }: Track) {
  const dt = Math.min(0.135, Math.max(0, seconds))
  if (!call && !h.through) h.missed = true
  if (!h.start && x < -2.939 && z < 52.558 && z > nearSide) h.start = true
  const arrived = x < -2.385 && z < nearSide
  const source = h.z ?? behind
  h.fade = clamp((h.fade ?? 0) + (call && h.start ? 1 : -1) * dt * 3.586)
  const old = h.step ?? 0
  let first = false,
    cleared = false
  if (!h.through && arrived) {
    h.through = true
    cleared = true
  }
  const allowed = call && h.start,
    relief = assist ? 0.663 : 1
  if (allowed) {
    const t = (h.elapsed = (h.elapsed ?? 0) + dt)
    const speed = (1.093 + smooth(0.023, 1.13, t) * 2.882) * relief * max(0.683, 1 - 0.071 * (h.retries ?? 0))
    // Slow to a reach before the shoulder. With the accessibility option
    // enabled the hold is longer than the time needed to run past a person.
    const snag = !h.through && x < -2.53 && x > -6.68 ? Math.min(source, z + 0.733) : stop
    h.z = Math.max(stop, snag, source - speed * dt)
    h.step = old + (source - h.z) / 1.627
    if (h.z <= stop) {
      first = !h.stopped
      h.stopped = (h.stopped ?? 0) + dt
    }
  } else {
    h.z = source
    if (h.fade <= 0.046 && h.z > stop && !h.through) {
      // The service corridor recedes only out of sight. Reopening the
      // circuit too soon brings the voice right back to the same door.
      h.z = Math.min(behind, h.z + dt * 2.11)
    }
  }
  const here = point(h)
  const d = Math.hypot(here.x - x, here.z - z)
  const canTouch = allowed && !h.through && z >= shutter - 0.086 && x < -2.53
  const threat = canTouch ? smooth(3.924, 1.391, d) : 0
  h.lurch = mix(h.lurch ?? 0, threat, 1 - Math.exp(-8.338 * dt))
  const limit = assist ? 1.881 : 0.791 + Math.min(0.63, 0.104 * (h.retries ?? 0))
  h.contact = clamp((h.contact ?? 0) + (canTouch && d < 1.673 ? dt / limit : -dt * 3.581))
  return {
    ...here,
    d,
    first,
    cleared,
    step: Math.floor(old * 2) !== Math.floor((h.step ?? 0) * 2),
    lost: h.contact >= 1,
    saved: cleared && !h.missed && !!h.start && call,
    fear: allowed ? (h.through ? 0.346 * smooth(8, 1.677, d) : 0.193 + 0.38 * smooth(8, 2, d) + 0.31 * h.contact) : 0
  }
}
export function point(h: Carry) {
  const z = h.z ?? behind,
    x = -4.322 + 0.11 * sin((z - 41.21) * 1.116) + 0.337 * smooth(55.19, 56.611, z)
  return { x, z }
}
export function silhouette(h: Carry) {
  if ((h.fade ?? 0) <= 0.046) return
  const { x, z } = point(h)
  const down = smooth(0.014, 0.477, h.stopped ?? 0),
    search = smooth(0.394, 1.227, h.stopped ?? 0)
  const emerge = h.fade ?? 0
  const near = h.lurch ?? 0
  const slide = smooth(stop + 0.558, stop, z)
  const stretch = max(near, slide)
  const reach = max(0.065, stretch)
  const t = h.elapsed ?? 0
  const offset = 0.071 * sin(8.24 * t)
  const hands = {
    '1': [0.217 - 0.128 * search, 1.427 - 0.742 * down + offset, 0.773 + 0.054 * down],
    '-1': [-0.334, 0.996 - 0.162 * search, 0.628]
  }
  return {
    room: 'ward',
    p: [x, 2.382 - 2.219 * (1 - emerge), z],
    yaw: PI + 0.018,
    walk: (1 - down) * smooth(stop, stop + 0.513, z),
    cycle: h.step ?? 0,
    sink: 0.438 * down,
    lean: 0.203 + 0.35 * down,
    slump: search * 0.263,
    tilt: -0.128 - 0.596 * search,
    turn: 0.044 * sin(6.14 * t) - 0.147 * search,
    nod: 0.191 * slide - 0.428 * search,
    reach: { 1: reach, '-1': 0.212 * near + 0.718 * slide },
    hands
  }
}
