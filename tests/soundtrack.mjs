// Test the actual files shipped with a checkout. Do not depend on the
// production session, a media player, FFmpeg or the voice service.
import { readFileSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { timing } from '../src/audio/timing.js'
import { floors, pairs, cell } from '../src/audio/treads.ts'
import { movieWords, reels } from '../src/cinema/film.js'
import { games } from '../src/story/cases.js'
import { chapters } from '../src/story/index.js'
import { performances } from '../src/story/performances.js'
import { pulses } from '../src/story/pulses.js'
import { casting } from '../tools/roles.mjs'
import { vocal } from '../src/story/language.js'

const root = 'assets/sounds/'
const files = new Set()
function track(name, duration) {
  const bytes = readFileSync(root + name + '.mp3')
  files.add(name)
  // ffmpeg emits a small ID3v2 tag followed by MPEG-1/2 layer III.
  let p = 0
  if (bytes.toString('ascii', 0, 3) === 'ID3') {
    assert.equal(bytes[5], 0, name)
    p = 10 + bytes.subarray(6, 10).reduce((a, b) => 128 * a + b, 0)
    assert(p <= 160, name + ': unexpected metadata')
    const tag = bytes.toString('latin1', 10, p).replaceAll('\x00', '')
    assert(!tag || /^TSSE.{0,5}Lavf[0-9.]+$/.test(tag), name + ': non-encoder tag')
  }
  let samples = 0,
    freq = 0,
    frames = 0
  while (p < bytes.length) {
    assert(p + 4 <= bytes.length, name + ' truncated header')
    const head = bytes.readUInt32BE(p)
    const version = (head >>> 19) & 3
    assert(head >>> 21 === 2047 && (version === 2 || version === 3) && ((head >>> 17) & 3) === 1, name + ' at ' + p)
    const rate = [44100, 48000, 32000][(head >>> 10) & 3] / (version === 2 ? 2 : 1)
    const bits = (
      version === 2
        ? [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]
        : [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]
    )[(head >>> 12) & 15]
    assert(rate > 0 && bits > 0 && (!freq || freq === rate), name + ' format changed')
    freq = rate
    const n = version === 2 ? 576 : 1152
    p += Math.floor((n * 125 * bits) / freq) + ((head >>> 9) & 1)
    if (frames++) samples += n // skip Xing/Info
  }
  assert.equal(p, bytes.length, name + ' truncated')
  assert(frames > 6, name + ' empty')
  const seconds = samples / freq
  if (duration) assert(Math.abs(duration - seconds) < 0.13, name + ' length ' + seconds + ' vs ' + duration)
  return seconds
}
track('treads', floors.length * pairs * 2 * cell)
const footfalls = JSON.parse(readFileSync('art/foley.json', 'utf8'))
assert.ok(footfalls.length)
for (const clip of footfalls) {
  assert.equal(clip.license, 'CC0 1.0')
  assert.equal(new URL(clip.source).hostname, 'freesound.org')
  assert.ok(clip.source.includes('/' + clip.artist + '/sounds/'))
}
const lines = vocal([chapters, performances, pulses, games]).map(([name]) => name)
const roles = casting([chapters, performances, pulses, games])
// A recording may play first in a cutscene, then over a line and finally on a tape.
// An identical clip must always keep its actor, even when the display name changes.
for (const [role, ids] of Object.entries({
  father: ['rule', 'deny', 'stepEars', 'wipe572'],
  daughter: ['stillMine02', 'isItYou572', 'firstRun14', 'lowHello46'],
  memory: ['homeAnswer', 'whyKnow', 'heardMe572', 'mio03', 'oneLieA']
}))
  for (const id of ids) assert.equal(roles[id], role, id)
for (const id of ['oneMorePlace', 'stillSaying46', 'goodMio', 'noCharge48']) {
  assert(lines.includes(id) && !roles[id], 'A different voice should be heard in ' + id)
}
const cues = Object.keys(timing)
for (const name of lines) assert(timing[name], name + ' absent from timing')
for (const name of cues) track('lines/' + name, timing[name])
assert.deepEqual(
  readdirSync(root + 'lines')
    .filter((x) => x.endsWith('.mp3'))
    .sort(),
  cues.map((k) => k + '.mp3').sort()
)
for (const film of Object.values(reels)) {
  // Measure the actual recording, not the subtitle or the window reserved for the line.
  const cuesInFilm = film.lines.filter(([, key]) => Object.hasOwn(timing, key))
  for (const [i, [at, key]] of cuesInFilm.entries()) {
    const next = cuesInFilm[i + 1]?.[0] ?? film.duration
    // A lingering caption for props must never mask the first syllable.
    for (const t of [at, at + timing[key] - 1 / 60]) {
      assert.equal(movieWords(film.id, t), performances[key].text, film.id + ' caption for ' + key + ' at ' + t)
      assert.equal(movieWords(film.id, t, true, false), performances[key].text)
      assert.equal(movieWords(film.id, t, false, false), '')
    }
    assert(next - at - timing[key] >= 0.15, film.id + ' needs breathing room after ' + key)
  }
  const stems = ['cast', 'play', 'scene'].map((ch) => track('reel-' + film.score + '-' + ch, film.duration))
  assert(Math.max(...stems) - Math.min(...stems) < 0.03, film.score + ' desynchronised')
}
// When dialogue subtitles are off, keep the full duration of the paper cue.
assert.equal(movieWords('star', 6.31), '（紙をめくる音）')
assert.equal(movieWords('star', 6.34, false, true), '（紙をめくる音）')
assert.equal(movieWords('star', 6.91, false, true), '')
for (const [k, d] of Object.entries(games)) if (d.type === 'splice') track('index-' + k, d.window * d.options.length)
track('reel-upstream-hook', 1.667)
for (const file of readdirSync(root)) if (file.endsWith('.mp3') && !files.has(file.slice(0, -4))) track(file.slice(0, -4))
console.log(files.size + ' MP3s, ' + cues.length + ' dialogue cues, ' + Object.keys(reels).length + ' synchronised films')
