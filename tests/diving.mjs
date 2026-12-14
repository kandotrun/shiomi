import assert from 'node:assert/strict'
import { layout, walkAt } from '../src/play/space.js'
import { edgeState, bindPhases } from '../src/play/phase.js'
import { routes } from './routes.mjs'
import { runStory } from './narrative.mjs'
import { reels, movieShot, movieWords } from '../src/cinema/film.js'
import { toy41, voices41, close41 } from '../src/cinema/diving.ts'
import { performances } from '../src/story/performances.js'
import { timing } from '../src/audio/timing.js'
import {
  mark41,
  slats41,
  bottom41,
  middle41,
  inside41,
  toyRest41,
  screwRest41,
  depth41,
  filmOfWater,
  drip41,
  outlet41
} from '../src/play/lid.ts'
import { drips41 } from '../src/place/basin.ts'
const eq = (a, b, e = 0.00001) => assert(Math.abs(a - b) < e, a + ' vs ' + b)
const film = reels.diving
assert.equal(close41 * 24, 1833)
assert.equal(film.shots.length, 21)
for (let [i, [t]] of film.shots.entries()) {
  eq(t * 24, Math.round(t * 24))
  assert.equal(movieShot('diving', t - 1e-7).cutIndex, i)
  assert.equal(movieShot('diving', t).cutIndex, Math.min(i + 1, film.shots.length - 1))
}
for (let [i, [t, id, len]] of voices41.entries()) {
  const text = performances[id]?.text || id
  const delta = len ?? timing[id] + 0.22
  assert(t + delta <= (voices41[i + 1]?.[0] ?? close41), id)
  assert.equal(movieWords('diving', t + 0.001), text)
  assert.equal(movieWords('diving', t + delta - 0.001), text)
  assert.equal(movieWords('diving', t + 0.001, false, false), '')
  if (performances[id]) {
    assert(delta >= timing[id])
    assert.equal(movieWords('diving', t + 0.001, false, true), '')
  } else assert.equal(movieWords('diving', t + 0.001, true, false), '')
}
for (let n = 0; n < close41 * 24; n++) {
  const t = n / 24
  const a = movieShot('diving', t)
  assert.equal(a.a, 'bathroom')
  assert([a.x, a.y, a.z, ...a.target, a.fov, a.cine.focus].every(Number.isFinite))
  assert(a.cine.focus > 0 && a.cine.focus < 6)
  const { body, screw, heel } = toy41(t)
  assert(body.p[1] >= 0.114)
  if (t < 18) eq(Math.hypot(...heel.map((x, i) => x - screw.p[i])), 0.00387)
  if (t > 19) screw.p.forEach((x, i) => eq(x, screwRest41[i], 0.00008))
  if (t > 72.84) body.p.forEach((x, i) => eq(x, toyRest41[i]))
  if (n % 37 === 0) {
    movieShot('diving', close41 - t)
    assert.deepEqual(movieShot('diving', t), a)
  }
}
eq(toy41(5.961).body.p[1], 0.1144)
eq(toy41(8.68).body.p[1], 0.7027)
eq(toy41(43).body.p[1], 0.488, 0.008)
eq(inside41(toyRest41)[1], bottom41 + 0.0224)
eq(inside41(toyRest41)[2], 12.771)
assert(Math.hypot(...inside41(screwRest41).map((v, i) => v - mark41.shoe[i])) < 0.145)
for (const open of [0, 0.14, 0.41, 0.84, 1]) {
  let last = 99
  for (let n = -1; n <= 280; n++) {
    let empty = n / 24
    let w = filmOfWater(open, 5.421, empty)
    assert(w.surface <= last && w.surface >= bottom41 - 0.040001)
    last = w.surface
    assert.equal(!!w.bath, empty < 10.411)
    if (!w.bath) continue
    const opp = filmOfWater(open, 5.421, empty, -1)
    for (let i = 0; i < 2; i++) eq(opp.bath.ringA[i], -w.bath.ringA[i])
    eq(w.bath.ringA[0] * 28, outlet41[0])
    eq(w.bath.ringA[1] * 28 + middle41, outlet41[2])
  }
  eq(last, bottom41 - 0.04)
  const y = depth41(open, -1)
  const at = drip41(0, y).collision - 0.347
  eq(drip41(at, y).height, y)
  assert(filmOfWater(open, at + 0.001, -1).bath.ringA[2] < 0.001)
  let pearls = []
  drips41((id, m) => pearls.push(m), at + 0.15, open, -1)
  assert(pearls.length > 7)
  assert(pearls.every((m) => m[13] >= y && m.every(Number.isFinite)))
}
const g = layout('basin')
for (let up of [true, false])
  for (let fromMother41 of [true, false])
    for (let turnSeat41 of [true, false])
      for (let drain41 of [false, true]) {
        const state = { fromMother41, turnSeat41, drain41 }
        bindPhases(g, state, up)
        for (const [n, id, on] of [
          [1, 'roll41', fromMother41 && up && !drain41],
          [3, 'soap41', turnSeat41 && !up && !drain41]
        ]) {
          const [x, z] = slats41[n]
          assert.equal(edgeState(g, id, state, up), on)
          assert.equal((walkAt(g, x, z)?.y ?? -20) > -1, on)
        }
      }
let count = 0
for (const hz of [10, 12, 15, 20, 24, 30, 37, 48, 59, 60, 75, 90, 96, 120, 144, 240])
  for (const assist of [true, false]) {
    routes.basin(hz, assist)
    count++
  }
for (const mode of [0, 1, 2, 3]) {
  const { s } = runStory({ mode, until: (s) => s.flags.far41, resave: mode % 2 === 1, optional: mode >= 2 })
  assert(s.flags.centre41 && s.flags.turnSeat41 && s.flags.far41 && s.flags.keepBolt41)
}
console.log('Two dives, a separate screw, 1833 frames, 22 cues, taps, and ' + count + ' tub crossings')
