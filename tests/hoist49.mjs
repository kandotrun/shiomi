import assert from 'node:assert/strict'
import { tester } from './move.mjs'
import { automatic, connect, serial, restore, pump, done } from '../src/play/director.js'
import { runMotion, restartAt, feet } from '../src/play/runner.js'
import { rotatePlayer } from '../src/play/space.js'
import {
  cable49,
  centre49,
  hoistId,
  lockTime49,
  detent49,
  stop49,
  align49,
  landing49,
  length49,
  lip49,
  sheave49,
  spool49,
  vertical49,
  wheelRadius49,
  z49
} from '../src/play/hoist49.ts'

const flags = {
  adult: true,
  reverse46: true,
  reach46: true,
  tune46: true,
  atWindow47: true,
  lit48: true,
  callUp48: true,
  gate48: true,
  breath48: true,
  lastBell48: true
}
function begin(fps = 60, assist = false, off = 0, gate = true) {
  const a = tester('choir', 7, fps, assist),
    { s, P } = a
  s.chapter = 6
  s.flags = { ...flags, hoisting49: gate, shut49: gate }
  P.z += Math.min(0.31, off)
  P.yaw = -Math.PI / 2
  return a
}
function launch(fps, assist, off, start, forward) {
  const a = begin(fps, assist, off),
    { s, P, go, once, record } = a
  go((p) => p.x >= -19.34)
  P.z = z49 + off
  go((p) => p.x >= start)
  once({ jump: true, hold: true })
  go((p) => !!p.legs.ride, { hold: true }, 1)
  go((p) => p.legs.grounded, { hold: false, z: forward ? 1 : 0 }, 5.1)
  return a
}

const abs = Math.abs
let count = 0
for (const fps of [9, 13, 17, 23, 30, 45, 59, 60, 72, 90, 120, 144, 240])
  for (const assist of [false, true])
    for (const off of [-0.5, 0, 0.5])
      for (const at of [-18.172, -17.697, -17.084, lip49 - 0.222])
        for (const forward of [false, true]) {
          const { s, P, record, result } = launch(fps, assist, off, at, forward)
          const log = result().log
          assert.equal(log.filter((a) => a.startsWith('brake ')).length, 1)
          assert.equal(log.filter((a) => a.startsWith('sheaves ')).length, 21)
          assert.equal(log.filter((a) => a.startsWith('letGo ')).length, 1)
          assert.equal(s.safe.choir, 8)
          assert(!s.loss)
          assert(abs(feet(s) - landing49) < 0.01)
          assert(abs(P.z - z49) < 0.01)
          assert(P.x > -12.441 && P.x < -9.46)
          let u = 0
          for (const [, p] of record) {
            const m = p.legs,
              r = m.ride
            if (!r) continue
            assert.equal(r.line.id, hoistId)
            assert(r.angle >= u && r.angle <= length49)
            u = r.angle
            assert(abs(spool49(r.elapsed) - u) < 1e-6)
            const [x, y, z] = r.hold
            assert.deepEqual(r.hold, cable49(r.angle, r.side))
            if (u > vertical49) assert(abs(Math.hypot(x - centre49[0], y - centre49[1]) - wheelRadius49) < 0.0001)
            if (u > 0.05) assert(Math.hypot(p.x - x, p.y - y, p.z - z) < 0.62)
          }
          assert(u > length49 - 0.45)
          count++
        }
for (const reverse of [true, false]) {
  const { s, P, go, once, pause } = begin()
  if (reverse) {
    s.room = 'studio'
    s.link = 'choir'
    P.x *= -1
    P.z *= -1
    P.yaw *= -1
  } else connect(s, 'studio')
  go((p) => abs(p.x) < 17.4)
  once({ jump: true, hold: true })
  go((p) => p.legs.ride?.angle > vertical49 + 0.385, { hold: true })
  const q = restore(serial(s))
  assert.deepEqual(q.player.legs.ride.hold, P.legs.ride.hold)
  connect(s, null)
  assert.equal(s.room, 'choir')
  assert.deepEqual(P.legs.ride.hold, cable49(P.legs.ride.angle))
  go((p) => p.legs.grounded, { z: 0 })
  assert.equal(s.safe.choir, 8)
  assert.equal(sheave49(P.legs), length49)
  pause(2.57)
  assert(sheave49(P.legs) > 1)
  pause(1.83)
  assert.equal(sheave49(P.legs), 0)
  for (let j = 0; j < 120 && !q.player.legs.grounded; j++) runMotion(q, 1 / 60, { x: 0, z: 0 }, 1, 1, false)
  assert(q.player.legs.grounded)
  assert(abs(abs(q.player.x) - abs(P.x)) < 0.5)
}
{
  const { s, P, once, go } = begin()
  go((p) => p.x >= -17.34)
  once({ jump: true })
  go((p) => p.y < 3, {}, 1.92)
  assert(!P.legs.ride)
  assert.equal(s.safe.choir, 7)
  restartAt(s)
  assert(abs(s.player.z - z49) < 0.001)
  assert(abs(s.player.x + 20.317) < 0.001)
  assert(abs(s.player.yaw + Math.PI / 2) < 0.001)
}
{
  const { s, P, once } = begin(60, false, 0, false)
  for (let j = 0; j < 50; j++) once()
  assert(!s.loss && P.x < -18.83)
}
console.log(
  count,
  'hoist transfers, saved in motion, hangup from both sides, unladen return, fall recovery and closed gate'
)

let visits = 0
for (const fps of [9, 13, 16, 24, 29.97, 37, 58, 60, 90, 144, 240])
  for (const assistant of [false, true])
    for (const idx of [0, 1])
      for (const sign of [-1, 1]) {
        const { s, P, go, once, pause, record } = begin(fps, assistant)
        s.flags.whistle49 = true
        delete s.flags.shut49
        if (sign < 0) {
          rotatePlayer(P)
          s.room = 'studio'
          s.link = 'choir'
        } else connect(s, 'studio')
        go((p) => sign * p.x >= -17.48)
        once({ jump: true, hold: true })
        go((p) => p.legs.ride?.elapsed === lockTime49, { hold: true }, 4)
        assert.equal(P.legs.ride.angle, detent49)
        const r = structuredClone(P.legs.ride)
        pause(0.391)
        assert.equal(P.legs.ride.angle, r.angle)
        assert.deepEqual(P.legs.ride.hold, r.hold)
        assert.equal(P.legs.vy, 0)
        assert(automatic(s))
        assert.equal(s.active, 'shut49')
        let choice = false
        while (s.q.length) {
          const v = pump(s)
          if (!v) break
          if (v.op === 'option') {
            const q = restore(serial(s))
            assert.equal(q.player.legs.ride.angle, detent49)
            assert.equal(q.active, 'shut49')
            choice = true
          }
          s.time += 0.1
          done(s, { index: idx })
        }
        assert(choice && s.flags.shut49)
        assert.equal(s.room, 'choir')
        assert(!s.link)
        assert(s.flags[idx ? 'myTime49' : 'listenMom49'])
        assert(s.ambient.close49 > s.ambient.rattle49)
        assert(!automatic(s))
        go((p) => p.legs.grounded, { z: 0 }, 4.5)
        assert.equal(s.safe.choir, 8)
        assert(automatic(s))
        assert.equal(s.active, 'loft49')
        visits++
      }
for (let i = 0; i <= 624; i++) {
  const q = 0.006 * i
  assert(stop49(q + 0.001) >= stop49(q))
  assert(stop49(q + 0.001) - stop49(q) < 0.003622)
}
assert(Math.abs(stop49(lockTime49 + 0.001) - detent49) < 0.0000001)
for (const side of [1, -1]) {
  const [x, z] = align49(-21.219 * side, 49.789 * side, 1, side)
  assert.equal(x, -20.317 * side)
  assert.equal(z, z49 * side)
}
console.log(visits, 'window conversations on the pawl, two replies, both sides, resumed to upper landing')
