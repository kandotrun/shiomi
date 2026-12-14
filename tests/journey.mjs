// Run without Chrome. The real playthrough is checked as part of assembly.
import assert from 'node:assert/strict'
import { conform } from '../tools/journey/conform.mjs'
import { after } from '../tools/journey/after.ts'
import { programme } from '../tools/journey/route.ts'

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
