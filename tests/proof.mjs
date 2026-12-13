import assert from 'node:assert/strict'
import { freshPuzzle, change, testPuzzle } from '../src/play/puzzles.js'
import { cartPath, cartTime, starMark, bumps, bellAt } from '../src/play/proof.ts'
import { layout, canStand } from '../src/play/space.js'
import { animate } from '../src/graphics/scene.js'
const impressions = new Set()
for (let id of ['sourceCheck', 'starPrint']) {
  const s = freshPuzzle(id)
  const correct = []
  for (let w = 0; w < (id === 'sourceCheck' ? 2 : 3); w++) {
    let from = id === 'sourceCheck' ? -4 : 0
    for (let n = from; n <= (id === 'sourceCheck' ? 5 : 4); n++) {
      change(s, 'reset')
      change(s, 'key', w)
      for (let i = 0; i < Math.abs(n); i++) change(s, 'key', n < 0 ? 3 : 4)
      if (testPuzzle(s)) correct.push(s.values.slice())
      if (id === 'starPrint' && w !== 0) impressions.add(starMark(w, n))
      change(s, 'undo')
      assert(!testPuzzle(s) || n === 4)
    }
  }
  assert.deepEqual(correct, id === 'sourceCheck' ? [[1, 3]] : [[2, 3]])
  change(s, 'reset')
  for (let i of s.def.solution) change(s, 'key', i)
  assert(testPuzzle(s))
  for (let i of s.def.solution) change(s, 'undo')
  assert.deepEqual(s.values, s.def.init)
}
assert.equal(impressions.size, 10)
assert(bellAt.at(-1) > bumps[1].at(-1))
for (let west of [false, true]) {
  let g = layout(west ? 'summer' : 'eastern')
  for (let frame = 0; frame <= 300; frame++) {
    const t = (frame / 300) * cartTime,
      [x, y, z] = cartPath(west, t)
    assert(canStand(g, x, z, west ? 0.236 : 0.194), 'wheel blocked ' + g.id + ' at ' + frame)
    const a = animate(g, 0, {
      time: t,
      cart: { side: west ? 'west' : 'east', t },
      flags: { westMoved: true, eastMoved: true }
    })
    const m = a.find((k) => k.mesh === (west ? 'shopStep' : 'stool')).matrix
    assert(Math.hypot(m[12] - x, m[13] - y, m[14] - z) < 0.0001)
  }
}
console.log('Rolling clearance and proof puzzles verified')
