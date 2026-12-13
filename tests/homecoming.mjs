import assert from 'node:assert/strict'
import { freshPuzzle, change, testPuzzle } from '../src/play/puzzles.js'
import { lifts, alignedEyes, lift00 } from '../src/play/copyHand.ts'
import { layout, canStand, walkAt } from '../src/play/space.js'
import { edgeState, bindPhases } from '../src/play/phase.js'
import { stones00, streetHeight, waterline } from '../src/graphics/cove.ts'
import { Mesh, stride } from '../src/graphics/mesh.ts'
import { mending } from '../src/play/mending.ts'
import { afterWind } from '../src/place/clothes.ts'
import { genkanSlide } from '../src/place/genkan.ts'
import { openingMotion, latchEye } from '../src/place/lock.ts'
import { mailMotion, keyMovement, roomKey } from '../src/place/latch.ts'
import { runStory } from './narrative.mjs'
import { routes } from './routes.mjs'

const compare = (x, y, e = 0.00001) => assert(Math.abs(x - y) <= e, x + ' vs ' + y)
const g = layout('shore')
for (const wash00 of [false, true])
  for (const peg00 of [false, true])
    for (const up of [false, true]) {
      const state = { wash00, peg00 }
      bindPhases(g, state, up)
      const levels = streetHeight(state, +up)
      for (const [index, id, visible] of [
        [1, 'highEave00', up && wash00],
        [2, 'middleEave00', up && wash00],
        [4, 'lowEave00', !up && peg00]
      ]) {
        const [x, z, w, d, h] = stones00[index]
        assert.equal(edgeState(g, id, state, up), visible)
        assert.equal(Boolean(walkAt(g, x, z)), visible)
        const y = levels[index - 1] + waterline
        if (visible) compare(y, h)
        else assert(y < waterline - 1.2)
      }
      compare(levels[2] + waterline, stones00[3][4])
    }
for (const openHouse00 of [false, true]) {
  bindPhases(g, { openHouse00 }, false)
  assert.equal(edgeState(g, 'leftLeaf00', { openHouse00 }), !openHouse00)
  assert.equal(canStand(g, 0.538, 32.547), openHouse00)
  assert(!canStand(g, -0.449, 32.616))
}
const shelf = mailMotion(6)
compare(shelf.tray, 0.179)
compare(shelf.tilt, 2.241)
assert.deepEqual(mailMotion(-4), { tray: 0, tilt: 0 })
const keys = []
for (const [i, side] of [
  [0, 1],
  [1, -1]
]) {
  const q = keyMovement(i, 6)
  const actor = g.actors.find((a) => a.id === (i ? 'new00' : 'old00'))
  const tray = g.actors.find((a) => a.id === 'keyTray00')
  const m = new Mesh(0)
  m.push(tray.p[0] - actor.p[0], actor.p[1] - tray.p[1], -(actor.p[2] - tray.p[2]), q.yaw)
  roomKey(m, !i)
  const min = [1, 1, 1],
    max = [-1, -1, -1]
  for (let j = 0; j < m.count; j++)
    for (let a = 0; a < 3; a++) {
      const x = m.buf[stride * j + a]
      min[a] = Math.min(x, min[a])
      max[a] = Math.max(x, max[a])
    }
  keys.push({ min, max })
  assert(Math.max(max[0], -min[0]) < 0.1715, 'a tooth is touching a rail')
  assert(Math.max(max[2], -min[2]) < 0.0855, 'a tooth is touching the front lip')
  assert(min[1] > 0.00002 && min[1] < 0.0007, 'a key is floating')
  assert.equal(keyMovement(i, -1), null)
}
assert(keys[0].min[2] - keys[1].max[2] > 0.002, 'at least two millimetres separate the two keys')
assert.deepEqual(genkanSlide(-1), [0, 0, 0])
compare(genkanSlide(8)[0], 1.023)
assert.equal(afterWind(17, -1), 0)
for (let i = 0; i < 750; i++) {
  const t = i / 90,
    y = genkanSlide(t)
  assert(y[0] >= -0.0001 && y[0] <= 1.04)
  assert(Math.abs(afterWind(8 + t, t)) < 0.481)
  const suit = mending(t)
  for (const p of Object.values(suit.hands)) assert(p.every(Number.isFinite))
}
let solutions = 0
for (let a = 0; a < 3; a++)
  for (let b = 0; b < 3; b++) {
    let u = freshPuzzle('opening00')
    change(u, 'key', a)
    assert(!testPuzzle(u))
    const previous = [...u.values]
    change(u, 'key', b)
    const [l, r] = lifts(u.values)
    assert.equal(alignedEyes(u.values), a === 2 && b === 0)
    const pos = {}
    openingMotion({ id: 'catch00' }, (name, m) => (pos[name] = m), { macro: { values: u.values, oldKey: b === 0 } })
    compare(pos.leftLeaf00[13], l * lift00)
    compare(pos.rightLeaf00[13], r * lift00)
    assert(Boolean(pos.handPane00) === (a !== 1))
    if (testPuzzle(u)) {
      solutions++
      compare(1.092 - 0.009 + 0.004 + pos.leftLeaf00[13], latchEye)
      compare(1.092 + 0.009 + 0.004 + pos.rightLeaf00[13], latchEye)
      assert(change(u, 'submit').win)
    } else assert(change(u, 'submit').wrong)
    change(u, 'undo')
    assert.deepEqual(u.values, previous)
    change(u, 'reset')
    assert.deepEqual(u.values, [0, 0, 0, 0])
  }
assert.equal(solutions, 1)
let flights = 0
for (let fps of [10, 12, 15, 20, 24, 30, 37, 48, 59, 60, 75, 90, 96, 120, 144, 240])
  for (let assist of [false, true]) {
    for (let route of ['shore', 'shore_2', 'shore_3']) {
      routes[route](fps, assist)
      flights++
    }
  }
for (let mode = 0; mode < 6; mode++) {
  const { s } = runStory({
    mode,
    optional: mode >= 3,
    until: (s) => !!s.flags.motherOutside00,
    resave: mode % 2 === 1,
    unready: true
  })
  assert(s.flags.openHouse00 && s.flags.care00 && s.flags.motherOutside00)
  assert(s.puzzles.opening00?.won)
  const exclusive = (names, i) =>
    assert.deepEqual(
      names.filter((n) => s.flags[n]),
      [names[i]]
    )
  exclusive(['saltKey00', 'newKey00'], mode % 2)
  exclusive(['older00', 'trade00', 'saveLie00'], mode % 3)
  exclusive(['myVoice00', 'callBig00'], mode % 2)
}
console.log('Takase house: flooded roofs, tray, release, nine grips, six returns and ' + flights + ' traversals')
