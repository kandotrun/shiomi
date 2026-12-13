import assert from 'node:assert/strict'
import { serial, restore, currentJobs, pump, done, respond, connect, objective } from '../src/play/director.js'
import { layout } from '../src/play/space.js'
import { bindPhases } from '../src/play/phase.js'
import { runStory, goThere } from './narrative.mjs'
import { stage } from '../src/place/index.js'
import { measure } from '../src/graphics/refinement.ts'
import { P } from '../src/place/type.ts'
const first = runStory({ until: (s) => s.q[0]?.op === 'done' && s.q[0].id === 'homeRule' })
assert.equal(pump(first.s), null)
const room = layout('tatami')
for (const prefix of [[], ['branch', 'shoal'], ['whiteBird', 'whiteBird'], ['whiteBird', 'branch', 'branch']]) {
  let s = restore(serial(first.s))
  function press(id) {
    goThere(s, 'tatami', id)
    assert(respond(s, 'tatami', id))
    while (pump(s)) done(s)
    s = restore(serial(s))
  }
  const count = () => {
    bindPhases(room, s.flags, !!s.link)
    return room.colliders.length
  }
  const before = count()
  for (let x of prefix) press(x)
  assert(!s.flags.firstTap && !s.flags.homeGame)
  assert.equal(objective(s).id, 'firstTap')
  press('whiteBird')
  press('branch')
  press('shoal')
  assert.equal(objective(s).id, 'parting')
  assert.equal(count(), before)
  press('@hook')
  assert(s.flags.unlatched && !s.link)
  assert.equal(count(), before - 1)
  connect(s, 'gantry')
  assert.equal(count(), before - 1)
  assert(currentJobs(s).some((j) => j.id === 'pillow'))
}
const roomMesh = stage('tatami')
const rows = measure(roomMesh)
const endBoards = rows.filter(
  (v) => v.layer === 14 && v.chart.rim > 0 && Math.abs(v.z - 5.328) < 0.014 && v.w > 0.865 && v.h > 1.716
)
assert.equal(endBoards.length, 2)
for (const v of endBoards) assert(v.density <= 0.0021, 'painted panels obscured by displacement')
assert.equal(rows.filter((v) => v.layer === P.fusuma3 + 32).length, 1)
console.log('Sliding doors, failed replies, retry, save, call and paper clearance passed')
