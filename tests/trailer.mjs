import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { trailerFiles } from '../tools/trailer.mjs'

const files = trailerFiles('.')
const playlist = files.get('index.m3u8').toString()
const parts = playlist.match(/^part-\d+\.m4s$/gm)
const lengths = [...playlist.matchAll(/^#EXTINF:([\d.]+),/gm)].map(match => Number(match[1]))
assert(playlist.includes('#EXT-X-MAP:URI="init.mp4"') && playlist.trimEnd().endsWith('#EXT-X-ENDLIST'))
assert(parts.length > 0 && lengths.every(n => n > 0) && lengths.length === parts.length)
const duration = lengths.reduce((a, b) => a + b, 0)
assert(Math.abs(duration - 36) < 0.001)

const fragments = parts.map(name => files.get(name))
assert(fragments.every(chunk => chunk.toString('ascii', 4, 8) === 'moof'))
const movie = files.get('shiomi.mp4')
assert(movie.length < 25 * 1024 * 1024)
assert(Buffer.concat([files.get('init.mp4'), ...fragments]).equals(movie))

// The data saver / non-streaming option is a conventional fast-start MP4.
const compact = files.get('compact.mp4')
assert(compact.length < 10 * 1024 * 1024 && compact.length < movie.length)
assert.equal(compact.toString('ascii', 4, 8), 'ftyp')
assert(compact.indexOf('moov') > 0 && compact.indexOf('moov') < compact.indexOf('mdat'))

const seconds = stamp => stamp.split(':').reduce((n, field) => n * 60 + Number(field), 0)
const html = files.get('index.html').toString()
assert(html.includes('src="compact.mp4"') && html.includes('href="shiomi.mp4"'))
assert(html.includes('src="index.m3u8"'))
const secondsOnCover = Number(html.match(/<time datetime="PT(\d+)S">/)?.[1])
const secondsWhileLoading = Number(files.get('play.js').toString().match(/stream\.duration = (\d+)/)?.[1])
assert.equal(secondsOnCover, Math.round(duration))
assert.equal(secondsWhileLoading, secondsOnCover, 'scrubber and title card disagree')
for (const language of ['ja', 'en']) {
  assert(html.includes('src="' + language + '.vtt"'))
  const [header, ...cues] = files.get(language + '.vtt').toString().trim().split(/\n\n+/)
  assert(header === 'WEBVTT' && cues.length > 0)
  let last = 0
  for (const cue of cues) {
    const [range, ...lines] = cue.split('\n')
    const [from, to] = range.split(' --> ').map(seconds)
    assert(from >= last && to > from && to <= duration + 0.001 && lines.length > 0, cue)
    last = to
  }
}

const preview = readFileSync('trailer/preview.webp')
assert(preview.includes('WEBP') && preview.includes('ANIM'))
console.log('Trailer: MP4 matches all ' + parts.length + ' fragments, Japanese and English captions in range')
