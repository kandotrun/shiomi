// Build both the PC version and an optional download from the same inputs.
// No dev server, inspection hooks, account information, voice sources or private
// authoring files are needed in either distribution.
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { build } from 'esbuild'
import { sheets } from './initial.mjs'
import { trailerFiles } from './trailer.mjs'
import { zipSync } from 'fflate'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const { readFileSync: read } = fs
const root = 'dist'
const pack = !process.argv.includes('--web-only')
const pages = new Map(),
  local = new Map()
const digest = (data) => createHash('sha256').update(data).digest('hex')
const put = (where, key, bytes) => {
  if (where.has(key)) throw Error('duplicate path ' + key)
  where.set(key, Buffer.from(bytes))
}
const emit = (name, data) => put(pages, name, data)
const both = (key, data) => {
  emit(key, data)
  put(local, key, data)
}
const leaf = (id, ext, data) => {
  const key = id + '.' + digest(data).slice(0, 14) + '.' + ext
  both(key, data)
  return key
}
const common = {
  bundle: true,
  write: false,
  legalComments: 'inline',
  charset: 'utf8',
  minify: true,
  target: ['es2022', 'safari17'],
  logLevel: 'error'
}
const bundle = async (file, extra = {}, format = 'iife') =>
  (await build({ ...common, format, entryPoints: [file], define: { __TEST__: 'false', __CAST__: 'true', ...extra } }))
    .outputFiles[0].contents
const voicePack = {},
  lighting = Object.create(null),
  images = {}
const take = (key) => fs.readFileSync(key)
for (const rel of fs.readdirSync('assets', { recursive: true }).sort()) {
  const name = 'assets/' + rel
  const stat = fs.lstatSync(name)
  if (stat.isDirectory()) continue
  assert(
    stat.isFile() &&
      /^(?:fonts\/(?:NOTICE\.txt|[A-Za-z]+\.woff2)|(?:images|light|materials|prints|surfaces|relief)\/[a-zA-Z0-9_-]+\.(?:webp|jpg)|sounds\/(?:lines\/)?[a-zA-Z0-9_-]+\.mp3)$/.test(
        rel
      ),
    'unexpected asset ' + rel
  )
  const bytes = take(name)
  if (rel.startsWith('sounds/')) {
    emit(name, bytes)
    if (pack) voicePack[rel.slice(7, -4)] = bytes.toString('base64')
  } else if (rel.endsWith('.webp')) {
    const key = rel.slice(0, -5)
    if (rel.startsWith('light/')) lighting[key] = key + '.' + digest(bytes).slice(0, 14)
    emit('assets/' + (lighting[key] ?? key) + '.webp', bytes)
    if (pack) {
      const group = rel.split('/')[0]
      ;(images[group] ??= {})[key] = bytes.toString('base64')
    }
  } else both(name, bytes)
}
for (const file of ['assets/fonts/NOTICE.txt', 'assets/images/cover.jpg', 'assets/sounds/lines/knock.mp3'])
  assert(pages.has(file), 'missing ' + file)
const artwork = JSON.parse(read('art/sources.json', 'utf8'))
const foley = JSON.parse(read('art/foley.json', 'utf8'))
const credits = [
  '水底の声　THE LINE BELOW',
  '',
  '音声合成　ElevenLabs　Eleven v4',
  '高瀬 澪　もりおき',
  '高瀬 修一　Ishibashi',
  '六歳の澪　Yui',
  '',
  '家族写真など一部の素材に生成AIを使いました。',
  '',
  '足音と水音（原音を編集して使用）',
  ...foley.map((v) => v.artist + '　' + v.name + '　' + v.license + '　' + v.source),
  '',
  '使用した質感素材',
  ...artwork.map((v) => v.name + '　' + v.license + '　' + v.source),
  '',
  'フォントの利用条件は assets/fonts/NOTICE.txt をご覧ください。',
  'ヒラギノは搭載されている端末でのみ使えます。',
  ''
].join('\n')
both('credits.txt', credits)
both('boat.svg', take('boat.svg'))
let html = read('index.html', 'utf8')
const css = []
html = html.replace(/<link rel="stylesheet" href="(src\/interface\/[a-z-]+\.css)">\s*/g, (_, file) => {
  css.push(read(file, 'utf8'))
  return ''
})
assert(css.length >= 5)
const styles = (await build({ ...common, stdin: { contents: css.join('\n'), loader: 'css' }, external: ['*'] }))
  .outputFiles[0].contents
const style = leaf('ui/pc/line', 'css', styles)
const forge = leaf('bin/room', 'js', await bundle('src/graphics/forge.ts', {}, 'esm'))
const game = leaf(
  'bin/line',
  'js',
  await bundle('src/main.js', { __FORGE_FILE__: JSON.stringify('./' + forge), __LIGHT_KEYS__: JSON.stringify(lighting) })
)
const version = 'tide-' + digest(pages.get(game)).slice(0, 10)
const boot = html.match(/<script>\n([^]*?)<\/script>/)?.[1]
assert(boot?.includes("'.game.js'"), 'missing boot script')
const initial = sheets(pages, emit, lighting)
const early = Buffer.from(await bundle('src/core/sheetBoot.ts', { __START_PICTURES__: JSON.stringify(initial) })).toString()
const start = leaf(
  'bin/connect',
  'js',
  boot
    .replace("script.type='module';", '')
    .replace("'.game.js'", JSON.stringify('./' + game))
    .replace('let script=', () => early + '\nlet script=')
)
html = html
  .replace(/<script>\n[^]*?<\/script>/, '<script src="' + start + '"></script>')
  .replace(
    '</head>',
    '<meta name="shiomi-build" content="' + version + '">\n<link rel="stylesheet" href="' + style + '">\n</head>'
  )
// The guard also covers the first, hashed script. Pin it by CSP hash and
// keep the offline HTML independent of connectivity and backoff timers.
const guard = Buffer.from(await bundle('src/core/reconnect.ts')).toString('utf8')
assert(!/<\/script/i.test(guard))
emit(
  'index.html',
  html.replace('<meta charset="utf-8">', (match) => match + '<script>' + guard + '</script>')
)
emit('version.json', JSON.stringify({ version }))
// The trailer belongs to the site only. Leave offline saves and the game ZIP alone.
for (const [name, data] of trailerFiles('.')) emit('trailer/' + name, data)
const shortDir = process.env.SHIOMI_SHORT || 'short'
const legacy = ['index.html', 'depths.webp', 'patina.webp', 'prints.webp', 'submerged.webp', 'shiomi-offline.zip']
const hasShort = legacy.every((n) => fs.existsSync(path.join(shortDir, n)))
if (!hasShort && process.argv.includes('--required-short')) throw Error('Missing old edition')
const scriptHashes = []
if (hasShort) {
  for (const file of legacy) {
    const buf = read(path.join(shortDir, file))
    if (file === 'index.html') {
      for (const [, script] of buf.toString().matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g)) {
        if (script) scriptHashes.push("'sha256-" + createHash('sha256').update(script).digest('base64') + "'")
      }
    } else emit(file, buf)
    if (!file.endsWith('.zip')) emit('short/' + file, buf)
  }
  assert(scriptHashes.length > 0)
}
scriptHashes.push("'sha256-" + createHash('sha256').update(guard).digest('base64') + "'")
if (pack) {
  const audio = Buffer.from('globalThis.__shiomiAudio=' + JSON.stringify(voicePack) + ';\n')
  put(local, 'audio.js', audio)
  const chunks = ['audio.js']
  for (const [group, data] of Object.entries(images)) {
    const file = 'art-' + group + '.js'
    chunks.push(file)
    put(local, file, 'Object.assign(globalThis.__shiomiWebp??={},' + JSON.stringify(data) + ');\n')
  }
  const packedCss = Buffer.from(styles)
    .toString()
    .replace(/\.\.\/\.\.\/(assets\/[\w./-]+\.(webp|woff2))/g, (_, file, ext) => {
      return 'data:' + (ext === 'woff2' ? 'font/woff2' : 'image/webp') + ';base64,' + pages.get(file).toString('base64')
    })
  local.set(style, Buffer.from(packedCss))
  put(
    local,
    'index.html',
    html.replace(
      '<script src="' + start + '">',
      chunks.map((n) => '<script src="' + n + '"></script>\n').join('') + '<script src="' + start + '">'
    )
  )
  // Slice on ZIP member boundaries. Unchanged groups can be shared across
  // releases without re-uploading the whole game when a line changes.
  const members = Object.fromEntries(
    [...local]
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([n, b]) => ['shiomi/' + n, [b, { level: n.endsWith('.js') ? 4 : 0, mtime: new Date(2000, 0, 1, 0, 0, 0) }]])
  )
  const zip = Buffer.from(zipSync(members))
  fs.mkdirSync('releases', { recursive: true })
  fs.writeFileSync('releases/shiomi-' + version + '.zip', zip)
  const parts = []
  let startAt = 0
  const split = (stop) => {
    while (startAt < stop) {
      const end = Math.min(stop, startAt + 4 * 1024 * 1024)
      const b = zip.subarray(startAt, end)
      const sha = digest(b),
        key = 'save/' + sha + '.part'
      if (!pages.has(key)) emit(key, b)
      parts.push({ path: key, bytes: b.length, sha })
      startAt = end
    }
  }
  let at = 0
  while (zip.readUInt32LE(at) === 0x04034b50) {
    const len = zip.readUInt16LE(at + 26)
    const file = zip.toString('utf8', at + 30, at + 30 + len)
    const next = at + 30 + len + zip.readUInt16LE(at + 28) + zip.readUInt32LE(at + 18)
    if (next - startAt > 4 * 1024 * 1024) split(at)
    if (file.endsWith('/audio.js') || file.includes('/art-')) split(next)
    at = next
  }
  assert.equal(zip.readUInt32LE(at), 0x02014b50)
  split(at)
  split(zip.length)
  emit('save/catalog.json', JSON.stringify({ version, parts }))
  console.log('offline', zip.length, 'bytes', parts.length, 'parts')
}
const policy = [
  "default-src 'none'",
  "script-src 'self' " + scriptHashes.join(' '),
  "style-src 'self' 'unsafe-inline'",
  "worker-src 'self'",
  "connect-src 'self'",
  "font-src 'self'",
  "img-src 'self' blob: data:",
  "media-src 'self' blob:",
  "base-uri 'none'",
  "frame-ancestors 'self'",
  "form-action 'none'"
].join('; ')
emit(
  '_headers',
  [
    '/*',
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: no-referrer',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()',
    '  Content-Security-Policy: ' + policy,
    '  Cache-Control: no-cache, no-transform',
    '/bin/*',
    '  ! Cache-Control',
    '  Cache-Control: public, max-age=31536000, immutable, no-transform',
    '/ui/pc/*',
    '  ! Cache-Control',
    '  Cache-Control: public, max-age=31536000, immutable, no-transform',
    '/shiomi-offline.zip',
    '  Content-Disposition: attachment; filename="shiomi-offline.zip"',
    ''
  ].join('\n')
)
fs.rmSync(root, { recursive: true, force: true })
for (const [n, b] of pages) {
  assert(b.byteLength && b.byteLength < 25 * 1024 * 1024, n)
  fs.mkdirSync(path.dirname(path.join(root, n)), { recursive: true })
  fs.writeFileSync(path.join(root, n), b)
}
console.log(version, game, forge, pages.size, 'files', hasShort ? 'with original short' : 'without optional short')
