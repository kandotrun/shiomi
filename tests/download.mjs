// Keep a complete verified ZIP even if a new release is still propagating.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { downloadPart } from '../src/interface/download.ts'
const bytes = new TextEncoder().encode('一人分')
const sha = createHash('sha256').update(bytes).digest('hex')
const part = { sha, path: 'save/' + sha + '.part', bytes: bytes.length }
const undo = globalThis.fetch
globalThis.document = { getElementById: () => null }
try {
  const signal = new AbortController().signal
  const delays = []
  const caches = []
  let n = 0
  globalThis.fetch = async (path, opts) => {
    assert.equal(path, part.path)
    caches.push(opts.cache)
    assert(!opts.signal.aborted)
    switch (n++) {
      case 0:
        return new Response('unavailable', { status: 404 })
      case 1:
        return new Response(bytes.slice(0, -1))
      case 2:
        return new Response(new Uint8Array(bytes.length))
      case 3:
        throw Error('service unavailable')
      default:
        return new Response(bytes)
    }
  }
  const saved = await downloadPart(part, signal, async (t) => {
    delays.push(t)
  })
  assert.deepEqual(new Uint8Array(await saved.arrayBuffer()), bytes)
  assert.deepEqual(caches, ['default', 'reload', 'reload', 'reload', 'reload'])
  assert.equal(delays.length, 4)
  assert(delays.every((v, j) => v > 0 && (!j || v > delays[j - 1])))
  for (const path of [
    '../save/' + sha + '.part',
    'save/' + sha.toUpperCase() + '.part',
    'save/' + sha + '.part?x',
    'save/' + '0'.repeat(64) + '.part'
  ])
    assert.throws(() => downloadPart({ ...part, path }, signal))
  for (const size of [-5, 0, 0.5, 2 ** 27, Infinity]) assert.throws(() => downloadPart({ ...part, bytes: size }, signal))
  assert.equal(n, 5)
  let tries = 0
  globalThis.fetch = async () => {
    tries++
    return new Response(bytes.slice(0, -1))
  }
  await assert.rejects(
    downloadPart(part, signal, async () => {}),
    /mismatch/
  )
  assert.equal(tries, 6)
  const stop = new AbortController()
  await assert.rejects(
    downloadPart(part, stop.signal, async () => stop.abort()),
    { name: 'AbortError' }
  )
  assert.equal(tries, 7)
  const inFlight = new AbortController()
  globalThis.fetch = (_, opts) =>
    new Promise((_, reject) => opts.signal.addEventListener('abort', () => reject(opts.signal.reason)))
  const request = downloadPart(part, inFlight.signal)
  inFlight.abort()
  await assert.rejects(request, { name: 'AbortError' })
  // Aborting during the default retry backoff must cancel the timer immediately
  const duringBackoff = new AbortController()
  let backoffTries = 0
  globalThis.fetch = async () => {
    backoffTries++
    return new Response('unavailable', { status: 404 })
  }
  const startedAt = performance.now()
  const backoffReq = downloadPart(part, duringBackoff.signal)
  setTimeout(() => duringBackoff.abort(), 20)
  await assert.rejects(backoffReq, { name: 'AbortError' })
  const elapsed = performance.now() - startedAt
  assert.equal(backoffTries, 1)
  assert(elapsed < 250, `abort during retry backoff waited ${elapsed.toFixed(1)}ms instead of cancelling immediately`)
  console.log('ZIP: temporary 404, short file, wrong digest, network loss, cancellation and recovery')
} finally {
  globalThis.fetch = undo
  delete globalThis.document
}
