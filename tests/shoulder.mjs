import { strict as a } from 'node:assert'
import { onSteel, stepsBetween, leaveStep, openingSteps } from '../src/play/footfalls.ts'
import { offered, atBack, listenBehind, behindOutcome } from '../src/play/shoulder.ts'
import { lookAt, dist } from '../src/core/math.ts'
import { suitPose, bellman } from '../src/cinema/bellman.ts'
import { restore, serial, pump } from '../src/play/director.js'
import { shaftTest } from './move.mjs'
import { timing } from '../src/audio/timing.js'
import { runStory } from './narrative.mjs'
const rates = [10, 12, 15, 20, 24, 30, 37, 48, 59, 60, 75, 90, 96, 120, 144, 240]
let n = 0
for (const fps of rates)
  for (const assist of [false, true]) {
    const { s, g } = shaftTest(fps, assist)
    const storage = restore(serial(s))
    const trace = storage.steps14
    a(trace.prints.length > 24 && trace.prints.length < 64)
    a.deepEqual(trace, s.steps14)
    let prev = -1
    for (let [x, y, z, angle, t, k] of trace.prints) {
      n++
      a(
        g.walk.some(
          (p) => Math.abs(p.x - x * 0.001) < p.w && Math.abs(p.z - z * 0.001) < p.d && Math.abs(p.y - y * 0.001) < 0.001
        )
      )
      a(t > prev && t - prev <= 1873, 'silent gaps are bounded')
      prev = t
      a(Math.abs(k) === 1 && Math.abs(angle) < 3143)
    }
    const p = storage.player
    storage.q = [{ op: 'event', id: 'past' }]
    pump(storage)
    a.deepEqual(storage.steps14, s.steps14)
    a.equal(onSteel(trace, -1, p).length, 0)
    a.equal(onSteel(undefined, 1, p).length, 0)
    a(onSteel(trace, trace.elapsed + 0.111, p).length > 1)
    a.equal(onSteel(trace, trace.elapsed + 18, p).length, 0)
    for (let i = 1; i < trace.prints.length; i++) {
      const [x, , z, , t] = trace.prints[i]
      const ear = { x: x * 0.001, z: z * 0.001, yaw: 0 }
      a(stepsBetween(trace, t * 0.001 - 0.002, t * 0.001 + 0.003, ear))
      a(!stepsBetween(trace, t * 0.001 + 0.006, t * 0.001 + 0.007, ear))
    }
    for (const [x, z] of [
      [-2.93, 2.841],
      [-1.253, 3.227],
      [-0.003, 2.194],
      [-1.494, 1.573],
      [-1.337, 4.013]
    ]) {
      for (const scenario of ['seen14', 'rider14', 'facedHome14']) {
        let p = { x, z, y: 1.574, yaw: 0, pitch: 0 }
        const q = offered(p, assist),
          dt = 1 / fps
        a(q.call > 0.362 + timing.chief14)
        a(q.seen > q.call + timing.littleFoot14)
        let previous,
          finished = false
        for (let i = 0; i < Math.ceil(fps * 20); i++) {
          const t = i * dt
          const suit = atBack(q, t)
          if (previous) a(dist(previous, suit.p) < 2.13 * dt)
          previous = suit.p
          a(suit.p[1] >= -0.001 && suit.p[1] < 1.012)
          const eyes = suitPose(suit, t).inlet
          a(dist(eyes, [x, p.y, z]) > 0.247)
          const look = scenario === 'seen14' && t > 3.944 ? eyes : [0, 1.179, -0.32]
          ;[p.yaw, p.pitch] = lookAt([x, p.y, z], look)
          if (listenBehind(q, t, dt, p, scenario === 'rider14' && t > 4.101).stop) {
            finished = true
            break
          }
        }
        a(finished)
        a.equal(behindOutcome(q).outcome, scenario)
      }
    }
  }
// A loose receiver used to be mistaken for the position of the hoist.
const surprise = offered({ x: -1.2, y: 1.574, z: 2.8, yaw: 1, pitch: 0 })
surprise.turn = 4
let childFrames = 0
for (let frame = 0; frame < 720; frame++) {
  let t = frame / 60
  bellman(
    (name, matrix) => {
      a(matrix.every(Number.isFinite), name + ' at ' + t)
      a.notEqual(name, 'hoistTape')
      if (name === 'guestHand') childFrames++
    },
    atBack(surprise, t),
    t
  )
}
a(childFrames > 600)
let veryLong = openingSteps()
for (let i = 0; i < 20000; i++)
  leaveStep(veryLong, { x: (i % 12) * 0.72, yaw: 0, z: 0 }, { x: 4, z: 0, y: 1, w: 10, d: 3 }, 0.4, 0.781, true, false)
a.equal(veryLong.prints.length, 184)
a(JSON.stringify(veryLong).length < 10000)
for (let mode of [0, 1, 2]) {
  let { s } = runStory({ mode, unready: true })
  a(s.flags.atHook14 && s.flags.westGate14)
  a(s.flags[['facedHome14', 'seen14', 'rider14'][mode]])
}
console.log(n, 'salt prints on solid treads, 480 looks, kneels and hangups, bounded save and old saves')
