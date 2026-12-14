import assert from 'node:assert/strict'
import { tester } from './move.mjs'
import { restartAt, feet } from '../src/play/runner.js'
import { period50, pressure50, head50, row50, sleeveMotion } from '../src/play/assembly50.ts'
import { z49 } from '../src/play/hoist49.ts'

function start(n, fps, assist, t = 0) {
  const a = tester('choir', n, fps, assist)
  const { s, P } = a
  s.chapter = 6
  s.flags = { adult: true, loft49: true, timeboard50: true, front50: n > 8 }
  s.ambient.press50 = t
  s.safe = { choir: n }
  P.yaw = -Math.PI / 2
  return a
}
const abs = Math.abs
let paths = 0
for (const fps of [12, 15, 19, 24, 30, 47, 60, 72, 85, 90, 120, 144, 240]) {
  for (const assist of [false, true]) {
    for (const dx of [-0.28, 0, 0.17]) {
      const { P, s, aim, go, hop, pause } = start(8, fps, assist)
      go((p) => p.x >= -8.882 + dx)
      hop()
      pause()
      assert(abs(P.x + 5.666) < 1.144)
      assert(abs(P.z - z49) < 0.001)
      aim(-5.666, row50)
      go((p) => p.z >= 50.775)
      hop()
      pause()
      assert.equal(s.safe.choir, 9)
      assert(abs(feet(s) - head50) < 0.00001)
      paths++
    }
    for (let i = 0; i < 8; i++) {
      const { s, P, go, record } = start(9, fps, assist, (period50 * i) / 8)
      go((p) => p.x > 5.34, { duck: true }, 8.5)
      assert(abs(P.z - row50) < 0.001)
      assert.equal(s.safe.choir, 10)
      assert(abs(feet(s) - head50) < 0.00001)
      assert(record.some((t) => t[2].effects.some((e) => e.type === 'gust50')))
      paths++
    }
    {
      const { go, s, P, result } = start(9, fps, assist, 1.36)
      if (assist) {
        go((p) => p.x > 5.129)
        assert.equal(s.safe.choir, 10)
      } else {
        go(() => s.loss, { run: false }, 5.2)
        assert(P.z > row50)
        assert.equal(s.safe.choir, 9)
        restartAt(s)
        assert(abs(s.player.z - row50) < 0.00001)
      }
      paths++
    }
    const { s, P, go } = start(9, fps, assist, 0.15)
    go((p) => p.x > -3.92)
    go(
      (p) => p.x >= 5.424,
      (t) => ({ slide: t === 0, duck: true }),
      7
    )
    assert(abs(P.z - row50) < 0.001)
    assert.equal(s.safe.choir, 10)
    paths++
  }
}
assert.equal(pressure50(period50), pressure50(0))
assert.deepEqual(sleeveMotion(1, 1.4, undefined, undefined, undefined, true, false, false), [1, 1, 0])
assert.deepEqual(sleeveMotion(4, 1.4, undefined, undefined, undefined, true, true, true), [0, 0, 1])
console.log('School call, jumps, crosswinds and sliding', paths, 'routes')
