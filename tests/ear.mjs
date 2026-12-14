import { strict as a } from 'node:assert'
import { listening14, reply14, playback14, lever14, play14, fromBelow14 } from '../src/play/ear.ts'
import { openingSteps } from '../src/play/footfalls.ts'
import { shaftTest } from './move.mjs'
import { routes, walk } from './routes.mjs'
import { runStory } from './narrative.mjs'
const bools = [false, true],
  rates = [10, 12, 15, 20, 24, 30, 37, 48, 59, 60, 75, 90, 96, 120, 144, 240]
let tests = 0
for (const rate of rates)
  for (const assist of bools) {
    const a0 = shaftTest(rate, assist)
    const state = {},
      heard = []
    // Collect the answers in chapter one. Starting a run twice should not
    // send another set of knocks even if the save is reloaded.
    for (let i = 0; i < 2; i++) {
      for (const [, p] of a0.record) {
        const n = fromBelow14(state, p)
        if (n >= 0) heard.push(n)
      }
    }
    a.deepEqual(heard, [0, 1, 2, 3])
    for (const sample of [a0.s.steps14, undefined, openingSteps()])
      for (const fourth of bools)
        for (const late of bools) {
          const q = listening14(sample, assist)
          if (sample === a0.s.steps14) {
            a.equal(q.series[0][0].right, sample.prints[0][5] > 0)
            for (const group of q.series) a(group.length >= 2)
          }
          let t = 0,
            count = 0,
            acted = 0,
            heardSteps = 0,
            done = false
          while (t < 60) {
            t += 1 / rate
            const { open, hit, start, done: clear } = play14(q, t)
            const { pins, lift, hammer } = lever14(q, t)
            a([lift, hammer, ...pins].every(Number.isFinite))
            if (clear) {
              done = true
              break
            }
            if (hit) heardSteps++
            if (q.knocks.length < 3 && late && q.stamp === 1 && q.restarts === 0 && !acted) {
              a.equal(reply14(q, t), 'closed')
              acted = 1
            }
            if (!open || t < start + 0.226) continue
            if (q.knocks.length < 3) {
              if (late && q.restarts < 1) continue
              a(lift > 0.94)
              a.equal(reply14(q, t), 'strike')
              a.equal(reply14(q, t + 0.024), '')
              count++
              acted = 0
            } else if (fourth && !q.double) {
              a.equal(reply14(q, t), 'fourth')
              a.equal(reply14(q, t + 0.01), '')
            }
          }
          a(done)
          a.equal(count, 3)
          a(heardSteps >= 6)
          a.equal(q.double, fourth)
          a(lever14(q, t).pins.every((p) => p > 0.967 && p < 1.06))
          tests++
        }
  }
for (const path of [
  ':westGate14 :weight14 :dripping14 a-1.331,22.172 z+20.567 w a-1.341,26.69 z+21.627 c dz+23.533 z+26.231 w',
  ':westGate14 :weight14 :dripping14 a-1.421,20.636 z+20.433 w.347 a-0.988,26.363 z+22.123 c dz+24.413 z+25.991 w',
  ':westGate14 :weight14 :dripping14 a-1.332,20.912 z+20.704 w.289 a-1.381,26.517 z+21.894 c dz+23.74 z+25.754 w'
]) {
  walk('shaft', path, 10, 9)
  for (const rate of rates)
    for (const assist of bools) {
      const b = routes.shaft_9(rate, assist)
      a(!b.s.loss)
      const middle = b.record.filter(([t, p]) => Math.abs(p.z - 22.861) < 0.32)
      a(middle.length && middle.every(([t, p]) => p.y < 0.34))
    }
}
for (const mode of [0, 1, 2]) {
  const { s } = runStory({ mode, resave: true, unready: true, optional: true })
  a(s.flags.stopAbove14)
  a(s.flags[mode === 1 ? 'fourOfUs14' : 'waited14'])
  a(s.flags.littlePlaque14)
}
console.log(tests, 'footprint replays, retry and fourth beat, 96 underfloor slides')

// Near the closed edge the eye has less time to settle than the feet.
// Sample the late part of the crouch window, not only the happy path.
let least = Infinity,
  worst = 0
for (let sample = 0; sample < 16; sample++) {
  const z = 21.622 + 0.055 * sample
  walk(
    'shaft',
    ':westGate14 :weight14 :dripping14 a-1.421,20.636 z+20.433 w.347 a-0.988,26.363 z+' + z + ' c dz+24.413 z+25.991 w',
    10,
    9
  )
  for (const rate of rates)
    for (const assist of bools) {
      const { record } = routes.shaft_9(rate, assist)
      let previous = 0
      for (let [t, p] of record) {
        const d = Math.abs(p.z - 22.861)
        if (d < 0.281) least = Math.min(least, 1.075 - 0.762 - p.y)
        if (d < 0.621) worst = Math.max(worst, (previous - p.y) * rate)
        previous = p.y
      }
    }
}
a(least > 0.148 && least < 0.4)
a(worst < 10.5)
console.log('512 last-moment slides, minimum clearance', least.toFixed(3), 'm')
