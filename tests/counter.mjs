// Exhaustively exercise the five mechanical locks. The shorter puzzle walkthrough is
// only one legal solution. Every motion, including the zero stop, has to be reversible.
import assert from 'node:assert/strict'
import { weights, unbalanced } from '../src/play/load.ts'
import { freshPuzzle, change } from '../src/play/puzzles.js'
import { tester } from './move.mjs'
import { connect, restore, serial } from '../src/play/director.js'
import { barPos } from '../src/play/line.ts'
let solutions = 0
for (let i = 0; i < 3 ** 5; i++) {
  const p = freshPuzzle('counterpoise'),
    code = i.toString(3).padStart(5, '0')
  let sea = 42,
    land = 0
  for (let k = 0; k < 5; k++) {
    for (let n = 0; n < Number(code[k]); n++) change(p, 'key', k)
    if (code[k] === '2') sea += weights[k]
    if (code[k] === '1') land += weights[k]
  }
  assert.equal(sea - land, unbalanced(p.values))
  assert.equal(!!change(p, 'submit')?.win, land === sea)
  if (land === sea) solutions++
  while (p.history?.length) change(p, 'undo')
  assert.deepEqual(p.values, [0, 0, 0, 0, 0])
}
assert.equal(solutions, 2)
let clear = 0
for (let k of [1, -1])
  for (let fps of [17, 30, 60, 75, 90, 120, 144]) {
    for (let start of [16.632, 17.037, 17.448]) {
      const { go, s, aim, P, once } = tester('gantry', 2, fps)
      s.chapter = 3
      if (k < 0) {
        s.room = 'bunks'
        s.link = 'gantry'
        P.x *= -1
        P.z *= -1
      }
      aim(k * 5.03, k * 27)
      go((p) => k * p.z >= start)
      once({ jump: true, hold: true })
      go((p) => !!p.legs.ride, { hold: true })
      go((p) => p.legs.ride?.elapsed > 0.216, { hold: true })
      let motion = P.legs.ride
      const clone = restore(serial(s)).player
      if (clone.legs?.ride) assert.deepEqual(clone.legs.ride.hold, motion.hold)
      assert.deepEqual(barPos(motion.line, motion.angle, k), motion.hold)
      if (k < 0) {
        connect(s, null)
        assert.deepEqual(barPos(motion.line, motion.angle, 1), motion.hold)
      }
      go((p) => p.legs.grounded, { hold: true })
      assert(P.z >= 25.42 && P.z < 29.61, 'missed the next platform')
      clear++
    }
  }
console.log(clear, 'pendulum transfers with saves and link reversals. Two counterweight solutions verified.')
