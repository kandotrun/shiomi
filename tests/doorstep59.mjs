import assert from 'node:assert/strict'
import { homecoming59, arrival59, caption59, guests59 } from '../src/play/porch59.ts'
import { doorScene59 } from '../src/cinema/porch59.ts'
import { bellman } from '../src/cinema/bellman.ts'
import { pt } from '../src/core/math.ts'
import { fresh, move, respond, done, pump, restore, persistent } from '../src/play/director.js'
import { timing } from '../src/audio/timing.js'
import { bindPhases } from '../src/play/phase.js'
import { layout } from '../src/play/space.js'

// Loading a kitchen save resets the lens and can hide a missing fade-in.
// Step across the actual receiver transition without restoring in between.
for (const callBig00 of [false, true]) {
  const s = fresh()
  s.chapter = 6
  s.flags = { adult: true, reach57: true, callBig00 }
  move(s, { room: 'lastline', point: [0.068, -0.44, 65.773], look: [-0.43, -1.078, 67.263] })
  assert(respond(s, 'lastline', 'ringback57'))
  // An earlier release saved the remaining script without a fade-in.
  const legacy = structuredClone(s)
  legacy.q = legacy.q.filter((e) => e.id !== 'daybreak59')
  const repaired = restore(persistent(legacy).payload)
  assert.deepEqual(JSON.parse(JSON.stringify(repaired.q)), JSON.parse(JSON.stringify(s.q)))
  assert.equal(restore(repaired).q.filter((e) => e.id === 'daybreak59').length, 1)
  let black = false,
    title = false,
    mother = false
  while (s.q.length) {
    const e = pump(s, (cue) => {
      if (cue.op !== 'event') return
      if (cue.id === 'black') black = true
      if (cue.id === 'daybreak59' || cue.id === 'past') black = false
    })
    if (!e) break
    if (e.op === 'slate') {
      assert.equal(s.room, 'table58')
      assert(black, 'the breakfast title opens on black')
      title = true
    }
    if (e.key === (callBig00 ? 'hungry00' : 'riceTime')) {
      assert(title)
      assert(!black, 'daylight must return before the mother speaks')
      mother = true
    }
    done(s)
  }
  assert(mother && s.flags.morning58 && !black)
}

const early = 'locked59',
  one = 'dad59',
  late = 'both59'
let frames = 0,
  resaves = 0
for (const path of ['guestHere572', 'fatherHere572', 'leftOutside572']) {
  const flags = { [path]: true, kitchenCall58: true, served58: true, adult: true }
  for (const assist of [false, true]) {
    const q = homecoming59(flags, assist)
    assert(q.two - q.one > 3.6 + (assist ? 3.4 : 0))
    for (let i = 0; i < q.lines.length; i++) {
      const [name, at] = q.lines[i]
      assert(at + timing[name] + 0.064 < (q.lines[i + 1]?.[1] ?? q.stop), name)
    }
    assert.equal(arrival59(q, q.one - 1e-8), early)
    assert.equal(arrival59(q, q.one), one)
    assert.equal(arrival59(q, q.two - 1e-8), one)
    assert.equal(arrival59(q, q.two), late)
    const a = guests59(q, q.one, q.one)
    const b = guests59(q, q.two, q.two)
    assert.equal(a[0].key59.side, 1)
    assert.equal(b[1].key59.side, -1)
    assert(Math.abs(a[0].p[2] - 0.394) < 1e-5)
    assert(Math.abs(b[1].p[2] - 0.436) < 1e-5)
    for (const hz of [10, 15, 24, 30, 60, 90, 120, 144]) {
      let good = 0
      for (let i = 0; i <= Math.ceil(hz * q.stop); i++) {
        const t = i / hz
        const who = arrival59(q, t)
        const scene = doorScene59(q, t, t, i % 2 === 0)
        assert([...scene.eye.p, ...scene.eye.q, scene.eye.l, scene.bright].every(Number.isFinite))
        assert.equal(caption59(q, t) === '一人、入った。', who === one)
        if (who === one) good++
        const waiting = guests59(q, t, t + 0.368, { who, score: q, when: t, at: t })
        assert.equal(waiting.length, [early, one, late].indexOf(who))
        for (const body of waiting) assert(body.p[2] > 0.637)
        frames++
      }
      assert(good >= Math.floor(hz * (q.two - q.one)))
    }
    for (const when of [q.one - 0.001, q.one, q.two - 0.001, q.two, q.stop]) {
      const who = arrival59(q, when)
      const cut = { score: q, who, when, at: 200 }
      let s = fresh()
      s.chapter = 6
      s.flags = { ...flags }
      move(s, { room: 'table58', point: [0.11, 0.079, 1.04], look: [0.033, 1.171, 0.08] })
      assert(respond(s, 'table58', 'front58'))
      while (s.active || s.q.length) {
        const e = pump(s, () => {})
        if (!e) break
        if (e.op === 'trial') {
          assert.equal(e.id, 'homecoming59')
          assert.equal(s.link, 'walkway')
          s.ambient.cut59 = cut
          done(s, { outcome: who, ids: [who], cut: true })
          assert.equal(s.q[0].op, 'door')
        } else done(s)
        s = restore(persistent(s).payload)
        resaves++
      }
      assert.equal(s.link, null)
      assert.equal(s.flags.finalWire58, true)
      assert.deepEqual(
        [one, late, early].filter((k) => s.flags[k]),
        [who]
      )
      assert.deepEqual(s.ambient.cut59, cut)
      const kitchen = layout('table58')
      bindPhases(kitchen, {}, false)
      const count = kitchen.colliders.length
      bindPhases(kitchen, s.flags, false)
      assert.equal(kitchen.colliders.length, count + Number(who === one))
      bindPhases(kitchen, { ...s.flags, hungCoat59: true }, false)
      assert.equal(kitchen.colliders.length, count)
      const cast = doorScene59(q, when, 202, false, cut, { op: 'say', key: 'stuck59' }, 0.847, 2.578)
      for (const actor of cast.divers) {
        let soles = 0,
          keys = 0
        bellman(
          (mesh, m, opts) => {
            if (mesh === 'sole') {
              soles++
              assert(opts.crossThreshold && opts.occluder)
              assert(Math.abs(pt(m, 0, -0.12, 0)[1] - 0.079) < 0.003)
            }
            if (mesh === 'roomKey59') keys++
            assert(m.every(Number.isFinite))
          },
          actor,
          202
        )
        assert.equal(soles, 2)
        assert.equal(keys, 1)
      }
    }
  }
}
console.log(
  'Sill: both hands, one pair of soles per caller, six arrivals at eight speeds,',
  frames,
  'frames and',
  resaves,
  'restored cuts'
)
