import { strict as assert } from 'node:assert'
import { routes, walk } from './routes.mjs'
import { layout } from '../src/play/space.js'
import { connect } from '../src/play/director.js'
import { bindPhases, edgeState, phaseTravel } from '../src/play/phase.js'
import { floorAt, runMotion, restartAt } from '../src/play/runner.js'
const g = layout('shaft')
const rates = [10, 12, 15, 20, 24, 30, 37, 48, 59, 60, 75, 90, 96, 120, 144, 240]
const calls = [false, true]
let runs = 0
for (const weight14 of calls)
  for (const rider14 of calls)
    for (const linked of calls) {
      const flags = { weight14, rider14, westGate14: true }
      const up = weight14 && rider14 === linked
      bindPhases(g, flags, linked)
      assert.equal(edgeState(g, 'suspended14', flags, linked), up)
      const at = floorAt(g, -2.956, 14.643, 0)
      assert.equal(Math.abs(at?.y + 0.459) < 1e-6, up)
      const rise = g.phases.filter((l) => l.mesh === 'suspended14').map((l) => phaseTravel(l.test, flags, +linked))
      assert.equal(rise[0] + rise[1], +up)
    }
// Both ends of the launch stripe must be practical, including a 10 Hz stall.
for (const steps of [
  ':westGate14 :weight14 a-2.999,14.366 z+10.879 j z+15.513 j z+18.676 w',
  ':westGate14 :weight14 a-3.449,14.366 z+10.984 j z+15.252 j z+18.676 w',
  ':westGate14 :weight14 :rider14 #home a-2.999,14.366 z+10.879 j z+15.513 j z+18.676 w',
  ':westGate14 :weight14 :rider14 #home a-3.449,14.366 z+10.984 j z+15.252 j z+18.676 w'
]) {
  walk('shaft', steps, 9, 8)
  for (const fps of rates)
    for (const assist of calls) {
      const { s, P, result } = routes.shaft_8(fps, assist)
      assert(!s.loss)
      assert(result().log.filter((l) => l.startsWith('jump')).length === 2)
      assert(P.legs.grounded && Math.abs(P.legs.base + 0.762) < 1e-5)
      restartAt(s)
      assert(Math.abs(s.player.y - (1.574 - 0.762)) < 1e-6)
      runs++
    }
}
for (const rider of calls) {
  // Switch power while standing on the plate. Fall once, then recover on dry land.
  walk('shaft', ':westGate14 :weight14 ' + (rider ? ':rider14 #home ' : '') + 'a-2.999,14.366 z+10.879 j w.12', 8, 8)
  for (const fps of rates) {
    const { s, P } = routes.shaft_8(fps, false)
    assert(Math.abs(P.legs.base + 0.459) < 1e-6)
    connect(s, rider ? null : 'home')
    const idle = { x: 0, z: 0 }
    let falls = 0
    for (let f = 0; f < 2 * fps && !s.loss; f++) {
      const step = runMotion(s, 1 / fps, idle, rider ? 0 : 1)
      falls += step.effects.filter((q) => q.type === 'fall').length
    }
    assert.equal(falls, 1)
    restartAt(s)
    for (let j = 0; j < fps; j++) runMotion(s, 1 / fps, idle, rider ? 0 : 1)
    assert(!s.loss && s.player.legs.grounded)
    assert(Math.abs(s.player.legs.base + 0.377) < 1e-6)
  }
}
console.log(runs, 'two-step crossings, correct count, 32 line breaks and dry respawns')
