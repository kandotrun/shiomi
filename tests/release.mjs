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
  if (process.env.CHECK_LOOK === 'hover')
    await p.addInitScript(() => {
      HTMLCanvasElement.prototype.requestPointerLock = () =>
        Promise.reject(new DOMException('Not allowed', 'NotAllowedError'))
    })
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
    if (process.env.CHECK_LOOK) {
      const fallback = process.env.CHECK_LOOK === 'hover'
      const locked = () => p.evaluate(() => document.pointerLockElement?.id ?? '')
      const sample = () =>
        p.evaluate(() => {
          window.dispatchEvent(new Event('pagehide'))
          return JSON.parse(JSON.parse(localStorage.getItem('shiomi:deep:v4:auto')).payload).player
        })
      const check = async (factor) => {
        const a = await sample()
        await p.evaluate(() => {
          window.mouseSamples = []
        })
        // Browser input only. No button is down during either turn.
        await p.mouse.move(476, 266, { steps: 6 })
        await p.waitForTimeout(178)
        const from = await sample()
        await p.evaluate(() => {
          window.mouseSamples = []
        })
        await p.mouse.move(578, 310, { steps: 6 })
        await p.waitForTimeout(245)
        const b = await sample()
        const entries = await p.evaluate(() => window.mouseSamples)
        assert(entries.length && entries.every((v) => !v[2]))
        const dx = entries.reduce((n, v) => n + v[0], 0)
        const dy = entries.reduce((n, v) => n + v[1], 0)
        log('mouse', await locked(), factor, dx, dy, b.yaw - from.yaw, b.pitch - from.pitch)
        assert(Math.abs(dx) > 65 && Math.abs(dy) > 20)
        assert(Math.abs(b.yaw - from.yaw + dx * 0.00251 * factor) < 0.004)
        assert(Math.abs(b.pitch - from.pitch + dy * 0.00251 * factor) < 0.004)
        assert.equal(a.x, b.x)
        assert.equal(a.z, b.z)
      }
      assert.equal(await locked(), fallback ? '' : 'world')
      await p.evaluate(() => {
        window.mouseSamples = []
        document.addEventListener('mousemove', (e) => window.mouseSamples.push([e.movementX, e.movementY, e.buttons]))
      })
      await check(1)
      // Externally losing capture is how the browser delivers Escape.
      if (fallback) await p.keyboard.press('KeyP')
      else await p.evaluate(() => document.exitPointerLock())
      await p.waitForFunction(() => !document.pointerLockElement)
      await click('prefs')
      assert.equal(await p.locator('#gain').inputValue(), '1')
      await p.waitForTimeout(610)
      await p.screenshot({ path: dir + '/' + prefix + '-sensitivity.jpg', quality: 95 })
      const initial = await sample()
      await p.mouse.move(912, 116, { steps: 3 })
      assert.equal((await sample()).yaw, initial.yaw)
      await p.locator('#gain').focus()
      await p.keyboard.press('Home')
      assert.equal(await p.locator('#gain').inputValue(), '0.1')
      await p.keyboard.press('End')
      assert.equal(await p.locator('#gain').inputValue(), '3')
      await p.locator('#gain').evaluate((el) => {
        el.value = '0.5'
        el.dispatchEvent(new Event('input', { bubbles: true }))
      })
      assert.equal(await p.locator('[data-val="look"]').innerText(), '50%')
      await click('back')
      await click('resume')
      await p.waitForTimeout(423)
      assert.equal(await locked(), fallback ? '' : 'world')
      await check(0.5)
      await p.keyboard.press('KeyN')
      await p.waitForFunction(() => !document.pointerLockElement)
      await p.keyboard.press('KeyN')
      await p.waitForTimeout(389)
      assert.equal(await locked(), fallback ? '' : 'world')
      const prefs = () => p.evaluate(() => JSON.parse(localStorage.getItem('shiomi:deep:v4:options')).look)
      await p.keyboard.press('Period')
      assert.equal(await prefs(), 0.55)
      await p.keyboard.press('Comma')
      assert.equal(await prefs(), 0.5)
      await p.reload()
      await click('prefs')
      assert.equal(await p.locator('#gain').inputValue(), '0.5')
      await click('back')
      await click('continue')
      await p.waitForTimeout(3894)
      await p.keyboard.press('Digit0')
      assert.equal(await prefs(), 1)
      log('mouse verification ok', fallback ? 'unlocked' : 'captured')
    }
    if (process.env.WALK_BOOTH) {
      // This path uses the visible E prompt, keyboard controls and the
      // same persisted record that a player can import. No debug camera.
      const auto = async () => JSON.parse(await p.evaluate(() => localStorage.getItem('shiomi:deep:v4:auto')))
      let state = JSON.parse((await auto()).payload)
      assert(state.flags.near572)
      const snap = async (n) => p.screenshot({ path: dir + '/' + prefix + '-' + n + '.jpg', quality: 94 })
      const yawTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
      const target = (x, y, z) => {
        const a = state.player,
          dx = x - a.x,
          dz = z - a.z
        return [Math.atan2(-dx, -dz), Math.atan2(y - a.y, Math.hypot(dx, dz))]
      }
      const turn = async (from, to) => {
        assert.equal(await p.evaluate(() => document.pointerLockElement?.id), 'world')
        if (Math.abs(yawTo(from[0], to[0])) + Math.abs(to[1] - from[1]) < 0.006) return
        // Start each long turn at a known hardware position, reading back
        // the saved camera after recentring. No button is required.
        await p.mouse.move(512, 288, { steps: 5 })
        await p.waitForTimeout(295)
        await p.evaluate(() => window.dispatchEvent(new Event('pagehide')))
        const pos = JSON.parse((await auto()).payload).player
        const x = -yawTo(pos.yaw, to[0]) / 0.00251,
          y = -(to[1] - pos.pitch) / 0.00251
        await p.mouse.move(512 + x, 288 + y, { steps: Math.ceil(Math.hypot(x, y) / 104) || 1 })
        await p.waitForTimeout(365)
      }
      const aim = async (to) => turn([state.player.yaw, state.player.pitch], to)
      const walk = async (delay) => {
        await p.keyboard.down('KeyW')
        await p.waitForTimeout(delay)
        await p.keyboard.up('KeyW')
        await p.waitForTimeout(381)
      }
      const activate = async (label) => {
        const word = await p.locator('#prompt').innerText()
        log('looking', word)
        if (!word.includes(label)) await snap('miss')
        assert(word.includes(label), word + ' missing ' + label)
        await p.keyboard.press('KeyE')
      }
      const finish = async (id) => {
        await p.waitForFunction(
          (k) => JSON.parse(JSON.parse(localStorage.getItem('shiomi:deep:v4:auto')).payload).flags[k],
          id,
          { timeout: 43500 }
        )
        const save = await auto()
        state = JSON.parse(save.payload)
        log('cleared', id, ...['x', 'y', 'z', 'yaw', 'pitch'].map((k) => state.player[k].toFixed(3)))
        fs.writeFileSync('.work/' + prefix + '-' + id + '.json', JSON.stringify(save))
        await p.waitForTimeout(521)
      }
      if (!state.flags.visitor572) {
        await aim([1.511, -0.709])
        await walk(381)
        await activate('椅子')
        await finish('visitor572')
      }
      if (!state.flags.lip572) {
        await activate('赤い筒')
        await p.waitForTimeout(13830)
        await snap('gold')
        await click('forward')
        await finish('lip572')
      }
      if (!state.flags.five572) {
        await aim(target(-2.061, 0.91, 3.952))
        await activate('受話器')
        await finish('five572')
      }
      if (!state.flags.match572) {
        // Step clear of the chair first. Follow the centre aisle to the reels.
        await aim([0, -0.31])
        await walk(((state.player.z - 1.821) / 2.622) * 1000)
        await turn([0, -0.31], [Math.PI * 0.5, -0.337])
        await walk(((4.343 + state.player.x) / 2.622) * 1000)
        await turn([Math.PI * 0.5, -0.337], [2.012, -0.407])
        await activate('音の帯')
        await p.locator('.work-overdub').waitFor()
        await p.waitForTimeout(1424)
        assert(!(await p.locator('#action').evaluate((e) => e.classList.contains('blind'))))
        await p.keyboard.press('KeyL')
        await p.keyboard.press('Backspace')
        await p.locator('[data-command="submit"]').click()
        assert((await p.locator('#reply').innerText()).length > 0)
        for (const key of ['L', 'L', 'D', 'D', 'D', 'D', 'S']) {
          await p.keyboard.press('Key' + key)
          await p.waitForTimeout(421)
        }
        assert((await p.locator('#reply').innerText()).includes('ぺた'))
        await snap('match')
        await p.locator('[data-command="submit"]').click()
        await finish('match572')
      }
      if (!state.flags.pace572) {
        const initial = state.player
        const from = target(-0.911, 1.382, 1.839)
        await aim(from)
        const distance = Math.hypot(initial.x + 0.911, initial.z - 1.839)
        await walk((distance / 2.622) * 1000)
        await turn(from, [3.074, -0.276])
        await walk(196)
        await activate('新しいテープ')
        await p.waitForFunction(() => document.getElementById('trialInfo')?.innerText.includes('歩き出す'), undefined, {
          timeout: 43800
        })
        await walk(516)
        await p.keyboard.press('KeyQ')
        await p.waitForTimeout(3218)
        await snap('sole')
        await click('forward')
        await finish('pace572')
        assert(state.reply572.prints.length >= 1)
        log('user-made footsteps', state.reply572.prints.length, state.outcomes.pace572)
      }
    }
    if (process.env.WALK_GATE) {
      // A save on the last dry landing in the first published chapter 6 build.
      // Face the crane and back through the open studio door.
      const hold = async (key, ms) => {
        await p.keyboard.down(key)
        await p.waitForTimeout(ms)
        await p.keyboard.up(key)
      }
      await hold('KeyD', 1080)
      await p.waitForTimeout(305)
      await hold('KeyS', 2760)
      await p.waitForFunction(() => document.getElementById('trialInfo')?.innerText.includes('ひとり通したら'), undefined, {
        timeout: 32500
      })
      const expected = process.env.WALK_GATE
      if (expected === 'fatherHere572') {
        await p.waitForFunction(() => document.getElementById('trialInfo')?.innerText.includes('ひとり　'), undefined, {
          timeout: 17500
        })
        await p.waitForTimeout(456)
      }
      if (expected !== 'guestHere572') await p.keyboard.press('KeyQ')
      await p.waitForFunction(
        () => JSON.parse(JSON.parse(localStorage.getItem('shiomi:deep:v4:auto')).payload).flags.near572,
        undefined,
        { timeout: 57100 }
      )
      const record = await p.evaluate(() => JSON.parse(localStorage.getItem('shiomi:deep:v4:auto')))
      const state = JSON.parse(record.payload)
      assert(state.flags[expected])
      assert.equal(state.room, 'studio')
      assert.equal(state.link, null)
      log('live keyboard crossing', state.steps, expected)
      fs.writeFileSync('.work/' + prefix + '-booth.json', JSON.stringify(record))
      await p.waitForTimeout(823)
      await p.screenshot({ path: dir + '/' + prefix + '-booth.jpg', quality: 92 })
    }
  } else {
    await click('new')
    await click('begin')
    await p.waitForFunction(() => !document.getElementById('cinema').hidden)
    await p.waitForTimeout(2700)
    await p.screenshot({ path: dir + '/' + prefix + '-film.jpg', quality: 92 })
    if (process.env.WATCH_OPENING) {
      assert(!(await p.evaluate(() => document.pointerLockElement)))
      await p.waitForFunction(() => document.getElementById('cinema').hidden, undefined, { timeout: 156000 })
      await p.waitForTimeout(5630)
      log('after film', await p.evaluate(() => document.pointerLockElement?.id ?? 'free'))
      await p.screenshot({ path: dir + '/' + prefix + '-player.jpg', quality: 94 })
      const head = () =>
        p.evaluate(() => {
          window.dispatchEvent(new Event('pagehide'))
          return JSON.parse(JSON.parse(localStorage.getItem('shiomi:deep:v4:auto')).payload).player
        })
      const a = await head()
      await p.mouse.move(770, 230, { steps: 9 })
      await p.waitForTimeout(470)
      const b = await head()
      log('first turn', a.yaw, b.yaw, a.pitch, b.pitch)
      assert(Math.abs(b.yaw - a.yaw) > 0.1)
      await p.keyboard.press('KeyW')
      await p.waitForTimeout(381)
      assert.equal(await p.evaluate(() => document.pointerLockElement?.id), 'world')
    }
    log('opening', await p.evaluate(() => Object.keys(localStorage).filter((t) => t.includes('shiomi:deep'))))
  }
  assert.deepEqual(issues, [])
  log('ok', seen, 'requests', w, 'workers')
} finally {
  await app.close()
  server?.close()
}
