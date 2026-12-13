// Rewind line, municipal sound archive. The motor advances the track in
// metres of belt, not projected metres. The same differential drives the
// teeth, the printed inspection marks and the floor under the caller.
import { cos, sin, PI, hypot, clamp, type V3 } from '../core/math.ts'

export const beltX = -14.377,
  highZ = 30.276,
  lowZ = 19.694
const above = 4.306,
  below = 0.231,
  rise = above - below,
  run = highZ - lowZ
export const drumR = 0.417,
  slope = rise / run,
  pitch = Math.atan(slope),
  length = hypot(run, rise)
export const high: V3 = [beltX, above, highZ],
  low: V3 = [beltX, below, lowZ]
export const loop = length * 2 + PI * 2 * drumR,
  numLinks = 92,
  linkLength = loop / numLinks
export function floorHeight(z: number) {
  return below + slope * clamp(z - lowZ, 0, run)
}
export function surface<T extends { y: number; z: number; slope?: number }>(tile: T, z: number): T {
  if (!tile.slope) return tile
  return { ...tile, y: tile.y + (z - tile.z) * tile.slope }
}
export type Motor = { offset: number; speed: number }
export function drive(m: Motor, engaged: boolean, assist: boolean, dt: number) {
  const to = engaged ? (assist ? 1.242 : 2.623) : 0
  const d = to > m.speed ? 3.199 : 6.727
  const advance = Math.min(dt, Math.abs(to - m.speed) / d)
  const speed = m.speed + Math.sign(to - m.speed) * d * advance
  const travel = (m.speed + speed) * advance * 0.5 + to * (dt - advance)
  m.offset = (m.offset + travel) % loop
  m.speed = speed
  return travel * cos(pitch)
}
// Clockwise, from the upper tangent toward the water. A chain can
// complete thousands of circuits without accumulating matrix error.
export function chain(metres: number) {
  const t = ((metres % loop) + loop) % loop
  const turn = PI * drumR
  let y = 0,
    z = 0,
    a = 0
  if (t < length) z = -t
  else if (t < length + turn) {
    a = (t - length) / drumR
    y = drumR * (cos(a) - 1)
    z = -length - drumR * sin(a)
  } else if (t < length * 2 + turn) {
    y = -drumR * 2
    z = t - length * 2 - turn
    a = PI
  } else {
    a = PI + (t - length * 2 - turn) / drumR
    y = drumR * (cos(a) - 1)
    z = -drumR * sin(a)
  }
  return {
    p: [beltX, above + y * cos(pitch) + z * sin(pitch), highZ + z * cos(pitch) - y * sin(pitch)] as V3,
    angle: -pitch - a
  }
}
export function onConveyor(x: number, z: number, base: number) {
  return Math.abs(x - beltX) < 1.394 && z >= lowZ - 0.022 && z <= highZ + 0.017 && Math.abs(base - floorHeight(z)) < 0.104
}
