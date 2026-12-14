import assert from 'node:assert/strict'
import { spools, pylons, lineSea } from '../src/graphics/lineSea.ts'
import { floorAt, restartAt, runMotion } from '../src/play/runner.js'
import { layout, canStand } from '../src/play/space.js'
import { bindPhases, phaseTravel } from '../src/play/phase.js'
import { stepFromDesk, handSwitch, relayDelay, cableHint } from '../src/play/splice46.ts'
import { connect } from '../src/play/director.js'
import { tester } from './move.mjs'

const room = 'choir'
const g = layout(room)
const freq = [10, 12, 15, 20, 24, 30, 37, 48, 59, 60, 75, 90, 96, 120, 144, 240]
const state = { taut46: true, port46: true }
assert.equal(g.checks.length, 11)
for (const p of [...pylons, ...spools.map(([x, , z]) => [x, z, 0.282])]) {
  assert.ok(lineSea.includes('vec3(' + p.map((x) => x.toFixed(4)).join(',') + ')'))
}
for (const live of [true, false])
  for (const lock46 of [true, false]) {
    const flags = { ...state, lock46 }
    bindPhases(g, flags, live)
    for (const [x, y, z, key] of spools) {
      let top = floorAt(g, x, z, Infinity, 0)
      if (key) {
        const dry = live === (key === 'linked') || lock46
        assert.equal(phaseTravel(key + '|lock46', flags, +live), +dry)
        assert.equal(top?.y, dry ? Math.fround(y) : undefined)
        assert.equal(handSwitch(room, z, flags, true), !lock46)
        assert.equal(handSwitch(room, -z, flags, true), !lock46)
        assert.equal(handSwitch(room, z, flags, false), false)
        assert.equal(handSwitch('studio', z, flags, true), false)
      } else assert.equal(top?.y, Math.fround(y))
      if (top) {
        for (let h = 0; h < 36; h++) {
          const a = (h * Math.PI) / 18
          assert.equal(floorAt(g, x + 1.07 * Math.cos(a), z + 1.07 * Math.sin(a), Infinity, 0)?.y, Math.fround(y))
          assert.ok(!floorAt(g, x + 1.39 * Math.cos(a), z + 1.39 * Math.sin(a), Infinity, 0))
        }
      }
    }
    for (let n = 0; n < 5; n++) {
      const { s } = tester(room, n)
      s.flags = { ...s.flags, ...flags }
      if (live) connect(s, 'studio')
      restartAt(s, n)
      for (let i = 0; i < 31; i++) runMotion(s, 1 / 30, { x: 0, z: 0 }, +live, 1, false)
      assert.equal(s.safe[room], n)
      assert.ok(!s.loss)
      assert.ok(s.player.legs.grounded)
    }
  }
for (let z of [1, 11, 47]) assert.equal(handSwitch(room, z, state, true), false)
assert.match(cableHint(spools[2][2], state, true), /切る/)
assert.match(cableHint(spools[3][2], state, false), /つなぐ/)
assert.equal(cableHint(spools[3][2], { ...state, lock46: true }, false), '')
assert.equal(handSwitch(room, 20, {}, true), false)

function middle(fps, assist, wait, locked = false, off = false, miss = false) {
  const { s, P, pause, hop, aim, go, once } = tester(room, 2, fps, assist)
  Object.assign(s.flags, state, { lock46: locked })
  if (!off) connect(s, 'studio')
  pause(0.198)
  const drive = (z) => go((p) => p.z >= z)
  const fly = (j, z, call) => {
    aim(spools[j][0], spools[j][2])
    drive(z)
    if (!call || locked) return hop()
    hop(false)
    assert.ok(handSwitch(room, P.z, s.flags, true))
    for (let i = 1; i < Math.ceil((wait + relayDelay) * fps); i++) once({ hold: true })
    connect(s, s.link ? null : 'studio')
    go((p) => p.legs.grounded, { hold: true })
    assert.ok(Math.abs(P.legs.base - spools[j][1]) < 0.0001)
  }
  fly(2, 19.232, false)
  if (miss) {
    connect(s, null)
    for (let i = 0; i < fps * 3 && !s.loss; i++) once({ z: 0, x: 0 })
    assert.ok(s.loss)
    restartAt(s)
    assert.equal(P.legs.grounded, false)
    assert.ok(!s.loss)
    assert.equal(s.safe[room], 2)
    assert.equal(s.player.z, g.checks[2].p[2])
    return
  }
  fly(3, 23.511, true)
  fly(4, 27.641, true)
  aim(-2.15, 35.79)
  drive(31.85)
  hop()
  drive(35.34)
  pause(0.31)
  assert.equal(s.safe[room], 3)
  assert.ok(!s.loss)
}
let n = 0
for (const fps of freq)
  for (const assisted of [true, false]) {
    for (const delay of [0.082, 0.179, 0.269, 0.352]) {
      middle(fps, assisted, delay)
      n++
    }
    for (const lineOff of [false, true]) {
      middle(fps, assisted, 0, true, lineOff)
      n++
    }
    middle(fps, assisted, 0, false, false, true)
    n++
  }
console.log('Tower 046', n, 'contact timing, fixed reels and recoveries')

// Walking toward the new connection must clear the phone desk and the post.
const booth = layout('studio')
let checks = 0
for (let ix = 12; ix <= 58; ix++)
  for (let iz = 2; iz <= 31; iz++) {
    let x = ix / 10,
      z = iz / 10
    if (Math.hypot(x - 3.585, z - 0.676) > 2.456 || !canStand(booth, x, z)) continue
    for (let i = 0; i <= 30; i++) {
      let [u, v] = stepFromDesk(x, z, i / 30)
      assert.ok(canStand(booth, u, v), [x, z, i, u, v].join(' '))
      checks++
    }
  }
assert.ok(checks > 10000)
console.log(checks, 'telephone sightline checks')
