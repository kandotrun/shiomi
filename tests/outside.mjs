import assert from 'node:assert/strict'
import { movieShot, movieWords, reels } from '../src/cinema/film.js'
import { strip53, visitorLength, visitorCues } from '../src/cinema/outside.ts'
import { performances } from '../src/story/performances.js'
import { timing } from '../src/audio/timing.js'
import { window53 } from '../src/play/shadow52.ts'
const f = reels.outside
assert.deepEqual(f.rooms, ['lantern', 'boothSet'])
assert.equal(f.duration, visitorLength)
for (const [i, [at, key, length]] of visitorCues.entries()) {
  const end = at + (length ?? timing[key] + 0.22)
  assert(end <= (visitorCues[i + 1]?.[0] ?? f.duration), key + ' overlaps next cue')
  for (const t of [at, end - 0.0001]) {
    assert.equal(movieWords('outside', t), performances[key]?.text ?? key)
    assert.equal(movieWords('outside', t, false, false), '')
    assert.equal(movieWords('outside', t, true, false), performances[key]?.text ?? '')
  }
}
// With no spool slipping, motion is bounded by 16 mm film/jacket speed.
const held = strip53(24)
assert(held > 3 && strip53(25.97) < held - 0.64)
assert.equal(strip53(22), held)
assert(Math.abs(strip53(62) - strip53(63.701)) < 1e-8)
for (let i = 0; i <= Math.ceil(60 * f.duration); i++) {
  const t = i / 60
  const frame = movieShot('outside', t)
  const v = (strip53(t + 1 / 60) - strip53(t)) * 60
  assert(v <= 0.183 && v > -0.818)
  assert([frame.x, frame.y, frame.z, ...frame.target, frame.fov, frame.cine.focus].every(Number.isFinite))
  if (frame.a === 'lantern') {
    assert(frame.flags.twoSeats52 && frame.flags.peeled52)
    assert(frame.hall53.every(Number.isFinite))
    assert.equal(!!frame.flags.dark52, t > 60.5)
  }
}
// Both projections must play the identical strings and door mechanism.
// The visitor waits for the viewer to turn around.
for (let j = 0; j < 127; j++) {
  const source = 27.89317 + j / 24
  const original = movieShot('bird', source)
  for (const t of [source - 12.661, source - 0.112]) {
    const projected = movieShot('outside', t)
    assert.equal(projected.a, 'boothSet')
    assert.equal(
      JSON.stringify(projected.theatre, (_k, n) => (typeof n === 'number' ? +n.toFixed(7) : n)),
      JSON.stringify(original.theatre, (_k, n) => (typeof n === 'number' ? +n.toFixed(7) : n))
    )
  }
}
for (const first of [43.015, 51.469]) {
  const impulse = (t) => movieShot('outside', first + t).hall53[2]
  assert.equal(impulse(-0.11), 0)
  assert.equal(impulse(0.0), 1)
  assert.equal(impulse(0.223), 0)
  assert(Math.abs(impulse(0.345) - 0.591) < 0.001)
  assert.equal(impulse(0.678), 0)
}
assert.equal(window53(1, 1, 1, true)[3], 0)
assert.equal(window53(50.6, 1, 1, true)[3], 0)
console.log('Outside the music room: two passes of the original film, two softer taps, uninterrupted slit speed')

// A seated restart at the ticket must not strand the viewer behind the
// trolley. Include lateral approaches and the smallest camera height.
import { norm, sub } from '../src/core/math.ts'
import { layout, canStand, findTargets } from '../src/play/space.js'
import { fresh, afford } from '../src/play/director.js'
const s = fresh()
s.room = 'lantern'
s.chapter = 6
s.flags = {
  adult: true,
  latch51: true,
  through52: true,
  twoSeats52: true,
  pair52: true,
  borrow52: true,
  small52: true,
  read52: true,
  peeled52: true,
  down52: true
}
const g = layout(s.room)
for (const [key, unlocked] of [
  ['machine52', {}],
  ['exit52', { dark52: true, screen53: true, hall53: true }],
  ['counter53', { visitor53: true, sell53: true }]
]) {
  Object.assign(s.flags, unlocked)
  const q = g.things.find((u) => u.id === key)
  let seen = 0
  for (let x = 2.84; x < 4.899; x += 0.0793) {
    for (let z = q.p[2] - 2; z < q.p[2] + 1.69; z += 0.1047) {
      if (!canStand(g, x, z)) continue
      for (const y of [1.076, 1.574]) {
        const eye = [x, y, z]
        if (Math.hypot(...sub(q.p, eye)) > q.reach) continue
        s.player = { x, y, z }
        const got = findTargets(s, eye, norm(sub(q.p, eye)), (r, id) => afford(s, r, id))
        assert.equal(got?.id, key, eye.join(' ') + ' ' + key)
        seen++
      }
    }
  }
  assert(seen > 60)
  console.log(seen, 'directions to', key)
}
