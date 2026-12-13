import { strict as assert } from 'node:assert'
import { children, reconnect } from '../src/play/children.ts'
import { lineStroke, dangling, rewindWire } from '../src/play/hangUp.ts'

function choose(s, src, dest) {
  const voice = reconnect(s, src)
  assert.ok(voice.voice)
  return reconnect(s, dest + 3)
}

function fresh() {
  return { values: children.init.slice(), trail: [], at: 0, reply: '' }
}

let tested = 0,
  solutions = 0
for (const a of [0, 1, 2, 3])
  for (const b of [0, 1, 2, 3])
    for (const c of [0, 1, 2, 3]) {
      let state = fresh()
      const expected = [a, b, c]
      for (const index of [1, 0, 2]) {
        const before = state.values.slice(0, 3)
        choose(state, index, expected[index])
        const set = state.values.slice(0, 3).filter((n) => n >= 0)
        assert.equal(new Set(set).size, set.length)
        assert.equal(state.values[index], expected[index])
        reconnect(state, 7, true)
        assert.deepEqual(state.values, [...before, index])
        choose(state, index, expected[index])
      }
      tested++
      if (children.check(state.values)) {
        assert.deepEqual(expected, [2, 1, 0])
        solutions++
      }
    }
assert.equal(solutions, 1)
const s = fresh()
assert.equal(reconnect(s, 4).sound, 'error')
for (const key of children.solution) reconnect(s, key)
assert.deepEqual(s.values, children.target)
choose(s, 2, 0)
assert.equal(s.trail.length, 3)
choose(s, 2, 1)
assert.equal(s.values[1], -1)
reconnect(s, 0, true)
assert.ok(children.check(s.values))
assert.equal(reconnect(s, NaN), undefined)
assert.equal(reconnect(s, -1), undefined)
assert.equal(reconnect(s, 7), undefined)

let runs = 0
for (const fps of [10, 15, 20, 24, 30, 48, 60, 90, 120, 144]) {
  for (const assist of [false, true]) {
    for (const released of [false, true]) {
      const state = {}
      const p = { x: -8.42, y: 3.61, z: released ? 22.58 : 39.42, released, assist, call: true }
      const dt = 1 / fps
      let hits = [],
        start = 0,
        caught = 0,
        escaped = 0,
        stops = 0
      const step = () => {
        const r = lineStroke(state, dt, p)
        if (r.strike) hits.push(r.bells)
        if (r.start) start++
        if (r.lost) caught++
        if (r.stopped) stops++
        if (r.cleanCut) escaped++
        return r
      }
      for (let t = 0; t < 18 * fps; t++) if (step().lost) break
      assert.deepEqual(hits, [1, 2, 3])
      assert.equal(start, 1)
      assert.equal(caught, 1)
      assert.equal(state.faults, 1)
      rewindWire(state)
      assert.equal(state.t, 0)
      for (let t = 0; t < 18 * fps && state.bells < 2; t++) step()
      const suspended = dangling(state, [p.x, p.y, p.z], 1.61)
      assert.equal(suspended.length, 5)
      for (const part of suspended) assert.ok(part.p.every(Number.isFinite))
      // An already depressed hook must save a player even during its close animation.
      p.cutting = true
      step()
      p.call = false
      for (let t = 0; t < 3 * fps; t++) step()
      assert.equal(caught, 1)
      assert.equal(state.t, 0)
      assert.equal(stops, 0)
      p.call = true
      p.cutting = false
      while (state.t < 0.936) step()
      p.cutting = true
      step()
      p.call = false
      for (let t = 0; t < 2 * fps; t++) step()
      assert.equal(caught, 1)
      assert.equal(stops, 1)
      assert.equal(escaped, 2)
      p.call = true
      p.cutting = false
      p.x = 0
      for (let t = 0; t < 20 * fps; t++) step()
      assert.equal(state.t, 0)
      assert.deepEqual(dangling(state, [p.x, p.y, p.z], 0.5), [])
      runs++
    }
  }
}
console.log(tested, 'patches checked,', solutions, 'solution;', runs, 'clock and recovery cases')
