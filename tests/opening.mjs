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
  openPictures(groups, get, host, async () => {})
  assert.equal(await piece('surfaces/0', host), undefined)
}
const [first] = groups
openPictures([first], async (name) => new Response(data.get(name)))
const warming = {}
const retries = []
openPictures(
  [first],
  async (name, { cache, integrity }) => {
    retries.push([cache, integrity])
    return cache === 'reload' ? new Response(data.get(name)) : new Response('late', { status: 404 })
  },
  warming,
  async () => {}
)
const merged = await Promise.all(first.entries.map(([name]) => piece(name, warming)))
assert(merged.every((v, i) => v.size === first.entries[i][1]))
assert.deepEqual(retries, [
  ['force-cache', first.integrity],
  ['reload', first.integrity]
])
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
const attempts = [],
  waits = []
const link = () => ({
  set src(url) {
    attempts.push(url)
    queueMicrotask(() => {
      if (url.endsWith('2100')) this.onload()
      else this.onerror()
    })
  }
})
const pause = async (ms) => {
  waits.push(ms)
}
await originalPicture('late', () => './assets/late.webp', link, pause)
assert.deepEqual(waits, [710, 2100])
assert.deepEqual(attempts, ['./assets/late.webp', './assets/late.webp?retry=710', './assets/late.webp?retry=2100'])
await assert.rejects(
  originalPicture('embedded', () => 'data:invalid', link, pause),
  /embedded/
)
assert.equal(attempts.length, 4)
await assert.rejects(
  originalPicture(
    'missing',
    () => './assets/never.webp',
    () => ({
      set src(url) {
        queueMicrotask(() => this.onerror())
      }
    }),
    pause
  ),
  /missing/
)
assert.deepEqual(waits.slice(2), [710, 2100, 4700])
console.log(
  ids.size +
    ' original WebP textures in ' +
    groups.length +
    ' requests, ' +
    total +
    ' bytes. Packet failures and cleanup passed.'
)
