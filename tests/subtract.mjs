import { strict as assert } from 'node:assert'
import { subtract, levels, monitor, referenceLevel } from '../src/play/subtract.ts'
import { change, freshPuzzle, testPuzzle } from '../src/play/puzzles.js'
import { Sound } from '../src/audio/mix.js'
const make = () => freshPuzzle('subtract')
let u = make()
for (const k of subtract.solution) change(u, 'key', k)
assert(testPuzzle(u))
assert.equal(u.reply.includes('お姉さん'), true)
const after = u.values.slice()
change(u, 'undo')
assert(!testPuzzle(u))
change(u, 'key', 4)
assert.deepEqual(u.values, after)
change(u, 'reset')
assert.deepEqual(u.values, subtract.init)
for (const k of [2, 5, 4, 4, 4, 4]) monitor(u, k)
assert(!testPuzzle(u), 'Compare the individual channels first.')
for (let i = 0; i < 19; i++) monitor(u, 4)
assert.equal(u.values[1], 10)
for (let i = 0; i < 19; i++) monitor(u, 3)
assert.equal(u.values[1], 0)
let n = 0
for (let bus = -1; bus < 3; bus++)
  for (let level = 0; level <= 10; level++)
    for (let invert = 0; invert < 2; invert++) {
      const v = [bus, level, invert, 3]
      const { l, r, sum, clear } = levels(v)
      assert.equal(l + (invert ? -r : r), sum)
      assert.equal(clear, bus === 2 && invert === 1 && level === referenceLevel)
      if (subtract.check(v)) n++
    }
assert.equal(n, 1)
// Older downloads must never be able to start a stale channel in a new tab.
const a = new Sound()
let resolve
const loading = new Promise((w) => (resolve = w))
a.ctx = {
  createBufferSource() {
    throw new Error('a stale request started')
  }
}
a.getFile = () => loading
const task = a.monitorDeck(after)
a.stopVoice()
resolve({})
await task
assert(!a.program)
console.log('88 mixer states, exactly one matched pair, polarities, undo, limits and stale playback OK.')
