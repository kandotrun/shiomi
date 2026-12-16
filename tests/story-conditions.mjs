import { strict as assert } from 'node:assert'
import { has } from '../src/story/language.js'

const condition = 'ready key|pass !closed'
assert.equal(has({ ready: true, key: true }, condition), true)
assert.equal(has({ ready: true, pass: true }, condition), true)
assert.equal(has({ ready: true }, condition), false)
assert.equal(has({ pass: true }, condition), false)
assert.equal(has({ ready: true, key: true, closed: true }, condition), false)
