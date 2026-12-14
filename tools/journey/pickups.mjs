// Optional picture retakes, always on the original frame clock. A pickup is
// an entire reel (or several). Cuts and crossfades inside a reel are forbidden.
import assert from 'node:assert/strict'

export function parsePickups(value, span, limit) {
  if (value === undefined) return []
  assert(typeof value === 'string' && /^\d+-\d+(,\d+-\d+)*$/.test(value), 'Use PICKUPS=start-end,start-end in frames')
  assert(Number.isSafeInteger(span) && span > 0, 'Pickups require a positive REEL length')
  let last = -1
  return value.split(',').map((pair) => {
    const [start, end] = pair.split('-').map(Number)
    assert(
      Number.isSafeInteger(start) && Number.isSafeInteger(end) && start > last && end > start && end <= limit,
      'Check pickup order and duration'
    )
    assert(start % span === 0 && end % span === 0, 'Pickups must align with reel boundaries')
    last = end
    return { start, end }
  })
}

export function indexPickups(value, span, limit, files) {
  const ranges = parsePickups(value, span, limit)
  assert.equal(ranges.at(-1)?.end, limit, 'Unfinished pickups')
  const selected = new Map()
  let i = 0
  for (const { start, end } of ranges) {
    for (let frame = start; frame < end; frame += span) {
      const part = files[i++]
      assert(part && part.start === frame && part.end === frame + span, 'Missing or partial pickup at ' + frame)
      selected.set(frame, part)
    }
  }
  assert.equal(i, files.length, 'Unexpected pickup')
  return selected
}
