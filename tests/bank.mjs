import assert from 'node:assert/strict'
import { AudioBank } from '../src/audio/bank.ts'
import { Sound } from '../src/audio/mix.js'
const sample = (length) => ({ length, numberOfChannels: 2 })
const bank = new AudioBank(800, 3)
let opens = 0
const load = async () => {
  opens++
  return sample(30)
}
const request = bank.request('first', load)
assert.equal(bank.request('first', load), request)
await request
assert.equal(opens, 1)
await bank.request('second', load)
await bank.request('third', load)
await bank.request('first', load)
await bank.request('fourth', load)
assert.equal(bank.has('second'), false)
assert.equal(bank.bytes, 720)
await bank.request('tune', async () => sample(81))
assert.equal(bank.size, 1)
assert.equal(bank.bytes, 648)
assert.equal(
  await bank.request('wire', async () => {
    throw Error('offline')
  }),
  null
)
assert.equal(bank.has('wire'), false)
await bank.request('wire', load)
assert.equal(bank.bytes, 240)
let resolve
const film = bank.request('scene', () => new Promise((r) => (resolve = r)))
bank.delete('scene')
await bank.request('scene', load)
resolve(sample(200))
await film
assert.equal(bank.bytes, 480)
assert.equal((await bank.request('scene', load)).length, 30)
const playing = await bank.request('uncacheable', async () => sample(488))
assert.equal(playing.length, 488)
assert.equal(bank.size, 0)
const mixer = new Sound()
const active = []
mixer.ctx = {
  createBufferSource: () => ({
    loop: false,
    connect() {},
    start() {
      active.push(this)
    },
    stop() {}
  })
}
mixer.level = () => {}
mixer.bus = () => ({})
mixer.getFile = (k) => mixer.cache.request(k, load)
await Promise.all([mixer.playMusic('leads'), mixer.playMusic(null), mixer.playMusic('leads')])
assert.equal(active.length, 1)
assert.equal(mixer.music.node, active[0])
console.log('Decoded PCM budget, shared loads, abandoned clips, failed requests, and rapid cue changes')
