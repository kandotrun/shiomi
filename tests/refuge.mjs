import assert from 'node:assert/strict'
import { freshPuzzle, change, testPuzzle } from '../src/play/puzzles.js'
import { evidence, findings, errors } from '../src/play/testimony.ts'
import { fresh, automatic, pump } from '../src/play/director.js'
import { layout } from '../src/play/space.js'
import { respawnPoint } from '../src/play/runner.js'
import { bindPhases, edgeState } from '../src/play/phase.js'
import { chapters } from '../src/story/index.js'
import { lightMotion, slot } from '../src/place/carbon.ts'
import { pt } from '../src/core/math.ts'
import { animate } from '../src/graphics/scene.js'

assert.equal(evidence.length, 6)
assert.equal(errors, 42)
let solutions = 0
for (let read = 0; read < 64; read++)
  for (let pencil = 0; pencil < 64; pencil++) {
    const good = !findings([0, read, pencil])
    if (good) solutions++
    assert.equal(good, read === 63 && pencil === 42)
  }
assert.equal(solutions, 1)
const puzzle = freshPuzzle('carbon')
for (const i of [NaN, Infinity, 0.4, -5, 8, 52, 1, 3, 5]) change(puzzle, 'key', i)
assert.deepEqual(puzzle.values, puzzle.def.init)
assert(!puzzle.trail?.length)
for (const i of puzzle.def.solution) change(puzzle, 'key', i)
assert(testPuzzle(puzzle))
assert.deepEqual(puzzle.values, [5, 63, 42])
for (let i = 0; i < 6; i++) {
  let marks = []
  lightMotion({ id: 'questionDesk' }, (name, m) => marks.push([name, ...pt(m, 0, 0, 0)]), {
    macro: { values: [i, 63, 0], real: puzzle.values }
  })
  assert.deepEqual(
    marks.map((m) => m[0]),
    ['lightRail', 'line' + 'ABCDEF'[i], 'markedLine', 'markedLine', 'markedLine']
  )
  for (let j = 0; j < marks.length; ++j) assert(Math.abs(marks[j][3] - slot([i, i, 1, 3, 5][j])) < 1e-6)
  // The row should disappear between detents rather than label a neighbouring entry.
  lightMotion({ id: 'questionDesk' }, (name) => assert.equal(name, 'lightRail'), { macro: { values: [i + 0.437, 63, 0] } })
}
for (const i of puzzle.def.solution) change(puzzle, 'undo')
assert.deepEqual(puzzle.values, puzzle.def.init)
change(puzzle, 'key', 6)
assert.equal(puzzle.values[0], 5)
change(puzzle, 'reset')
assert.equal(puzzle.at, 0)
assert.deepEqual(puzzle.values, puzzle.def.init)

const hall = layout('refuge')
assert.equal(hall.checks.length, 16)
const flags = { over78: true, dance78: true, return78: true }
for (const live of [false, true]) {
  bindPhases(hall, {}, live)
  assert(!edgeState(hall, 'palanquin', {}, live))
  assert(edgeState(hall, 'redBraid', {}, live))
  assert(edgeState(hall, 'lockedShutter', {}, live))
  assert(!edgeState(hall, 'shelterStep', {}, live))
  bindPhases(hall, flags, live)
  assert(!edgeState(hall, 'redBraid', flags, live))
  assert(!edgeState(hall, 'lockedShutter', flags, live))
  assert(hall.walk.some((f) => Math.abs(f.z - (live ? 15.143 : 35.243)) < 0.001))
  assert(!hall.walk.some((f) => Math.abs(f.z - (live ? 35.243 : 15.143)) < 0.001))
  assert(hall.walk.some((f) => Math.abs(f.z - (live ? 19.377 : 40.341)) < 0.001))
  for (let i = 43; i >= 1; --i) {
    const meshes = animate(hall, 0, { time: 2.3, open: +live, flags, procession: i })
    assert.equal(meshes.filter((v) => v.mesh === 'stormLamp').length, i)
    assert.equal(meshes.filter((v) => v.mesh === 'outLamp').length, 43 - i)
  }
}
for (const [job, safe, wrong] of [
  ['onRock78', 5, 4],
  ['listenBreath', 9, 8],
  ['pastLamps', 15, 14]
]) {
  for (const k of [1, -1]) {
    const s = fresh()
    s.chapter = 5
    s.room = k === 1 ? 'refuge' : 'ward'
    s.link = k === 1 ? 'ward' : 'refuge'
    for (const j of chapters[5].jobs) {
      if (j.id === job) break
      if (!j.optional) s.flags[j.id] = true
    }
    s.player = respawnPoint(s, hall, k, wrong)
    assert(!automatic(s), job + ' reverse')
    s.player = respawnPoint(s, hall, k, safe)
    assert(!automatic({ ...s, player: { ...s.player, legs: { grounded: false } } }))
    assert(automatic(s), job + ' landed')
    assert(pump(s))
  }
}
console.log('Shrine: 4096 reading/pencil masks, moving light, 43 lamps, both sides of the call and three grounded landings')
