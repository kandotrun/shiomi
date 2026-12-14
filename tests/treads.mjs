import assert from 'node:assert/strict'
import { Shoes, floorSound, cell, floors, pairs } from '../src/audio/treads.ts'
import { Sound } from '../src/audio/mix.js'
assert.equal(floorSound('rim', false, false, false), 'steel')
assert.equal(floorSound('vinyl', false, false, false), 'mat')
assert.equal(floorSound('wood', false, false, false), 'oak')
assert.equal(floorSound('wood', true, false, false), 'child')
assert.equal(floorSound('wood', false, true, false), 'tide')
assert.equal(floorSound('hard', false, false, false), 'sole')
assert.equal(floorSound('rim', false, false, true), 'deck')
assert.equal(floorSound('wet', false, false, true), 'deck')
assert.equal(floorSound('wet', false, false, false), 'tide')
let count = 0
for (const floor of floors) {
  const shoe = new Shoes()
  const offsets = new Set(),
    last = [-1, -1]
  for (let i = 0; i < 128; i++) {
    const hit = shoe.land(floor, (i % 10) * 0.1)
    const n = hit.offset / cell
    assert.equal(Math.floor(n / (2 * pairs)), floors.indexOf(floor))
    const side = i % 2
    assert.equal(n % 2, side)
    assert.notEqual(last[side], n)
    assert.ok(side === 0 ? hit.pan < 0 : hit.pan > 0)
    assert.ok(hit.gain > 0 && hit.gain <= 1.3 && hit.rate < 1.1)
    assert.ok(hit.offset + cell <= floors.length * 2 * pairs * cell)
    last[side] = n
    offsets.add(n)
  }
  assert.equal(offsets.size, pairs * 2)
}
for (const fps of [20, 24, 30, 48, 60, 72, 90, 120, 144, 165, 240]) {
  for (const [speed, child, duck, target] of [
    [1.21, true, false, 2.44],
    [1.779, false, false, 2.03],
    [2.622, false, false, 2.55],
    [5.644, false, false, 3.58],
    [0.89, false, true, 1.3],
    [1.55, false, true, 2.26]
  ]) {
    const shoe = new Shoes(),
      contacts = []
    for (let j = 0; j < fps * 30; j++) {
      const hit = shoe.walk(1 / fps, speed / fps, 'sole', child, duck)
      if (hit) {
        const t = j / fps
        assert.ok(!contacts.length || t - contacts.at(-1) >= 0.218 - 1e-8)
        assert.ok(hit.gain > 0 && hit.gain < 1 && hit.rate >= 0.91 && hit.rate < 1.12)
        contacts.push(t)
      }
    }
    assert.ok(Math.abs(contacts.length / 30 - target) < 0.045, [fps, speed, contacts.length])
    for (let i = 0; i < fps * 4; i++) assert.equal(shoe.walk(1 / fps, 0, 'oak', child, duck), null)
    shoe.land('oak', 0.76)
    for (let j = 0; j < Math.floor(0.216 * fps); j++)
      assert.equal(shoe.walk(1 / fps, speed / fps, 'oak', child, duck), null)
    count += contacts.length
  }
}
const audio = new Sound(),
  calls = []
audio.ctx = {
  currentTime: 7.25,
  createBufferSource: () => ({
    playbackRate: {},
    connect() {},
    start(...params) {
      calls.push(params)
    }
  })
}
audio.pos = audio.bus = () => ({})
audio.play = (k) => calls.push('fallback ' + k)
const shoe = new Shoes()
const hit = shoe.land('deck', 0.85)
for (const b of [null, { duration: 2.2 }]) {
  audio.getFile = async () => b
  await audio.prepareFootfalls()
  audio.tread(hit, 'wet')
  assert.equal(calls.pop(), 'fallback wet')
}
audio.getFile = async () => ({ duration: floors.length * pairs * 2 * cell })
await audio.prepareFootfalls()
audio.tread(hit, 'wet')
assert.deepEqual(calls.pop(), [7.25, hit.offset, cell - 0.047])
audio.paused = true
audio.tread(hit, 'wet')
assert.equal(calls.length, 0)
console.log(
  floors.length + ' materials, ' + count + ' contacts at eleven frame rates. No stacked landings, no missing-sheet silence.'
)
