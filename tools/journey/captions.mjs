// Convert the game's actual subtitle changes to timed, searchable text.
// The simulation clock is always 60 Hz, independent of the movie frame rate.
import assert from 'node:assert/strict'
import { reels } from '../../src/cinema/film.js'
import { performances } from '../../src/story/performances.js'

function words(entry) {
  if (!entry.film) return { who: entry.who, key: entry.key }
  const shot = reels[entry.film].lines.findLast(
    ([at, key]) => at <= entry.at && (performances[key]?.text ?? key) === entry.text
  )
  assert.ok(shot, 'Unmatched intertitle in ' + entry.film)
  const speech = performances[shot[1]]
  return { who: speech?.who ?? '', key: speech?.key ?? '' }
}

export function transcribe(score) {
  const limit = Math.round((score.frames * 60) / score.speed)
  let previous = 0
  return score.captions.map((entry) => {
    const { start, end, text } = entry
    assert.ok(
      Number.isInteger(start) && Number.isInteger(end) && start >= previous && end > start && end <= limit,
      'Caption outside timeline'
    )
    const { who, key } = words(entry)
    assert.ok(text && typeof who === 'string' && !/[\r\n<>]/.test(who + text), 'Invalid caption')
    previous = end
    return { start: Math.round((start * 1000) / 60), end: Math.round((end * 1000) / 60), who, text, spoken: Boolean(key) }
  })
}

// Balance two lines around a pause or particle. Avoid starting a line with
// punctuation or splitting a pair of ellipses, a speaker name, or a number.
export function splitLine(value) {
  const chars = [...value]
  const length = chars.length
  if (length <= 23) return value
  const max = Math.max(25, Math.ceil(length / 2) + 2)
  let winner = Infinity,
    index = 0
  for (let i = length - max; i <= max; i++) {
    const a = chars[i - 1],
      b = chars[i]
    if (
      i <= 0 ||
      i >= length ||
      i <= value.indexOf('】') ||
      /[「『（【　]/.test(a) ||
      /[、。？！…」』）】ーっッゃゅょャュョぁぃぅぇぉァィゥェォ]/.test(b) ||
      /[０-９0-9]{2}/.test(a + b)
    )
      continue
    let cost = Math.abs(length / 2 - i)
    if (/[。！？、」]/.test(a)) cost -= 5
    else if (/[はがにもとでてをへよ]/.test(a)) cost -= 2
    if (b === '　') cost -= 2
    if (cost < winner) {
      winner = cost
      index = i
    }
  }
  return index ? chars.slice(0, index).join('') + '\n' + chars.slice(index).join('').trimStart() : value
}

export function subtitles(cues, type = 'srt') {
  const vtt = type === 'vtt'
  assert.ok(vtt || type === 'srt')
  const stamp = (ms) =>
    new Date(ms)
      .toISOString()
      .slice(11, 23)
      .replace('.', vtt ? '.' : ',')
  const blocks = cues.map(({ start, end, who, text }, i) => {
    const body = splitLine((who ? '【' + who + '】' : '') + text)
    return (
      (vtt ? '' : i + 1 + '\n') + stamp(start) + ' --> ' + stamp(end) + '\n' + (vtt ? body.replaceAll('&', '&amp;') : body)
    )
  })
  return (vtt ? 'WEBVTT\n\n' : '') + blocks.join('\n\n') + '\n'
}
