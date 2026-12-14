// Offline, fixed-tick gameplay capture. All scene transitions are reached by
// operating the game. Never use a debug warp, force a solution, or skip a film.
// A full rehearsal (prepare --dry) writes the game's own slots to its TAG.
// Reuse that tag as ARCHIVE on both passes with ENDING=star, candles or filing
// and new TAGs to record the other endings. Only these runs may open a save.
import http from 'node:http'
import { totalmem } from 'node:os'
import { SCHEMA } from '../../src/play/director.js'
import fs from 'node:fs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { boot, clock } from './replay.mjs'
import { pictures, captureDetail } from './picture.mjs'
import { parsePickups } from './pickups.mjs'
import { programme } from './route.ts'
import { after } from './after.ts'

const dir = fileURLToPath(new URL('.', import.meta.url))
const { env } = process
const speed = Number(env.FPS || 30)
if (![24, 30, 60].includes(speed)) throw Error('Unsupported output fps')
const W = Number(env.W || 1920),
  H = Number(env.H || Math.round((W * 9) / 32) * 2)
const tag = env.TAG || 'rehearse'
if (!/^[a-z0-9_-]+$/i.test(tag)) throw Error('Invalid tag')
const out = '.work/long/' + tag + '/'
fs.mkdirSync(out, { recursive: true })
const sequel = env.ENDING
const seq = sequel ? after(sequel) : programme()
if (sequel && (!env.ARCHIVE || !/^[a-z0-9_-]+$/i.test(env.ARCHIVE)))
  throw Error('Set ARCHIVE to the tag of a full rehearsal')
if (!sequel && env.ARCHIVE) throw Error('The full playthrough must start from a new game')
const dry = __DRY__
const detail = captureDetail(env.MOVIE_QUALITY, totalmem())
const types = {
  html: 'text/html; charset=utf-8',
  js: 'application/javascript',
  json: 'application/json',
  webp: 'image/webp',
  jpg: 'image/jpeg',
  png: 'image/png',
  css: 'text/css',
  woff2: 'font/woff2',
  mp3: 'audio/mpeg',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
  svg: 'image/svg+xml',
  zip: 'application/zip'
}
const server = http.createServer((req, res) => {
  const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).slice(1) || 'index.html'
  const program = name === '.game.js' || name === '.forge.js'
  if (
    !program &&
    (!/^(?:index\.html|src\/interface\/[a-z-]+\.css|assets\/[.a-zA-Z0-9\/_-]+|boat\.svg|credits\.txt)$/.test(name) ||
      name.includes('..'))
  ) {
    res.writeHead(404)
    return res.end()
  }
  const file = fs.createReadStream(program ? dir + name : name)
  file.on('error', () => {
    res.writeHead(404)
    res.end()
  })
  file.on('open', () => {
    res.writeHead(200, { 'Content-Type': types[name.split('.').pop()] || 'application/octet-stream' })
    file.pipe(res)
  })
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const browser = await chromium.launch({
  executablePath: env.GAME_CHROME || undefined,
  args: [
    ...(env.QUICK ? ['--disable-gpu-vsync', '--disable-frame-rate-limit'] : []),
    '--disable-dev-shm-usage',
    '--mute-audio',
    ...(env.GAME_CHROME ? [] : ['--enable-unsafe-swiftshader'])
  ]
})
let abnormal = [],
  job
try {
  const page = await browser.newPage({ viewport: { width: W, height: H }, locale: 'ja-JP', timezoneId: 'Asia/Tokyo' })
  const c = await page.context().newCDPSession(page)
  page.setDefaultTimeout(120000)
  page.on('pageerror', (e) => {
    console.log('page error', e.message)
    abnormal.push(e.message)
  })
  page.on('console', (l) => {
    const t = l.text()
    if (l.type() === 'error') abnormal.push(t)
    if (l.type() === 'error' || t.startsWith('!') || (t.startsWith('>') && env.LOG)) console.log(t.slice(0, 332))
  })
  page.on('response', (r) => {
    if (r.status() >= 400) abnormal.push([r.status(), r.url().split('/').pop()])
  })
  const t0 = Date.now()
  await page.addInitScript(clock)
  if (!dry && !detail.hd) {
    // Apply the lighter preset before initial texture allocation on the title screen.
    await page.addInitScript(
      ({ schema, quality, geometry }) => {
        localStorage.setItem('shiomi:deep:v' + schema + ':options', JSON.stringify({ quality, geometry }))
      },
      { schema: SCHEMA, quality: detail.quality, geometry: detail.geometry }
    )
  }
  if (sequel) {
    const slots = JSON.parse(fs.readFileSync('.work/long/' + env.ARCHIVE + '/slots.json', 'utf8'))
    const keys = Object.keys(slots)
    if (!keys.some((k) => k.endsWith(':threshold59')) || !keys.some((k) => k.endsWith(':endings')))
      throw Error('Missing ending or door bookmark')
    await page.addInitScript((s) => {
      for (const [k, v] of Object.entries(s)) {
        if (!/^shiomi:deep:v\d+:(?:auto|chapter[1-6]|threshold59|endings|films)$/.test(k) || typeof v !== 'string')
          throw Error('Unexpected slot')
        localStorage.setItem(k, v)
      }
    }, slots)
  }
  await page.goto('http://127.0.0.1:' + server.address().port + '/')
  await page.waitForFunction(() => window.game?.lens.ready && document.querySelector('#loading').hidden)
  const resume = env.LOAD ? JSON.parse(fs.readFileSync(env.LOAD, 'utf8')) : null
  if (resume && !dry) throw Error('No save restores in full capture')
  const seconds = +env.LIMIT || 900
  const first = env.FIRST != null ? +env.FIRST : Math.round((+env.FROM || 0) * speed)
  if (!(seconds > 0 && Number.isInteger(first) && first >= 0 && first < speed * seconds))
    throw Error('Check recording window')
  const sound = dry ? !!env.MIX : !(env.PICTURE || env.STILLS || env.SHOW)
  if (sound && resume) throw Error('Sound must run from the start')
  const rate = Number(env.RATE || Math.min(44100, 60 * Math.floor(536000000 / 60 / (seconds + 1))))
  if (sound && (!Number.isInteger(rate) || rate < 24000 || rate > 48000 || rate * (seconds + 1) > 536000000))
    throw Error('Audio outside offline render capacity')
  const proof = env.STILLS?.split(',').map(Number) || []
  if (
    proof.length &&
    (dry ||
      proof.some(
        (t, i) =>
          !Number.isFinite(t) || t < 0 || (i && Math.round(t * speed) <= Math.max(1, Math.round(proof[i - 1] * speed)))
      ))
  )
    throw Error('STILLS needs distinct, increasing frame times in a picture run')
  const video = !dry && !proof.length
  const span = Number(env.REEL) * speed
  const pickups = parsePickups(env.PICKUPS, span, speed * seconds)
  if (pickups.length && (!video || !env.PICTURE || first || env.UNTIL || env.LOAD))
    throw Error('Pickups require a picture-only run from the title')
  const limit = pickups.at(-1)?.end ?? speed * seconds
  await page.evaluate(boot, {
    seq,
    detail,
    dry,
    sound,
    rate,
    preroll: first,
    pickups,
    stillFrames: proof.map((t) => Math.max(1, Math.round(t * speed)) - 1),
    show: !!env.SHOW,
    until: env.UNTIL || '',
    speed,
    seconds,
    resume,
    log: !!env.LOG,
    scale: +env.SCALE || 0
  })
  console.log(
    'ready',
    dry ? 'control check' : W + 'x' + H + ' ' + detail.quality,
    Math.round(Date.now() - t0),
    'ms',
    seq.length,
    'instructions'
  )
  const pixels = async (format = 'jpeg') => {
    const r = await c.send('Page.captureScreenshot', {
      format,
      ...(format === 'jpeg' ? { quality: Number(env.JPEG || 94) } : {}),
      clip: { x: 0, y: 0, width: W, height: H, scale: 1 },
      fromSurface: true,
      captureBeyondViewport: !env.QUICK,
      optimizeForSpeed: !!env.QUICK
    })
    return Buffer.from(r.data, 'base64')
  }
  let windowIndex = 0,
    rendered = 0
  if (video && !pickups.length) job = pictures(out, first, speed, W, H, env)
  let frames = 0,
    done = false,
    next = 0
  const start = Date.now()
  while (!done && frames < limit) {
    const pickup = pickups[windowIndex]
    if (pickup && frames === pickup.start) job = pictures(out, frames, speed, W, H, env)
    const before = pickup?.start ?? first
    const stride = dry
      ? 1200
      : frames < before
        ? Math.min(600, before - frames)
        : proof.length
          ? Math.max(1, Math.min(480, Math.round((proof[0] || 0) * speed) - frames))
          : 1
    const count = Math.min(stride, limit - frames)
    const r = await page.evaluate((b) => window.cue(b), count)
    frames += r.frames
    if (sound) await page.evaluate(() => window.stepMix())
    if (r.error) {
      fs.writeFileSync(out + 'trace.json', JSON.stringify(r.trace))
      // A lost graphics context may never answer captureScreenshot.
      if (!dry && !abnormal.length) {
        const image = await Promise.race([
          pixels().catch(() => null),
          new Promise((resolve) => setTimeout(() => resolve(null), 3500).unref())
        ])
        if (image) fs.writeFileSync(out + 'failure.jpg', image)
      }
      throw Error(JSON.stringify(r.error))
    }
    if (r.mark) {
      console.log('mark', frames, r.mark.name, r.mark.id)
      if (dry && !env.MIX) fs.writeFileSync(out + r.mark.name + '.json', JSON.stringify(r.mark))
    }
    if (!dry && proof.length && frames >= Math.round(proof[0] * speed)) {
      fs.writeFileSync(out + 'f' + proof.shift() + '.jpg', await pixels())
      if (!proof.length) break
    } else if (video && frames > before) {
      await job.push(frames - 1, await pixels())
      rendered++
      if (pickup && frames === pickup.end) {
        await job.close()
        job = undefined
        windowIndex++
      }
    }
    if (frames >= next) {
      console.log(
        'frame',
        frames,
        'sec',
        Math.round(frames / speed),
        'ms/op',
        ((Date.now() - start) / frames).toFixed(2),
        r.state.slice(0, 110)
      )
      next = frames + (dry ? 3600 : 300)
    }
    done = r.done
    if (abnormal.length) throw Error(JSON.stringify(abnormal.slice(0, 6)))
  }
  const meta = await page.evaluate(() => window.verifyWalk())
  if (sequel && done && !env.UNTIL && meta.ending !== sequel) throw Error('Reached a different ending')
  if (sequel) meta.fromArchive = sequel
  if (pickups.length) {
    if (windowIndex !== pickups.length || rendered !== pickups.reduce((n, r) => n + r.end - r.start, 0))
      throw Error('Incomplete pickups')
    meta.pickups = env.PICKUPS
    meta.span = span
  }
  Object.assign(meta, {
    frames,
    first,
    speed,
    detail: dry ? undefined : detail,
    sampleRate: sound ? rate : 0,
    w: W,
    h: H,
    abnormal
  })
  fs.writeFileSync(out + 'summary.json', JSON.stringify(meta, null, 1))
  // Preserve only slots actually written by the game during this run. A
  // different ending can be captured later through the normal load menu.
  if (dry && done && meta.ending && !resume && !env.ARCHIVE) {
    const slots = await page.evaluate(() =>
      Object.fromEntries(
        Object.entries(localStorage).filter(([k]) =>
          /^shiomi:deep:v\d+:(?:auto|chapter[1-6]|threshold59|endings|films)$/.test(k)
        )
      )
    )
    fs.writeFileSync(out + 'slots.json', JSON.stringify(slots))
  }
  console.log('summary', frames, 'frames', meta.state, meta.last, done ? 'complete' : 'stopped')
  if (!done && !env.STILLS && !env.SAMPLE && !pickups.length) throw Error('Maximum duration reached')
  if (video) {
    await job?.close()
    if (!sound) console.log('image sequence', rendered, 'frames rendered')
  }
  if (sound) {
    const samples = Math.round((frames / speed) * rate)
    console.log('mix start', samples)
    await page.evaluate(() => window.stepMix(true))
    const sound = fs.openSync(out + 'voice.pcm', 'w')
    try {
      for (let offset = Math.round((first / speed) * rate); offset < samples; offset += rate * 5) {
        let bytes = await page.evaluate(
          ([offset, count]) => {
            const left = window.output.getChannelData(0),
              right = window.output.getChannelData(1)
            const x = new Int16Array(2 * count)
            for (let k = 0; k < count; k++) {
              x[2 * k] = Math.round(32767 * Math.min(1, Math.max(-1, left[offset + k])))
              x[2 * k + 1] = Math.round(32767 * Math.min(1, Math.max(-1, right[offset + k])))
            }
            let raw = '',
              b = new Uint8Array(x.buffer)
            for (let j = 0; j < b.byteLength; j += 24576) raw += String.fromCharCode(...b.subarray(j, j + 24576))
            return btoa(raw)
          },
          [offset, Math.min(samples - offset, rate * 5)]
        )
        fs.writeSync(sound, Buffer.from(bytes, 'base64'))
      }
    } finally {
      fs.closeSync(sound)
    }
    console.log('PCM', samples, 'samples')
  }
  if (video && sound) {
    fs.mkdirSync('releases', { recursive: true })
    const file = 'releases/shiomi-' + tag + '.mp4'
    const clock = spawn(
      'ffmpeg',
      [
        '-v',
        'error',
        '-y',
        '-i',
        out + 'picture.mp4',
        '-f',
        's16le',
        '-ar',
        String(rate),
        '-ac',
        '2',
        '-i',
        out + 'voice.pcm',
        '-map',
        '0:v:0',
        '-map',
        '1:a:0',
        '-c:v',
        'copy',
        '-c:a',
        'aac',
        '-b:a',
        '196k',
        '-movflags',
        '+faststart',
        '-movie_timescale',
        '60000',
        file
      ],
      { stdio: ['ignore', 'inherit', 'inherit'] }
    )
    const [code] = await once(clock, 'exit')
    if (code !== 0) throw Error('mux ' + code)
    console.log(file, fs.statSync(file).size)
  }
} finally {
  job?.cancel()
  await browser.close()
  server.close()
}
