import assert from 'node:assert/strict'
import { current, returnWater, slackWater, upperStop } from '../src/play/current.ts'
import { freshPuzzle, change, testPuzzle } from '../src/play/puzzles.js'
import { fresh, automatic, flag, connect, respond, pump } from '../src/play/director.js'
import { layout } from '../src/play/space.js'
import { respawnPoint } from '../src/play/runner.js'
import { chapters } from '../src/story/index.js'
import { pose } from '../src/core/math.ts'
import { chartMotion } from '../src/place/chart.ts'

for (let fps of [10, 20, 24, 30, 60, 72, 144]) {
  for (let assist of [true, false]) {
    const h = { id: 'surge' }
    let linked = true,
      alarm = 0,
      release = 0,
      num = 0
    const step = (base, z, grounded = true) => {
      const a = current(h, 1 / fps, { linked, lower: false, base, z, grounded, assist })
      assert(a.water >= slackWater && a.water <= upperStop)
      if (a.ping) alarm++
      if (a.clearance) release++
      return a
    }
    // Walkers may wait as long as necessary at the start or either safe stripe.
    for (let n = 0; n < fps * 12; n++) assert(!step(0, 6.215).trapped)
    assert.equal(alarm, 3)
    assert.equal(h.value, upperStop)
    for (let n = 0; n < fps * 5; n++) assert(!step(1.081, 17.7).trapped)
    while (!step(0.132, 23.862).trapped && num < fps * 3) num++
    assert(num / fps > 0.6 && num / fps < 1.42)
    assert.equal(returnWater(h), slackWater)
    assert.equal(h.tries, 1)
    for (let n = 0; n < fps * 13; n++) assert(!step(1.498, 17.7).trapped)
    assert.equal(alarm, 6)
    linked = false
    for (let n = 0; n < fps * 3; n++) assert(!step(1.498, 17.7).trapped)
    assert.equal(h.value, slackWater)
    assert.equal(release, 1)
    assert(!step(0.16, 23.96).trapped)
  }
}
// At full speed a bookkeeping-only objective must not cancel a buffered jump.
for (let x of [3.989, 5.647, 7.388])
  for (let z of [15.455, 17.68, 19.85]) {
    const s = fresh()
    s.room = 'intake'
    s.chapter = 5
    for (const j of chapters[5].jobs) {
      if (j.id === 'byCrest') break
      flag(s, j.id)
    }
    s.player = respawnPoint(s, layout(s.room), 1, 2)
    Object.assign(s.player, { x, z, legs: { vz: 5.71, vx: 0.23, base: 1.081, grounded: true } })
    assert(automatic(s))
    assert.equal(s.active, 'byCrest')
    assert.equal(s.player.legs.vz, 5.71)
    assert.equal(s.player.legs.vx, 0.23)
    assert(!pump(s))
    assert(s.flags.byCrest)
  }
const a = freshPuzzle('firstOnLine')
assert(!testPuzzle(a))
for (let n = 0; n <= 5; n++) {
  change(a, 'key', n)
  change(a, 'undo')
  assert.deepEqual(a.values, [0, 0, -1])
}
let valid = 0
for (let l = -4; l <= 4; l++)
  for (let r = -4; r <= 4; r++)
    for (let m of [-1, 0, 1]) {
      a.values = [l, r, m]
      const pos = {}
      chartMotion({ id: 'chart' }, (id, matrix) => (pos[id] = matrix), { macro: { values: a.values } })
      const aligned = ['registerLeft', 'registerRight'].every((key) => Math.abs(pos[key][14] - 1) < 0.001)
      assert.equal(testPuzzle(a), aligned && m === 1)
      assert.equal(!!pos.answerGauge, m !== -1)
      if (testPuzzle(a)) valid++
    }
assert.equal(valid, 1)
change(a, 'reset')
for (let n of a.def.solution) change(a, 'key', n)
assert(change(a, 'submit').win)
console.log('Reservoir: safe holds, alarms, counterflow, retries, nine full-speed approaches, 243 print alignments')
