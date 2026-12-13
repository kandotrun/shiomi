import assert from 'node:assert/strict'
import { segments, Mesh, M, stride } from '../src/graphics/mesh.ts'
import { seaState, piles } from '../src/graphics/sea.ts'
import { breakerAt } from '../src/audio/shore.ts'
import { boarding, panelFloor, quay } from '../src/place/surfaces.ts'
import { stage } from '../src/place/index.js'

for (const r of [0.016, 0.084, 0.167, 0.222, 0.416, 0.711]) {
  const count = segments(11, r)
  assert.ok((1 - Math.cos(Math.PI / count)) * r < 0.000481, `profile ${r} has facets`)
  assert.equal(segments(6, r), 6, 'six-sided fastener changed')
}
const sample = new Mesh(24)
sample.physicalUV = true
const base = M(20)
sample.cyl(0, 0, 0, 0.167, 5, base, 11, 0.013)
sample.push(1, 0, 0)
boarding(sample, 2.87, 4.24)
sample.pop().push(4, 0, 0)
panelFloor(sample, 3.8, 1.72, base)
sample.pop().push(8, 0, 0)
quay(sample, 4.73, 5.4, base)
sample.pop().pack()
const mesh = sample.finish()
assert.ok(mesh.buf.every(Number.isFinite))
assert.ok(mesh.indices.every((i) => i < sample.count))
let l = 0
for (let i = 0; i < mesh.buf.length; i += stride) {
  const b = mesh.buf
  const a = Math.hypot(b[i + 3], b[i + 4], b[i + 5])
  assert.ok(a > 0.9999 && a < 1.0001, 'non-unit normal')
  for (let q = 0; q < 2; q++) assert.ok(b[i + 8 + q] >= 0.499 && b[i + 8 + q] <= mesh.size[q] - 0.499)
  if (b[i + 17] === 18) l++
}
assert.ok(l >= 14000)
assert.equal(new Set(piles.map((p) => p.join(','))).size, piles.length)
assert.ok(seaState.length >= 16)
const rig = stage('harbor', true)
for (const checkpoint of rig.checks) assert.ok(checkpoint.p.every(Number.isFinite))
let hits = 0
for (let i = 0; i < 400; i++) {
  const t = i * 0.05
  const a = breakerAt(t, { x: 4, yaw: 0.273, z: 19.21 }, 1)
  const b = breakerAt(t, { x: -4, yaw: 0.273 + Math.PI, z: -19.21 }, -1)
  assert.ok(Number.isFinite(a.level) && Math.abs(a.level - b.level) < 1e-6)
  assert.ok(Math.abs(a.pan) < 1 && Math.abs(a.pan - b.pan) < 1e-6, 'stereo flipped after answering the phone')
  if (a.level > 0.31 && a.rate > 0.17) hits++
}
assert.ok(hits > 0 && hits < 320)
console.log('Surface checks passed', { vertices: sample.count, hits })
