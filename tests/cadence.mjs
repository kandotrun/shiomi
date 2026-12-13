import assert from 'node:assert/strict'
import { Cadence } from '../src/graphics/cadence.ts'
for (const hz of [24, 30, 50, 59.94, 60, 72, 75, 90, 100, 120, 144, 165, 240]) {
  for (const cap of ['30', '60', 'native']) {
    const clock = new Cadence()
    const ticks = []
    for (let i = 0; i < Math.round(hz * 12); i++) {
      const stamp = (i * 1000) / hz + Math.sin(i * 0.761) * 0.269
      if (clock.due(stamp, cap)) ticks.push(i)
    }
    const expected = 12 * Math.min(cap === 'native' ? hz : Number(cap), hz)
    assert(Math.abs(ticks.length - expected) < 2.1, hz + ' vs ' + cap + ' ' + ticks.length + ' ' + expected)
    if (hz === 60 && cap === '30') assert(ticks.every((t, i) => t === 2 * i))
    if (hz === 120 && cap === '30') assert(ticks.every((t, i) => t === 4 * i))
    assert(clock.due(12801, cap))
    assert(clock.due(108, cap))
    if (cap === '30') {
      assert(!clock.due(113, cap))
      assert(clock.due(115, cap, true))
      assert(clock.due(116, '60'))
    }
  }
}
console.log('Presentation limits independent of input cadence (24 to 240 Hz).')
