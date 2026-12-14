// Read back the public files of a single build. This command never publishes.
// A deployment must still have the same version when we finish as when we began.
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { setTimeout as pause } from 'node:timers/promises'
import { createHash } from 'node:crypto'

const site = new URL(process.env.RELEASE_URL || 'https://shiomi.2-38.com/')
assert.ok(site.protocol === 'https:' || (site.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(site.hostname)))
assert.equal(site.href, site.origin + '/')
const root = process.env.BUILD_DIR || 'dist'
const read = (name) => fs.readFile(root + '/' + name)
const version = JSON.parse(await read('version.json')).version
const digest = (data) => createHash('sha256').update(data).digest('hex')
const check = async (name) => {
  const pathname = name.replace(/(^|\/)index\.html$/, '$1')
  const url = new URL(pathname, site)
  assert.equal(url.origin, site.origin)
  const res = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(45000) })
  assert.ok(res.ok, String(res.status))
  const [expected, got] = await Promise.all([read(name), res.arrayBuffer()])
  assert.equal(digest(new Uint8Array(got)), digest(expected), 'content mismatch')
  return got.byteLength
}
await check('version.json')
const names = (await fs.readdir(root, { withFileTypes: true, recursive: true }))
  .filter((e) => e.isFile() && !e.name.startsWith('_') && !e.name.startsWith('.'))
  .map((e) => e.parentPath.replaceAll('\\', '/').slice(root.length) + '/' + e.name)
  .sort()
let bytes = 0,
  count = 0,
  i = 0,
  retried = 0
const errors = []
const worker = async () => {
  while (i < names.length) {
    const key = names[i++].slice(1)
    for (let n = 0; n < 3; n++) {
      try {
        const length = await check(key)
        bytes += length
        if (++count % 250 === 0) console.log('verified', count, bytes)
        break
      } catch (e) {
        if (n === 2) errors.push(key)
        else retried++
        console.error(n === 2 ? 'mismatch' : 'retry', key, e.message.slice(0, 100))
        if (n < 2) await pause([2000, 7000][n])
      }
    }
    await pause(200)
  }
}
await Promise.all([worker(), worker()])
await check('version.json')
console.log({ version, count, bytes, retried, failed: errors.length })
assert.equal(count, names.length)
const stats = await Promise.all(names.map((file) => fs.stat(root + file)))
assert.equal(
  bytes,
  stats.reduce((n, s) => n + s.size, 0)
)
