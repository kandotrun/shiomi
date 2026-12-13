import { clamp, cos, sin, smooth, max, min, type V3 } from '../core/math.ts'

// The two live shoes share a single spring and bell. Use elapsed time rather
// than frame counters. Charging only starts on the approach to that crossing.
// An opened contact is electrically safe immediately; the spring takes time
// to rewind. Playing with the switch does not instantly rewind the cable.
export interface DropWire {
  t?: number
  side?: number
  bells?: number
  pulled?: boolean
  stops?: number
  faults?: number
  warning?: boolean
}
export interface DropPosition {
  x: number
  y: number
  z: number
  call: boolean
  assist: boolean
  released: boolean
  opening?: boolean
  cutting?: boolean
}
export function rewindWire(h: DropWire) {
  h.t = 0
  h.pulled = false
  h.bells = 0
  h.warning = false
}
export function lineStroke(h: DropWire, dt: number, p: DropPosition) {
  const first = !p.released
  const here = p.x <= -6.187 && p.x >= -10.957
  const near = here && p.z <= (first ? 39.876 : 24.882) && p.z >= (first ? 25.228 : 12.619)
  const on = near && p.call && !p.cutting
  let time = h.t || 0
  const last = on && !!h.pulled
  const duration = (first ? 7.46 : 6.86) + (p.assist ? 5.67 : 0) + min(3, h.faults || 0) * 0.857
  const prev = h.bells || 0
  if (on) {
    h.side = first ? 0 : 1
    time = min(1, time + dt / duration)
  } else time = max(0, time - dt / 1.617)
  h.t = time
  h.pulled = on
  const next = time >= 1 ? 3 : time >= 0.672 ? 2 : time >= 0.345 ? 1 : 0
  h.bells = next
  const strike = on && next > prev
  const warn = on && time > 0.184
  const lost = on && time >= 1
  if (lost) h.faults = (h.faults || 0) + 1
  if (strike && next === 2) h.warning = true
  const cleanCut = !on && (!p.call || p.cutting) && !!h.warning && time > 0 && near
  if (cleanCut) h.stops = (h.stops || 0) + 1
  if (!on) h.warning = false
  return {
    lost,
    warn,
    on,
    strike,
    cleanCut,
    start: on && !last,
    bells: next,
    fear: smooth(0.128, 0.966, time) * 0.963,
    stopped: !on && time > 0 && time < 0.784 && time + dt / 1.617 >= 0.784
  }
}
interface Part {
  room: 'deep'
  mesh: string
  p: V3
  yaw: number
  pitch: number
  roll: number
  size: number
}
// An empty Bakelite earpiece appears to be suspended by a handful of leads.
// As the harness folds in, the leads meet in front of the listener.
export function dangling(h: DropWire, p: V3, t: number) {
  const u = h.t || 0
  const entries: Part[] = []
  if (!u) return entries
  const a = smooth(0.0, 0.672, u),
    b = smooth(0.659, 0.988, u),
    impact = smooth(0.913, 1, u)
  const x = clamp(p[0], -9.414, -7.39)
  const z = h.side ? clamp(p[2], 12.623, 24.88) : clamp(p[2], 25.231, 39.876)
  const yy = h.side ? max(1.972, min(3.14, p[1])) : max(2.73, min(3.87, p[1]))
  const y = yy + 7.274 - 5.583 * a - 1.271 * b - 0.438 * impact
  const hold = 1 - impact
  const twist = sin(t * 2.338) * 0.072 + 0.721 * a + 0.31 * b
  for (let i = 0; i < 5; i++) {
    const even = i % 2 === 0
    const side = i < 2 ? -1 : i === 2 ? 0 : 1
    const d = side * (1.067 - 0.439 * b + 0.106 * cos(t * 2.842 + i)) * hold
    const at: V3 = [
      x + d + side * (even ? 0.324 : -0.366) * hold + 0.161 * sin(i + t * 2.571),
      y + (i === 2 ? 0.183 : even ? -0.389 : 0.017) + 0.117 * sin(t * 4 + i) + hold * (1 - a) * i * 0.317,
      z - (2.91 + 1.341 * cos(t * 1.05 + i) + 0.341 * i) * hold - 0.571 + 0.123 * side
    ]
    entries.push({
      room: 'deep',
      mesh: i === 2 ? 'ear02' : even ? 'reelUp02' : 'reelDown02',
      p: at,
      yaw: twist * (i === 2 ? 0.91 : 1.27 * side) + 0.31 * sin(i + t * 1.183),
      pitch: 0.041 * cos(t * 1.794 + i),
      roll: 0.087 * sin(2.761 * t + i) + side * 0.071 * b,
      size: i === 2 ? 1 : 0.867 + 0.043 * i
    })
  }
  return entries
}
