import assert from 'node:assert/strict'
import { cross, dist, dot, pt, sub } from '../src/core/math.ts'
import { stride } from '../src/graphics/mesh.ts'
import { P } from '../src/place/type.ts'
import { stage } from '../src/place/index.js'

// Eye positions from the uninterrupted route. The hotspot can pass a reach
// test even when the player sees an opaque side panel instead of a phone.
const stops = [
  ['refuge', 'phone', P.entrance78, [4.3292, 1.574, 2.9772]],
  ['waiting', 'start40', P.waiting40, [-0.9336, 1.574, 0.7242], [-2.4511, 1.574, 2.1337]],
  ['bunks', 'phone', P.phone, [2.7844, 1.574, 1.6339]],
  ['tower', 'phone', P.role90, [3.5296, 1.574, 1.5439]],
  ['choir', 'service51', P.school51, [6.1676, 16.166, 53.2464]]
]

function visible({ buf, indices }, eye, target, margin = 0.08) {
  const ray = sub(target, eye)
  const at = (i) => [buf[i], buf[i + 1], buf[i + 2]]
  const low = target.map((t, i) => Math.min(eye[i], t)),
    high = target.map((t, i) => Math.max(eye[i], t))
  // The handset rests between raised Bakelite prongs. Stop at its cradle.
  const limit = 1 - margin / dist(eye, target)
  next: for (let k = 0; k < indices.length; k += 3) {
    const a = indices[k] * stride,
      b = indices[k + 1] * stride,
      c = indices[k + 2] * stride
    for (let i = 0; i < 3; i++) {
      if (Math.max(buf[a + i], buf[b + i], buf[c + i]) < low[i] || Math.min(buf[a + i], buf[b + i], buf[c + i]) > high[i])
        continue next
    }
    const q = at(a),
      e = sub(at(b), q),
      f = sub(at(c), q),
      h = cross(ray, f),
      d = dot(e, h)
    if (Math.abs(d) < 1e-10) continue
    const s = sub(eye, q),
      u = dot(s, h) / d
    if (u < 0 || u > 1) continue
    const m = cross(s, e),
      v = dot(ray, m) / d
    if (v < 0 || u + v > 1) continue
    const t = dot(f, m) / d
    if (t > 0 && t < limit) return false
  }
  return true
}

for (const [room, id, label, ...eyes] of stops) {
  const g = stage(room)
  const item = g.things.find((t) => t.id === id)
  assert(item, room + ' interaction')
  const hook = g.actors.find((a) => a.mesh === 'receiver' && dist(item.p, a.p) < 0.3)
  assert(hook, room + ' receiver')
  const mesh = g.finish()
  // Test the printed quad too. A stay crossing it can conceal the
  // number even if the handset and dial are completely unobstructed.
  const sign = []
  for (let i = 0; i < mesh.buf.length; i += stride) {
    if (mesh.buf[i + 13] !== 32 + label) continue
    const p = Array.from(mesh.buf.subarray(i, i + 3))
    if (dist(p, hook.p) < 0.52) sign.push(p)
  }
  assert.equal(sign.length, 4, room + ' label')
  for (const eye of eyes) {
    for (const corner of sign) assert(visible(mesh, eye, corner, 0.002), room + ' label edge from ' + eye)
    assert(dist(eye, item.p) < item.reach, room + ' reach')
    for (const x of [-0.126, 0, 0.126]) {
      assert(
        visible(mesh, eye, pt(hook.matrix, x, x === 0 ? 0.006 : -0.014, x === 0 ? 0.012 : 0.027)),
        room + ' receiver ' + x + ' from ' + eye
      )
    }
    assert(visible(mesh, eye, pt(hook.matrix, 0, -0.054, 0.115)), room + ' dial from ' + eye)
  }
}
console.log('Checked six approaches to the five open-sided phones')
