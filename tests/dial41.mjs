import assert from 'node:assert/strict'
import { restartAt, runMotion, respawnPoint, feet } from '../src/play/runner.js'
import { layout } from '../src/play/space.js'
import { edgeState, bindPhases } from '../src/play/phase.js'
import { mark41 } from '../src/play/lid.ts'
import { tester } from './move.mjs'
import { dial41 as D } from '../src/play/lid.ts'
const rates = [60, 10, 12, 15, 20, 24, 30, 37, 48, 59, 75, 90, 96, 120, 144, 240],
  spec = [0.89, 0.3, 0.3, 0.66, 0.36, 0.36, 0.36, 0.46, 0.36, 0.36]
function run(fps, assist) {
  const { s, P, result, go, aim, once, pause, hop } = tester('basin', 2, fps, assist)
  Object.assign(s.flags, { turnSeat41: true, drain41: true, dry41: true, far41: true, empty41: true })
  let name = -1
  try {
    aim(-9.354, 22.12)
    go((p) => p.x < -8.965, { run: false })
    pause(0.6)
    for (let [n, [x, y, z]] of D.entries()) {
      name = n
      let jump = n === 3 || n === 7
      aim(x, z)
      const front = Math.hypot(x - P.x, z - P.z)
      if (jump) {
        let a = spec[n] ?? 0.61
        go((p) => Math.hypot(p.x - x, p.z - z) < front - a)
        hop()
      } else {
        let a = spec[n] ?? 0.67
        go((p) => Math.hypot(p.x - x, p.z - z) < a, { run: n === 0 })
      }
      pause(0.533)
      if (s.safe.basin !== 3 + n || s.loss || Math.abs(P.legs.base - y) > 0.22) throw Error('not landed')
    }
    return true
  } catch (e) {
    console.log(fps, +assist, name, result().where, result().log.slice(-3).join(' '), e.message.slice(0, 20))
    return false
  }
}
const flags = { fromMother41: true, turnSeat41: true, drain41: true, empty41: true, dry41: true }
const g = layout('basin')
for (const linked of [false, true]) {
  bindPhases(g, flags, linked)
  for (let model of ['roll41', 'soap41']) assert(edgeState(g, model, flags, linked))
}
for (let cp = 2; cp <= 12; cp++)
  for (let k of [1, -1]) {
    const s = {
      room: k > 0 ? 'basin' : 'ward',
      link: k > 0 ? null : 'basin',
      player: { x: 0, z: k },
      safe: { basin: cp },
      loss: { missedRung: true },
      flags
    }
    restartAt(s)
    assert.equal(s.loss, null)
    const p = s.player,
      [tx, ty, tz] = cp === 2 ? mark41.lip : D[cp - 3]
    assert(Math.hypot(p.x * k - tx, p.z * k - tz) < 0.777, 'at checkpoint ' + cp)
    const original = [p.x, p.z, p.yaw, p.pitch]
    for (let n = 0; n < 48; n++)
      runMotion(s, 1 / 24, { run: false, x: 0, z: 0, duck: false, jump: false, hold: false }, k === 1 ? 0 : 1)
    assert(!s.loss && p.legs.grounded)
    assert(Math.abs(feet(s) - ty) < 0.015)
    assert.deepEqual([p.x, p.z, p.yaw, p.pitch], original)
    assert.equal(s.safe.basin, cp)
  }
let k = 0
for (let rate of rates) for (let assist of [false, true]) if (!run(rate, assist)) k++
assert.equal(k, 0)
console.log('Spiral path: 32 descents, 22 respawns on both sides of the phone line')

import { buoyancy41 } from '../src/place/heavyShoes.ts'
import { inside41, toyRest41, bottom41, filmOfWater } from '../src/play/lid.ts'
import { dist, pt } from '../src/core/math.ts'
const origin = inside41(toyRest41)
const one = [origin[0] + 0.4, origin[1] + 0.32, origin[2] - 0.76]
let last = bottom41 - 0.041
for (let n = 0; n < 32 * 60; n++) {
  const t = n / 60
  const water = filmOfWater(0, t, 15, 1, t)
  assert(water.surface >= last && water.surface - last < 0.026)
  last = water.surface
  if (t >= 1) assert(water.bath?.centre[1] === last)
  if (t > 4 && t < 5) assert(last - bottom41 > 0.43 && last - bottom41 < 0.56)
  if (t > 11 && t < 14) assert(last - bottom41 > 1.17 && last - bottom41 < 1.23)
  assert.equal(buoyancy41(t, false), null)
  const m = buoyancy41(t, true)
  if (m) {
    const a = pt(m, ...origin),
      b = pt(m, ...one)
    assert(Math.abs(dist(a, b) - dist(origin, one)) < 0.00001)
    assert(a[1] >= bottom41 - 0.002 && a[1] <= water.surface)
  } else assert(t <= 3.42)
}
console.log('Backwash: both paths, 1920 water heights and rigid body poses')
