// A tab holding a previous HTML file and a ZIP download in progress must
// continue to resolve every member when either build reaches a nearby edge.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import { changeover } from '../tools/changeover.mjs'
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'shiomi-releases-'))
const file = (name) => path.join(base, name)
function sample(dir, value, legacy = false) {
  const hash = createHash('sha256').update(value).digest('hex')
  const tag = hash.slice(0, 14)
  const version = 'tide-' + hash.slice(0, 10)
  const part = 'save/' + hash + '.part'
  const both = [
    'bin/line.' + tag + '.js',
    'bin/room.' + tag + '.js',
    'bin/start.' + hash.slice(0, 20) + '.part',
    'bin/connect.' + tag + '.js',
    'ui/pc/line.' + tag + '.css',
    legacy ? 'assets/light/home.webp' : 'assets/light/home.' + tag + '.webp',
    part
  ]
  const other = {
    'index.html': '<head><meta name="shiomi-build" content="' + version + '"></head>',
    'version.json': JSON.stringify({ version }),
    _headers: '/*',
    'assets/sounds/lines/hello.mp3': value,
    'save/catalog.json': JSON.stringify({ version, parts: [{ path: part, sha: hash, bytes: value.length }] })
  }
  for (const n of [...both, ...Object.keys(other)]) {
    const target = file(dir + '/' + n)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, other[n] ?? value)
  }
  return { both, value }
}
try {
  const a = sample('before', 'opening')
  const b = sample('after', 'second')
  const to = (dir) => changeover(file('before'), file('after'), file(dir))
  const { prepare, live } = to('release')
  assert.equal(prepare.added, 7)
  assert.equal(live.added, 7)
  for (const [step, main] of [
    ['prepare', 'before'],
    ['live', 'after']
  ]) {
    const output = (name) => fs.readFileSync(file('release/' + step + '/' + name), 'utf8')
    for (const group of [a, b]) for (const key of group.both) assert.equal(output(key), group.value)
    for (const visible of ['_headers', 'index.html', 'version.json', 'save/catalog.json', 'assets/sounds/lines/hello.mp3'])
      assert.equal(output(visible), fs.readFileSync(file(main + '/' + visible), 'utf8'))
  }
  const c = sample('legacy', 'plain', true)
  changeover(file('legacy'), file('after'), file('upgrade'))
  for (const step of ['prepare', 'live']) {
    for (const group of [b, c])
      for (const key of group.both) {
        assert.equal(fs.readFileSync(file('upgrade/' + step + '/' + key), 'utf8'), group.value)
      }
  }
  const target = file('legacy/assets/light/home.' + 'f'.repeat(14) + '.webp')
  fs.writeFileSync(target, 'bad light map')
  assert.throws(() => changeover(file('legacy'), file('after'), file('corrupt')), /immutable asset/)
  assert.throws(() => to('before/target'), /separate folders/)
  assert.throws(() => to('release'), /EEXIST/)
  fs.writeFileSync(file('after/private.txt'), 'invalid')
  assert.throws(() => to('discard'), /Unexpected public file/)
  fs.unlinkSync(file('after/private.txt'))
  const changed = file('before/' + a.both[0])
  fs.appendFileSync(changed, 'x')
  assert.throws(() => to('damaged'), /immutable asset/)
  assert(!fs.existsSync(file('damaged')))
  console.log('Release overlap: previous and new tabs, two ZIP catalogs, isolation and content hashes')
} finally {
  fs.rmSync(base, { force: true, recursive: true })
}
