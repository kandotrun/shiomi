import { reels, movieShot, movieWords } from '../src/cinema/film.js'
import { parts } from '../src/graphics/scene.js'
import { Mesh } from '../src/graphics/mesh.ts'
import { guestMotion } from '../src/place/guest.ts'
import { pt, dist } from '../src/core/math.ts'
import assert from 'node:assert/strict'
for (let [id, reel] of Object.entries(reels)) {
  const cuts = new Set()
  let count = 0
  for (let i = 0; i < Math.ceil(reel.duration * 24); i++) {
    const t = (i + 0.5) / 24,
      frame = movieShot(id, t)
    assert.ok(
      [frame.x, frame.y, frame.z, ...frame.target, frame.roll, frame.fov, frame.exposure].every(Number.isFinite),
      id + ' camera ' + t
    )
    assert.ok(frame.fov > 0 && frame.fov < 178)
    assert.ok(reel.rooms.includes(frame.a))
    if (frame.b) assert.ok(reel.rooms.includes(frame.b))
    for (const prop of frame.extra || []) {
      assert.ok(parts[prop.mesh], id + ' ' + prop.mesh)
      assert.ok(prop.p.every(Number.isFinite))
    }
    cuts.add(frame.cutIndex)
    count++
  }
  assert.equal(cuts.size, reel.shots.length)
  for (const [start] of reel.lines) {
    let words = movieWords(id, start + 0.091)
    assert.ok(words && typeof words === 'string', id + ' ' + start)
  }
  console.log(id, count, 'film frames,', cuts.size, 'shots')
}
const stamps = [9.214, 15.931, 19.937, 22.508, 23.942, 25.014, 25.877, 26.514, 27.013, 27.406, 27.755, 28.299]
for (let [i, t] of stamps.entries()) {
  const before = movieShot('twins', t - 0.019),
    hit = movieShot('twins', t + 0.002)
  assert.ok(before.extra.every((p) => p.mesh !== 'year' + i))
  const print = hit.extra.find((p) => p.mesh === 'year' + i)
  const hand = hit.extra.find((p) => p.mesh === 'replyHand')
  assert.ok(dist(print.p, hand.p) < 0.001)
}
const g = new Mesh(0)
parts.guestHand(g)
let { buf, indices } = g.finish()
assert.ok(buf.every(Number.isFinite) && indices.every((v) => v < g.count))
let a, b
for (let j = 0; j < 449; j++) {
  const t = 45.63 + j / 60
  const shot = movieShot('twins', t)
  const body = []
  guestMotion({ id: 'summer' }, (tag, pose) => body.push({ tag, pose }), shot)
  for (let part of body) assert.ok(part.pose.every(Number.isFinite))
  if (t < 52.142) {
    const palm = body.find((p) => p.tag === 'guestHand' && p.pose[12] < 0.48)
    b = pt(palm.pose, 0.002, 0.043, 0.026)
    if (!a) a = b
    assert.ok(dist(a, b) < 0.00005, 'sliding palm at ' + t)
  } else {
    assert.equal(body.length, 1)
    assert.equal(body[0].tag, 'stampView')
    assert.ok(dist(b, pt(body[0].pose, 0, 0, 0)) < 0.002, 'contact print shifted')
  }
}
console.log('Synchronized impressions, stable wrist, aligned silhouette')

// A clue has to stay above the water until the last frame on which it can
// be read. The same water enters the earpiece only on the recorded reply.
for (const hz of [24, 30, 59.94, 120]) {
  let submerged = false
  for (let i = Math.ceil(42.75 * hz); i / hz < 60.87; i++) {
    const shot = movieShot('once', i / hz)
    const water = shot.extra.find(v => v.mesh === 'tears')
    assert.equal(shot.surface, shot.water.waitingRoom)
    assert.equal(shot.surface, water.p[1])
    assert.ok(water.flags.translucent && water.flags.noMirror)
    assert.ok(shot.y > shot.surface + 0.02)
    if (i / hz < 49.369) assert.ok(shot.surface < -0.001)
    if (shot.surface > 0.105) submerged = true
  }
  assert.ok(submerged)
}
for (const [start,key] of reels.once.lines){
  if (!/^(oneLie|promiseLoop|nagiOrderTwo)/.test(key)) continue
  const frame=movieWords('once',start+.05)
  assert.ok(frame.length>=2 && frame!==key && frame!==movieWords('once',start+.05,false))
}
console.log('The seven calls and the mouth of the receiver stay in sync with the tide')
