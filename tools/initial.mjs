// Binary ranges belong to independently cacheable, content-addressed groups.
// Do not depend on WebGL or on a local save while preparing a public build.
import { createHash } from 'node:crypto'
import { moving } from '../src/place/props.ts'
import { collect, sources } from '../src/graphics/pages.ts'
import { stage } from '../src/place/index.js'
import { volumes } from '../src/place/lightfield.ts'
import assert from 'node:assert/strict'
export function sheets(pages, emit, lighting = {}) {
  const rows = new Set(moving)
  const layers = (id) => Array.from({ length: 24 }, (_, i) => id + '/' + i)
  const names = (id) => [...id].map((i) => 'prints/' + i)
  const opening = []
  for (const room of ['night', 'home']) {
    const g = stage(room)
    opening.push('light/' + room)
    if (volumes(g).length) opening.push('light/' + room + '-d', 'light/' + room + '-e')
    if (g.def.sky) opening.push('images/sky')
    for (const key of sources(room)) rows.add(key)
    collect(g.finish().buf, rows)
  }
  const seen = new Set()
  return [layers('surfaces'), layers('relief'), names(moving), opening.concat(names(rows))].map((keys) => {
    const entries = [],
      content = []
    for (const id of keys) {
      if (seen.has(id)) continue
      seen.add(id)
      const texture = pages.get('assets/' + (lighting[id] ?? id) + '.webp')
      assert(texture?.length > 16, id)
      entries.push([id, texture.length])
      content.push(texture)
    }
    const bytes = Buffer.concat(content)
    const hash = createHash('sha256').update(bytes).digest()
    const file = 'bin/start.' + hash.toString('hex').slice(0, 20) + '.part'
    emit(file, bytes)
    return { file: './' + file, integrity: 'sha256-' + hash.toString('base64'), entries }
  })
}
