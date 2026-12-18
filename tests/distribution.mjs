import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const { version, parts } = JSON.parse(readFileSync('dist/save/catalog.json', 'utf8'))
assert.match(version, /^[A-Za-z0-9._-]+$/)
assert.ok(Array.isArray(parts) && parts.length > 0)
const archive = readFileSync('releases/shiomi-' + version + '.zip')
let offset = 0
for (const { path, bytes, sha } of parts) {
  assert.match(sha, /^[a-f0-9]{64}$/)
  assert.equal(path, 'save/' + sha + '.part')
  const data = readFileSync('dist/' + path)
  assert.equal(data.length, bytes, path)
  assert.equal(createHash('sha256').update(data).digest('hex'), sha, path)
  assert.ok(data.equals(archive.subarray(offset, offset + bytes)), 'ZIP mismatch at byte ' + offset)
  offset += bytes
}
assert.equal(offset, archive.length, 'catalog must cover the complete ZIP')
console.log('Verified', parts.length, 'parts against', archive.length, 'ZIP bytes')
