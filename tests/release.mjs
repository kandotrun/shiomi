// Exercise the same release assets as a player, with the production policy.
// Run after npm run build. RELEASE_URL tests the real site or an extracted ZIP.
import { chromium } from 'playwright'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { once } from 'node:events'
import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
const sha = (b) => createHash('sha256').update(b).digest('hex')
const root = path.resolve('dist')
let server
const mime = {
  html: 'text/html; charset=utf-8',
  js: 'application/javascript',
  css: 'text/css',
  webp: 'image/webp',
  jpg: 'image/jpeg',
  json: 'application/json',
  woff2: 'font/woff2',
  mp3: 'audio/mpeg',
  svg: 'image/svg+xml',
  part: 'application/octet-stream',
  txt: 'text/plain'
}
async function local() {
  const headers = fs
    .readFileSync(root + '/_headers', 'utf8')
    .split('\n/')[0]
    .split('\n')
    .slice(1)
    .map((x) => x.trim().split(/: (.*)/))
  server = http.createServer((req, res) => {
    let key = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    if (key.endsWith('/')) key += 'index.html'
    const target = path.resolve(root, '.' + key)
    if (!target.startsWith(root + '/') || !fs.existsSync(target) || !fs.statSync(target).isFile()) {
      res.writeHead(404)
      res.end()
      return
    }
    for (const [k, v] of headers) res.setHeader(k, v)
    res.setHeader('Content-Type', mime[key.split('.').pop()] ?? 'application/octet-stream')
    fs.createReadStream(target).pipe(res)
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  return 'http://127.0.0.1:' + server.address().port + '/'
}
const url = process.env.RELEASE_URL || (await local())
const file = url.startsWith('file:')
const mobile = {
  viewport: { width: 414, height: 896 },
  isMobile: true,
  hasTouch: true,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile Safari/604.1'
}
const args = ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader']
const app = await chromium.launch(
  process.env.GAME_CHROME
    ? { executablePath: process.env.GAME_CHROME, args: ['--no-first-run', '--no-default-browser-check'] }
    : { args }
)
const prefix = process.env.REPORT || 'staged'
const dir = '.work/screens'
fs.mkdirSync(dir, { recursive: true })
let issues = []
const log = (...a) => console.log(...a)
try {
  if (!file) {
    const m = await app.newPage(mobile)
    const req = []
    m.on('request', (r) => req.push(r.url().slice(-49)))
    await m.goto(url)
    assert((await m.locator('body').innerText()).includes('この先は、パソコンで。'))
    assert(!req.some((x) => x.includes('/bin/line.') || x.includes('/bin/start.')))
    await m.close()
    log('PC gate', req.length)
  }
  const p = await app.newPage({ viewport: { width: 1024, height: 576 }, locale: 'ja-JP', acceptDownloads: true })
  p.setDefaultTimeout(100000)
  p.on('pageerror', (err) => {
    issues.push(err.message.slice(0, 200))
    console.log('pageerror', issues.at(-1))
  })
  p.on('console', (m) => {
    if (m.type() === 'error' && process.env.WITHOUT_PACKS && packet(m.location().url)) return
    if (m.type() === 'error') {
      issues.push(m.text().slice(0, 205))
      console.log('console', issues.at(-1))
    }
  })
  p.on('response', (r) => {
    if (r.status() >= 400) {
      issues.push(r.status() + ' ' + r.url().slice(-85))
      console.log(issues.at(-1))
    }
  })
  let w = 0,
    seen = 0
  p.on('worker', () => w++)
  const started = []
  const packet = (s) => s.includes('/bin/start.') && s.endsWith('.part')
  p.on('request', (r) => {
    seen++
    if (r.url().startsWith('http')) started.push(r.url())
  })
  if (process.env.WITHOUT_PACKS) {
    await p.route(/\/bin\/start\..*?\.part$/, (req) => req.abort('failed'))
  }
  const click = async (id) => {
    log('press', id)
    await p
      .locator('[data-do="' + id + '"]')
      .first()
      .click({ timeout: 45000 })
  }
  const boot = Date.now()
  await p.goto(url, { waitUntil: 'domcontentloaded' })
  await p.locator('[data-do="new"]').waitFor()
  await p.waitForFunction(() => document.getElementById('loading').hidden)
  const version = await p.getAttribute('meta[name=shiomi-build]', 'content')
  log('booted', version, Date.now() - boot + 'ms', w, 'workers', seen, 'requests')
  const groups = started.filter(packet).length
  const tiles = started.filter((v) => /\/assets\/(prints|relief|surfaces)\/\d+\.webp/.test(v)).length
  log('boot transfer', started.length, 'http,', groups, 'groups,', tiles, 'individual plates')
  if (file) assert.equal(started.length, 0)
  else {
    assert.equal(groups, 4)
    if (process.env.WITHOUT_PACKS) assert(tiles > 140)
    else assert.equal(tiles, 0)
  }
  assert(!(await p.evaluate(() => window.game)))
  await p.screenshot({ path: dir + '/' + prefix + '-title.jpg', quality: 93 })
  if (!file && process.env.SAVE_ZIP) {
    await click('more')
    await click('download')
    let grab = p.waitForEvent('download', { timeout: 220000 })
    await click('getGame')
    const d = await grab
    const out = '.work/' + prefix + '-saved.zip'
    await d.saveAs(out)
    const source = 'releases/' + d.suggestedFilename()
    assert.equal(sha(fs.readFileSync(out)), sha(fs.readFileSync(source)))
    log('zip', d.suggestedFilename(), fs.statSync(out).size, 'digest verified')
    await click('back')
    await click('back')
  }
  if (process.env.LOAD_LAST) {
    const data = fs.readFileSync(process.env.LOAD_LAST, 'utf8')
    await p.evaluate((x) => localStorage.setItem('shiomi:deep:v4:auto', x), data)
    await p.reload()
    await click('continue')
    await p.waitForTimeout(5400)
    log('resumed', (await p.locator('body').innerText()).slice(-131))
    await p.screenshot({ path: dir + '/' + prefix + '-return.jpg', quality: 92 })
  } else {
    await click('new')
    await click('begin')
    await p.waitForFunction(() => !document.getElementById('cinema').hidden)
    await p.waitForTimeout(2700)
    await p.screenshot({ path: dir + '/' + prefix + '-film.jpg', quality: 92 })
    log('opening', await p.evaluate(() => Object.keys(localStorage).filter((t) => t.includes('shiomi:deep'))))
  }
  assert.deepEqual(issues, [])
  log('ok', seen, 'requests', w, 'workers')
} finally {
  await app.close()
  server?.close()
}
