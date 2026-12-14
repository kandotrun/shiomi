import assert from 'node:assert/strict'

// Rehearsal, sound, and picture all advance gameplay at 60 ticks per second.
// A 24 or 30 fps frame can contain several events. Undo the millisecond
// rounding of the event log before cutting it at a reel boundary.
export function conform(take, score, prevEnd, id) {
  const label = ' at ' + id
  assert.equal(take.speed, score.speed, 'Different picture rate' + label)
  assert.equal(take.fromArchive, score.fromArchive, 'Different starting save' + label)
  assert.equal(take.abnormal.length, 0, 'Page errors' + label)
  assert.ok(
    take.first >= 0 && take.first <= prevEnd && take.frames > prevEnd && take.frames <= score.frames,
    'Missing picture coverage' + label
  )
  if (take.frames === score.frames) assert.equal(take.ending, score.ending, 'Different ending' + label)
  const tick = Math.round((take.frames * 60) / score.speed)
  // Commands, scene changes and bookmarks are stamped before each tick.
  // The steps counter is stamped after a frame has been rendered.
  for (const name of ['history', 'story', 'passed', 'changes']) {
    const col = name === 'passed' || name === 'changes' ? 1 : 0
    const expected = score[name].filter((row) => Math.round(row[col] * 60) < tick + Number(name === 'changes'))
    const actual = take[name]
    assert.equal(actual.length, expected.length, 'Different ' + name + ' length' + label)
    for (let i = 0; i < actual.length; i++) {
      const why = 'Different ' + name + ' entry ' + i + label
      if (name === 'passed') {
        // The last field is an unrounded distance, not part of the event.
        assert.deepEqual(actual[i].slice(0, 3), expected[i].slice(0, 3), why)
      } else if (name === 'history') {
        const [time, index, action, pose, ...ui] = actual[i]
        const [t, j, op, point, ...hud] = expected[i]
        assert.deepEqual([time, index, action, ...ui], [t, j, op, ...hud], why)
        // Inputs and event times must be exact. Allow one unit of the logged
        // camera precision for cross-platform trigonometry.
        assert.ok(
          pose.length === point.length && pose.every((v, k) => Math.abs(v - point[k]) < 0.000101),
          'Camera moved: ' + why
        )
      } else assert.deepEqual(actual[i], expected[i], why)
    }
  }
}
