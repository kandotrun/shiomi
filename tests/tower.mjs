import assert from 'node:assert/strict'
import { layout, rotatePlayer } from '../src/play/space.js'
import { grip, wire, wirePoint, sling, freight90, consignment } from '../src/play/trolley.ts'
import { advanceLine } from '../src/play/line.ts'
import { change, freshPuzzle, testPuzzle } from '../src/play/puzzles.js'
import { holdBulb, northEye, scopeRecord, spyRay, firstStep } from '../src/play/spyglass.ts'
import { shaftLight, period } from '../src/graphics/beacon.ts'
import { dist, lookAt, pt } from '../src/core/math.ts'
import { animate } from '../src/graphics/scene.js'
import { tickWorld, setDressing } from '../src/play/drama.js'
import { fresh } from '../src/play/director.js'
import { routes } from './routes.mjs'
import { lessonFor } from '../src/play/runner.js'
import { gridFrame, shoals } from '../src/graphics/reef.ts'

const g = layout('tower')
const near = (x, y, e = 1e-6) => assert(Math.abs(x - y) < e, x + ' ≠ ' + y)
for (const [i, j, at, key, code] of [
  [2, 1, holdBulb, 'roofLight', 1],
  [9, 3, firstStep, 'shoreShoe', 2]
]) {
  const ray = spyRay(i, j)
  const target = lookAt(northEye, at)
  near(ray[0], target[0])
  near(ray[1], target[1])
  // Artwork points are at the lens glass and the tread, not at the exact bullseye.
  assert(dist(at, g.points[key]) < 0.211)
  assert.equal(scopeRecord([i, j]), code)
}
for (let x = 0; x < 12; x++)
  for (let y = 0; y < 7; y++)
    for (let link of [0, 1]) {
      let u = freshPuzzle('spyglass')
      u.values = [x, y, link, 0, 0]
      change(u, 'key', 4)
      assert.equal(u.values[3], +(x === 2 && y === 1 && link === 1))
      assert(!testPuzzle(u))
    }
const scope = freshPuzzle('spyglass')
for (let k of [NaN, Infinity, 2.8, -2, 6, 11]) change(scope, 'key', k)
assert.deepEqual(scope.values, scope.def.init)
for (let k of scope.def.solution) {
  assert(!testPuzzle(scope))
  change(scope, 'key', k)
}
assert.deepEqual(scope.values, scope.def.target)
assert(testPuzzle(scope))
change(scope, 'key', 5)
assert(!testPuzzle(scope))
change(scope, 'reset')
assert.deepEqual(scope.values, scope.def.init)
for (let i = 0; i < 100; i++) {
  const t = i * 0.457,
    [s, c] = shaftLight(t),
    [u, v] = shaftLight(t + period / 2)
  near(s * s + c * c, 1)
  near(s, -u)
  near(c, -v)
}
for (let [x, z, r, h] of shoals) {
  assert(h > 0 && r > 0)
  for (let [i, p] of [x, z].entries()) assert(Math.abs(p - gridFrame[i]) + r < 0.49 * gridFrame[2])
}
for (let line of [freight90, wire([2, 0.05, 12], 46, 0.05, 120), wire([2, 0.05, 12], 32, 31, 62)]) {
  let sum = 0
  for (let i = 0; i < 1024; i++) {
    const u = (line.length * i) / 1024
    const a = wirePoint(line, u),
      b = wirePoint(line, u + line.length / 1024)
    sum += dist(b, a)
    const h = grip(line, u, 1, Math.sin(u) * 0.389)
    near(dist(a, h), sling)
    assert(b[0] > a[0])
  }
  near(sum, line.length, 0.00005)
}
const target = wirePoint(freight90, freight90.length)
near(target[0], 52.29)
near(target[1], 3.583)
let fast = 0,
  slow = 100,
  peak = 0
for (const fps of [10, 15, 24, 30, 60, 90, 144, 240])
  for (const help of [false, true]) {
    const { record, P } = routes.tower_17(fps, help)
    const rolling = record.filter((a) => a[1].legs.ride?.cart)
    let distance = -1
    for (const [, p] of rolling) {
      const { cart, hold } = p.legs.ride
      assert(cart.u > distance)
      distance = cart.u
      peak = Math.max(peak, cart.speed)
      near(dist(hold, wirePoint(freight90, distance)), sling)
    }
    assert(P.legs.grounded)
    assert.equal(P.legs.delivery, 'truck90')
    const duration = rolling.length / fps
    fast = Math.max(fast, duration)
    slow = Math.min(slow, duration)
    // A phone transition can rotate the action mid-jump. Deserializing must
    // not lose the arc, and must not move the hand to the far side of the wire.
    let p = structuredClone(rolling[Math.floor(rolling.length / 2)][1])
    let fl = JSON.parse(JSON.stringify(p))
    rotatePlayer(fl)
    const initial = fl.legs.ride.cart.u
    for (let i = 0; i < 400 && p.legs.ride; i++) {
      advanceLine(p, p.legs, 1 / 120)
      advanceLine(fl, fl.legs, 1 / 120)
      near(p.x, -fl.x)
      near(p.z, -fl.z)
      near(p.y, fl.y)
    }
    assert(initial > 0 && initial < freight90.length && !fl.legs.ride)
    assert(p.legs.vx > 4 && p.legs.vx < 5.1)
    const ref = rolling[Math.floor(rolling.length * 0.43)][1].legs
    const pose = animate(g, 0, { time: 23, flags: { putItOut90: true }, body: { m: ref } })
    const item = pose.find((m) => m.mesh === 'trolleySling')
    assert(dist(pt(item.matrix, 0, -sling, 0), ref.ride.hold) < 0.0001)
    assert.equal(pose.filter((m) => m.mesh === 'trolleyWheel').length, 2)
  }
assert(fast - slow < 0.281 && slow > 3.82 && fast < 4.51)
assert(peak > 15 && peak < 16)
const s = fresh()
s.room = 'tower'
s.player = { x: 7.81, y: 21.574, z: 27, yaw: 0 }
s.flags = { putItOut90: true, readWind: true, entered90: true }
assert.match(lessonFor(s, { showKeys: true }), /滑車/)
s.player.y = 8.19
assert.doesNotMatch(lessonFor(s, { showKeys: true }), /滑車/)
s.player = { x: 53.229, y: 2.002, z: 27, yaw: 1.57 }
const effects = []
const game = { s, fear: 0, options: {}, audio: { play: (id) => effects.push(id) } }
s.ambient.wire = { t: 0 }
for (let i = 0; i < 340; i++) tickWorld(game, 1 / 60, { distance: 0, steps: 0 }, {})
assert(effects.filter((id) => id === 'sheaves').length > 9)
assert.equal(effects.filter((id) => id === 'brake').length, 1)
for (let t = 5; t < 17; t += 0.21) {
  const v = consignment({ t })
  assert(dist(v.head, g.points.coat90) < 0.443)
}
let state = { time: 17, flags: s.flags }
setDressing(game, state)
let shown = animate(g, 0, state)
assert(shown.some((q) => q.mesh === 'wireBail'))
assert.equal(shown.filter((q) => q.mesh === 'hoistTape').length, 2)
assert(shown.every((q) => Array.from(q.matrix).every(Number.isFinite)))
console.log('Headland survey and freight, seconds', slow, fast, 'max m/s', peak.toFixed(2))

import { stir, hush } from '../src/play/lullaby.ts'
import { acrossSill } from '../src/graphics/aperture.ts'
import { bindPhases } from '../src/play/phase.js'
import { walkAt } from '../src/play/space.js'
assert(acrossSill([0, 1.52, 4], [0, 0.641, -4]))
assert(acrossSill([0, 1.52, -4], [0, 0.641, 4]))
assert(!acrossSill([2.351, 1.52, 4], [1.303, 0.641, -4]))
assert(!acrossSill([0, 4.217, 4], [0, 3.141, -4]))
assert(!acrossSill([0, 1.574, 4], [0, 1.862, 5]))
const wings = g.phases.filter((a) => a.mesh?.startsWith('wing90'))
assert.equal(wings.length, 5)
const flags = { borrow90: true }
for (let open of [0, 0.1, 0.3, 0.56, 0.73, 0.9, 1]) {
  const out = animate(g, 0, { flags, open, time: 4.81 })
  for (const [j, w] of wings.entries()) {
    const moving = out.find((v) => v.mesh === w.mesh)
    assert(moving)
    const axis = pt(w.matrix, -1.316, 0, 0)
    const hinge = pt(moving.matrix, 0, 0, 0),
      end = pt(moving.matrix, 2.632, 0, 0)
    near(dist(axis, hinge), 0, 0.00002)
    near(dist(hinge, end), 2.632, 0.00002)
    if (open === 0 || open === 1) {
      const down = j % 2 !== open
      near(end[1] - hinge[1], down ? 0 : 2.632, 0.00002)
      bindPhases(g, flags, !!open)
      const p = pt(w.matrix, 0, 0, 0)
      const floor = walkAt(g, p[0], p[2])
      if (down) {
        assert(floor)
        near(floor.y, p[1], 0.00001)
      } else assert(!floor || floor.y < p[1] - 1)
    }
  }
}
for (const fps of [10, 12, 15, 24, 30, 60, 90, 120, 144]) {
  for (const assist of [false, true]) {
    const { record } = routes.tower_22(fps, assist)
    let ear = {}
    for (const [t, p, m] of record) {
      const step = {
        x: p.x,
        z: p.z,
        ground: p.legs.grounded,
        fallen: m.effects.some((e) => e.type === 'land'),
        metres: m.distance,
        low: p.legs.eye <= 1.21,
        sliding: !!p.legs.slide,
        assist
      }
      const change = stir(ear, 1 / fps, step)
      assert(!change.lost, 'quiet route ' + fps + ' ' + Number(assist) + ' ' + t)
    }
    for (const speed of [2.622, 5.644]) {
      let h = {},
        awake = false,
        breath = false,
        warning = false
      const d = speed / fps
      for (let x = 44.7; x > 38.05; x -= d) {
        let outcome = stir(h, 1 / fps, {
          x,
          z: 1.68,
          metres: d,
          ground: true,
          low: false,
          fallen: false,
          sliding: false,
          assist
        })
        if (outcome.alert) breath = true
        if (outcome.reply) warning = true
        if (outcome.lost) {
          awake = true
          break
        }
      }
      assert(breath && warning)
      assert.equal(awake, !assist)
      hush(h)
      assert.equal(h.level, 0)
      h.level = 0.97
      for (let i = 0; i < fps * 3; i++)
        stir(h, 1 / fps, { x: 41, z: 1.63, metres: 0, ground: true, low: false, fallen: false, sliding: false, assist })
      assert.equal(h.level, 0)
    }
  }
}
console.log('Five hinged walls, three sleeping rooms and the threshold checked')
