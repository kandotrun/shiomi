import assert from 'node:assert/strict'
import { routes } from './routes.mjs'
import { connect } from '../src/play/director.js'
import { restartAt } from '../src/play/runner.js'
import { unhooked, follow57, pose57, rewind57 } from '../src/play/tension57.ts'

for (const fps of [10, 15, 24, 30, 60, 90, 144]) {
  for (const assist of [false, true]) {
    const dt = 1 / fps
    const a = routes.lastline_3(fps, assist)
    const { s } = a
    let q = unhooked(),
      release = 0,
      step = 0,
      surge = 0,
      water = 0
    for (const [, p] of a.record) {
      if (p.z > 52.81 && p.legs.grounded) step += dt
      const ev = follow57(q, dt, p, true, step > 0.31 || p.legs.base < 0 ? 0 : 1, assist)
      assert(!ev.lost, 'A clean run ends in the kitchen')
      if (ev.release) release++
      if (ev.surge) surge++
      const { p: xyz } = pose57(q, q.time, 0.5)
      assert(xyz.every(Number.isFinite))
    }
    for (let i = 0; i < fps * 3; i++) {
      const ev = follow57(q, dt, s.player, true, 0, assist)
      assert(!ev.lost)
      assert(!ev.release)
      surge += +ev.surge
      water += +ev.water
    }
    assert.equal(release, 1)
    assert.equal(surge, 1)
    assert.equal(water, 1)
    // Pause on 0 until ready. A new connection starts the chase.
    q = unhooked()
    const ear = { x: -2.957, y: 1.697, z: 37.33, legs: { grounded: true, base: 0.123 } }
    for (let i = 0; i < 30 * fps; i++) assert(!follow57(q, dt, ear, true, 0, assist).lost)
    assert.equal(q.time, 0)
    let lost = false
    while (!lost && q.time < 35) lost = follow57(q, dt, ear, true, 1, assist).lost
    assert(lost)
    if (assist) assert(q.time > 5)
    // A late disconnection on the target wins the tie. Away from it
    // cutting the circuit does not make it safe to wait for the suit.
    q.distance = 32.099
    ear.z = 56.013
    ear.legs.base = 0.199
    assert(follow57(q, dt, ear, true, 1, assist).lost)
    assert(!follow57(q, dt, ear, true, 0, assist).lost)
    ear.z = 49.129
    assert(follow57(q, dt, ear, true, 0, assist).lost)
    ear.legs.grounded = false
    assert(!follow57(q, dt, ear, true, 0, assist).lost)
    delete s.safe
    s.flags.four57 = true
    s.ambient.chase57 = q
    connect(s, 'home')
    assert(rewind57(s))
    connect(s, null)
    restartAt(s)
    assert.equal(s.player.z, 37.33)
    assert(!s.ambient.chase57)
    s.flags.zero57 = false
    assert(!rewind57(s))
    restartAt(s)
    assert.equal(s.player.z, 18.668)
    s.flags.zero57 = true
    s.flags.drop57 = true
    s.safe.lastline = 5
    assert(!rewind57(s))
    restartAt(s)
    assert.equal(s.player.z, 63.612)
  }
}
console.log('57 · 14 chase runs, late hook, idle, missed calls & checkpoint recovery')
