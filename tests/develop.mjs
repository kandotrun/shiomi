import assert from 'node:assert/strict'
import { freshPuzzle, change, testPuzzle } from '../src/play/puzzles.js'
import { gradient, proof } from '../src/play/exposure.ts'
import { stage } from '../src/place/index.js'
import { animate } from '../src/graphics/scene.js'
import { inspect } from '../src/graphics/closeup.js'
import { P } from '../src/place/type.ts'
const subject = stage('clinic', true)
const under = (id) => {
  const o = freshPuzzle(id)
  for (let i of o.def.solution) change(o, 'key', i)
  assert(testPuzzle(o))
  return o
}
for (let [id, k, goal] of [
  ['printRabbit', 0, [0, 3, 6]],
  ['printLadder', 3, [3, 5, 9]]
]) {
  let checks = []
  for (let a = 0; a < 4; a++)
    for (let f = 1; f <= 6; f++)
      for (let t = 1; t <= 12; t++) {
        const v = [a, f, t]
        if (!proof(v, k)) checks.push(v)
      }
  assert.deepEqual(checks, [goal])
  const u = under(id)
  for (let i of u.def.solution) change(u, 'undo')
  assert.deepEqual(u.values, u.def.init)
  change(u, 'undo')
  assert.deepEqual(u.values, u.def.init)
  for (let i = 0; i < 17; i++) {
    change(u, 'key', 4)
    change(u, 'key', 7)
  }
  assert.deepEqual(u.values.slice(1), [1, 12])
  for (let i = 0; i < 17; i++) {
    change(u, 'key', 5)
    change(u, 'key', 6)
  }
  assert.deepEqual(u.values.slice(1), [6, 1])
  let tool = under(id)
  const lens = { t: 0, game: { tool, options: { light: 1, noMotion: false } } }
  for (let aspect of [4 / 3, 1.6, 16 / 9, 21 / 9, 32 / 9]) {
    let { cam, o } = inspect({ ...lens, aspect }, 1 / 60)
    assert(cam.vp.every(Number.isFinite))
    assert.deepEqual(o.printLight, [k === 0 ? P.redCart : P.lastPier, 0, 0, 1])
  }
}
let front = ['firstBath', 'secondBath', 'thirdBath']
for (let i = 0; i < 3; i++) {
  const a = animate(subject, 0, { flags: { printed: true }, tray: i + 1, startPrint: 1 })
  const m = a.find((x) => x.mesh === 'wetPhoto').matrix
  let [x, y, z] = subject.points[front[i]]
  assert(Math.hypot(m[12] - x, m[13] - y, m[14] - z) < 0.201)
}
console.log('2 negatives, 576 combinations, staging valid')
