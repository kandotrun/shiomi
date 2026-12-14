// Offline staging for a rolling release. Given TWO pristine build folders,
// prepare the first site with the next boot files, then the new site with
// the outgoing files. Verify the preparatory site from the public URL before
// promoting the second. Neither stage alters the source builds or touches a
// provider. Do not feed a staged tree back as an input to the next release.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const byteHash = (b) => createHash('sha256').update(b).digest('hex')
const legacyLighting = /^assets\/light\/[a-zA-Z0-9_-]+\.webp$/
const immutable =
  /^(?:bin\/(?:line|connect|room)\.([a-f0-9]{14})\.js|ui\/pc\/line\.([a-f0-9]{14})\.css|bin\/start\.([a-f0-9]{20})\.part|save\/([a-f0-9]{64})\.part|assets\/light\/[a-zA-Z0-9_-]+\.([a-f0-9]{14})\.webp)$/
const volatile = new Set([
  'index.html',
  'version.json',
  '_headers',
  'save/catalog.json',
  'credits.txt',
  'boat.svg',
  'depths.webp',
  'patina.webp',
  'prints.webp',
  'submerged.webp',
  'shiomi-offline.zip',
  'short/index.html',
  'short/depths.webp',
  'short/patina.webp',
  'short/prints.webp',
  'short/submerged.webp'
])
const regular = /^assets\/(?:[\w-]+\/)*[\w.-]+\.(?:jpg|txt|webp|woff2|mp3)$/
function scan(site) {
  const files = new Map()
  const join = (n) => path.join(site, n)
  for (const name of fs.readdirSync(site, { recursive: true })) {
    const key = name.split(path.sep).join('/')
    const st = fs.lstatSync(join(key))
    if (st.isDirectory()) continue
    assert(st.isFile() && !key.includes('..') && !key.includes('/.'), 'Unsafe entry in build ' + key)
    const tag = key.match(immutable)?.slice(1).find(Boolean)
    const plain = key.startsWith('assets/light/') ? legacyLighting.test(key) : regular.test(key)
    assert(tag || volatile.has(key) || plain, 'Unexpected public file ' + key)
    const info = { size: st.size, tag, path: join(key) }
    if (tag) assert.ok(byteHash(fs.readFileSync(info.path)).startsWith(tag), 'Not an immutable asset ' + key)
    files.set(key, info)
  }
  const read = (key) => JSON.parse(fs.readFileSync(join(key), 'utf8'))
  const { version } = read('version.json')
  const index = fs.readFileSync(join('index.html'), 'utf8')
  assert(/^tide-[a-f0-9]{10}$/.test(version) && index.includes('name="shiomi-build" content="' + version + '"'))
  assert(files.has('_headers'))
  const catalog = read('save/catalog.json')
  assert(catalog.version === version && catalog.parts.length > 0)
  const members = new Set()
  for (const p of catalog.parts) {
    assert.equal(files.get(p.path)?.size, p.bytes)
    assert.equal('save/' + p.sha + '.part', p.path)
    members.add(p.path)
  }
  for (const k of files.keys())
    if (k.startsWith('save/') && k.endsWith('.part')) assert(members.has(k), 'Input contains a previous issue')
  return { site, version, files }
}
function stage(base, peer, dir) {
  let added = 0
  for (const source of [base, peer]) {
    for (const [key, f] of source.files) {
      if (source === peer) {
        // During the first upgrade a tab can still hold a script using
        // unversioned lights. Retain those addresses for one overlap.
        if ((!f.tag && !legacyLighting.test(key)) || base.files.has(key)) continue
        added++
      }
      const out = path.join(dir, key)
      fs.mkdirSync(path.dirname(out), { recursive: true })
      fs.copyFileSync(f.path, out, fs.constants.COPYFILE_EXCL | fs.constants.COPYFILE_FICLONE)
    }
  }
  return { served: base.version, added }
}
export function changeover(previous, next, target) {
  const roots = [previous, next, target].map((a) => path.resolve(a) + path.sep)
  for (let i = 0; i < roots.length; i++)
    for (let j = 0; j < roots.length; j++) if (i !== j) assert(!roots[i].startsWith(roots[j]), 'Use separate folders')
  const outgoing = scan(previous),
    incoming = scan(next)
  fs.mkdirSync(target, { recursive: false })
  return {
    prepare: stage(outgoing, incoming, path.join(target, 'prepare')),
    live: stage(incoming, outgoing, path.join(target, 'live'))
  }
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  assert.equal(process.argv.length, 5, 'node tools/changeover.mjs previous next output')
  console.log(changeover(...process.argv.slice(2)))
}
