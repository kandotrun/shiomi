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
const injected = new Set()
const simulation = process.env.COLD_EDGE
const interrupted = simulation === 'deploy'
const partsFailed = new Set()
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
    if (
      m.type() === 'error' &&
      simulation &&
      (injected.has(m.location().url) || [...injected].some((k) => m.text().includes(k)))
    )
      return
    if (m.type() === 'error') {
      issues.push(m.text().slice(0, 205))
      console.log('console', issues.at(-1))
    }
  })
  p.on('response', (r) => {
    if (simulation && r.status() === 404 && injected.has(r.url())) return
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
  if (simulation) {
    const failOnce = async (route) => {
      const url = route.request().url()
      if (injected.has(url)) return route.continue()
      injected.add(url)
      return route.fulfill({ status: 404, body: 'cold', contentType: 'text/plain' })
    }
    await p.route(process.env.WITHOUT_PACKS ? /\/assets\/light\/home\.[a-f0-9]{14}\.webp$/ : /\/bin\/start\..*?\.part$/, failOnce)
    if (interrupted) {
      await p.route(/\/(?:bin\/(?:line|connect)\.[\da-f]+\.js|ui\/pc\/line\.[\da-f]+\.css)$/, failOnce)
      await p.route(/\/save\/(?:catalog\.json|[0-9a-f]{64}\.part)$/, async (route) => {
        const target = route.request().url()
        if (target.endsWith('.part') && partsFailed.size >= 2) return route.continue()
        if (target.endsWith('.part')) partsFailed.add(target)
        return failOnce(route)
      })
    }
  }
  const click = async (id) => {
    log('press', id)
    await p
      .locator('[data-do="' + id + '"]')
      .first()
      .click({ timeout: 45000 })
  }
  if (process.env.CHECK_TREADS) {
    await p.addInitScript(() => {
      window.contactLog = []
      const start = AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start = function (...args) {
        const b = this.buffer
        if (b && Math.abs(b.duration - 28) < 0.087 && b.numberOfChannels === 1 && args.length === 3) {
          const t = this.context.currentTime
          window.contactLog.push([t, args[1], args[2], this.playbackRate.value])
        }
        return start.apply(this, args)
      }
    })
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
    assert.equal(groups, process.env.WITHOUT_PACKS || simulation ? 8 : 4)
    if (simulation) {
      log('simulated 404s recovered', injected.size)
      assert.equal(injected.size, (process.env.WITHOUT_PACKS ? 1 : 4) + (interrupted ? 3 : 0))
      if (interrupted) {
        assert.equal(started.filter((s) => s.includes('?retry=1')).length, 3)
        assert(
          await p.evaluate(() =>
            Array.from(document.styleSheets).some((s) => s.href?.includes('line.') && s.cssRules.length > 100)
          )
        )
      }
    }
    if (process.env.WITHOUT_PACKS) {
      assert(tiles > 140)
      const lights = started.filter((v) => v.includes('/assets/light/'))
      assert(lights.some((v) => /\/home\.[a-f0-9]{14}\.webp$/.test(v)))
      assert(lights.every((v) => /\.[a-f0-9]{14}\.webp$/.test(new URL(v).pathname)))
      if (simulation) {
        const home = lights.find((v) => v.includes('/home.'))
        assert(lights.includes(home + '?retry=710'))
      }
    } else assert.equal(tiles, 0)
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
    if (interrupted) {
      assert.equal(partsFailed.size, 2)
      assert.equal(started.filter((v) => v.endsWith('/save/catalog.json')).length, 2)
      for (const key of partsFailed) assert.equal(started.filter((v) => v === key).length, 2)
      log('catalog and two interrupted ZIP parts recovered')
    }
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
    if (process.env.CHECK_TREADS) {
      // Walk from an actual save, then back up. Read WebAudio starts without
      // replacing the decoded buffer, the player or the game's sound graph.
      for (const key of ['KeyW', 'KeyS']) {
        await p.keyboard.down(key)
        await p.waitForTimeout(971)
        await p.keyboard.up(key)
      }
      const contacts = await p.evaluate(() => window.contactLog)
      assert.ok(contacts.length >= 2, 'Too few recorded footfalls ' + contacts.length)
      const offsets = contacts.map(([, offset]) => offset)
      assert.ok(new Set(offsets).size > 1, 'Repeated the same sample')
      for (const [, offset, seconds, rate] of contacts) {
        assert.ok(offset >= 0 && offset < 28 && Number.isInteger(offset * 2))
        assert.ok(seconds > 0.44 && seconds < 0.5 && rate > 0.87 && rate < 1.13)
      }
      log('sampled steps', offsets.join(' '))
    }
    if (process.env.WALK_BOOTH || process.env.WALK_TOWER || process.env.WALK_STUDIO || process.env.WALK_BREAKFAST) {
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
      const finish = async (id, timeout = 43500) => {
        await p.waitForFunction(
          (k) => JSON.parse(JSON.parse(localStorage.getItem('shiomi:deep:v4:auto')).payload).flags[k],
          id,
          { timeout }
        )
        const save = await auto()
        state = JSON.parse(save.payload)
        log('cleared', id, ...['x', 'y', 'z', 'yaw', 'pitch'].map((k) => state.player[k].toFixed(3)))
        fs.writeFileSync('.work/' + prefix + '-' + id + '.json', JSON.stringify(save))
        await p.waitForTimeout(521)
      }
      const breakfast = async () => {
        assert(state.flags.reach57 && !state.flags.morning58)
        await aim(target(-0.43, -1.078, 67.263))
        await activate('左手で')
        await finish('morning58', 57500)
        assert.equal(state.room, 'table58')
        // A HUD can be fully operational while the world under it stays black.
        // Sample the composited image, away from captions and the reticle.
        const frame = await p.screenshot({ path: dir + '/' + prefix + '-breakfast.jpg', quality: 95 })
        const visible = await p.evaluate(async (encoded) => {
          const bytes = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0))
          const image = await createImageBitmap(new Blob([bytes], { type: 'image/jpeg' }))
          const c = document.createElement('canvas')
          c.width = 64
          c.height = 36
          const ctx = c.getContext('2d')
          ctx.drawImage(image, 0, 0, c.width, c.height)
          image.close()
          const { data } = ctx.getImageData(6, 6, 20, 22)
          let count = 0
          for (let i = 0; i < data.length; i += 4) if (data[i] + data[i + 1] + data[i + 2] > 67) count++
          return count
        }, frame.toString('base64'))
        log('lit breakfast samples', visible, '/ 440')
        assert(visible > 44, 'Kitchen still dark after the breakfast slate')
      }
      if (process.env.WALK_BREAKFAST) {
        await breakfast()
      } else if (process.env.WALK_STUDIO) {
        const look = async () => {
          await p.evaluate(() => window.dispatchEvent(new Event('pagehide')))
          state = JSON.parse((await auto()).payload)
          const { x, z } = state.player
          log('position', state.room, x.toFixed(2), z.toFixed(2))
        }
        const face = async (x, y, z) => {
          await look()
          await aim(target(x, y, z))
        }
        const pass = async (axis, edge, sign = 1, key = 'KeyW') => {
          await p.keyboard.down(key)
          try {
            await p.waitForFunction(
              ([axis, edge, sign]) => {
                window.dispatchEvent(new Event('pagehide'))
                const s = JSON.parse(JSON.parse(localStorage.getItem('shiomi:deep:v4:auto')).payload)
                return (s.player[axis] - edge) * sign >= 0
              },
              [axis, edge, sign],
              { timeout: 9500, polling: 89 }
            )
          } finally {
            await p.keyboard.up(key)
          }
          await p.waitForTimeout(454)
          await look()
        }
        const dismiss = async () => {
          await p.locator('[data-do="forward"]').first().waitFor({ timeout: 31000 })
          await p.waitForTimeout(841)
          await p.keyboard.press('KeyE')
        }
        assert(state.flags.booth55)
        if (!state.flags.entered56) {
          await face(0.019, -0.532, 46.114)
          await activate('肩で押す')
          await finish('entered56')
        }
        if (!state.flags.mail56) {
          await face(-0.461, 1.474, 5.371)
          await pass('z', 3.13)
          await face(-3.446, 1.528, 3.377)
          await pass('x', -2.122, -1)
          await face(-3.446, 1.528, 3.377)
          await snap('booth')
          await activate('十二通')
          await dismiss()
          await finish('mail56')
        }
        if (!state.flags.check56) {
          await face(-0.442, 1.266, 3.382)
          await pass('x', -0.786)
          await face(-0.585, 1.194, 5.478)
          await pass('z', 4.124)
          await face(-0.585, 1.148, 5.478)
          await activate('当直の机')
          await finish('check56')
        }
        if (!state.flags.faders56) {
          await face(-0.584, 1.135, 5.487)
          await activate('手動に')
          await p.locator('[data-command="route"]').first().waitFor({ timeout: 14500 })
          await snap('desk56')
          for (const [idx, k] of [
            [3, 1],
            [2, 0],
            [0, 2],
            [1, 2]
          ]) {
            await p.locator('[data-command="route"][data-index="' + idx + '"][data-arg="' + k + '"]').click()
            await p.waitForTimeout(632)
          }
          await p.locator('[data-command="submit"]').click()
          await dismiss()
          await finish('faders56')
        }
        if (!state.flags.sworn56) {
          await face(-1.737, 1.143, 5.388)
          await walk(486)
          await face(-1.741, 0.949, 5.341)
          await activate('放送の鍵')
          const opt = p.getByText(process.env.SECOND_TURN ? '今井さん、私が押さえてます' : '私から言います', {
            exact: true
          })
          await opt.waitFor({ timeout: 35200 })
          await opt.click()
          await p.waitForTimeout(8799)
          await snap('sworn')
          await finish('sworn56', 129000)
        }
        assert(state.flags.public56 && !state.flags.live56 && state.items.some((i) => i.id === 'mic56'))
        if (!state.flags.answer56) {
          await face(3.128, 1.122, 2.414)
          if (state.player.z > 3.79) await pass('z', 3.761, -1)
          await face(3.079, 1.11, 2.966)
          if (state.player.x < 1.875) await pass('x', 1.875)
          await face(3.076, 1.011, 2.977)
          await activate('店からの電話')
          await finish('answer56', 76200)
        }
        assert(state.flags.secondLine56)
        if (process.env.WALK_REDIAL) {
          // Use the real mouse, Q and three accelerating jumps even on
          // the last bridge. The pursuer must not be disabled by a test.
          const deck = async (z) =>
            p.waitForFunction(
              (edge) => {
                window.dispatchEvent(new Event('pagehide'))
                const s = JSON.parse(JSON.parse(localStorage.getItem('shiomi:deep:v4:auto')).payload)
                const b = s.player
                return s.loss || (b.z >= edge && b.legs?.grounded && !b.legs.grip)
              },
              z,
              { polling: 'raf', timeout: 7400 }
            )
          const leap = async (edge, land, quick = false) => {
            await p.keyboard.down('ShiftLeft')
            await p.keyboard.down('KeyW')
            try {
              await deck(edge)
              await p.keyboard.down('Space')
              await deck(land)
            } finally {
              for (const key of ['Space', 'KeyW', 'ShiftLeft']) await p.keyboard.up(key)
            }
            await p.waitForTimeout(quick ? 238 : 422)
            await look()
            assert(state.player.z >= land && !state.loss)
          }
          const call = async () => {
            await p.keyboard.press('KeyQ')
            await p.waitForTimeout(746)
          }
          const falls = state.athletics?.fall || 0
          if (!state.flags.dialTone57) {
            await face(3.066, 1.023, 2.988)
            await activate('黙って')
            await finish('dialTone57', 76200)
          }
          if (!state.flags.morning58) {
            assert.equal(state.room, 'lastline')
            await snap('redial')
          }
          if (!state.flags.four57) {
            if (!state.link) await call()
            await face(0.014, 0.565, 12.639)
            await leap(7.984, 11.01)
            await face(-2.637, 0.744, 18.668)
            await leap(14.056, 16.709)
            await finish('four57')
          }
          if (!state.flags.zero57) {
            if (state.link) await call()
            await face(-5.596, 0.491, 24.688)
            await leap(20.138, 23.243)
            await face(-6.073, 0.614, 30.768)
            await leap(26.232, 28.297)
            await face(-6.014, 0.316, 33.036)
            await p.keyboard.down('KeyC')
            try {
              await pass('z', 31.873)
            } finally {
              await p.keyboard.up('KeyC')
            }
            await face(-2.961, 0.395, 37.33)
            await leap(32.899, 35.476)
            await finish('zero57')
          }
          if (!state.flags.drop57) {
            assert(!state.link)
            await snap('suit')
            await face(0.116, 0.455, 43.299)
            await call()
            await leap(38.818, 41.612, true)
            await face(2.674, 0.652, 49.272)
            await leap(44.886, 47.597, true)
            await face(2.446, 0.199, 56.012)
            await leap(51.118, 53.389, true)
            await call()
            await finish('drop57')
            assert(!state.link)
            await snap('fall')
          }
          if (!state.flags.reach57) {
            await face(0, -1.533, 63.612)
            await leap(58.484, 61.58)
            await face(-0.131, -1.168, 67.341)
            await pass('z', 65.288)
            await face(-0.426, -1.039, 67.258)
            await snap('kitchen')
            await activate('黒電話')
            await finish('reach57', 56700)
          }
          assert.equal(state.athletics?.fall || 0, falls)
          assert.equal(state.safe?.lastline, 5)
          log('home call, chase, white circle, last kitchen verified')
          if (process.env.WALK_END) {
            if (!state.flags.morning58) await breakfast()
            if (!state.flags.sameEyes58) {
              await face(1.873, 0.354, 2.438)
              await snap('bunny')
              await activate('片足')
              await finish('sameEyes58')
            }
            if (!state.flags.height58) {
              // Step around the chair by the phone before turning down the aisle.
              if (state.player.x < 1.72) {
                await face(2.537, 1.024, 2.897)
                await pass('x', 1.677)
              }
              await face(1.927, 1.271, 0.667)
              await pass('z', 1.36, -1)
              await face(-2.333, 1.384, state.player.z)
              await pass('x', -1.366, -1)
              await face(-2.925, 1.372, 2.321)
              await activate('背中')
              await dismiss()
              await finish('height58', 58700)
            }
            if (!state.flags.cup58) {
              await face(-1.469, 1.094, 3.889)
              await pass('z', 2.827)
              await face(-1.407, 0.985, 3.864)
              await activate('青い縞')
              await dismiss()
              await finish('cup58')
            }
            if (!state.flags.served58) {
              await face(-0.334, 0.966, 2.572)
              await pass('x', -0.812)
              await face(0.572, 0.849, 2.331)
              await activate('並べる')
              const opt = p.getByText(process.env.SECOND_TURN ? '右へ' : '左へ', { exact: true })
              await opt.waitFor({ timeout: 21300 })
              await opt.click()
              await p.waitForTimeout(5573)
              await snap('served')
              await finish('served58', 52110)
              assert.equal(!!state.flags.copied58, !!process.env.SECOND_TURN)
            }
            if (!state.flags.kitchenCall58) {
              await face(state.player.x, 1.173, 0.083)
              await pass('z', 1.277, -1)
              await face(2.237, 1.156, state.player.z)
              await pass('x', 1.79)
              await face(2.537, 1.266, 2.434)
              await activate('二人で')
              const opt = p.getByText(process.env.SECOND_TURN ? '「迎えに行く」' : '「直さんで」', { exact: true })
              await opt.waitFor({ timeout: 70200 })
              await opt.click()
              await p.waitForTimeout(process.env.SECOND_TURN ? 19400 : 21800)
              await snap('wave')
              await finish('kitchenCall58', 74100)
              assert.equal(!!state.flags.walkHome58, !!process.env.SECOND_TURN)
            }
            assert(state.flags.backDown58 && state.items.some((i) => i.id === 'blueCup58'))
            log('two heights, three places and both sides of the kitchen phone verified')
            if (process.env.WALK_SILL) {
              const cast = process.env.WALK_SILL
              if (!state.flags.finalWire58) {
                if (state.player.x > 0.81) {
                  await face(-1.661, 1.124, 0.987)
                  await pass('x', 0.376, -1)
                }
                await face(0.059, 1.153, 0.033)
                await activate('内鍵')
                await p.waitForFunction(() => !!localStorage.getItem('shiomi:deep:v4:threshold59'))
                await p.locator('#trialInfo').filter({ hasText: '鍵を持つ手' }).waitFor({ timeout: 42100 })
                await p.waitForTimeout(625)
                await p.keyboard.press('KeyE')
                assert((await p.locator('#trialInfo').innerText()).includes('鍵'))
                if (cast !== 'closed') {
                  await p.locator('#trialInfo').filter({ hasText: '左手' }).waitFor({ timeout: 32000 })
                  await p.waitForTimeout(1116)
                  await snap('key')
                  await p.locator('#trialInfo').filter({ hasText: '一人、入った' }).waitFor({ timeout: 28000 })
                  await p.waitForTimeout(328)
                  await snap('sill')
                  if (cast === 'both') {
                    await p.locator('#trialInfo').filter({ hasText: '二人。' }).waitFor({ timeout: 23000 })
                    await p.waitForTimeout(1711)
                    await snap('double')
                  }
                }
                if (cast !== 'both') await p.keyboard.press('KeyQ')
                if (cast !== 'closed' && cast !== 'both') {
                  await p.waitForTimeout(17080)
                  await snap('home')
                  await p.waitForTimeout(30156)
                  await snap('mouth')
                }
                await finish('finalWire58', 159900)
                const outcome = cast === 'both' ? 'both59' : cast === 'closed' ? 'locked59' : 'dad59'
                assert(state.flags[outcome] && !state.link, 'wrong outcome at the door')
                assert.equal(state.outcomes.homecoming59, outcome)
                await snap('shut')
                log('threshold, keyboard, exact outcome', outcome)
              }
              if (state.flags.dad59 && !state.flags.place59) {
                if (!state.flags.visitor59) {
                  await face(-0.327, 1.756, 0.935)
                  await activate('拭いて')
                  await finish('visitor59')
                }
                await face(0.99, 0.857, 2.267)
                await activate('お箸')
                const keep = cast === 'stay'
                const choice = p.getByText(keep ? 'お父さんを待つ' : '「行ってきます」', { exact: true })
                await choice.waitFor({ timeout: 78000 })
                await snap('decision')
                await choice.click()
                await finish('place59', 67200)
                assert.equal(!!state.flags.stayHome59, keep)
              }
              if ((state.flags.toTown59 || state.flags.locked59) && !state.flags.street59) {
                if (state.player.x < 1.612) {
                  await face(2.216, 1.034, 1.14)
                  await pass('x', 1.716)
                }
                if (state.player.z < 3.147) {
                  await face(1.944, 1.015, 4.029)
                  await pass('z', 3.121)
                }
                await face(2.662, 1.127, 3.829)
                await activate('朝の')
                await p.waitForTimeout(3673)
                await snap('again')
                await finish('street59')
              }
              log('porch decisions and arrival', cast)
              const shop = process.env.WALK_SHOP && (state.flags.toTown59 || state.flags.locked59)
              if (process.env.WALK_FINAL && (shop || state.flags.both59 || state.flags.stayHome59)) {
                const stay = state.flags.stayHome59,
                  id = shop ? (state.flags.toTown59 ? 'portion' : 'star') : stay ? 'candles' : 'filing'
                if (shop) {
                  const walkTo = async (z, ready = false) => {
                    await p.waitForFunction(
                      ([z, ready]) => {
                        window.dispatchEvent(new Event('pagehide'))
                        const s = JSON.parse(JSON.parse(localStorage.getItem('shiomi:deep:v4:auto')).payload)
                        const a = s.player
                        if (s.loss) throw Error('missed return jump at ' + a.z)
                        return a.z < z && (!ready || (a.legs?.grounded && !a.legs.grip))
                      },
                      [z, ready],
                      { polling: 'raf', timeout: 10012 }
                    )
                  }
                  if (!state.flags.morning61) await finish('morning61', 42000)
                  assert.equal(state.room, 'shop61')
                  if (!state.flags.liftTogether61) {
                    if (state.player.z > 20) {
                      await face(5.156, 1.064, 12.188)
                      await snap('roof')
                      await p.keyboard.down('ShiftLeft')
                      await p.keyboard.down('KeyW')
                      try {
                        await walkTo(22.398)
                        await p.keyboard.down('Space')
                        await walkTo(18.893, true)
                        await p.keyboard.up('Space')
                      } finally {
                        for (const k of ['KeyW', 'ShiftLeft', 'Space']) await p.keyboard.up(k)
                      }
                      await p.waitForTimeout(447)
                      await look()
                    }
                    if (state.player.z > 16.89) {
                      await face(5.097, 1.197, 10.313)
                      await p.keyboard.down('ShiftLeft')
                      await p.keyboard.down('KeyW')
                      try {
                        await p.keyboard.down('Space')
                        await walkTo(16.665, true)
                      } finally {
                        for (const k of ['KeyW', 'ShiftLeft', 'Space']) await p.keyboard.up(k)
                      }
                      await p.waitForTimeout(421)
                      await look()
                    }
                    if (state.player.z > 14) {
                      await face(5.091, 1.263, 10.19)
                      await p.keyboard.down('ShiftLeft')
                      await p.keyboard.down('KeyW')
                      try {
                        await walkTo(15.112)
                        await p.keyboard.down('Space')
                        await walkTo(11.97, true)
                      } finally {
                        for (const k of ['Space', 'KeyW', 'ShiftLeft']) await p.keyboard.up(k)
                      }
                      await p.waitForTimeout(492)
                      await look()
                    }
                    assert(state.player.z < 12.172 && state.player.z > 8.395 && !state.loss)
                    await face(0.124, 0.71, 9.644)
                    await pass('x', 1.293, -1)
                    await face(0.609, 0.149, 8.149)
                    await pass('z', 8.862, -1)
                    await face(0.665, 0.15, 8.193)
                    await activate('シャッター')
                    const info = p.locator('#trialInfo')
                    await info.filter({ hasText: '押し続け' }).waitFor({ timeout: 35600 })
                    await p.keyboard.down('KeyW')
                    await info.filter({ hasText: '離して' }).waitFor({ timeout: 9777 })
                    await snap('runner')
                    await p.keyboard.up('KeyW')
                    await info.filter({ hasText: '押し続け' }).waitFor({ timeout: 10825 })
                    if (id === 'star') await p.keyboard.press('KeyE')
                    else {
                      await p.keyboard.down('KeyW')
                      await p.waitForTimeout(3411)
                      await p.keyboard.up('KeyW')
                    }
                    await finish('liftTogether61', 39200)
                    assert(state.flags.raised61)
                    await snap('atShop')
                  }
                  if (!state.flags.ticket61) {
                    if (state.player.z > 3.6) {
                      await face(-0.822, 1.16, 2.526)
                      await pass('z', 3.176, -1)
                    }
                    await face(-1.676, 0.907, 1.524)
                    if (state.player.z > 2.376) await pass('z', 2.39, -1)
                    await face(-1.616, 0.894, 1.505)
                    await activate('半券')
                    await p.waitForTimeout(6237)
                    await snap('pay')
                    await finish('ticket61', 134000)
                    assert(state.flags.tapeDown61)
                  }
                  if (state.player.z < 5.244) {
                    await face(-1.399, 0.972, 6.641)
                    await pass('z', 5.408)
                  }
                  await face(-2.227, 0.653, 6.491)
                  await activate('冷たい瓶')
                  await p.waitForTimeout(5953)
                  await snap('orange')
                } else if (stay) {
                  if (!state.flags.soup60) {
                    await face(-2.521, 1.405, 1.564)
                    await pass('x', -0.982, -1)
                    await face(-1.373, 1.023, 4.146)
                    await pass('z', 2.938)
                    await face(-1.395, 0.991, 3.855)
                    await activate('温め直す')
                    await finish('soup60', 66600)
                  }
                  await face(2.437, 1.37, 3.221)
                  await pass('x', 0.435)
                  await face(1.619, 1.448, 3.471)
                  await activate('窓')
                } else {
                  if (!state.flags.ring60) {
                    await face(2.236, 1.197, 1.154)
                    await pass('x', 1.686)
                    await face(2.529, 1.266, 2.45)
                    await activate('呼び出し')
                    const choice = p.getByText(process.env.SILENT60 ? '息を止める' : '小さな声で「お母さん」と呼ぶ', {
                      exact: true
                    })
                    await choice.waitFor({ timeout: 31000 })
                    await snap('breath')
                    await choice.click()
                    await finish('ring60', 62000)
                    assert(state.flags[process.env.SILENT60 ? 'still60' : 'name60'])
                  }
                  await face(1.867, 0.367, 2.439)
                  await activate('寄せる')
                  await dismiss()
                }
                const movie = p.locator('#pauseMovie')
                await movie.waitFor({ state: 'attached', timeout: 45000 })
                await p.waitForTimeout(4791)
                await snap('lastFilm')
                if (process.env.SKIP60) {
                  await p.keyboard.down('Space')
                  await p.waitForTimeout(1098)
                  await p.keyboard.up('Space')
                }
                const names = p.locator('#credit60')
                await names.waitFor({ state: 'visible', timeout: 99500 })
                await p.waitForTimeout(2325)
                await snap('endTitle')
                assert.equal((await auto()).ending, id)
                const records = await p.evaluate(() => JSON.parse(localStorage.getItem('shiomi:deep:v4:endings')))
                assert.equal(records.at(-1).id, id)
                assert.equal(records.filter((a) => a.id === id).length, 1)
                if (process.env.SKIP60) await p.keyboard.press('Escape')
                else {
                  await names.getByText('Ishibashi').waitFor({ timeout: 11000 })
                  await p.waitForTimeout(1413)
                  await snap('credits')
                }
                const post = p.locator('.farewell60')
                await post.waitFor({ timeout: 43750 })
                await p.waitForTimeout(891)
                await snap('record')
                assert(await post.locator('img').evaluate((img) => img.complete && img.naturalWidth > 600))
                await click('ends')
                const album = p.locator('.collection60')
                await album.waitFor({ timeout: 5000 })
                await p.waitForTimeout(931)
                await snap('album')
                const fits = await album.evaluate((node) => {
                  const h = node.querySelector('h2').getBoundingClientRect()
                  const a = node.querySelector('ul').getBoundingClientRect()
                  const menu = node.querySelector('nav').getBoundingClientRect()
                  return h.bottom < a.top && a.bottom < menu.top && node.scrollWidth <= node.clientWidth
                })
                assert(fits, 'the title, negatives and controls must occupy three separate rows')
                await album.locator('[data-key="' + id + '"]').click()
                await movie.waitFor({ state: 'attached', timeout: 18000 })
                await p.waitForTimeout(2751)
                await p.keyboard.down('Space')
                await p.waitForTimeout(1213)
                await p.keyboard.up('Space')
                await movie.waitFor({ state: 'detached', timeout: 3700 })
                await album.waitFor({ timeout: 7000 })
                await click('back')
                await click('goTitle')
                await p
                  .locator('[data-do="continue"]')
                  .getByText('結末をひらく', { exact: true })
                  .or(p.getByText('結末をひらく', { exact: true }))
                  .first()
                  .waitFor({ timeout: 14700 })
                await click('continue')
                await post.waitFor({ timeout: 15300 })
                assert.equal(JSON.parse((await auto()).payload).ending, id)
                assert.equal(await p.evaluate(() => document.pointerLockElement?.id || null), null)
                log('ending, album, projector and persisted record verified', id)
              }
            }
          }
        }
        log('broadcast choice, console routing and last line verified')
        await p.waitForTimeout(1328)
        if (process.env.REWIND_SILL) {
          await p.locator('[data-key="threshold59"]').first().click({ timeout: 6500 })
          await click('read')
          await p.waitForFunction(() => document.querySelector('#prompt')?.textContent.includes('内鍵'), null, {
            timeout: 12000
          })
          const before = JSON.parse((await auto()).payload)
          assert(!before.flags.finalWire58 && before.flags.kitchenCall58 && !before.link)
          await snap('before')
          log('recovered from the uncut line')
        }
        const free = p.getByText('もう少し調べる', { exact: true })
        if (await free.isVisible()) await free.click()
      } else if (process.env.WALK_TOWER) {
        const read = async () => {
          await p.evaluate(() => window.dispatchEvent(new Event('pagehide')))
          state = JSON.parse((await auto()).payload)
          return state.player
        }
        const position = async () => {
          const a = await read()
          log('standing', a.x.toFixed(3), a.z.toFixed(3), a.yaw.toFixed(3), a.pitch.toFixed(3), state.room, state.link)
        }
        assert(state.flags.pace572)
        if (!state.flags.connect46) {
          await aim(target(3.585, 0.94, 0.676))
          await walk(946)
          await position()
          await aim(target(3.585, 0.94, 0.676))
          await activate('親局')
          await p.locator('[data-do="digit"][data-num="0"]').waitFor({ timeout: 46100 })
          await snap('phone46')
          for (const key of ['Digit0', 'Digit4', 'Digit6']) {
            await p.keyboard.press(key)
            await p.waitForTimeout(638)
          }
          await p.keyboard.press('Enter')
          await finish('connect46')
          assert.equal(state.link, 'choir')
          await snap('door46')
        }
        if (!state.flags.gust46) {
          if (state.player.x > 1.093) {
            await aim(target(0, 1.697, 0))
            await walk(727)
            await position()
          }
          await aim(target(-0.05, 1.627, -3.939))
          await walk(1204)
          await finish('gust46')
          await snap('dawn46')
          assert.equal(state.room, 'choir')
          assert.equal(state.link, null)
        }
        await position()
        if (process.env.LEAPS) {
          // Watch the same save data as a reload. Movement, yaw and hangups
          // go through the browser's real input pipeline, not a fixed clock.
          const closed = () => p.evaluate(() => document.pointerLockElement?.id === 'world')
          const toward = async (x, z) => {
            const cam = await read()
            const a = Math.atan2(cam.x - x, cam.z - z)
            const dx = -yawTo(cam.yaw, a) / 0.00251
            mouseX += dx
            await p.mouse.move(mouseX, 288, { steps: Math.ceil(Math.abs(dx) / 104) || 1 })
          }
          let mouseX = 512
          const waitAt = async (z, n, ground = false) => {
            await p.waitForFunction(
              ([z, on]) => {
                window.dispatchEvent(new Event('pagehide'))
                const next = JSON.parse(JSON.parse(localStorage.getItem('shiomi:deep:v4:auto')).payload)
                return next.loss || (next.player.z >= z && (!on || next.player.legs?.grounded))
              },
              [z, ground],
              { timeout: 2700 }
            )
            const a = await read()
            log('run', n, a.x.toFixed(2), a.z.toFixed(2), a.legs.base.toFixed(2), state.link)
            assert(!state.loss)
          }
          const cross = async (path, done) => {
            assert(await closed())
            await p.mouse.move(512, 288, { steps: 8 })
            mouseX = 512
            await p.waitForTimeout(346)
            const first = path[0]
            await toward(first[1], first[2])
            await p.waitForTimeout(327)
            await p.keyboard.down('ShiftLeft')
            await p.keyboard.down('KeyW')
            let count = 0
            try {
              for (const [from, x, z, flip] of path) {
                if (count !== 0) await toward(x, z)
                await waitAt(from, ++count)
                await p.keyboard.down('Space')
                if (flip) {
                  await p.waitForTimeout(188)
                  await p.keyboard.press('KeyQ')
                }
                await waitAt(z - 1.062, count, true)
                await p.keyboard.up('Space')
              }
            } finally {
              for (const code of ['Space', 'KeyW', 'ShiftLeft']) await p.keyboard.up(code)
            }
            await finish(done)
            assert(!state.loss)
            log('crossed', done, state.safe.choir, await closed())
            await snap(done)
          }
          if (!state.flags.port46)
            await cross(
              [
                [4.06, -0.591, 8.301],
                [8.779, 0.991, 12.644],
                [13.381, 2.083, 17.849]
              ],
              'port46'
            )
          if (!state.flags.reverse46)
            await cross(
              [
                [19.208, 1.455, 22.844],
                [23.425, -0.344, 27.043, true],
                [27.545, -1.867, 31.17, true],
                [31.724, -2.072, 35.819]
              ],
              'reverse46'
            )
          if (!state.flags.reach46)
            await cross(
              [
                [37.014, -0.571, 40.418],
                [41.029, 0.792, 44.184]
              ],
              'reach46'
            )
          assert.equal(state.safe.choir, 4)
        }

        if (process.env.CHECK_RADIO) {
          // On the customer build, inspect what's actually printed on the three
          // knobs, first clicking their left/right halves then using A and D.
          const awaitControl = async () =>
            p.waitForFunction(() => document.pointerLockElement?.id === 'world', undefined, { timeout: 4700 })
          const button = async (index) => {
            const b = p.locator('[data-do="answer"][data-index="' + index + '"]')
            await b.waitFor({ timeout: 67400 })
            await b.click()
          }
          assert(state.flags.reach46)
          if (!state.flags.tune46) {
            await aim(target(0.86, 2.169, 47.018))
            if (state.player.z < 45.1) await walk(365)
            await position()
            await aim(target(0.86, 2.169, 47.018))
            await activate('つまみ')
            const face = p.locator('.knob46.cw46[data-index="0"]')
            await face.waitFor({ timeout: 47400 })
            await p.waitForTimeout(717)
            assert(!(await p.evaluate(() => document.pointerLockElement)))
            await snap('align')
            await face.click()
            for (const n of ['D', 'D', 'D', '2', 'A', 'A', 'A', 'A', 'A', 'A', '3', 'A', 'A', 'A', 'F']) {
              await p.keyboard.press(/[0-9]/.test(n) ? 'Digit' + n : 'Key' + n)
              await p.waitForTimeout(116)
            }
            await p.getByText('一度だけ、鐘が鳴った。', { exact: false }).first().waitFor({ timeout: 2400 })
            await snap('heard')
            await p.locator('[data-command="submit"]').first().click()
            await awaitControl()
            await button(0)
            await finish('tune46')
            await awaitControl()
            await snap('back')
          }
          if (!state.flags.atWindow47) {
            await position()
            await aim(target(3.447, 2.122, 45.361))
            await activate('ぜんまい')
            await p.locator('[data-do="forward"]').waitFor({ timeout: 56800 })
            await snap('clock')
            await click('forward')
            await awaitControl()
            if (process.env.CHECK_RADIO !== 'hold') {
              await p.waitForFunction(
                () => document.querySelector('#trialInfo')?.innerText.includes('磯辺さんへ'),
                undefined,
                { timeout: 12200 }
              )
              await p.keyboard.press('KeyQ')
            }
            const chosen = process.env.CHECK_RADIO === 'hold' ? 0 : 1
            await button(chosen)
            await finish('atWindow47')
            assert.equal(state.outcomes.marionette47, chosen ? 'called47' : 'noClap47')
            assert(state.flags[chosen ? 'hand47' : 'sweet47'])
            log('on air', state.outcomes.marionette47, state.puzzles.echo46.won)
            await snap('clock47')
          }
        }
        if (process.env.TIME_TEST) {
          // Start from either response at the clock. We need actual
          // pointer lock in both halves, including after the choice.
          assert(state.flags.atWindow47)
          if (!state.flags.lit48) await finish('lit48')
          if (!state.flags.callUp48) {
            await position()
            await aim(target(-1.992, 2.008, 44.658))
            await walk(813)
            await position()
            await aim(target(-1.992, 2.008, 44.658))
            await activate('黄色い電話')
            await finish('callUp48')
            await snap('gate')
            assert(Math.abs(state.player.z - 46.323) < 0.02)
          }
          if (!state.flags.breath48) {
            await position()
            await aim(target(-7.749, 2.815, 46.323))
            assert.equal(await p.evaluate(() => document.pointerLockElement?.id), 'world')
            try {
              await p.keyboard.down('KeyW')
              await p.waitForTimeout(1308)
              await p.keyboard.down('Space')
              await p.waitForFunction(
                () => {
                  window.dispatchEvent(new Event('pagehide'))
                  const q = JSON.parse(JSON.parse(localStorage.getItem('shiomi:deep:v4:auto')).payload)
                  return q.loss || q.ambient?.pip48?.n === 3
                },
                undefined,
                { timeout: 8710 }
              )
            } finally {
              await p.keyboard.up('Space')
              await p.keyboard.up('KeyW')
            }
            await position()
            assert(!state.loss)
            assert.equal(state.ambient.pip48.n, 3)
            log('last pip', state.athletics.climb)
            await finish('breath48')
            await snap('empty')
          }
          if (!state.flags.lastBell48) {
            assert.equal(state.safe.choir, 5)
            if (!state.link) await p.keyboard.press('KeyQ')
            await p.waitForTimeout(1581)
            await position()
            assert.equal(state.link, 'studio')
            await aim(target(-21.73, 6.087, 46.323))
            await snap('fourth')
            await walk(2987)
            await position()
            assert(!state.loss)
            const idx = process.env.TIME_TEST === 'wait' ? 1 : 0
            const opt = p.locator('[data-do="answer"][data-index="' + idx + '"]')
            await opt.waitFor({ timeout: 18600 })
            assert(!(await p.evaluate(() => document.pointerLockElement)))
            await snap('answer')
            await opt.click()
            await finish('lastBell48')
            await snap('sky')
            assert.equal(state.safe.choir, 6)
            assert(state.flags[idx ? 'afterHer48' : 'firstToSay48'])
            log('time test', idx, state.safe.choir, state.athletics.fall || 0)
          }
        }
        if (process.env.ROLL_TEST || process.env.PRINT_TEST || process.env.MATINEE_TEST) {
          // Use only real keys and button-free mouse movements. The load
          // point predates the bridge and has the dialogue option saved.
          const waitOnDeck = async (axis, edge, direction = 1) => {
            await p.waitForFunction(
              ([a, stop, dir]) => {
                window.dispatchEvent(new Event('pagehide'))
                const s = JSON.parse(JSON.parse(localStorage.getItem('shiomi:deep:v4:auto')).payload)
                const b = s.player
                return s.loss || ((b[a] - stop) * dir >= 0 && b.legs.grounded && !b.legs.grip)
              },
              [axis, edge, direction],
              { polling: 'raf', timeout: 16500 }
            )
          }
          const jump = async (axis, edge, land, direction = 1) => {
            await p.keyboard.down('ShiftLeft')
            await p.keyboard.down('KeyW')
            try {
              await waitOnDeck(axis, edge, direction)
              await p.keyboard.down('Space')
              await waitOnDeck(axis, land, direction)
            } finally {
              for (const key of ['Space', 'KeyW', 'ShiftLeft']) await p.keyboard.up(key)
            }
            await p.waitForTimeout(539)
            await position()
            assert(!state.loss)
          }
          if (process.env.MATINEE_TEST) {
            assert(state.flags.latch51)
            const step = async (axis, stop, dir = 1, key = 'KeyW') => {
              await p.keyboard.down(key)
              try {
                await waitOnDeck(axis, stop, dir)
              } finally {
                await p.keyboard.up(key)
              }
              await p.waitForTimeout(434)
              await position()
              assert(!state.loss)
            }
            await position()
            if (!state.flags.through52) {
              await aim(target(5.917, 15.88, 40.497))
              await activate('戸を持ち上げる')
              await finish('through52')
            }
            await position()
            assert.equal(state.room, 'lantern')
            if (!state.flags.pair52) {
              await aim(target(0.258, 0.868, 5.808))
              await step('z', 4.426)
              await aim(target(1.073, 0.113, 5.775))
              await activate('椅子を広げる')
              await finish('pair52')
              await snap('seats')
            }
            if (!state.flags.borrow52) {
              await position()
              await aim(target(-0.994, 0.494, 5.805))
              await walk(1180)
              await finish('borrow52')
              await position()
              await snap('myself')
            }
            if (!state.flags.small52) {
              await aim(target(-3.16, 1.762, 5.832))
              await step('z', 4.05, -1, 'KeyD')
              await finish('small52')
              await position()
              await snap('child')
            }
            if (!state.flags.read52) {
              await aim(target(0.22, 0.562, 6.367))
              await step('z', 5.749)
              await aim(target(0.911, 0.318, 6.198))
              await snap('step')
              await activate('黄色い紙')
              await p.getByRole('button', { name: 'しまう', exact: true }).waitFor({ timeout: 25000 })
              await p.waitForFunction(() => document.querySelector('.pass52 img')?.naturalWidth > 0)
              await p.waitForTimeout(793)
              await snap('pass')
              await p.keyboard.press('KeyE')
              await finish('read52')
            }
            assert(state.flags.down52)
            assert(state.items.some((x) => x.id === 'admit52'))
            assert(!state.link)
            if (process.env.OUTSIDE_TEST) {
              if (!state.flags.screen53) {
                await position()
                if (state.player.x < 1.619) {
                  await aim(target(0.036, 1.128, 4.273))
                  await step('z', 4.445, -1)
                  await aim(target(3.323, 1.172, 4.712))
                  await step('x', 3.012)
                }
                await aim(target(4.088, 1.389, 5.805))
                await snap('ready')
                await activate('フィルムを回す')
                await p.waitForFunction(() => !document.getElementById('cinema').hidden, undefined, { timeout: 28000 })
                await p.waitForFunction(
                  () => document.getElementById('cinema').classList.contains('loading') === false,
                  undefined,
                  { timeout: 45000 }
                )
                if (process.env.PROJECT_ALL) {
                  await p.waitForTimeout(4327)
                  await snap('little')
                  await p.waitForTimeout(40508)
                  await snap('visitor')
                } else {
                  await p.waitForTimeout(1894)
                  await p.keyboard.down('Space')
                  await p.waitForTimeout(1597)
                  await p.keyboard.up('Space')
                }
                await p.waitForFunction(() => document.getElementById('cinema').hidden, undefined, { timeout: 83000 })
                await finish('screen53')
                await snap('hall')
              }
              if (!state.flags.visitor53) {
                await position()
                await aim(target(3.249, 1.471, 11.31))
                if (state.player.z < 9.478) await step('z', 9.768)
                await aim(target(3.261, 1.432, 11.31))
                await snap('palm')
                await activate('戸の向こう')
                await finish('visitor53')
              }
              if (!state.flags.hand53) {
                await position()
                await aim(target(3.351, 0.112, 11.036))
                await snap('return')
                await activate('お釣り')
                await p.getByRole('button', { name: 'しまう', exact: true }).waitFor({ timeout: 30000 })
                await snap('extra')
                await p.keyboard.press('KeyE')
                await finish('hand53')
              }
              assert(state.flags.receipt53 && (state.flags.dark52 || state.flags.leader54) && state.flags.hall53)
              assert(state.items.some((x) => x.id === 'extra53'))
              log('glass and visitor verified')
              if (process.env.PAIR_TEST) {
                if (!state.flags.letIn54) {
                  await position()
                  await aim(target(3.381, 1.435, 11.413))
                  await activate('お客さん')
                  await finish('letIn54')
                }
                if (!state.flags.pair54) {
                  await position()
                  await aim(target(3.119, 1.341, 5.852))
                  if (state.player.z > 6.32) await step('z', 6.087, -1)
                  await aim(target(4.088, 1.389, 5.805))
                  await activate('白いところ')
                  await p.waitForTimeout(4380)
                  await snap('walking')
                  await p.waitForTimeout(5112)
                  await snap('hands')
                  await finish('pair54')
                  assert(state.flags.joined54)
                }
                if (!state.flags.third54) {
                  await position()
                  await aim(target(2.684, 1.341, 4.184))
                  if (state.player.z > 4.84) await step('z', 4.41, -1)
                  await aim(target(-1.873, 1.036, 4.118))
                  await step('x', -0.921, -1)
                  await aim(target(-3.151, 1.625, state.player.z))
                  await snap('newPrint')
                  await step('z', 4.499, 1, 'KeyA')
                  await p.waitForTimeout(1486)
                  await snap('three')
                  await finish('third54')
                  assert(state.flags.live54)
                }
                if (!state.flags.carry54) {
                  await position()
                  await aim(target(-0.466, 1.169, 3.935))
                  if (state.player.z > 4.395) await step('z', 4.182, -1)
                  await aim(target(3.463, 1.333, 4.371))
                  await step('x', 2.973)
                  await aim(target(4.11, 1.381, 5.811))
                  if (state.player.z < 4.852) await step('z', 4.721)
                  await aim(target(4.088, 1.377, 5.805))
                  await snap('tally')
                  await activate('五秒を外す')
                  await p.getByRole('button', { name: 'しまう', exact: true }).waitFor({ timeout: 16000 })
                  await p.keyboard.press('KeyE')
                  await finish('carry54')
                }
                assert(state.flags.dark52 && !state.flags.live54)
                assert(state.items.some((x) => x.id === 'five54'))
                log('projection, contact and five seconds verified')
                if (process.env.ALOFT_TEST) {
                  if (!state.flags.first55) {
                    await position()
                    await aim(target(3.25, 1.37, 1.797))
                    await step('z', 2.512, -1)
                    await aim(target(-5.18, 1.04, 1.724))
                    await step('x', -3.779, -1)
                    await aim(target(-5.18, 0.924, 1.559))
                    await activate('朝の放送')
                    await p.locator('#dialrim').waitFor({ timeout: 20000 })
                    for (const n of '0600') {
                      await p.keyboard.press('Digit' + n)
                      await p.waitForTimeout(591)
                    }
                    await p.keyboard.press('Enter')
                    await finish('first55')
                  }
                  assert.equal(state.link, 'aloft')
                  await aim(target(0.63, 1.241, 1.19))
                  await step('x', -0.277)
                  await aim(target(0, 1.51, -5.64))
                  await step('z', 0.028, -1)
                  await finish('exercise55')
                  await aim(target(-3.35, 1.521, -6.49))
                  await step('z', -6.174, -1)
                  await aim(target(-3.35, 0.716, -14.777))
                  await snap('bridge')
                  await jump('z', -8.318, -11.837, -1)
                  await aim(target(-3.36, 1.38, -18.202))
                  await jump('z', -13.995, -16.777, -1)
                  await finish('count55')
                  await snap('count')
                  await p.keyboard.press('KeyQ')
                  await finish('land55')
                  assert.equal(state.room, 'aloft')
                  assert.equal(state.link, null)
                  await aim(target(1.084, -2.31, 25.662))
                  await jump('z', 20.822, 23.735)
                  await aim(target(1.177, -2.417, 26.635))
                  await p.keyboard.down('KeyC')
                  try {
                    await step('z', 26.455)
                  } finally {
                    await p.keyboard.up('KeyC')
                  }
                  await aim(target(-1.889, -1.989, 31.318))
                  await jump('z', 27.411, 29.787)
                  await finish('underpass55')
                  await aim(target(-3.029, -1.29, 36.066))
                  await jump('z', 32.076, 35.015)
                  await aim(target(-0.771, -1.141, 42.041))
                  await jump('z', 37.283, 40.983)
                  await aim(target(0.006, -0.448, 46.32))
                  await step('z', 44.827)
                  await aim(target(0.006, -0.448, 46.32))
                  await activate('戸をたたく')
                  await finish('booth55')
                  assert.equal(state.safe.aloft, 4)
                  log('speaking platform and five roof crossings verified')
                }
              }
            }
            const free = p.getByText('もう少し調べる', { exact: true })
            if (await free.isVisible()) {
              assert(!(await p.evaluate(() => document.pointerLockElement)))
              await free.click()
              await p.waitForTimeout(723)
            }
            assert.equal(await p.evaluate(() => document.pointerLockElement?.id), 'world')
            log('return ticket verified')
          }
          if (process.env.PRINT_TEST) {
            assert(state.flags.straight50)
            const closeNote = async () => {
              await p.getByRole('button', { name: 'しまう', exact: true }).waitFor({ timeout: 37500 })
              assert(!(await p.evaluate(() => document.pointerLockElement)))
              await p.keyboard.press('KeyE')
            }
            const step = async (z) => {
              await p.keyboard.down('KeyW')
              try {
                await waitOnDeck('z', z, -1)
              } finally {
                await p.keyboard.up('KeyW')
              }
              await p.waitForTimeout(395)
              await position()
              assert(!state.loss)
            }
            await position()
            if (!state.flags.lead51) {
              await aim(target(6.25, 15.757, 51.849))
              await walk(1028)
              await finish('lead51')
            }
            if (!state.flags.carry51) {
              await position()
              if (state.player.z > 53.08) {
                await aim(target(6.25, 15.635, 51.922))
                await step(52.713)
              }
              await aim(target(5.018, 15.263, 51.911))
              await snap('pair')
              await activate('椅子')
              await closeNote()
              await finish('carry51')
            }
            if (!state.flags.machine51) {
              await position()
              await aim(target(7.43, 15.797, 51.922))
              await activate('映写係')
              await finish('machine51')
              await snap('beam')
            }
            if (!state.flags.freeze51) {
              await position()
              assert(state.link)
              if (state.player.z > 50.21) {
                await aim(target(6.25, 14.852, 47.342))
                await jump('z', 50.776, 48.637, -1)
              }
              const cue = async (t) => p.locator('#trialInfo').filter({ hasText: t }).waitFor({ timeout: 21600 })
              await cue('白い三角')
              await p.waitForTimeout(618)
              await p.keyboard.press('KeyQ')
              await cue('戸がずれた')
              await p.waitForTimeout(682)
              await snap('offset')
              await p.keyboard.press('KeyQ')
              await cue('今、切る。')
              await p.keyboard.press('KeyQ')
              await finish('freeze51')
              assert(!state.link)
              assert.equal(state.ambient.gate51.misses, 1)
              assert.equal(state.safe.choir, 12)
              await snap('corridor')
            }
            if (!state.flags.latch51) {
              await position()
              await aim(target(6.25, 14.936, 41.406))
              await step(41.962)
              await aim(target(5.917, 15.88, 40.497))
              await snap('knob')
              await activate('取っ手')
              await closeNote()
              await finish('latch51')
            }
            assert.equal(state.safe.choir, 13)
            assert(!state.link)
            const free = p.getByText('もう少し調べる', { exact: true })
            if (await free.isVisible()) {
              assert(!(await p.evaluate(() => document.pointerLockElement)))
              await free.click()
              await p.waitForTimeout(623)
            }
            assert.equal(await p.evaluate(() => document.pointerLockElement?.id), 'world')
            const start = await read()
            await p.mouse.move(438, 341, { steps: 5 })
            await p.waitForTimeout(381)
            const after = await read()
            assert(Math.abs(start.yaw - after.yaw) > 0.01 || Math.abs(start.pitch - after.pitch) > 0.01)
            log('projector', state.safe.choir, state.athletics.fall || 0)
          }
          if (process.env.ROLL_TEST) {
            assert(state.flags.loft49)
            assert(state.room === 'choir' && !state.link)
            if (!state.flags.timeboard50) {
              if (state.player.x < -11.254) {
                await aim(target(-9.133, 15.564, 49.963))
                await walk(474)
                await position()
              }
              await aim(target(-9.109, 15.453, 49.389))
              await snap('bell')
              await activate('ひも')
              await finish('timeboard50')
            }
            if (!state.flags.front50) {
              await position()
              if (state.player.x < -8.2) {
                await aim(target(-5.666, 14.641, 50.036))
                await jump('x', -8.967, -6.714)
              }
              await aim(target(-5.666, 14.755, 54.773))
              await jump('z', 50.735, 53.592)
              await finish('front50')
              assert.equal(state.safe.choir, 9)
            }
            if (!state.flags.duck50) {
              await position()
              await aim(target(6.211, 15.68, 54.773))
              await p.keyboard.down('KeyC')
              await p.waitForTimeout(353)
              await snap('bend')
              await p.keyboard.down('KeyW')
              try {
                await waitOnDeck('x', 5.671)
              } finally {
                await p.keyboard.up('KeyW')
                await p.keyboard.up('KeyC')
              }
              await finish('duck50')
            }
            await position()
            assert(!state.loss)
            assert.equal(state.safe.choir, 10)
            if (!state.flags.straight50) {
              await aim(target(7.415, 16.046, 54.748))
              await snap('reply')
              await activate('直れ')
              await p.waitForTimeout(16553)
              await snap('question')
              await p.getByRole('button', { name: 'しまう', exact: true }).waitFor({ timeout: 27300 })
              await p.keyboard.press('KeyE')
              await finish('straight50')
            }
            const free = p.getByText('もう少し調べる', { exact: true })
            if (await free.isVisible()) {
              assert(!(await p.evaluate(() => document.pointerLockElement)))
              await free.click()
              await p.waitForTimeout(637)
            }
            assert.equal(await p.evaluate(() => document.pointerLockElement?.id), 'world')
            const start = await read()
            await p.mouse.move(542, 312, { steps: 4 })
            await p.waitForTimeout(493)
            const after = await read()
            assert(Math.abs(start.yaw - after.yaw) > 0.01 || Math.abs(start.pitch - after.pitch) > 0.01)
            await snap('unbow')
            log('class at sea', state.safe.choir, state.athletics.fall || 0)
          }
        }
        if (process.env.WINDOW_TEST) {
          assert(state.flags.lastBell48)
          if (!state.flags.whistle49) await finish('whistle49')
          if (!state.flags.hoisting49) {
            await position()
            await aim(target(-20.276, 6.022, 50.58))
            await p.keyboard.down('KeyW')
            try {
              await p.waitForFunction(
                () => {
                  window.dispatchEvent(new Event('pagehide'))
                  const q = JSON.parse(JSON.parse(localStorage.getItem('shiomi:deep:v4:auto')).payload)
                  return q.loss || q.player.z >= 48.832
                },
                undefined,
                { timeout: 5404 }
              )
            } finally {
              await p.keyboard.up('KeyW')
            }
            await p.waitForTimeout(673)
            await position()
            assert(!state.loss)
            await aim(target(-20.276, 5.918, 50.582))
            await snap('control49')
            await activate('ボタン')
            await finish('hoisting49')
            await p.waitForFunction(
              () => {
                window.dispatchEvent(new Event('pagehide'))
                const u = JSON.parse(JSON.parse(localStorage.getItem('shiomi:deep:v4:auto')).payload)
                return u.flags.hoisting49 && !u.active && !u.q.length
              },
              undefined,
              { timeout: 26000 }
            )
            await position()
          }
          const i = process.env.WINDOW_TEST === 'mio' ? 1 : 0
          if (!state.flags.shut49) {
            if (!state.player.legs?.ride) {
              await position()
              await aim(target(-15.139, 7.463, 50.036))
              await snap('takeoff')
              await p.keyboard.down('ShiftLeft')
              await p.keyboard.down('KeyW')
              try {
                await p.waitForFunction(
                  () => {
                    window.dispatchEvent(new Event('pagehide'))
                    const q = JSON.parse(JSON.parse(localStorage.getItem('shiomi:deep:v4:auto')).payload)
                    return q.loss || q.player.x >= -17.761
                  },
                  undefined,
                  { timeout: 4581 }
                )
                await p.keyboard.down('Space')
                await p.waitForFunction(
                  () => {
                    window.dispatchEvent(new Event('pagehide'))
                    const q = JSON.parse(JSON.parse(localStorage.getItem('shiomi:deep:v4:auto')).payload)
                    return q.loss || q.player.legs?.ride
                  },
                  undefined,
                  { timeout: 3653 }
                )
              } finally {
                await p.keyboard.up('ShiftLeft')
                await p.keyboard.up('KeyW')
                await p.keyboard.up('Space')
              }
              await position()
              assert(!state.loss && state.player.legs?.ride?.visit49)
              await snap('bar49')
              await p.waitForTimeout(8584)
              await position()
              assert.equal(state.active, 'shut49')
              assert.equal(state.player.legs.ride.angle, 3.406)
              await snap('rabbit')
            }
            const choice = p.locator('[data-do="answer"][data-index="' + i + '"]')
            await choice.waitFor({ timeout: 68900 })
            await position()
            assert.equal(state.active, 'shut49')
            assert.equal(state.player.legs.ride.angle, 3.406)
            assert(!(await p.evaluate(() => document.pointerLockElement)))
            await snap('time')
            await choice.click()
            await p.waitForTimeout(933)
            assert.equal(await p.evaluate(() => document.pointerLockElement?.id), 'world')
            await finish('shut49')
          }
          await finish('loft49')
          await position()
          assert(!state.loss)
          assert.equal(state.safe.choir, 8)
          assert.equal(state.link, null)
          assert(state.flags[i ? 'myTime49' : 'listenMom49'])
          // A build that ends here presents a menu, which must release
          // the mouse until the player deliberately resumes exploring.
          const free = p.getByText('もう少し調べる', { exact: true })
          if (await free.isVisible()) {
            assert(!(await p.evaluate(() => document.pointerLockElement)))
            await snap('endpoint')
            await free.click()
            await p.waitForTimeout(837)
          }
          assert.equal(await p.evaluate(() => document.pointerLockElement?.id), 'world')
          const before = await read()
          await p.mouse.move(515, 291)
          await p.mouse.move(474, 324, { steps: 4 })
          await p.waitForTimeout(472)
          const after = await read()
          assert(Math.abs(after.yaw - before.yaw) > 0.006 || Math.abs(after.pitch - before.pitch) > 0.006)
          await snap('morning')
          log('outside window', i, state.safe.choir, state.athletics.fall || 0)
        }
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
