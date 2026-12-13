import assert from 'node:assert/strict'
import { freshPuzzle, change, testPuzzle } from '../src/play/puzzles.js'
import { coins, plaster, dishZ, pocketZ, ticketX, fareField, purseY, fareHeight } from '../src/play/fare.ts'
import { layout } from '../src/play/space.js'
import { animate } from '../src/graphics/scene.js'
import { toolView } from '../src/interface/work.js'
const counter = layout('fare40')
let wins = 0
for (let mask = 0; mask <= 127; mask++) {
  const u = freshPuzzle('fare')
  const matches = coins.map((i) => (mask >> i) & 1)
  const order = coins.filter((i) => matches[i])
  for (const k of order) assert.equal(change(u, 'key', k).sound, 'returnDish')
  assert.deepEqual(u.values, matches)
  assert.equal(testPuzzle(u), mask === (127 ^ (1 << plaster)))
  const r = change(u, 'submit')
  if (r.win) wins++
  else assert(r.wrong && u.reply.length > 3)
  const scene = animate(counter, 0, { macro: { values: matches } })
  assert.equal(scene.length, 7)
  const html = toolView(u)
  const keys = [...html.matchAll(/left:([0-9.]+)%;top:([0-9.]+)%/g)]
  assert.equal(keys.length, 7)
  for (const k of coins) {
    const [x, y, z] = scene.find((t) => t.mesh === 'yen40' + k).matrix.slice(12, 15)
    assert(Math.abs(z - (matches[k] ? dishZ : pocketZ(k))) < 1e-5)
    assert(Math.abs(x - ticketX(k)) < 1e-5)
    const scale = (100 * (purseY - fareHeight)) / ((purseY - y - 0.0014) * fareField)
    assert(Math.abs(parseFloat(keys[k][1]) - 50 - x * scale) < 0.01)
    assert(Math.abs(parseFloat(keys[k][2]) - 50 - (z - 1) * scale) < 0.01)
  }
  for (const k of order.reverse()) {
    assert.equal(change(u, 'undo').sound, 'returnPalm')
    assert.equal(u.values[k], 0)
  }
  assert(!change(u, 'undo'))
  assert.deepEqual(
    u.values,
    coins.map(() => 0)
  )
}
assert.equal(wins, 1)
let some = freshPuzzle('fare')
for (const x of [-1, 7, 0.2, NaN, 29, Infinity]) assert(!change(some, 'key', x))
assert.equal(some.at, 0)
for (let i = 0; i < 601; i++) change(some, 'key', i % 7)
assert.equal(some.trail.length, 56)
change(some, 'reset')
assert.deepEqual(
  some.values,
  coins.map(() => 0)
)
for (let v = 0; v < 1; v += 0.006) {
  const scene = animate(counter, 0, { macro: { values: coins.map(() => v) } })
  for (const { matrix } of scene) {
    const [x, y, z] = matrix.slice(12, 15)
    if (Math.abs(z - 1.004) < 0.009 || Math.abs(z - 0.994) < 0.005) assert(y > 0.031, 'coin crossed the ticket tray')
    assert(x >= -0.144 && x <= 0.144 && y < 0.067)
  }
}
console.log('Seven coins, 128 placements, undo, tray clearance, mouse targets and the one fare checked')
