import assert from 'node:assert/strict'
import { tester } from './move.mjs'
import { automatic, connect, canRecall, respond, serial, restore } from '../src/play/director.js'
import { layout, canStand, findTargets } from '../src/play/space.js'
import { runMotion, restartAt, feet, floorAt } from '../src/play/runner.js'
import { bindPhases } from '../src/play/phase.js'
import { norm, sub } from '../src/core/math.ts'
import { towardGate48, stair48, line48, hinge48, plank48 } from '../src/play/tread48.ts'

const g = layout('choir')
const flags = {
  adult: true,
  reverse46: true,
  reach46: true,
  tune46: true,
  atWindow47: true,
  lit48: true,
  callUp48: true,
  gate48: true
}
function atSig(x, dx, fps, assist, open = true) {
  const a = tester('choir', 4, fps, assist)
  const { s, P } = a
  s.chapter = 6
  s.flags = { ...flags }
  if (!open) {
    delete s.flags.gate48
    delete s.flags.callUp48
  }
  s.contacts = ['studio', 'choir']
  s.redial = 'studio'
  Object.assign(P, { x, y: 2.315, z: line48 + dx, yaw: Math.PI / 2, pitch: -0.04 })
  return a
}
function climb(fps, assist, dx, run, early = false) {
  const a = atSig(-0.821, dx, fps, assist),
    { s, P, go, pause, record, once, result } = a
  assert(canRecall(s))
  if (early) connect(s, 'studio')
  go((p) => p.x < -3.881, { run })
  once({ run, hold: true, jump: true })
  go((p) => p.legs.grounded && feet(s) > 4.378, { run, hold: true }, 7)
  assert(automatic(s))
  assert.equal(s.active, 'breath48')
  const taps = record.flatMap(([, p, m]) => m.effects.filter((e) => e.type === 'pip48').map((e) => e.n))
  assert.deepEqual(taps, [1, 2, 3], JSON.stringify(result()))
  delete s.active
  s.q = []
  s.flags.breath48 = true
  if (s.link) connect(s, null)
  pause(0.272)
  assert.equal(s.safe.choir, 5)
  assert(!floorAt(g, hinge48[0] + 1, line48))
  assert(canRecall(s))
  connect(s, 'studio')
  pause(0.372)
  assert(Math.abs(floorAt(g, hinge48[0] + 1, line48).y - hinge48[1]) < 0.003)
  go((p) => p.x <= -19.877, { run, hold: true }, 5)
  assert(automatic(s))
  assert.equal(s.active, 'lastBell48')
  assert.equal(s.safe.choir, 6)
  assert(!s.loss)
  return result()
}
for (const fps of [9, 12, 20, 27, 30, 37, 59, 60, 72, 90, 115, 120, 144, 240]) {
  for (const a of [false, true]) {
    for (const d of [0, -0.399, 0.548]) for (const r of [false, true]) climb(fps, a, d, r, !!d)
  }
}
console.log('168 time service ascents, three footswitches and the last bridge')

bindPhases(g, { lit48: true }, true)
const phone = g.points.top48
let steps = 0
for (let x = -2.566; x < 0.97; x += 0.061)
  for (let z = 42.616; z < 47.694; z += 0.053) {
    if (!canStand(g, x, z)) continue
    const eye = [x, 2.315, z]
    if (
      !findTargets(
        { room: 'choir', player: { x, y: 2.315, z }, flags: { lit48: true } },
        eye,
        norm(sub(phone, eye)),
        (_, k) => (k === 'top48' ? {} : null)
      )
    )
      continue
    for (let i = 0; i <= 31; i++) {
      const [u, v] = towardGate48(x, z, i / 31)
      assert(canStand(g, u, v), [x, z, i, u, v].join(' '))
      steps++
    }
  }
assert(steps > 47000)
console.log(steps, 'viewpoints after taking the phone')
for (const fps of [9, 18, 29.97, 30, 60, 72, 119.88, 144, 240]) {
  for (const assist of [true, false]) {
    let q = atSig(-1, 0, fps, assist, false)
    const { P, s, once } = q
    for (let i = 0; i < fps * 1.4; i++) {
      const m = runMotion(
        s,
        1 / fps,
        { x: 0, z: 1, run: true, hold: true, jump: i === Math.round(fps * 0.13) },
        0,
        1,
        assist
      )
      assert(P.x > -2.447)
      assert(!s.loss)
      assert(!m.effects.some((k) => k.type === 'pip48'))
    }
    const test = atSig(-12.807, 0, fps, assist)
    const t = test.s
    Object.assign(t.flags, { breath48: true })
    t.safe = { choir: 5 }
    restartAt(t)
    const marker = t.player
    marker.yaw = Math.PI / 2
    connect(t, 'studio')
    const tick = (velocity = 1) => runMotion(t, 1 / fps, { z: velocity, run: false, hold: true }, t.link ? 1 : 0, 1, assist)
    for (let i = 0; i < 3 * fps && t.player.x > -16.217; i++) tick()
    assert(!t.loss)
    assert.equal(t.safe.choir, 5)
    const save = restore(serial(t))
    bindPhases(g, save.flags, !!save.link)
    assert(save.link)
    assert(Math.abs(floorAt(g, save.player.x, save.player.z).y - hinge48[1]) < 0.002)
    connect(t, null)
    for (let i = 0; i < 2 * fps && !t.loss; i++) tick(0)
    assert.equal(t.loss?.room, 'choir')
    restartAt(t)
    assert(canRecall(t))
    assert(Math.abs(feet(t) - stair48[2].h) < 0.002)
    assert(canStand(g, t.player.x, t.player.z))
    assert(respond(t, 'choir', '@hook'))
    assert.deepEqual(t.q[0], { op: 'door', to: 'studio', how: 'redial' })
    for (const live of [true, false]) {
      t.flags.lastBell48 = true
      bindPhases(g, t.flags, live)
      for (let r = 0; r < plank48; r += 0.021) assert(Math.abs(floorAt(g, hinge48[0] + r, line48).y - hinge48[1]) < 0.002)
    }
  }
}
console.log('18 closed gates, mid-crossing disconnects, save/resume, retry and post-bell return crossings')
