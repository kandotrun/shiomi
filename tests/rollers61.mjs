import assert from 'node:assert/strict'
import { automatic, restore, persistent, done, pump, fresh, move, respond } from '../src/play/director.js'
import { save, load, remember, gallery, unlock, unlocked, slot } from '../src/play/save.js'
import { timing } from '../src/audio/timing.js'
import { outcome, cards, rolling } from '../src/story/remains.ts'
import { reels, movieShot } from '../src/cinema/film.js'
import { openAt61 } from '../src/cinema/portion61.ts'
import { shopEye61 } from '../src/cinema/shop61.ts'
import { newLift61, wind61, caption61, lifting61, help61 } from '../src/play/rollers61.ts'

const snap = (s) => restore(persistent(s).payload)
const saved = new Map()
globalThis.localStorage = { getItem: (key) => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) }
let restores = 0
for (const locked of [false, true]) {
  for (const paid of [false, true]) {
    for (const optional of [false, true]) {
      let s = fresh()
      s.chapter = 6
      s.flags = {
        adult: true,
        served58: true,
        finalWire58: true,
        kitchenCall58: true,
        street59: true,
        paid40: paid,
        ...(locked ? { locked59: true } : { toTown59: true, place59: true, dad59: true })
      }
      // Older builds saved in the house with no pending command. Give this
      // save to the new chapter without warping the player to the shop.
      move(s, { room: 'table58', point: [1.935, 0.079, 3.317], look: [2.664, 1.15, 3.82] })
      save(s, 'threshold59')
      s = load('threshold59')
      assert(automatic(s))
      assert.equal(s.active, 'morning61')
      const ending = locked ? 'star' : 'portion'
      let seen = [],
        projection = [],
        cueCount = 0
      function resolve() {
        while (s.q.length) {
          assert(++cueCount < 180)
          let e = pump(s)
          if (!e) break
          if (e.op === 'trial') assert.equal(e.id, 'rollers61')
          if (e.op === 'say' && e.key) seen.push(e.key)
          if (e.op === 'film') projection.push(e.id)
          const shot = shopEye61(s.active, e, 0.1, timing[e.key] ?? 1.3, false, s.flags.raised61)
          if (shot) assert.ok(shot.focus > 0 && Number.isFinite(shot.iris))
          if (e.op === 'end') {
            assert.equal(e.id, ending)
            assert.equal(projection.at(-1), ending)
            done(s)
            assert.equal(pump(s), null)
            assert.equal(s.active, null)
            s.ending = e.id
            unlock(e.id)
            remember(s, e.id)
            assert(save(s))
            return
          }
          done(s, e.op === 'trial' ? { outcome: 'opened61', ids: ['raised61'] } : undefined)
          s = snap(s)
          restores++
        }
      }
      resolve()
      assert.equal(s.room, 'shop61')
      assert.equal(s.link, null)
      for (const key of [
        ...(optional ? ['crate61'] : []),
        paid ? 'shutter61' : 'together61',
        ...(optional ? ['phone', 'check61', 'bell'] : []),
        paid ? 'orders' : 'letter61',
        'ice'
      ]) {
        assert(respond(s, 'shop61', key), key)
        if (key === 'phone') assert.equal(s.active, 'line61')
        resolve()
      }
      assert.equal(s.flags.coins61 === true, paid)
      assert.equal(s.flags.line61 === true, optional)
      assert.equal(seen.includes('normal61'), optional)
      assert.equal(seen.includes('glad61'), !locked)
      assert.equal(seen.includes('oldTrick61'), locked)
      assert.equal(seen.includes('till61'), paid)
      assert.equal(seen.includes('kept61'), !paid)
      assert(s.flags.raised61 && s.flags.ticket61 && s.flags.cold61)
      assert.deepEqual(projection, [ending])
      assert.equal(slot('auto').ending, ending)
      assert.equal(load('auto').ending, ending)
      assert.equal(load('threshold59').room, 'table58')
      assert.equal(gallery().at(-1).id, ending)
      assert.equal(gallery().filter((x) => x.id === ending).length, 1)
      assert(unlocked().includes(ending))
      assert(outcome(ending) && reels[ending])
      assert.equal(
        rolling(
          ending,
          cards(ending).reduce((t, row) => t + row.length, 0)
        ),
        null
      )
    }
  }
}
assert.equal(gallery().length, 2)
const make = (assist = false) => newLift61(assist, timing.snag61, timing.nod61)
const slow = make()
assert.deepEqual(wind61(slow, 180, true), [])
assert.equal(slow.height, 0)
for (let i = 0; i < 1080; i++) wind61(slow, 1 / 60, false)
assert.equal(slow.phase, 'first')
assert.match(caption61(slow, false), /自動/)
for (let i = 0; i < 80; i++) wind61(slow, 0.206, true)
assert.equal(slow.phase, 'caught')
assert.match(caption61(slow, true), /離して/)
for (let i = 0; i < 80; i++) wind61(slow, 0.206, false)
assert.equal(slow.phase, 'rising')
const lower = slow.height
assert(lower > 0 && lower < 0.372)
help61(slow)
for (let i = 0; i < 25; i++) wind61(slow, 0.206, false)
assert.equal(slow.phase, 'open')
assert.equal(slow.height, 1)
const justInTime = make()
for (let i = 0; i < 1200; i++) {
  wind61(justInTime, 1 / 60, justInTime.phase === 'first')
  if (justInTime.phase === 'again' && caption61(justInTime, false).includes('Ｅ')) break
}
assert.equal(justInTime.phase, 'again')
help61(justInTime)
for (let i = 0; i < 122; i++) wind61(justInTime, 1 / 12, false)
assert.equal(justInTime.phase, 'open')
let tempos = []
for (let rate of [8, 12, 18, 30, 48, 60, 90, 120, 144, 165, 240]) {
  for (let way of ['held', 'key', 'assist']) {
    let q = make(way === 'assist'),
      cues = []
    for (let i = 0; i < rate * 25 && q.phase !== 'open'; i++) {
      const intentional = q.phase === 'first' || q.phase === 'rising'
      if (way === 'key' && q.phase === 'first') help61(q)
      cues.push(...wind61(q, 1 / rate, way === 'held' && intentional))
      assert(q.height >= 0 && q.height <= 1)
      for (const steady of [true, false]) {
        const a = lifting61(q, steady)
        assert([...a.eye, ...a.point, a.roll, a.fov].every(Number.isFinite))
        assert(a.reach >= 0 && a.reach <= 1 && a.release >= 0 && a.release <= 1)
        if (steady) assert.equal(a.roll, 0)
      }
    }
    assert.deepEqual(
      cues.filter((x) => !['rattle', 'ratchet'].includes(x)),
      ['grab', 'snag61', 'slack', 'nod61', 'clack', 'stop']
    )
    assert.equal(q.phase, 'open')
    assert.equal(q.height, 1)
    assert.equal(lifting61(q).reach, 0)
    tempos.push(q.time)
  }
}
assert(Math.max(...tempos) - Math.min(...tempos) < 0.546)
const mesh = (s, k) => s.extra.filter((x) => x.mesh === k)
assert.equal(mesh(movieShot('portion', openAt61 - 0.074), 'cap61').length, 2)
const cap = (t) => mesh(movieShot('portion', openAt61 + t), 'cap61').at(-1).p
assert(cap(0.315)[1] > 0.25 && cap(1.446)[1] < 0.024)
const last = movieShot('portion', 80)
assert.equal(mesh(last, 'orangeHalf61').length, 1)
assert.equal(mesh(last, 'orangeFull61').length, 1)
assert.equal(mesh(last, 'cap61').length, 1)
assert.equal(mesh(movieShot('star', 47.053), 'graphite60').length, 0)
assert.equal(mesh(movieShot('star', 47.66), 'graphite60').length, 1)
assert.equal(mesh(movieShot('star', 47.86), 'graphite60').length, 2)
assert.equal(mesh(movieShot('star', 51), 'pencil60').length, 0)
assert.equal(movieShot('star', 60.143).divers.length, 2)
for (let key of ['orange61', 'rule61']) {
  for (let i = 0; i <= 76; i++) {
    const shot = shopEye61('bottle61', { key }, i / 20, 3.8, false, true)
    assert.equal(shot.lid61, 1)
    const a = mesh(shot, 'orangeFull61')[0],
      b = mesh(shot, 'cap61')[0]
    assert(Math.abs(b.p[1] - a.p[1] - 0.2085) < 0.00001)
    assert(shot.focus > 0.1)
    assert.equal(shot.extra.filter((obj) => obj.flags?.kind === 61).length, 2)
  }
}
console.log(
  'Two ways out of the kitchen, optional handset before the parcel,',
  restores,
  'restores,',
  tempos.length,
  'shutter lifts, two endings'
)
