import assert from 'node:assert/strict'
import { pace54, picture54, seconds54, contact54 } from '../src/play/leader54.ts'
import { timing } from '../src/audio/timing.js'
import { throw52, shadow52 } from '../src/play/shadow52.ts'
import { two } from '../src/story/two.js'
import { six } from '../src/story/six.js'
import sharp from 'sharp'
const sheet = await sharp('assets/images/roll52.webp').greyscale().raw().toBuffer({ resolveWithObject: true })
assert.equal(sheet.info.width, 4096)
assert.equal(sheet.info.height, 2048)
const early = [{ at: 0 }, { at: 0.22 }],
  late = [{ at: 0 }, { at: 4.997 }]
const first = pace54(early),
  last = pace54(late)
assert(first[3] < last[3])
assert(timing.comeToo572 <= seconds54 - 1.286)
for (const tape of [
  undefined,
  [],
  early,
  late,
  [{ at: Infinity }, { at: NaN }],
  Array.from({ length: 40 }, (_, i) => ({ at: i / 8 }))
]) {
  const cadence = pace54(tape)
  assert.equal(cadence[5], 6.417)
  for (let i = 1; i < 6; i++) assert(cadence[i] - cadence[i - 1] > 0.379)
  for (const hz of [15, 30, 60, 144]) {
    for (let tick = 0; tick < hz * (seconds54 + 1); tick++) {
      const t = tick / hz
      const { parent54: a, pupil54: b } = picture54(t, cadence, false, t - 9)
      assert(a[0] < b[0])
      assert(a.every(Number.isFinite) && b.every(Number.isFinite))
      for (const x of [a, b]) {
        assert(Number.isInteger(x[3]) && x[3] >= 0 && x[3] <= 15)
        assert(x[1] > throw52.cy - throw52.height / 2)
        assert(x[1] + x[2] < throw52.cy + throw52.height / 2)
      }
    }
  }
}
// Rasterise the projected hands near their meeting points and verify that
// the fingers overlap at the actual atlas coordinates. A gap of one millimetre
// is easy to miss with only a wide screenshot.
function print([x, base, h, n], sign, off, u, v) {
  const i = Math.round(((u - x) / h) * 450 * sign + 112),
    j = Math.round(483 - ((v - base) / h) * 450)
  if (i < 0 || i >= 256 || j < 0 || j >= 512) return 0
  return sheet.data[(j + Math.floor(n / 8) * 512 + off) * 4096 + i + 2048 + (n % 8) * 256]
}
for (const still of [true, false]) {
  const { parent54: a, pupil54: b } = picture54(seconds54 + 2, first, still, 2)
  const c = contact54(shadow52(-0.994, 1.574, 5.001, 1.571), 2, still)
  const d = [c[0], 0.706, c[1] - 0.706, 15]
  let left = 0,
    right = 0
  for (let j = 0; j < 420; j++)
    for (let i = 0; i < 110; i++) {
      const y = 1.332 + j * 0.001
      let x = -0.048 + i * 0.001
      if (print(a, 1, 0, x, y) > 104 && print(b, -1, 1024, x, y) > 104) left++
      x += 0.647
      if (print(d, -1, 0, x, y) > 104 && print(b, -1, 1024, x, y) > 104) right++
    }
  console.log('Overlap of the two pairs of hands (mm²)', left, right)
  assert(left > 4 && right > 4)
}
const jobs = six.jobs.filter((j) => j.id.endsWith('54'))
assert.deepEqual(
  jobs.map((j) => j.id),
  ['letIn54', 'pair54', 'third54', 'carry54']
)
assert(two.jobs.some((j) => j.id === 'playedChime'))
