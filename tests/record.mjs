import { strict as a } from 'node:assert'
import { recorder, onAir, figure, punchLight } from '../src/play/record.ts'
import { timing } from '../src/audio/timing.js'
import { suitPose } from '../src/cinema/bellman.ts'
import { runStory } from './narrative.mjs'
const q = recorder(timing),
  long = recorder(timing, true)
a(q.name > q.start + 0.098 + timing.editBy03)
a(q.name + timing.imai03 <= q.fifth - 0.037, 'retake must not clip the name')
a(q.child > q.other + timing.nextOne03)
a(q.stop >= q.child + timing.mio03)
a.equal(q.fifth, long.fifth)
a(long.other > q.other + 2)
for (const r of [q, long]) {
  for (let n = 0; n <= 5; n++) {
    const t = r.start + n
    a.equal(onAir(r, t).count, n)
    a.equal(onAir(r, t - 0.001).count, Math.max(n - 1, 0))
  }
  for (const fps of [10, 12, 24, 29.97, 30, 59.94, 60, 90, 144, 240]) {
    const heard = new Set()
    for (let i = 0; i <= fps * r.stop; i++) {
      const time = i / fps,
        x = onAir(r, time)
      const f = figure(r, time)
      a.equal(x.outcome, time < r.fifth ? 'short03' : time < r.other ? 'signed03' : 'thief03')
      if (f) {
        const pose = suitPose(f, time),
          [x, y, z] = pose.inlet
        a(x > 0.126 && x < 1.86 && y > 6.129 && y < 7.762 && z > 0.0 && z < 34.655, 'inside the booth')
      }
      const { ambient, lights } = punchLight(r, time)
      a(ambient >= 0.18 && ambient <= 1.01 && lights.flat(2).every(Number.isFinite))
      heard.add(x.count)
    }
    a.equal(heard.size, 6)
  }
}
for (const [mode, expected] of ['short03', 'thief03', 'signed03'].entries()) {
  const { s } = runStory({ mode, until: (s) => s.flags.listenBack03, unready: true })
  a(s.flags[expected])
  a(s.flags[mode === 0 ? 'namedFilm' : mode === 1 ? 'vowBlank' : 'pastTape'])
  a.equal(!!s.flags.liveName03, mode !== 2)
  a(s.items.find((x) => x.id === ['unfinished03', 'underName03', 'signedTape03'][mode]))
}
console.log('Five seconds, carrier drop, three saved variants, assisted window and head clearance OK')
