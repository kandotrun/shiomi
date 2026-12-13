import assert from 'node:assert/strict'
import { radioTime } from '../src/play/forty.ts'
import { crossingPoint, buoySites } from '../src/play/bearing.ts'
import { bearingMotion } from '../src/place/alidade.ts'
import { freshPuzzle, change, testPuzzle } from '../src/play/puzzles.js'
import { fresh, automatic, pump } from '../src/play/director.js'
import { respawnPoint } from '../src/play/runner.js'
import { layout } from '../src/play/space.js'
import { chapters } from '../src/story/index.js'
import { rescuePose } from '../src/place/west.ts'
import { pt } from '../src/core/math.ts'
for (const rate of [10, 22, 24, 30, 37, 60, 119, 144]) {
  let receiver = { id: 'forty' }
  assert.equal(radioTime(receiver, 51, 5, false).left, 40)
  let pips = 0,
    strikes = 0,
    starts = 0,
    end = 0
  for (let i = 1; i <= rate * 43; i++) {
    const signal = radioTime(receiver, 1 / rate, (i / rate) * 1.181, i < rate * 8)
    if (i === rate * 23) receiver = JSON.parse(JSON.stringify(receiver))
    assert.equal(signal.left, Math.max(0, 40 - Math.floor(i / rate)))
    if (signal.pip) pips++
    if (signal.strike) strikes++
    if (signal.begin) starts++
    if (signal.lose) end = i
  }
  assert.equal(strikes, 1)
  assert.equal(starts, 1)
  assert.equal(end, rate * 40)
  assert.equal(pips, 8)
}
for (let late of [true, false])
  for (let x of [1.918, 5.27, 9.91]) {
    const s = fresh()
    s.chapter = 5
    s.room = 'pier'
    for (const j of chapters[5].jobs) {
      if (j.id === 'atMast') break
      if (!j.optional) s.flags[j.id] = true
    }
    s.player = respawnPoint(s, layout('pier'), 1, 5)
    s.flags.missedBand = late
    s.risk = { id: 'forty', seconds: late ? 40 : 27 }
    Object.assign(s.player, { x, z: 39.7, legs: { base: 2.311, vz: 4.7, grounded: true } })
    assert(automatic(s))
    assert.equal(s.active, 'atMast')
    assert.equal(s.player.legs.vz, 4.7)
    assert(!pump(s))
    assert.equal(Boolean(s.flags.savedRing63), !late)
    assert.equal(s.risk, null)
  }
const puzzle = freshPuzzle('bearings')
for (let n = 0; n <= 6; n++) {
  change(puzzle, 'key', n)
  change(puzzle, 'undo')
  assert.deepEqual(puzzle.values, [6, 1, -1])
}
let valid = 0
for (let a = 0; a <= 8; a++)
  for (let b = 0; b <= 8; b++)
    for (let pick of [-1, 0, 1, 2]) {
      const pos = {}
      puzzle.values = [a, b, pick]
      bearingMotion(
        { id: 'sighting' },
        (id, m) => {
          pos[id] = m
        },
        { macro: { values: puzzle.values } }
      )
      const [x, z] = crossingPoint(a, b)
      for (const n of ['watchCord', 'clinicCord']) {
        const A = pt(pos[n], 0, 0, 0),
          B = pt(pos[n], 0, 0, -1)
        const distance = (z + 1 - A[2]) / (B[2] - A[2])
        assert(Math.abs(A[0] + (B[0] - A[0]) * distance - x) < 0.00001)
      }
      assert.equal(Boolean(pos.brassTarget), pick >= 0)
      if (testPuzzle(puzzle)) {
        assert.equal(buoySites[pick].name, '千鳥')
        assert(Math.hypot(pos.brassTarget[12] - x, pos.brassTarget[14] - 1 - z) < 1e-5)
        valid++
      }
    }
assert.equal(valid, 1)
change(puzzle, 'reset')
for (let n of puzzle.def.solution) change(puzzle, 'key', n)
assert(change(puzzle, 'submit').win)
let low = 0,
  high = -3,
  prev = rescuePose(0)
for (let i = 1; i <= 7200; i++) {
  const p = rescuePose(i / 60)
  assert(Math.abs(prev.y - p.y) < 0.065)
  assert(Math.abs(p.angle) < 0.042 && Math.abs(p.roll) < 0.263 && Math.abs(p.pitch) < 0.21)
  low = Math.min(low, p.y)
  high = Math.max(high, p.y)
  prev = p
}
assert(high - low > 0.32)
console.log(
  'West water gate: 40 s across eight rates, receiver windows, 324 bearings, heave ' + (high - low).toFixed(2) + 'm'
)
