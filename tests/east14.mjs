import a from 'node:assert/strict'
import { park14, roll14, gantry14, freight14, reset14 } from '../src/play/gantry14.ts'
import { bellman } from '../src/cinema/bellman.ts'
import { serial, restore, automatic, pump } from '../src/play/director.js'
import { routes } from './routes.mjs'
import { runStory } from './narrative.mjs'
const rates = [10, 12, 15, 20, 24, 30, 37, 48, 59, 60, 75, 90, 96, 120, 144, 240]
let frames = 0,
  brakes = 0
for (const easy of [false, true]) {
  for (const rate of rates) {
    const q = park14()
    let clicks = 0,
      started = 0,
      done = 0,
      stopped = 0,
      open = 0,
      last = -1,
      hung = 0
    const dt = 1 / rate
    const d = easy ? 14.62 : 8.04
    for (let i = 0; i < rate * (d + 5); i++) {
      const events = roll14(q, dt, true, easy)
      clicks += +events.thump
      started += +events.gear
      done += +events.land
      stopped += +events.brake
      if (events.land) a(Math.abs(q.t - d) < 0.14, rate + ' ' + q.t)
      a(q.distance >= last && q.distance <= gantry14.length)
      a(q.speed >= 0 && q.speed <= gantry14.run)
      last = q.distance
      if (i % Math.max(1, Math.round(rate / 12)) === 0) {
        const { body } = freight14(q, [2.707, 1.574, 28 - (23 * q.t) / d])
        a(Math.abs(body.pitch) < 0.51)
        if (body.unseal) open++
        let strips = 0
        bellman(
          (name, m) => {
            a(m.every(Number.isFinite), name + ' ' + q.t)
            if (name === 'hoistTape') strips++
          },
          body,
          q.t
        )
        a.equal(strips, 2)
        if (body.p[1] < 2.3) hung++
        frames++
      }
    }
    a.deepEqual([started, done, stopped, clicks], [1, 1, 1, 11])
    a.equal(q.distance, gantry14.length)
    a(open > 35 && hung > 4)
    for (const when of [1.62, 2.121, 3.7, 5.24, 6.891]) {
      const b = park14()
      while (b.t < when) roll14(b, dt, true, easy)
      const prev = b.distance
      let swung = false,
        noise = 0
      for (let i = 0; i < rate * 2; i++) {
        noise += +roll14(b, dt, false, easy).brake
        if (Math.abs(b.angle) > 0.091) swung = true
      }
      a(swung)
      a.equal(noise, 1)
      a.equal(b.speed, 0)
      a(b.distance > prev && b.distance - prev < 0.45)
      const x = structuredClone(b)
      let again = 0
      for (let i = 0; i < rate * d; i++) {
        again += +roll14(b, dt, true, easy).gear
        roll14(x, dt, true, easy)
      }
      a.equal(again, 1)
      a.deepEqual(x, b)
      a(x.hit)
      brakes++
    }
    const { s } = routes.shaft_11(rate, easy)
    s.chapter = 6
    s.q = []
    s.ambient.rail14 = q
    const legs = s.player.legs
    a(legs.grounded)
    legs.grounded = false
    a.equal(automatic(s), false)
    legs.grounded = true
    legs.vz = -5.374
    legs.slide = 0.388
    a(automatic(s))
    a.equal(s.active, 'farEnd14')
    a.equal(legs.vz, 0)
    a.equal(legs.slide, 0)
    pump(s)
    a(s.flags.late14 && !s.flags.ahead14)
    const ambient = { rail14: structuredClone(q) }
    a.equal(reset14(s.flags, ambient, 10), false)
    a.equal(reset14(s.flags, ambient, 11), true)
    a.deepEqual(ambient.rail14, { ...park14(), onMark: true })
    a.equal(reset14({ ...s.flags, farEnd14: true }, ambient, 11), false)
  }
}
for (let mode of [0, 1, 2]) {
  const { s } = runStory({ mode, unready: true })
  a(s.flags.farEnd14)
  a(s.flags.ahead14)
  const t = restore(serial(s))
  a.deepEqual(t.ambient.rail14, s.ambient.rail14)
}
console.log(frames, 'suspended poses,', brakes, 'brake / coast / restart runs, 32 approaches')
