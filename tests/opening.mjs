import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { sheets } from '../tools/initial.mjs'
import { openPictures, piece, originalPicture } from '../src/core/opening.ts'
const data = new Map()
const groups = sheets({ get: (key) => readFileSync(key) }, (name, body) => data.set('./' + name, body))
const served = new Set()
const host = {}
openPictures(
  groups,
  async (name, { integrity }) => {
    const body = data.get(name)
    assert.equal(integrity, 'sha256-' + createHash('sha256').update(body).digest('base64'))
    assert(!served.has(name))
    served.add(name)
    return new Response(body)
  },
  host
)
let total = 0
const ids = new Set()
for (const group of groups) {
  for (const [id, len] of group.entries) {
    assert(!ids.has(id))
    ids.add(id)
    const blob = await piece(id, host)
    assert.equal(blob.size, len)
    assert.equal(blob.type, 'image/webp')
    total += len
    assert.deepEqual(Buffer.from(await blob.arrayBuffer()), readFileSync('assets/' + id + '.webp'))
  }
}
assert(ids.has('light/night') && ids.has('light/home'))
assert.equal(served.size, 4)
assert.equal(await piece('light/festival', host), undefined)
// A single corrupt group or undecodable object URL must never take down
// the whole menu, or retry each missing item through the same broken pack.
for (const get of [
  async () => new Response('missing', { status: 404 }),
  async () => new Response('short'),
  async () => {
    throw Error('offline')
  }
]) {
  openPictures(groups, get, host)
  assert.equal(await piece('surfaces/0', host), undefined)
}
const [first] = groups
openPictures([first], async (name) => new Response(data.get(name)))
const tries = []
const make = () => ({
  set src(url) {
    tries.push(url)
    queueMicrotask(() => (url.startsWith('blob:') ? this.onerror() : this.onload()))
  }
})
await originalPicture(first.entries[0][0], () => 'a.webp', make)
delete globalThis.__shiomiSheets
assert.equal(tries.length, 2)
assert.equal(tries[1], 'a.webp')
await assert.rejects(fetch(tries[0]))
console.log(
  ids.size +
    ' original WebP textures in ' +
    groups.length +
    ' requests, ' +
    total +
    ' bytes. Packet failures and cleanup passed.'
)
