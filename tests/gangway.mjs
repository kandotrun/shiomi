import a from 'node:assert/strict'
import { gangway, onTheMat, shutAt, watchGate, startOnPaper } from '../src/play/gangway.ts'
import { bellman } from '../src/cinema/bellman.ts'
import { timing } from '../src/audio/timing.js'
import { automatic, respond, serial, restore, pump, done, connect, objective } from '../src/play/director.js'
import { canStand, layout, side } from '../src/play/space.js'
import { runMotion, respawnPoint } from '../src/play/runner.js'
import { runStory } from './narrative.mjs'
const hz = [10, 15, 24, 30, 48, 59, 60, 75, 90, 120, 144, 240]
let bones = 0
for (const assist of [false, true]) {
  const q = gangway(assist)
  a(q.two - q.one > (assist ? 5 : 2.9))
  a(q.stop > q.two + 1)
  let previous = 0
  for (let [key, at] of q.voice) {
    a(at > previous)
    a(timing[key] > 0)
    previous = at + timing[key]
  }
  a(q.stop > previous)
  for (const rate of hz) {
    const dt = 1 / rate
    let last = [0, 0],
      inside = 0,
      interrupted = 0
    for (let frame = 0; frame < rate * q.stop; frame++) {
      const t = frame * dt
      const suits = onTheMat(q, t)
      const target = watchGate(q, t)
      a(target.every(Number.isFinite))
      const [dad, other] = suits
      a(Math.hypot(dad.p[0] - other.p[0], dad.p[2] - other.p[2]) > 0.8)
      const count = shutAt(q, t)
      const n = ['leftOutside572', 'fatherHere572', 'guestHere572'].indexOf(count)
      if (n === 1) inside++
      for (const [i, d] of suits.entries()) {
        const [x, , z] = d.p
        a(Math.hypot(x - startOnPaper[0], z - startOnPaper[2]) > 1.497)
        if (Math.abs(z) < 0.4) a(Math.abs(x) < 0.88)
        if (frame > 0) a(Math.abs(last[i] - z) < 1.65 * dt)
        last[i] = z
        if (n > i) a(z > 0.39)
        if (frame % Math.max(1, Math.round(rate / 8)) === 0)
          bellman(
            (id, m) => {
              a(m.every(Number.isFinite), id)
              bones++
            },
            d,
            t
          )
      }
      if (frame % Math.max(1, Math.round(rate / 11)) === 0) {
        let stop = { gate: q, result: count, at: 0, cut: t }
        const left = onTheMat(q, t, stop, 0.375)
        a.equal(left.length, n)
        interrupted++
      }
    }
    a(inside / rate > 2.89)
    a(interrupted > 50)
  }
}
const studio = layout('studio')
a(canStand(studio, startOnPaper[0], startOnPaper[2]))
// Reproduce a continue from the first public work-in-progress and the
// same save after putting down the telephone on either side of the door.
let previous
runStory({
  until: () => !!previous,
  take: (s, job) => {
    if (job.id === 'near572') previous = restore(serial(s))
  }
})
a.equal(previous.q.length, 0)
a(previous.flags.farEnd14)
a.equal(previous.room, 'shaft')
a.equal(previous.link, 'studio')
a.equal(objective(previous).id, 'near572')
for (const pass of ['kept', 'before', 'after']) {
  for (const winner of ['leftOutside572', 'fatherHere572', 'guestHere572']) {
    let s = restore(serial(previous))
    s.player = respawnPoint(s, layout('shaft'), 1, 12)
    if (pass === 'before') {
      connect(s, null)
      a(respond(s, 'shaft', '@hook'))
      a.equal(pump(s).to, 'studio')
      done(s)
    }
    s.player = { x: 0, z: -0.539, y: 1.574, pitch: 0, yaw: 0, child: false }
    a.equal(side(s), 'studio')
    if (pass === 'after') {
      connect(s, null)
      a.equal(s.room, 'studio')
    }
    let found = false
    for (let f = 0; f < 24; f++) {
      runMotion(s, 1 / 30, { x: 0, z: 1, run: true, hold: false, jump: false }, 1, 1, false)
      if (automatic(s)) {
        found = true
        break
      }
    }
    a(found, 'missed threshold ' + pass)
    let trial = false
    for (let f = 0; f < 61; f++) {
      s = restore(serial(s))
      const e = pump(s)
      if (!e) break
      if (e.op === 'trial') {
        a.equal(e.id, 'gangway572')
        a(s.link === 'shaft' || (s.room === 'shaft' && s.link === 'studio'))
        trial = true
        done(s, { outcome: winner, cut: true, ids: [winner] })
      } else done(s)
    }
    a(trial)
    a(s.flags.near572)
    a(s.flags[winner])
    a.equal(s.room, 'studio')
    a.equal(s.link, null)
  }
}
console.log(
  'Studio crossing:',
  bones,
  'finite transforms. Both directions, three outcomes, 12 frame rates and two time windows.'
)
