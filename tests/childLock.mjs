import assert from 'node:assert/strict'
import { release41 as latch, runSlot41, notch41 } from '../src/play/release.ts'

// Walk the metal, including blocked presses, using the actual keyboard handler.
// A clean reset has to be possible even if the player found a long route.
const positions = Array.from({ length: 36 }, (_, i) => [i % 12, Math.floor(i / 12)])
const name = ([n, l]) => notch41(n) + 12 * l
const neighbors = positions.map((v) =>
  [0, 1, 2].map((code) => {
    const u = { values: v.slice(), reply: '' }
    const e = runSlot41(u, code)
    const w = u.values.slice()
    assert(w[1] >= 0 && w[1] < 3)
    assert(Math.abs(w[0] - v[0]) + Math.abs(w[1] - v[1]) <= 1)
    assert(u.reply && Number.isFinite(e.pan))
    if (e.sound === 'clackLow') {
      assert.deepEqual(w, v)
      assert.equal(u.trail.length, 0)
    } else {
      assert.notDeepEqual(w, v)
      assert.equal(u.trail.length, 1)
      let reverse = { values: w.slice(), reply: '' }
      runSlot41(reverse, 2 - code)
      assert.deepEqual(reverse.values, v, 'No one-way slots')
    }
    runSlot41(u, 0, true)
    assert.deepEqual(u.values, v)
    assert.equal(u.trail.length, 0)
    return name(w)
  })
)
const steps = new Map([[name(latch.init), []]])
for (let [k, path] of steps)
  neighbors[k].forEach((j, i) => {
    if (!steps.has(j)) steps.set(j, [...path, i])
  })
assert.equal(steps.size, 36)
const finish = positions.filter(latch.check)
assert.deepEqual(finish, [[6, 2]])
const shortest = steps.get(name(finish[0]))
assert.equal(shortest.length, 8)
assert.equal(latch.solution.length, 8)
for (let way of [latch.solution, shortest]) {
  const u = { values: latch.init.slice(), reply: '' }
  for (let k of way) {
    assert(!latch.check(u.values))
    runSlot41(u, k)
  }
  assert(latch.check(u.values))
  for (let j of way) runSlot41(u, -1, true)
  assert.deepEqual(u.values, latch.init)
}
const u = { values: latch.init.slice(), reply: '' }
for (let i = 0; i < 600; i++) runSlot41(u, i % 2 ? 0 : 2)
assert.equal(u.trail.length, 64)
assert.deepEqual(u.values, latch.init)
assert(!latch.check([6, 1]) && latch.check([-6, 2]))
console.log('Child latch: 36 states, reversible, shortest path 8')
