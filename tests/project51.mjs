import assert from 'node:assert/strict'
import { tester } from './move.mjs'
import { feet } from '../src/play/runner.js'
import { startTrial, tickTrial, endTrial } from '../src/play/trials.js'
import { axis51, floor51, picture51, rotor51, circle51, cut51, play51, dresser51, period51 } from '../src/play/project51.ts'

let n = 0
for (const fps of [12, 15, 19, 24, 30, 47, 60, 72, 85, 90, 120, 144, 240]) {
  for (const assist of [false, true]) {
    for (const dx of [-0.215, 0.022, 0.242]) {
      const { s, P, aim, go, hop, pause } = tester('choir', 11, fps, assist)
      s.chapter = 6
      s.flags = { adult: true, loft49: true, front50: true, straight50: true, lead51: true, carry51: true, machine51: true }
      s.safe = { choir: 11 }
      aim(axis51, 47.26)
      go((p) => p.z <= 50.741 + dx)
      hop()
      pause()
      assert.equal(s.safe.choir, 12)
      assert(Math.abs(feet(s) - floor51) < 0.001)
      let result
      const sounds = []
      const g = {
        s,
        lens: {},
        options: { assist },
        audio: { play: (key) => sounds.push(key) },
        advance: (e) => {
          result = e
        }
      }
      s.link = 'school'
      const run = (t) => {
        for (let i = 0; i < Math.round(fps * t); ++i) {
          s.time += 1 / fps
          tickTrial(g, 1 / fps)
        }
      }
      startTrial(g, { id: 'still51' })
      run(0.07)
      endTrial(g)
      assert(!result)
      run(0.62)
      endTrial(g)
      assert.equal(result.outcome, 'gap')
      assert.equal(result.after[0].to, '')
      assert.equal(result.after[1].id, 'stalled51')
      s.link = null
      startTrial(g, result.after[1])
      const frozen = structuredClone(s.ambient.gate51)
      run(1.235)
      assert.deepEqual(frozen, s.ambient.gate51)
      endTrial(g)
      assert.equal(result.outcome, 'retry')
      assert.equal(result.after[0].to, 'school')
      assert.equal(result.after[1].id, 'still51')
      s.link = 'school'
      startTrial(g, result.after[1])
      run(1.601)
      assert(g.trial.cue)
      assert(sounds.includes('catch51'))
      endTrial(g)
      assert.equal(result.outcome, 'still')
      assert(result.cut)
      assert.deepEqual(result.ids, ['keyFrame51'])
      const gate = s.ambient.gate51
      s.link = null
      s.flags.exposed51 = true
      assert.equal(gate.misses, 1)
      assert.equal(gate.end, s.time)
      assert.equal(Math.abs(dresser51(s.time + 0.711, gate, true, true, assist)[0]), 0)
      assert.equal(cut51(gate, assist, s.time + 1), undefined)
      aim(axis51, 41.476)
      go((p) => p.z < 41.852, { run: false })
      pause()
      assert.equal(s.safe.choir, 13)
      assert(!s.loss)
      n++
    }
  }
}
assert.equal(picture51(0.0415), picture51(0))
const rotor = rotor51()
for (let i = 0; i < 24; i++) {
  assert(!cut51(rotor, false, i))
  rotor.open = false
}
assert(circle51(rotor).slack < 1)
assert(circle51(rotor, true).slack > 1)
play51(rotor, period51)
assert.equal(rotor.time, 0)
for (let f = 0; f < Math.floor(period51 * 24); f++) {
  const t = (f + 0.5) / 24
  const gate = { ...rotor51(), time: t }
  const wasLit = circle51(gate).lit
  assert.equal(dresser51(45, gate, true, false, false)[1], +wasLit)
  assert.equal(cut51(gate, false, 51), wasLit)
  play51(gate, 0.543)
  assert.equal(gate.time, t)
}
console.log(n + ' school projector jumps, failed calls, synchronized cuts and door crossings')
