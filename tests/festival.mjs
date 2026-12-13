import assert from 'node:assert/strict'
import { freshPuzzle, change, testPuzzle } from '../src/play/puzzles.js'
import { school, catches, paperName } from '../src/play/fishing.ts'
import { stage } from '../src/place/index.js'
import { animate } from '../src/graphics/scene.js'
import { bindPhases } from '../src/play/phase.js'
import { floorAt } from '../src/play/runner.js'
import { tickWorld, setDressing } from '../src/play/drama.js'
import { tester } from './move.mjs'
import { connect } from '../src/play/director.js'
import { pt } from '../src/core/math.ts'
import { barPos } from '../src/play/line.ts'
const pond = stage('fishPond', true)
const game = freshPuzzle('oneDay')
for (const i of catches) assert.equal(school.filter((_, j) => paperName(j) === paperName(i)).length, 1)
for (let p = 0; p < catches.length; p++) {
  for (let i = 0; i < 15; i++) {
    game.values.splice(0, 3, i % 5, Math.floor(i / 5), p)
    change(game, 'key', 4)
    assert.equal(game.values[2], p + (catches[p] === i ? 1 : 0))
  }
}
change(game, 'reset')
for (let i of game.def.solution) change(game, 'key', i)
assert(testPuzzle(game))
const caught = animate(pond, 0, { macro: { values: game.values, bite: game.bite, strike: 1 } })
for (let m of caught) for (let n of m.matrix) assert(Number.isFinite(n))
assert.equal(caught.filter(({ mesh, matrix }) => mesh.startsWith('fishModel') && matrix[14] > 1.2).length, 3)
for (let i = 0; i < 3; i++) change(game, 'undo')
assert(!testPuzzle(game))
assert.equal(game.values[2], 0)
const fair = stage('festival', true)
for (let open of [true, false, true]) {
  bindPhases(fair, {}, open)
  for (let k of [-1, 1]) assert.equal(!!floorAt(fair, k * 4.78, 16.301), k === 1 ? open : !open)
}
for (let id of ['gantry', 'festival'])
  for (let line of stage(id, true).lines) {
    const bar = animate(stage(id, true), 0, { time: 0 })
      .filter((v) => v.mesh === 'hanger')
      .find((o) => Math.abs(o.matrix[12] - line.at[0]) < 0.01)
    const actual = pt(bar.matrix, 0, -line.length, 0)
    const expect = barPos(line, line.rest, 1)
    assert(Math.hypot(...actual.map((v, j) => v - expect[j])) < 0.001)
    for (let r of [-1, 1]) {
      const pos = barPos(line, line.end, r)
      const offset = (line.across ? pos[0] : pos[2]) * r - line.at[line.across ? 0 : 2]
      assert.equal(Math.sign(offset), line.dir)
    }
  }
const { s } = tester('festival', 5)
const log = []
const g = { s, options: {}, audio: { play: (...args) => log.push(args) } }
s.flags.firstBoat = true
connect(s, 'clinic')
for (let i = 0; i < 240; i++) tickWorld(g, 1 / 60, null, {})
let desk = { light: {} }
setDressing(g, desk)
assert.equal(desk.divers[0].room, 'festival')
assert(log.some(([id]) => id === 'soleL'))
assert(log.some(([id]) => id.startsWith('hanabi')))
connect(s, null)
tickWorld(g, 1 / 60, null, {})
assert(s.flags.quietWalk)
assert(log.some(([id]) => id === 'shutFair'))
desk = { light: {} }
setDressing(g, desk)
assert(!desk.divers?.length)
console.log('Both swing axes agree with rendered bars. Two channels, 45 catches, footsteps, fireworks and silence passed.')
