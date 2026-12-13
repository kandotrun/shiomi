import a from 'node:assert/strict'
import { startTrial, endTrial, tickTrial } from '../src/play/trials.js'
import { bellman } from '../src/cinema/bellman.js'
import { runoff, landingCueIds, floodY, ebb, atTheRail, hullCut } from '../src/play/secondLanding.ts'
import { cutwater } from '../src/graphics/quay.ts'
import { timing } from '../src/audio/timing.js'

const roof = cutwater.floor + cutwater.roof
const near = (x, y, d = 0.0001) => a(Math.abs(x - y) < d, x + ' vs ' + y)
const caption = { replaceChildren() {}, innerHTML: '' }
globalThis.document = {
  getElementById(id) {
    a.equal(id, 'caption')
    return caption
  }
}
const list = [
  ['earlyExit40', 2],
  ['namedPort40', 1],
  ['stillOn40', 3],
  ['underPier40', 0]
]
let frames = 0,
  checks = 0
for (const assist of [true, false]) {
  const r = runoff(timing, assist)
  a.deepEqual(
    r.cues.map(([id]) => id),
    landingCueIds
  )
  for (const [i, [id, t]] of r.cues.entries()) a(t + timing[id] < (r.cues[i + 1]?.[1] ?? r.stop))
  a(r.breathe > r.asked + timing.notInCharge40)
  a(r.wrong - r.breathe > 2.84 && r.warn - r.breathe > 1.43)
  if (assist) a(r.wrong - r.breathe > 5.53)
  near(floodY(r, 0), cutwater.water)
  a(floodY(r, 6.1) < 1.407)
  a(floodY(r, 14) > (assist ? 1.36 : 2.1))
  a(floodY(r, 16) > 1.61)
  a(floodY(r, r.wrong) < roof)
  for (const hz of [10, 12, 15, 20, 24, 29.97, 30, 48, 60, 90, 120, 144, 240]) {
    for (const [outcome, kind] of list) {
      let hits = [],
        heard = [],
        done
      const p = { x: 3, y: 1.82, z: 32.6, yaw: 0, pitch: 0, legs: { base: 0.247, grounded: true } }
      const g = {
        s: { player: p, time: 0, log: [], tide: {}, ambient: { flush40: {} } },
        audio: {
          play(name) {
            hits.push(name)
          },
          speak(id) {
            heard.push(id)
          },
          preload(ids) {
            a.deepEqual(ids, landingCueIds)
          }
        },
        advance(result) {
          a(!done)
          done = result
        },
        options: { assist, subtitles: true },
        fear: 0
      }
      startTrial(g, { id: 'carryVoice' })
      const q = g.trial
      a(q.move && !g.s.ambient.flush40)
      for (let n = 1; n < (r.stop + 1) * hz && g.trial; n++) {
        const t = n / hz
        g.s.time = t
        if (kind > 0 && t > 6.973) {
          p.legs.base = roof
          p.y = roof + 1.574
        }
        tickTrial(g, 1 / hz)
        near(g.s.tide.waiting, floodY(q, t))
        if ((kind === 1 && t >= q.breathe + 0.579) || (kind === 2 && t >= 4.71)) endTrial(g)
      }
      a.equal(done.outcome, outcome)
      a.equal(done.ids.includes('twelve40'), kind === 1 || kind === 3)
      a.equal(g.under, 0)
      a(!g.trial)
      a.deepEqual(
        heard,
        q.cues.filter(([, t]) => q.t >= t).map(([id]) => id)
      )
      if (kind === 3) {
        a.equal(hits.filter((k) => k === 'relay').length, 3)
        a.equal(hits.filter((k) => k === 'breath').length, 1)
      }
      near(ebb(0, g.s.ambient.flush40.y), g.s.tide.waiting)
      near(ebb(5, g.s.ambient.flush40.y), cutwater.water)
      checks++
    }
  }
  for (let n = 0; n < 501; n++) {
    const t = r.asked - 2.35 + n * 0.026
    const d = atTheRail(r, t, [n % 2 ? -1 : 6, roof + 1.57, 31.447])
    if (!d) continue
    const wake = hullCut(d, floodY(r, t))
    a(wake.every(Number.isFinite))
    const parts = []
    bellman(
      (id, m) => {
        a(m.every(Number.isFinite), id + ' non-finite pose at ' + t)
        if (id === 'sole') a(m[14] + 0.23 < 30.01, 'toe on roof at ' + t)
        if (id === 'calf') a(m[14] + 0.103 < 30.013, 'knee on roof at ' + t)
        if (t > r.breathe + 1.532 && id === 'reach') {
          near(m[14], 30.138 - 0.087, 0.025)
          a(Math.abs(m[13] - roof - 0.946) < 0.073)
        }
        parts.push(id)
      },
      d,
      t
    )
    a.equal(parts.filter((p) => p === 'sole').length, 2)
    a.equal(parts.filter((p) => p === 'hoistTape').length, 0)
    if (t > r.breathe + 1.532) a.equal(parts.filter((p) => p === 'reach').length, 2)
    if (t > r.wrong + 0.15) a.equal(d.unseal, 1)
    frames++
  }
}
console.log(checks, 'ferry calls, four outcomes at thirteen rates and', frames, 'rail grips and clearances checked')

// The payment counter and the roof chute share all seven meshes.
// The formerly bandaged coin must never be counted as a refund.
import { drops, refunds, fallingCoin, returnsX } from '../src/play/change.ts'
import { plaster, coins } from '../src/play/fare.ts'
import { layout, insideView } from '../src/play/space.js'
import { runStory } from './narrative.mjs'
a.equal(refunds.length, 6)
a(!refunds.includes(plaster))
a.deepEqual(
  coins.filter((i) => Number.isFinite(drops[i])),
  refunds
)
for (let i of coins) {
  a(!fallingCoin(i, -1))
  const v = fallingCoin(i, 12)
  if (i === plaster) {
    a(!v)
    continue
  }
  a(v && v.z + 0.01175 < 0.097 && v.y >= 0 && v.y < 0.001)
  near(v.x, returnsX(i))
  for (let n = -50; n < 160; n++) {
    const c = fallingCoin(i, drops[i] + n / 240)
    if (c) {
      a(Object.values(c).every(Number.isFinite))
      a(c.y >= 0 && c.z - 0.01175 > 0)
    }
  }
}
const hood = layout('waiting').things.find((item) => item.id === 'line40')
a(insideView([2.796, 5.394, 32.654], hood))
a(!insideView([4.98, 5.394, 32.06], hood))
a(!insideView([2.796, 1.821, 32.654], hood))
for (let mode of [0, 1, 2]) {
  const { s } = runStory({ mode, resave: true, unready: true, until: (s) => s.flags.leave40 })
  a(s.flags.bellUp40 && s.flags.stamped40 && s.flags.returned40 && s.flags[mode === 1 ? 'friends40' : 'thanks40'])
  a(s.items.some((it) => it.id === 'through40'))
}
console.log('Three saved watches, six refunds and the empty fifth pocket checked')

// The bridge has no dry return trip before weighing the passenger.
// Every part of the deck is a valid landing, even if we reconnect
// the west telephone from the opposite side.
import { drumTurn, wetTracks, pressurePlate } from '../src/place/gangway.ts'
import { edgeState } from '../src/play/phase.js'
import { automatic } from '../src/play/director.js'
import { TAU } from '../src/core/math.ts'
const jetty = layout('waiting')
near(drumTurn(-1), 0)
near(drumTurn(1.371), -TAU / 3)
near(drumTurn(3.775), (-2 * TAU) / 3)
a.equal(wetTracks.length, 3)
for (const [n, x, z] of wetTracks) {
  a(Math.abs(x) + 0.184 < 0.535 && Math.abs(z) + 0.184 < 0.589)
  a(Number.isFinite(n))
}
near(pressurePlate.top, jetty.checks[8].p[1] + 0.022)
for (const mode of [0, 1, 2]) {
  const { s } = runStory({ mode, resave: true, unready: true, until: (s) => s.flags.eastEnd40 })
  a(s.flags[['called40', 'daddy40', 'letSpeak40'][mode]])
  a(s.items.some((it) => it.id === ['ringHand40', 'ache40', 'self40'][mode]))
  a(s.flags.yardLand40 && s.flags.recount40 && s.flags.eastEnd40)
  a(edgeState(jetty, 'cradle40', s.flags, false))
  a(!edgeState(jetty, 'cradle40', s.flags, true))
}
const before = runStory({ resave: true, unready: true, until: (s) => s.flags.turn40 }).s
// The graph runner has already queued the next automatic event.
// Move its cursor back to the physics frame just before touching down.
a.equal(before.active, 'yardLand40')
before.active = null
before.source = null
before.q = []
a(!edgeState(jetty, 'cradle40', before.flags, false))
for (const k of [1, -1])
  for (const x of [4.38, 6.53, 8.99])
    for (const z of [13.41, 15.33, 17.35]) {
      const s = structuredClone(before)
      const p = s.player
      s.room = k > 0 ? 'waiting' : 'archive'
      s.link = k < 0 ? 'waiting' : 'archive'
      p.x = x * k
      p.y = 4.99
      p.z = z * k
      p.legs = { base: 3.416, grounded: false }
      a(!automatic(s))
      p.legs.grounded = true
      a(automatic(s))
      a.equal(s.active, 'yardLand40')
    }
console.log('Deck contact, passenger counter and all three answers checked after load')
