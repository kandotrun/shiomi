import assert from 'node:assert/strict'
import { stage, sets } from '../src/place/index.js'
import { parts } from '../src/graphics/scene.js'
import { Mesh, stride } from '../src/graphics/mesh.ts'
import { localize, sources, printingPress } from '../src/graphics/pages.ts'
import { negatives } from '../src/play/exposure.ts'
import { moving } from '../src/place/props.ts'
import { P } from '../src/place/type.ts'
const catalog = new Set(Object.values(P))
let count = 0,
  max = 0
function roundtrip(vertices, bank, fixed) {
  const page = vertices.slice()
  localize(page, bank, fixed)
  assert(bank.length <= 256)
  for (const id of bank) assert(catalog.has(id))
  for (let j = 13; j < page.length; j += stride) {
    const layer = page[j]
    if (layer >= 32) {
      count++
      assert.equal(bank[layer - 32] + 32, vertices[j])
    } else assert.equal(layer, vertices[j])
  }
}
for (let id in sets) {
  const bank = sources(id)
  roundtrip(stage(id).finish().buf, bank, false)
  max = Math.max(max, bank.length)
}
for (let make of Object.values(parts)) {
  const g = new Mesh(0)
  make(g)
  roundtrip(g.finish().buf, moving, true)
}
assert.deepEqual(
  negatives.map((x) => x.id),
  printingPress
)
assert(moving.includes(P.lipstick))
assert.throws(() => {
  let v = new Float32Array(18)
  v[13] = 32
  localize(v, [], true)
}, /Unbaked/)
assert(count > 1000)
console.log('Reversible mappings', count, 'vertices,', moving.length, 'shared, up to', max, 'in one set')
