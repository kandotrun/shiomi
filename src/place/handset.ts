// Use the same telephone and cradle placement as the first chapter.
// Both the lens and the cord derive from the actual receiver, not a screen mark.
import { type Mesh, M } from '../graphics/mesh.ts'
import { receiver } from './objects.js'
import { ink, gun, chrome } from './stage.ts'
import {
  mat4,
  quat,
  type V3,
  PI,
  half,
  TAU,
  sin,
  cos,
  mix,
  clamp,
  smooth,
  pose,
  pt,
  norm,
  sub,
  dist,
  blend,
  rand,
  Y
} from '../core/math.ts'
const film = M(1, 0x5e803f, 0.23, 0.162, 0.141, 0.093)
const wet = M(1, 0x8a6b43, 0.214, 0.184, 0.216, 0.061)
const cable = M(-1, 0x241b18, 0.32, 0.322, 0.15)
function coil(g: Mesh) {
  g.tube(
    Array.from({ length: 21 }, (_, i): V3 => [
      0.0087 * cos((TAU * i) / 20),
      (i * 0.015) / 20,
      0.0087 * sin((TAU * i) / 20)
    ]),
    0.00318,
    cable,
    10
  )
}
function cap(g: Mesh) {
  receiver(g, undefined, true)
  for (const k of [1, -1]) {
    g.push(0.126 * k, -0.035, 0, 0, 0, -k * 0.247)
    const r = rand(54111 + k)
    for (let i = 0; i < 127; i++) {
      const angle = r(0, TAU),
        dist = r(0.0318, 0.0411)
      let z = r(0.000127, 0.000423)
      g.ball(cos(angle) * dist, -0.04308, sin(angle) * dist, z * 1.427, z * 0.72, z, i % 4 === 0 ? film : wet, 15, 9)
    }
    for (let i = 0; i < (k === 1 ? 20 : 12); i++) {
      const a = (TAU * i) / (i < 12 ? 12 : 8),
        R = i < 12 ? 0.021 : 0.011
      g.ring(R * sin(a), -0.04331, R * cos(a), 0.00291, 0.00026, ink, 51, 8)
    }
    g.ring(0, -0.034, 0, 0.04851, 0.0011, gun, 121, 11)
    g.pop()
  }
}
export const farParts14 = { signalGrip14: cap, coil14: coil }
const base = pose([0.426, 0.821, 0.113], -0.99, 0, 0, 1.07, pose([-1.919, 0, 2.944], half))
export function hand14(t: number) {
  const put = smooth(37.079, 38.322, t)
  const up = 1 - put
  const lever = smooth(21.442, 23.77, t) - smooth(34.672, 36.727, t)
  const height = 0.409 + 0.0021 * sin(2.819 * t) - 0.192 * lever
  const r = pose(
    [(0.107 + 0.039 * lever) * up, 0.211 + height * up, 0.456 * up - 0.079],
    (0.162 + 0.361 * lever) * up,
    (-0.116 - 0.473 * lever + 0.024 * cos(3.001 * t)) * up,
    (-1.127 + 0.379 * lever + 0.013 * sin(4.454 * t)) * up,
    1,
    mat4.clone(base)
  )
  const grip = pose([0, 0.033 + 0.006 * put, 0.087 + 0.017 * put], 0, 0.011, 0, 1, mat4.clone(r))
  const cap = pose([0.126, -0.035, 0], 0, 0, -0.247, 1, mat4.clone(r))
  const aim = pt(cap, 0, -0.0434, 0)
  const start = pt(base, -0.14, 0.055, -0.042),
    end = pt(r, -0.162, -0.042, 0.001)
  return { r, grip, cap, aim, start, end, put }
}
type Put = (mesh: string, matrix: mat4) => void
export function receiver14(draw: Put, t: number) {
  const { r, grip, start, end, put } = hand14(t)
  draw('signalGrip14', r)
  if (t < 38.362) {
    draw('clamp', grip)
    draw('leftSleeve', grip)
  }
  const u = pt(base, -0.347 + 0.071 * put, 0.098, 0.292 - 0.203 * put)
  const v = pt(base, -0.315, 0.142, 0.551 - 0.71 * put)
  // Cubic slack to keep the windings above the walnut desk.
  const spot = (x: number) => {
    const a = blend(start, u, x),
      b = blend(u, v, x),
      c = blend(v, end, x)
    return blend(blend(a, b, x), blend(b, c, x), x)
  }
  const n = 46
  let old = start
  const rot = quat.create()
  for (let i = 1; i <= n; i++) {
    const p = spot(i / n),
      l = dist(old, p),
      step = norm(sub(p, old))
    quat.rotationTo(rot, Y, step)
    draw('coil14', mat4.fromRotationTranslationScale(mat4.create(), rot, old, [1, l / 0.015, 1]))
    old = p
  }
}
