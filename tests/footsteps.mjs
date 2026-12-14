import a from 'node:assert/strict'
import { freshPuzzle, change, testPuzzle } from '../src/play/puzzles.js'
import { matching572, ink572, track572 } from '../src/play/footsteps.ts'
import { blank572, readFeet572, tap572, stopRed572, watchFeet572 } from '../src/play/visitor.ts'
import { findTargets, layout } from '../src/play/space.js'
import { norm, sub } from '../src/core/math.ts'
import { timing } from '../src/audio/timing.js'
import { restore, serial, objective } from '../src/play/director.js'
import { runStory } from './narrative.mjs'
import { analysisMotion, reader572 } from '../src/place/reader.ts'
import { wetPaper } from '../src/place/morning.ts'
// Regress the blind spot at the lip of the desk after pulling out the chair.
const booth = layout('studio')
for (let x of [-1.33, -1.14, -0.94, -0.71, -0.59]) {
  for (let id of ['mic', 'lip', 'spare']) {
    const eye = [x, 1.574, 2.781]
    const origin = { room: 'studio', player: { z: eye[2] }, flags: { near572: true } }
    const f = findTargets(origin, eye, norm(sub(booth.points[id], eye)), (_, name) => (id === name ? { label: id } : null))
    a.equal(f?.id, id, id + ' unreachable at ' + x)
  }
}
const pass = []
for (let wind = 0; wind < 7; wind++) {
  const agree = []
  for (let frame = 0; frame < 7; frame++) {
    const p = freshPuzzle('footsteps572')
    a(!testPuzzle(p))
    for (let i = 0; i < frame; i++) change(p, 'key', 1)
    for (let i = 0; i < wind; i++) change(p, 'key', 3)
    a(!testPuzzle(p))
    const k = matching572(frame, wind)
    a.equal(k, matching572(frame, wind - 7))
    a.equal(k, matching572(frame, wind + 7))
    const raw = track572(k),
      final = track572(frame, true)
    const same = JSON.stringify(raw) === JSON.stringify(final)
    const visible = Array.from({ length: 116 }, (_, i) => {
      const t = (0.441 * i) / 115
      return Math.abs(ink572(t, raw) - ink572(t, final))
    }).some((v) => v > 0.2)
    a.equal(visible, !same)
    if (same) agree.push(frame)
    a.equal(change(p, 'key', 4).sound, 'pair572-' + frame + '-' + k)
    if (testPuzzle(p)) {
      a(!same)
      pass.push([wind, frame])
      a(p.reply.includes('ぺた'))
    }
    const old = p.values.slice()
    change(p, 'key', 2)
    a(!testPuzzle(p))
    change(p, 'undo')
    a.deepEqual(p.values, old)
    change(p, 'reset')
    a(!testPuzzle(p))
  }
  a.equal(agree.length, wind === 2 ? 6 : 0)
}
a.deepEqual(pass, [[2, 4]])
a.equal(typeof reader572, 'function')
const marks = (n, x) => {
  let u = 0
  analysisMotion(
    { id: 'reader572' },
    (_, m) => {
      a(m.every(Number.isFinite))
      u++
    },
    { macro: { values: [x, n, 0], age: 0.154, real: [4, 2, 4] } }
  )
  return u
}
for (let i = -64; i < 64; i++) a(marks(i * 0.138, 0.05) > 9)
a(timing.comeToo572 > 2.2 && timing.comeToo572 <= 5)
for (let hz of [10, 12, 24, 25, 30, 50, 59.94, 60, 72, 90, 120, 144, 165, 240]) {
  const q = blank572()
  q.t = 9.175
  tap572(q, -0.801, 2.221, 0.617)
  tap572(q, -0.8, 2.218, 0.521, true)
  a.equal(q.line, 'twoFloors572')
  q.t += 0.887
  tap572(q, -0.488, 1.36, 0.623)
  q.t += 1.71
  tap572(q, 0.187, 0.73, 0.558, false, 0.351)
  a.equal(q.line, 'paperPace572')
  a.equal(q.prints.length, 3)
  a(watchFeet572(q, 0.184, 0.75).every(Number.isFinite))
  q.t += 0.957
  a(stopRed572(q))
  a(!stopRed572(q))
  tap572(q, -0.3, 1, 0.665)
  a(!q.move)
  a.equal(q.prints.length, 3)
  const arrivals = []
  let end = false
  for (let i = 0; i < hz * 8 && !end; i++) {
    const t = q.t + i / hz
    end = readFeet572(q, t, (p) => {
      a(t >= q.replay + p.at)
      a(t < q.replay + p.at + 1 / hz + 0.000001)
      arrivals.push(p)
    })
    const stamps = []
    wetPaper(
      (id, m) => {
        if (id === 'bare572') stamps.push(m)
      },
      { flags: { farEnd14: true }, ghostSteps: { prints: q.prints, t: t - q.replay } }
    )
    a(stamps.every((p) => p.every(Number.isFinite)))
    a(stamps.length <= arrivals.length)
  }
  a(end)
  a.deepEqual(arrivals, q.prints)
}
const z = blank572()
a(stopRed572(z))
a.equal(z.line, 'quiet572')
a(readFeet572(z, 4, () => a.fail()))
const overtime = blank572()
tap572(overtime, 2, 2, 1)
overtime.t = 5.0001
tap572(overtime, 0, 0.66, 0.623)
a(stopRed572(overtime))
a.equal(overtime.length, 5)
a.equal(overtime.line, 'twoFloors572')
for (let mode = 0; mode < 3; mode++) {
  let old
  const { s } = runStory({
    mode,
    until: (s) => !!s.flags.pace572,
    take: (s, j) => {
      if (j.id === 'visitor572') old = restore(serial(s))
    }
  })
  a.equal(objective(old).id, 'visitor572')
  a(old.flags.near572 && !old.flags.visitor572)
  a(s.flags[['paperPace572', 'twoFloors572', 'quiet572'][mode]])
  a.equal(s.flags.match572, true)
  a.equal(s.flags.pace572, true)
  a(s.items.some((k) => k.id === 'followHer572'))
}
console.log('One alignment across all 49 pairs. Footfalls on 14 clocks, three different replies and pre-studio saves.')
