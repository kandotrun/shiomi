import assert from 'node:assert/strict'
import { probeCells, cellIndex, empty, dominant } from '../src/graphics/probecells.ts'
import { fields } from '../src/place/lightfield.ts'
const { min, max, abs, floor } = Math
const exactly = (p, place) => {
  let score = 0.78
  for (let a = 0; a < 3; a++) score += (p[a] - place[a]) ** 2 + 21 * max(0, p[a + 3] - place[a], place[a] - p[a + 6]) ** 2
  return score
}
for (const [id, field] of Object.entries(fields)) {
  const table = probeCells(field)
  let random = 940369,
    tests = 0,
    coverage = 0
  const rand = () => (random = (Math.imul(1664525, random) + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < 80000; i++) {
    const a = floor(rand() * 64),
      b = floor(rand() * 32),
      c = floor(rand() * 128)
    const offset = cellIndex(a, b, c)
    if (table[offset] === empty) continue
    ++coverage
    let p = [a * 0.5 - 16, b * 0.5 - 4, c * 0.5 - 2]
    for (let k = 0; k < 3; k++) p[k] += (i % 5 === 0 ? rand() : rand() < 0.5 ? 1 : 0) * 0.5
    let sorted = field.map((f, index) => ({ index, weight: 1 / exactly(f, p) })).sort((x, y) => y.weight - x.weight)
    if (table[offset + 3] === dominant) {
      assert.equal(sorted[0].index, table[offset])
      const [x, y, z] = sorted.map((v) => v.weight)
      assert(((y - z) / (x - 0.67 * z)) ** 2 <= 0.012)
    } else {
      for (let j = 0; j < 3; j++) {
        const candidate = table.subarray(offset, offset + 4)
        assert(candidate.includes(sorted[j].index))
      }
    }
    ++tests
  }
  assert(coverage > 70000)
  console.log(id, tests, 'validated reflection lookups')
}

import { projectScreens, hidden } from '../src/graphics/screens.ts'
// Ground truth: every ray through an extreme corner must cross the *interior* of the same panel.
let seed = 15649,
  count = 0
const sample = (s = 1) => s * ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5)
for (let axis = 0; axis < 3; axis++)
  for (let n = 0; n < 15000; n++) {
    const j = (axis + 1) % 3,
      l = (axis + 2) % 3,
      at = [sample(2), sample(2), sample(2)],
      camera = [sample(8), sample(8), sample(8)]
    const x = sample(33),
      y = sample(33),
      z = sample(33),
      r = abs(sample(3)),
      s = abs(sample(3)),
      t = abs(sample(3))
    const gate = projectScreens(camera, [{ axis, at, halfA: 1.2, halfB: 2.8 }])
    if (!hidden({ x, y, z, r, s, t }, gate)) continue
    count++
    for (let i = 0; i < 8; i++) {
      const p = [x + (i & 1 ? r : -r), y + (i & 2 ? s : -s), z + (i & 4 ? t : -t)]
      const alpha = (at[axis] - camera[axis]) / (p[axis] - camera[axis])
      assert(alpha > 0 && alpha < 1)
      const ray = (k) => abs(camera[k] + alpha * (p[k] - camera[k]) - at[k])
      assert(ray(j) < 1.2 && ray(l) < 2.8)
    }
  }
assert(count > 200)
console.log(count, 'conservative occlusions matched the ray oracle')
