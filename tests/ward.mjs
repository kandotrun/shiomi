import assert from 'node:assert/strict'
import { freshPuzzle, change, testPuzzle } from '../src/play/puzzles.js'
import { attend, releaseLine, silhouette, stop } from '../src/play/handrail.ts'
import { fresh, automatic, pump } from '../src/play/director.js'
import { layout } from '../src/play/space.js'
import { respawnPoint } from '../src/play/runner.js'
import { chapters } from '../src/story/index.js'
import { reason } from '../src/play/wrist.ts'
import { wristMotion } from '../src/place/tagtray.ts'
import { pt } from '../src/core/math.ts'

let orders = 0,
  solved = 0
function check(v = [], pool = [0, 1, 2, 3]) {
  if (pool.length) {
    for (let i of pool)
      check(
        [...v, i],
        pool.filter((x) => i !== x)
      )
    return
  }
  ++orders
  if (!reason(v)) {
    ++solved
    assert.deepEqual(v, [0, 1, 2, 3])
  }
}
check()
assert.equal(orders, 24)
assert.equal(solved, 1)
const puzzle = freshPuzzle('passengers')
for (let key of [1.2, -1, 4, NaN, Infinity, undefined].slice(0, -1)) change(puzzle, 'key', key)
assert.deepEqual(puzzle.values, puzzle.def.init)
for (let key of puzzle.def.solution) change(puzzle, 'key', key)
assert(testPuzzle(puzzle))
assert.equal(puzzle.values[8], -1)
let positions = []
wristMotion({ id: 'tagtray' }, (_, m) => positions.push(pt(m, 0, 0, 0)[2]), {
  macro: { values: puzzle.values, real: puzzle.values }
})
assert(positions.every((n, i) => !i || n > positions[i - 1] + 0.116))
for (let i = 0; i < puzzle.def.solution.length; i++) change(puzzle, 'undo')
assert.deepEqual(puzzle.values, puzzle.def.init)
change(puzzle, 'key', 1)
change(puzzle, 'reset')
assert.equal(puzzle.at, 0)
assert(!testPuzzle(puzzle))

for (let hz of [10, 15, 20, 24, 30, 48, 59.94, 60, 75, 90, 120, 144]) {
  const dt = 1 / hz
  for (let assist of [true, false]) {
    for (let cut of [false, true]) {
      let h = { id: 'handrail' },
        cleared = 0,
        saved = 0,
        wall = 0,
        steps = 0
      for (let frame = 0; frame < hz * 16; frame++) {
        if (frame === Math.floor(2.141 * hz)) h = JSON.parse(JSON.stringify(h))
        let z = Math.max(36.55, 53.188 - 5.331 * frame * dt)
        const v = attend(h, dt, { x: -4.428, z, call: !cut || z > 46, assist })
        if (v.cleared) cleared++
        if (v.saved) saved++
        if (v.first) wall++
        if (v.step) steps++
        assert(!v.lost && v.z >= stop)
        const m = silhouette(h)
        if (m) assert(m.p.every(Number.isFinite) && m.p[2] >= stop && m.yaw > 0)
      }
      assert.equal(cleared, 1)
      assert.equal(saved, cut ? 0 : 1)
      assert.equal(wall, cut ? 0 : 1)
      if (!cut) assert(steps >= 17 && h.stopped > 4 && h.z === stop)
      else assert.equal(silhouette(h), undefined)
    }
    // Ignoring the footsteps can lose the chase. Releasing before contact,
    // and releasing after being caught, must both make the exit safe again.
    for (let cutLate of [false, true]) {
      const h = { id: 'handrail' }
      let lost = false
      for (let frame = 0; frame < hz * 15; frame++) {
        const v = attend(h, dt, { x: -4.4, z: 48.5, call: !cutLate || ((h.contact || 0) < 0.33 && !h.missed), assist })
        if (v.lost) {
          lost = true
          break
        }
      }
      assert.equal(lost, !cutLate)
      releaseLine(h)
      assert.equal(h.contact, 0)
      assert.equal(h.retries, 1)
      assert.equal(silhouette(h), undefined)
    }
  }
}
// Neither the old inlet nor the wrong door on this landing completes a run.
const ward = layout('ward')
for (const [job, gate, safe, wrong] of [
  ['sawBed', 'wardOn', 4, 7],
  ['evacuate', 'wardReturn', 9, 1]
]) {
  const s = fresh()
  s.chapter = 5
  s.room = 'ward'
  s.link = 'pier'
  for (let j of chapters[5].jobs) {
    if (j.id === job) break
    if (!j.optional) s.flags[j.id] = true
  }
  assert(s.flags[gate])
  s.player = respawnPoint(s, ward, 1, wrong)
  assert(!automatic(s))
  s.player = respawnPoint(s, ward, 1, safe)
  assert(automatic(s))
  assert(pump(s))
}
console.log('Infirmary: 24 seat orders, turnover and reset, live and cut lines at 12 frame rates, two landing gates')
