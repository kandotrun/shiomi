import assert from 'node:assert/strict'
import { restore, persistent, done, pump, fresh, move, respond } from '../src/play/director.js'
import { save, load, remember, gallery, unlock, unlocked, slot } from '../src/play/save.js'
import { cards, rolling, outcome } from '../src/story/remains.ts'
import { reels, movieShot } from '../src/cinema/film.js'
import { leaves, nibTimings, pencilDown, pencilUp } from '../src/cinema/hand60.ts'

const map = new Map()
globalThis.localStorage = { getItem: (key) => map.get(key), setItem: (key, value) => map.set(key, value) }
const base = fresh()
base.chapter = 6
base.flags = { adult: true, kitchenCall58: true, served58: true, finalWire58: true }
move(base, { room: 'table58', point: [0.273, 0.079, 1.071], look: [0.05, 1.18, 0.073] })
save(base, 'threshold59')
let visits = 0
const attempt = (flags, press, choice, key, ending) => {
  let s = load('threshold59')
  Object.assign(s.flags, flags)
  const reel = [],
    echo = []
  for (const id of press) {
    assert(respond(s, 'table58', id))
    while (s.q.length) {
      const e = pump(s)
      if (!e) break
      if (e.op === 'say' && e.filter === 'deep') echo.push(e.key)
      if (e.op === 'film') reel.push(e.id)
      if (e.op === 'end') {
        assert.equal(e.id, ending)
        assert(outcome(e.id) && reels[e.id])
        assert.equal(e.id, reel.at(-1))
        done(s)
        assert.equal(pump(s), null)
        assert.equal(s.active, null)
        s.ending = ending
        unlock(ending)
        remember(s, ending)
        assert(save(s))
        break
      }
      done(s, { index: choice })
      s = restore(persistent(s).payload)
      visits++
    }
  }
  assert.equal(load('auto').ending, ending)
  assert.equal(slot('auto').ending, ending)
  assert.equal(gallery().at(-1).id, ending)
  assert.equal(gallery().filter((v) => v.id === ending).length, 1)
  assert(unlocked().includes(ending))
  assert.deepEqual(reel, [ending])
  if (ending === 'filing') {
    assert(s.flags[choice ? 'still60' : 'name60'])
    assert.equal(echo.at(-1), key)
    assert.equal(echo.includes('mother60'), !choice)
  } else assert(s.flags.light60)
  assert.equal(load('threshold59').ending, null)
  assert.equal(load('threshold59').flags.stayHome59, undefined)
}
for (let i = 0; i < 4; i++) {
  for (const [flag, key] of [
    ['myVoice00', 'homeNow00'],
    ['myTime49', 'heardTown49'],
    ['walkTurn58', 'homeAnswer']
  ]) {
    attempt({ both59: true, [flag]: true, hungCoat59: true }, ['kphone', 'bunny58'], i % 2, key, 'filing')
  }
  const a = i % 2 ? 'blue58' : 'tap',
    b = i > 1 ? 'album' : 'fridge'
  attempt(
    { dad59: true, stayHome59: true, place59: true, photograph58: i > 1 },
    i % 2 ? [a, a, b] : [a, b],
    0,
    null,
    'candles'
  )
}
assert.equal(gallery().length, 2)
assert.equal(unlocked().length, 2)
for (let id of ['candles', 'filing']) {
  let start = 0
  for (let card of cards(id)) {
    assert.equal(rolling(id, start + 0.3).card.title, card.title)
    assert.equal(rolling(id, start + card.length * 0.5).opacity, 1)
    start += card.length
  }
  assert.equal(rolling(id, start), null)
}
assert.equal(nibTimings[0][0], pencilDown)
assert.equal(nibTimings.at(-1)[1], pencilUp)
assert(nibTimings.length > 50)
for (let i = 0; i < nibTimings.length; i++) {
  const [a, b] = nibTimings[i]
  assert(a < b)
  if (i) assert(nibTimings[i - 1][1] <= a)
  const t = (a + b) / 2
  const shot = movieShot('filing', t)
  const tip = shot.extra.find((k) => k.mesh === 'pencil60')
  const ink = shot.extra.filter((k) => k.mesh === 'graphite60')
  assert.equal(ink.length, i + 1)
  assert(tip && Math.abs(tip.p[1] - 0.03409) < 0.00001)
  const { yaw, size, p } = ink.at(-1)
  assert(Math.abs(p[0] + size[0] * 0.5 * Math.cos(yaw) - tip.p[0]) < 0.0004)
  assert(Math.abs(p[2] - size[0] * 0.5 * Math.sin(yaw) - tip.p[2]) < 0.0004)
  assert.deepEqual(shot.extra, leaves(t))
}
assert(!leaves(31.092).some((p) => p.mesh === 'marked60'))
assert(leaves(31.109).some((p) => p.mesh === 'marked60'))
console.log('Two answered lines, both sides of the phone,', visits, 'restores,', nibTimings.length, 'timed pencil strokes')
