// Join only complete, frame-verified reels. There is one uninterrupted sound
// master, encoded exactly once so there is no priming gap at a reel boundary.
// Run in the repository root with SOUND=... REELS=take1,take2 TAG=... node ...
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import path from 'node:path'
import { chapterTimes, cueSheet } from './chapters.mjs'
import { subtitles, transcribe } from './captions.mjs'
import { conform } from './conform.mjs'
import { indexPickups } from './pickups.mjs'

const { env } = process
const tag = env.TAG || 'walkthrough'
const sound = env.SOUND
const reels = (env.REELS || '').split(',')
const segment = env.FROM !== undefined || env.TO !== undefined
for (const id of [tag, sound, ...reels]) assert.ok(id && /^[a-zA-Z0-9_-]+$/.test(id), 'Use simple names for recordings')
const folder = (id) => path.resolve('.work/long/' + id)
const base = folder(sound)
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf-8'))
const score = read(base + '/summary.json')
const samples = base + '/voice.pcm'
const { speed: fps, sampleRate: rate, frames } = score
assert.ok(rate > 0 && score.first === 0 && score.abnormal.length === 0)
assert.equal(fs.statSync(samples).size, 4 * Math.round((frames * rate) / fps), 'Wrong sound master duration')
const first = Math.round(+(env.FROM || 0) * fps)
const end = env.TO === undefined ? frames : Math.round(+env.TO * fps)
assert.ok(end > first && first >= 0 && end <= frames)
assert.ok(!fs.existsSync('releases/shiomi-' + tag + '.mp4'), 'A movie with this name already exists')
const output = folder(tag)
fs.mkdirSync(output, { recursive: true })
fs.mkdirSync('releases', { recursive: true })
const hash = async (file) => {
  const h = createHash('sha256')
  for await (const block of fs.createReadStream(file)) h.update(block)
  return h.digest('hex')
}
const probe = (file) =>
  JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-of', 'json', '-show_streams', '-show_chapters', file]))
const safePath = (file) => {
  const name = path.relative(output, file)
  assert.ok(/^[a-zA-Z0-9_.\/-]+$/.test(name) && name.startsWith('../'))
  return name
}
// Never switch timing or use the soundtrack from a sparse picture run. A
// pickup must cover the same complete reel as the one it replaces.
let pickups = new Map()
if (env.PICKUPS !== undefined) {
  const id = env.PICKUPS
  assert(/^[a-zA-Z0-9_-]+$/.test(id) && !reels.includes(id), 'Specify a separate pickup take')
  const take = folder(id),
    check = read(take + '/summary.json')
  assert(check.first === 0 && check.pickups && !check.sampleRate, 'Missing pickup metadata')
  conform(check, score, 0, id)
  const sub = take + '/picture/'
  const raw = fs.readdirSync(sub).sort()
  assert(
    raw.every((f) => /^\d+\.(?:mp4|json)$/.test(f)),
    'Unfinished pickup recording'
  )
  const rows = raw
    .filter((f) => f.endsWith('.json'))
    .map((f) => {
      const row = read(sub + f)
      const movie = f.replace('.json', '.mp4')
      assert(raw.includes(movie), 'Missing pickup ' + movie)
      return { ...row, file: sub + movie }
    })
  assert.equal(raw.length, 2 * rows.length, 'Orphan pickup')
  pickups = indexPickups(check.pickups, check.span, check.frames, rows)
}
const parts = []
for (const id of reels) {
  const take = folder(id)
  const prevEnd = parts.at(-1)?.end || 0
  const check = segment ? null : read(take + '/summary.json')
  if (check) {
    // The board, the chosen replies, and the chapter transitions must all have
    // happened on exactly the same tick as in the audio. Clocked input is 60 Hz.
    // A corrected opening can replace the complete first reels of a longer
    // take. Cuts may only coincide with real, independently encoded boundaries.
    assert(!check.pickups, 'Use PICKUPS for sparse recordings')
    conform(check, score, prevEnd, id)
  }
  const sub = take + '/picture/'
  const files = fs
    .readdirSync(sub)
    .filter((f) => /^\d+\.json$/.test(f))
    .sort()
  for (const name of files) {
    const baseReel = read(sub + name)
    if (baseReel.end <= Math.max(first, prevEnd) || baseReel.start >= end) continue
    const meta = pickups.get(baseReel.start) ?? baseReel
    assert.equal(meta.end, baseReel.end, 'Pickup changes reel length')
    const file = meta === baseReel ? sub + name.replace('.json', '.mp4') : meta.file
    pickups.delete(meta.start)
    assert.ok(
      meta.start < meta.end && meta.FPS === fps && meta.width === score.w && meta.height === score.h,
      'Wrong format ' + file
    )
    if (parts.length) assert.equal(parts.at(-1).end, meta.start, 'Discontinuity before ' + name)
    assert.equal(meta.bytes, fs.statSync(file).size)
    assert.equal(meta.sha256, await hash(file), 'Reel damaged ' + name)
    const track = probe(file).streams[0]
    assert.ok(
      track.codec_name === 'h264' &&
        Number(track.nb_frames) === meta.end - meta.start &&
        track.avg_frame_rate === fps + '/1'
    )
    assert.ok(track.width === score.w && track.height === score.h, 'Unexpected encoded size')
    assert.ok(Math.abs(+track.duration - (meta.end - meta.start) / fps) < 0.0001)
    parts.push({ ...meta, file })
  }
  if (check) assert.equal(parts.at(-1).end, check.frames, 'Missing reels in ' + id)
}
assert.ok(parts[0]?.start <= first && parts.at(-1)?.end >= end, 'Incomplete picture coverage')
if (!segment) {
  assert.equal(parts.at(-1).end, end)
  assert.equal(pickups.size, 0, 'Unused pickup reel')
} else for (const m of pickups.values()) assert(m.end <= first || m.start >= end, 'Pickup boundary drift')
const lines = ['ffconcat version 1.0']
for (const m of parts) {
  lines.push('file ' + safePath(m.file), 'duration ' + ((m.end - m.start) / fps).toFixed(7))
}
fs.writeFileSync(output + '/take.ffconcat', lines.join('\n') + '\n')
const bonus = score.fromArchive
const name = '水底の声　' + (segment ? 'プレイ映像' : bonus ? 'もう一つの結末' : '全編プレイ映像')
// A rehearsal made on the same game build can supply the transcript for
// an existing recording. Never accept a different route, timing or ending.
let transcript = null
if (!segment) {
  let source = score
  if (env.CAPTIONS) {
    assert.ok(/^[a-zA-Z0-9_-]+$/.test(env.CAPTIONS))
    source = read(folder(env.CAPTIONS) + '/summary.json')
    assert.equal(source.frames, frames)
    conform(source, score, 0, env.CAPTIONS)
    assert.ok(source.captions?.length, 'No subtitles in supplied rehearsal')
  }
  if (source.captions?.length) transcript = transcribe(source)
}
const notes = [';FFMETADATA1', 'title=' + name, 'comment=本編の操作をキーボードとマウスの入力で再現。']
const ch = cueSheet(score, { first, end, segment })
const times = chapterTimes(ch, fps, first)
for (let i = 0; i < ch.length; i++) {
  const m = ch[i],
    b = ch[i + 1]?.frame ?? end
  assert.ok(m.frame < b)
  notes.push('[CHAPTER]', 'TIMEBASE=1/' + fps, 'START=' + (m.frame - first), 'END=' + (b - first), 'title=' + m.title)
}
fs.writeFileSync(output + '/index.ffmeta', notes.join('\n') + '\n')
fs.writeFileSync(output + '/chapters.txt', times.join('\n') + '\n')
const tmp = output + '/print.mp4'
const dur = ((end - first) / fps).toFixed(9)
const ac = (first / fps).toFixed(9)
const trim = `trim=start_frame=${first - parts[0].start}:end_frame=${end - parts[0].start},setpts=PTS-STARTPTS`
const video = segment
  ? [
      '-vf',
      trim,
      '-c:v',
      'libx264',
      '-preset',
      env.PRESET || 'fast',
      '-threads',
      '7',
      '-crf',
      env.CRF || '17',
      '-pix_fmt',
      'yuv420p',
      '-color_primaries',
      'bt709',
      '-colorspace',
      'bt709',
      '-color_trc',
      'bt709'
    ]
  : ['-c:v', 'copy']
const aacRate = [24000, 32000, 44100, 48000].includes(rate) ? rate : 44100
const args = [
  '-v',
  'warning',
  '-y',
  '-nostdin',
  '-f',
  'concat',
  '-safe',
  '0',
  '-i',
  output + '/take.ffconcat',
  '-f',
  's16le',
  '-ar',
  String(rate),
  '-ac',
  '2',
  '-channel_layout',
  'stereo',
  '-ss',
  ac,
  '-i',
  samples,
  '-f',
  'ffmetadata',
  '-i',
  output + '/index.ffmeta',
  '-map',
  '0:v:0',
  '-map',
  '1:a:0',
  '-map_metadata',
  '2',
  '-map_chapters',
  '2',
  '-t',
  dur,
  ...video,
  // The route holds the end card past the last cue. Ease the remaining
  // ambient bed out under that card. Excerpts retain the original mix.
  ...(segment ? [] : ['-af', 'afade=t=out:st=' + (Number(dur) - 1.8).toFixed(6) + ':d=1.8']),
  '-c:a',
  'aac',
  '-ar',
  String(aacRate),
  '-b:a',
  '224k',
  '-movflags',
  '+faststart',
  '-movie_timescale',
  '60000',
  tmp
]
console.log('Reels', parts.length, first, end, 'duration', dur, 'chapters', ch.length)
const job = spawnSync('ffmpeg', args, { stdio: 'inherit' })
if (job.error) throw job.error
assert.equal(job.status, 0, 'mux')
const info = probe(tmp)
const [p, s] = info.streams
assert.equal(+p.nb_frames, end - first)
assert.equal(+s.sample_rate, aacRate)
assert.ok(+p.start_time === 0 && +s.start_time === 0 && Math.abs(+s.duration - Number(dur)) < 0.031)
assert.equal(info.chapters.length, ch.length)
for (let i = 0; i < ch.length; i++) {
  const c = info.chapters[i]
  assert.equal(c.tags.title, ch[i].title)
  assert.ok(Math.abs(Number(c.start_time) - (ch[i].frame - first) / fps) < 0.002)
}
const sha256 = await hash(tmp)
fs.writeFileSync(
  output + '/manifest.json',
  JSON.stringify({ info, parts, sha256, bytes: fs.statSync(tmp).size, first, end }, null, 2)
)
if (transcript) {
  for (const format of ['srt', 'vtt']) {
    fs.writeFileSync('releases/shiomi-' + tag + '.ja.' + format, subtitles(transcript, format))
  }
  fs.writeFileSync(output + '/dialogue.json', JSON.stringify(transcript))
}
fs.renameSync(tmp, 'releases/shiomi-' + tag + '.mp4')
console.log('Picture', p.nb_frames, s.duration, sha256)
