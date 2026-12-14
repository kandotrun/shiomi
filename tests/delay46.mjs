import assert from 'node:assert/strict'
import {
  echo46,
  phase46,
  hotspot46,
  testAt46,
  mid46,
  potY,
  dialDepth,
  field46,
  viewDepth,
  viewY
} from '../src/play/delay46.ts'
import { drawDelay } from '../src/place/delayStand.ts'
import { panes, acrossBay } from '../src/audio/windows46.ts'
import { freshPuzzle, change, testPuzzle } from '../src/play/puzzles.js'
const open = () => freshPuzzle('echo46')
const eq = (x, y, eps = 1e-6) => assert(Math.abs(x - y) < eps, x + ' is not close to ' + y)
const state = open()
let count = 0
const wins = []
function picture(v, t) {
  const poses = {}
  drawDelay(
    { id: 'delayCabinet' },
    (name, m) => {
      ;(poses[name] ??= []).push(m)
    },
    { macro: { values: v, age: t } }
  )
  return poses
}
for (let a = 0; a <= 12; a++)
  for (let b = 0; b <= 12; b++)
    for (let c = 0; c <= 12; c++) {
      const v = [a, b, c, 1, 0]
      state.values = v
      assert.equal(testPuzzle(state), false)
      const p = phase46(v)
      assert.deepEqual(p, [a - 8, a + b - 10, a + b + c - 15])
      assert.equal(change(state, 'key', 5).sound, 'test46-' + a + '-' + b + '-' + c)
      if (testPuzzle(state)) wins.push(v.slice(0, 3))
      for (let row = 0; row < 3; row++) {
        const t = testAt46(p[row])
        assert(t > 0.078 && t < 1.808)
        const { trace46, scan46, lit46 } = picture(v, t)
        eq(trace46[row][12], scan46[row][12])
        eq(trace46[row][13], scan46[row][13])
        eq(lit46[0][12], mid46(1))
      }
      count++
    }
assert.deepEqual(wins, [[8, 2, 5]])
assert.equal(state.at, count)
const u = open()
for (const i of echo46.solution.slice(0, -1)) change(u, 'key', i)
assert.deepEqual(u.values, [8, 2, 5, 2, 0])
assert.equal(testPuzzle(u), false)
assert.equal(change(u, 'key', 5).sound, 'test46-8-2-5')
assert.equal(testPuzzle(u), true)
for (let i = 0; i < 3; i++) {
  const v = u.values.slice()
  const [x, y] = hotspot46(i)
  const { pot46 } = picture(v, 3)
  const m = pot46[i]
  eq(m[14], 1 + dialDepth)
  eq(m[13], viewY + potY)
  const r = (100 * viewDepth) / (1 + viewDepth - m[14]) / field46
  eq(x, 50 + m[12] * r, 1e-4)
  eq(y, 50 - (m[13] - viewY) * r, 1e-4)
  change(u, 'turn', i, -1)
  assert.equal(testPuzzle(u), false)
  assert.deepEqual(
    phase46(u.values),
    [0, 1, 2].map((n) => (n < i ? 0 : -1))
  )
  change(u, 'undo')
  assert.deepEqual(u.values, v)
  assert.equal(testPuzzle(u), true)
}
for (const [i, d] of [
  [-1, -1],
  [1, 2],
  [2, 0],
  [2.1, 1],
  [3, -1],
  [NaN, 1],
  [Infinity, 1]
]) {
  change(u, 'turn', i, d)
  assert.deepEqual(u.values, [8, 2, 5, 2, 1])
}
for (let j = 0; j < 130; j++) change(u, 'turn', 1, j % 2 ? 1 : -1)
assert.equal(u.undo46.length, 96)
change(u, 'reset')
assert.deepEqual(u.values, echo46.init)
change(u, 'undo')
assert.deepEqual(u.values, echo46.init)
for (let n = 0; n < 13; n++) change(u, 'turn', 1, -1)
assert.equal(u.values[1], 0)
for (let n = 0; n < 13; n++) change(u, 'turn', 1, 1)
assert.equal(u.values[1], 12)
const fakeNode = () => ({
  pan: {},
  gain: {},
  frequency: {},
  Q: {},
  playbackRate: {},
  connect(n) {
    return n
  },
  start(t) {
    this.time = t
  }
})
const fake = {
  createBufferSource: fakeNode,
  createBiquadFilter: fakeNode,
  createStereoPanner: fakeNode,
  createGain: fakeNode
}
const takes = ['lead', 'backstreet', 'hillside', 'terrace']
const group = acrossBay(fake, {}, takes, false, 5)
assert.equal(group.length, panes.length)
for (const [n, src] of group.entries()) {
  assert.equal(src.buffer, takes[panes[n][0]])
  eq(src.time, 5 + panes[n][1] / 343)
}
assert.equal(acrossBay(fake, {}, takes.slice(0, 1), true, 2).length, 3)
assert.equal(acrossBay(fake, {}, [null], false, 2).length, 0)
console.log(
  'Delay cabinet: ' + count + ' settings, one solution; all three traces, sound timing, undo and projection agree.'
)
