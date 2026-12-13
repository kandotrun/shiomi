// A material edit can move a whole UV chart without changing its name.
// Refuse a shipment where the stage and its baked art disagree.
import { strict as assert } from 'node:assert'
import sharp from 'sharp'
import { sets, stage } from '../src/place/index.js'
import { P } from '../src/place/type.ts'
import { volumes, probeSide, lobes } from '../src/place/lightfield.ts'
import { readdirSync } from 'node:fs'
const fail = [],
  seen = new Set()
let verified = 0
async function verify(file, width, height) {
  try {
    const info = await sharp('assets/' + file).metadata()
    assert.equal(info.format, 'webp')
    if (width == null) {
      assert.equal(info.width, info.height)
      assert([128, 192, 256, 384, 512].includes(info.width))
    } else assert.deepEqual([info.width, info.height], [width, height])
    verified++
  } catch (e) {
    fail.push(file + ' ' + e.message)
  }
}
for (const id of Object.keys(sets)) {
  let g = stage(id),
    {
      size: [w, h]
    } = g.finish()
  if (w > 4096 || h > 4096 || !g.charts.length) fail.push(id + ' atlas size ' + w + 'x' + h)
  await verify('light/' + id + '.webp', w, h)
  const v = volumes(g)
  if (v.length) {
    await verify('light/' + id + '-d.webp', w, h)
    await verify('light/' + id + '-e.webp', probeSide * lobes, probeSide * v.length)
    if (v.length > 8) fail.push(id + ' too many probes')
  }
  for (let name of g.things.map((x) => x.id)) {
    if (seen.has(id + '.' + name)) fail.push('duplicate target ' + id + '.' + name)
    seen.add(id + '.' + name)
  }
}
const indices = Object.values(P).sort((a, b) => a - b)
assert.equal(readdirSync('assets/prints').filter((x) => x.endsWith('.webp')).length, indices.length)
for (let j = 0; j < indices.length; j++) {
  assert.equal(indices[j], j)
  await verify('prints/' + j + '.webp')
}
console.log(Object.keys(sets).length, 'sets,', seen.size, 'distinct targets,', verified, 'aligned atlases and decals')
if (fail.length) {
  console.log(fail.join('\n'))
  process.exitCode = 1
}
