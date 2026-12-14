// Run without Chrome. The real playthrough is checked as part of assembly.
import assert from 'node:assert/strict'
import { parsePickups, indexPickups } from '../tools/journey/pickups.mjs'
import { captureDetail } from '../tools/journey/picture.mjs'
import { splitLine, subtitles, transcribe } from '../tools/journey/captions.mjs'
import { chapterTimes, cueSheet } from '../tools/journey/chapters.mjs'
import { conform } from '../tools/journey/conform.mjs'
import { after } from '../tools/journey/after.ts'
import { programme } from '../tools/journey/route.ts'

assert.deepEqual(captureDetail(undefined, 16 * 2 ** 30), { quality: 'normal', geometry: 'compact', hd: false })
assert.equal(captureDetail('low', 64 * 2 ** 30).hd, false)
assert.equal(captureDetail('high', 16 * 2 ** 30).geometry, 'fine')
assert.equal(captureDetail('ultra', 64 * 2 ** 30).geometry, 'epic')
assert.throws(() => captureDetail('hd', 8 * 2 ** 30), /MOVIE_QUALITY/)

const windows = '0-60,120-240'
assert.deepEqual(parsePickups(windows, 60, 270), [
  { start: 0, end: 60 },
  { start: 120, end: 240 }
])
assert.deepEqual(parsePickups(undefined, 0, 120), [])
for (const invalid of [
  '',
  '0-0',
  '-1-60',
  '0-60,',
  '0-60,60-120',
  '60-120,0-60',
  '0-180,120-240',
  '0-180,240-300',
  '1-60',
  '0-121',
  '0-60,x-120'
]) {
  assert.throws(() => parsePickups(invalid, 60, 270))
}
assert.throws(() => parsePickups(windows, 0, 270))
const pieces = [0, 120, 180].map((start) => ({ start, end: start + 60 }))
const selected = indexPickups(windows, 60, 240, pieces)
assert.equal(selected.size, 3)
assert.equal(selected.has(60), false)
assert.equal(selected.get(120), pieces[1])
assert.throws(() => indexPickups(windows, 60, 270, pieces), /Unfinished/)
assert.throws(() => indexPickups(windows, 60, 240, pieces.slice(1)), /Missing/)
assert.throws(() => indexPickups(windows, 60, 240, [...pieces, pieces[0]]), /Unexpected/)
assert.throws(() => indexPickups(windows, 60, 240, [pieces[0], { start: 120, end: 165 }, pieces[2]]), /partial/)
const main = programme()
const markers = (steps) => steps.filter(([op]) => op === 'mark').map(([, id]) => id)
assert.equal(new Set(markers(main)).size, markers(main).length)
for (const id of ['star', 'filing', 'candles']) {
  const bonus = after(id)
  const load = bonus.filter((step) => step[0] === 'click').slice(0, 2)
  assert.equal(load[0][1], '[data-do="load"]')
  assert.equal(load[1][1], '[data-do="slotLoad"][data-key="threshold59"]')
  assert.equal(markers(bonus)[0], 'atTheLatch')
  assert.equal(markers(bonus).at(-1), 'endOfPage')
  assert.ok(bonus.some(([action, wait, title]) => action === 'waitFor' && wait === 'farewell' && title === id))
}
assert.throws(() => after('self'), /Unknown bonus ending/)
assert.deepEqual(main, programme())

for (const speed of [24, 30, 60]) {
  const entry = (t, i) => [t, i, ['key', 'KeyQ'], [2.0001, 1.44, 3, 0.0947, -1.17], null, 'say', 'cold']
  const score = {
    speed,
    frames: 2 * speed,
    first: 0,
    ending: 'portion',
    abnormal: [],
    history: [entry(0, 0), entry(0.983, 1), entry(1, 2)],
    passed: [
      ['first', 0.5, 0, 0],
      ['second', 1, 1, 1.15]
    ],
    story: [
      [0, '', '', null, null],
      [1, 'film', 'portion', 'shop61', null]
    ],
    changes: [
      [1, 1, 'shop61'],
      [2, 1.5, 'shop61']
    ]
  }
  const captions = [
    { start: 0, end: 60, film: 'eye', at: 1.25, text: '水の底で、呼び出し音が鳴り始める。' },
    { start: 60, end: 94, key: 'a', text: 'もしもし。', who: '父' },
    { start: 94, end: 120, key: 'a', text: 'もしもし。', who: '受話器' }
  ]
  const transcript = transcribe({ ...score, captions })
  assert.equal(transcript[0].spoken, false)
  assert.equal(transcript[1].end, 1567)
  assert.equal(transcript[2].start, transcript[1].end)
  assert.match(subtitles(transcript, 'srt'), /00:00:01,000 --> 00:00:01,567\n【父】もしもし。/)
  assert.match(subtitles(transcript, 'vtt'), /^WEBVTT[^]*00:00:01\.567 --> 00:00:02\.000\n【受話器】もしもし。/)
  assert.throws(() => transcribe({ ...score, captions: captions.toReversed() }), /outside timeline/)
  assert.throws(() => transcribe({ ...score, captions: [{ ...captions[0], text: 'missing' }] }), /Unmatched/)
  assert.equal(splitLine('おかえり。'), 'おかえり。')
  assert.equal(
    splitLine('【澪】あの日の手帳が出てきた。受話器の下にはさんであった。'),
    '【澪】あの日の手帳が出てきた。\n受話器の下にはさんであった。'
  )
  const excerpt = cueSheet(score, { first: speed, segment: true })
  assert.deepEqual(chapterTimes(excerpt, speed, speed), ['00:00:00　水底の声'])
  assert.throws(() => cueSheet(score, { first: speed }), /excerpts/)
  assert.throws(() => cueSheet(score), /Missing chapter cue eye/)
  const alternate = {
    ...score,
    fromArchive: 'filing',
    ending: 'filing',
    frames: 121 * speed,
    passed: [
      ['atTheLatch', 9],
      ['whoCalls', 61],
      ['footstool', 78.5]
    ],
    story: [
      [90, 'film', 'filing', 'table58'],
      [110, '', '', 'table58']
    ]
  }
  const cues = cueSheet(alternate)
  assert.deepEqual(
    cues.map((c) => c.frame),
    [0, 9, 61, 78.5, 90, 110].map((x) => x * speed)
  )
  assert.deepEqual(chapterTimes(cues, speed).slice(2), [
    '00:01:01　黒電話',
    '00:01:18　足台',
    '00:01:30　終幕',
    '00:01:50　エンドクレジット'
  ])
  assert.throws(() => cueSheet({ ...alternate, passed: alternate.passed.slice(0, 2) }), /cue footstool/)
  assert.throws(() => cueSheet({ ...alternate, frames: 110 * speed }), /Out of order/)
  assert.throws(() => cueSheet({ ...alternate, story: [[90, 'film', 'star']] }), /last shot/)
  const head = {
    ...score,
    frames: speed,
    ending: null,
    history: score.history.slice(0, 2),
    passed: score.passed.slice(0, 1),
    story: score.story.slice(0, 1),
    changes: score.changes.slice(0, 1)
  }
  conform(head, score, 0, 'title')
  conform(score, score, speed, 'overlap')
  conform({ ...score, first: speed }, score, speed, 'tail')
  function reject(change, pattern, end = 0) {
    const take = structuredClone(score)
    change(take)
    assert.throws(() => conform(take, score, end, 'bad'), pattern)
  }
  reject((t) => {
    t.history[1][2][1] = 'KeyE'
  }, /history/)
  reject((t) => {
    t.history[1][3][0] += 0.05
  }, /Camera/)
  reject((t) => {
    t.story[1][0] += 1 / 60
  }, /story/)
  reject((t) => {
    t.changes.pop()
  }, /changes/)
  reject((t) => {
    t.passed[1][1] = 1.017
  }, /passed/)
  reject((t) => {
    t.ending = 'star'
  }, /ending/)
  reject((t) => {
    t.fromArchive = 'filing'
  }, /save/)
  reject(
    (t) => {
      t.first = speed + 1
    },
    /coverage/,
    speed
  )
  reject((t) => {
    t.abnormal.push('error')
  }, /Page errors/)
  const offByOne = structuredClone(head)
  offByOne.history.pop()
  assert.throws(() => conform(offByOne, score, 0, 'missing last tick'), /history/)
}
console.log('Four journeys, save menu, 24/30/60 fps, action and pose checks at reel boundaries')
