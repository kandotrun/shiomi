import assert from 'node:assert/strict'
import { tester } from './move.mjs'
import { seats52, chalk52, throw52 as a, shadow52 as shadow, outsideBeam52, pupil52, hide52 } from '../src/play/shadow52.ts'
import { automatic, pump, restore, serial } from '../src/play/director.js'
import { event } from '../src/story/language.js'

for (const x of [-2.683, -2, -0.993, 0, 1, 2, 2.75, 3.6]) {
  const [mid, top, k] = shadow(x, 1.575, a.z, Math.PI / 2)
  assert.equal(mid, 0)
  assert(Math.abs((top - a.y) / k - (1.673 - a.y)) < 1e-8)
  for (const d of [-1, 1]) {
    const z = a.z + d * (0.385 + (0.52 * a.width) / k)
    assert(!outsideBeam52(x, z - d * 0.001))
    assert(outsideBeam52(x, z + d * 0.001))
    assert.deepEqual(shadow(x, 1.575, z + d * 0.001, 0), [...hide52])
    const [cp] = shadow(x, 1.575, z - d * 0.001, 0)
    assert(cp * d < 0)
  }
  for (let theta = -Math.PI; theta <= Math.PI; theta += 0.002) {
    const [u, h, s, side] = shadow(x, 1.575, a.z, theta)
    assert(u === mid && h === top && s === k)
    assert(Math.abs(side - shadow(x, 1.575, a.z, theta - 0.002)[3]) < 0.01)
  }
}
for (const x of [NaN, -4, 4, 5, Infinity]) assert.deepEqual(shadow(x, 1.5, 5.805, 3.1), [...hide52])
for (const still of [true, false]) {
  assert.equal(pupil52(0, still)[0], 0)
  assert.equal(pupil52(3, still)[0], 1)
  assert.deepEqual(pupil52(3, still), pupil52(3, still, 0))
  assert(pupil52(4, still, 0.191)[1] > 0.04)
  assert(pupil52(5, still, 1.5)[1] > 2)
}
const [cx, cz] = chalk52
for (const fps of [12, 24, 30, 50, 59, 60, 120, 144, 240]) {
  for (const steer of [-1, 1]) {
    const { s, P, aim, go, pause } = tester('lantern', 0, fps)
    s.chapter = 6
    s.flags = { adult: true, through52: true, twoSeats52: true, latch51: true, pair52: true }
    s.q = [event('pair52')]
    s.time = 13
    pump(s)
    assert.equal(s.ambient.pair52, 13)
    aim(0.155, 5.8)
    go((p) => p.z > 4.38, { run: false })
    pause()
    aim(cx, cz)
    go((p) => Math.hypot(p.x - cx, p.z - cz) < 0.32, { run: false })
    pause()
    assert(automatic(s))
    assert.equal(s.active, 'borrow52')
    s.q = []
    s.active = null
    s.flags.borrow52 = true
    assert(!automatic(s))
    aim(-3.16, a.z)
    go((p) => outsideBeam52(p.x, p.z), { run: false, x: steer, z: 0 })
    pause()
    assert(automatic(s))
    assert.equal(s.active, 'small52')
    assert(!s.loss)
    for (const z of seats52) {
      Object.assign(P, { x: 1.073, z })
      s.q = [event('pair52')]
      pump(s)
      assert(Math.abs(P.x - 1.073) > 0.58)
    }
    s.q = [event('borrow52'), event('down52')]
    s.time = 73
    pump(s)
    const recent = restore(serial(s))
    assert.equal(recent.ambient.borrow52, 73)
    assert.equal(recent.ambient.down52, 73)
  }
}
console.log('lantern: continuous penumbra, exit bounds, seats, both aisles and persisted hand movement')
