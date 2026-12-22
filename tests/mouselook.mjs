import assert from 'node:assert/strict'
import { gain, adjust, MouseLook } from '../src/play/mouselook.ts'
for (const bad of [undefined, NaN, {}, null, Infinity, '0.5']) assert.equal(gain(bad), 1)
for (const [value, code, expected] of [
  [0.1, 'Comma', 0.1],
  [0.66, 'Comma', 0.61],
  [1.03, 'Period', 1.08],
  [2.99, 'Period', 3],
  [3, 'Digit0', 1],
  [1, 'KeyP', undefined]
])
  assert.equal(adjust(value, code), expected)
const doc = (globalThis.document = new EventTarget())
let requests = 0,
  releases = 0,
  pauses = 0,
  focused = true
doc.hasFocus = () => focused
doc.exitPointerLock = () => {
  releases++
}
const css = new Set()
const canvas = {
  classList: { add: (k) => css.add(k), remove: (k) => css.delete(k) },
  requestPointerLock() {
    requests++
  }
}
const mouse = new MouseLook(canvas, () => pauses++)
const change = (el) => {
  doc.pointerLockElement = el
  doc.dispatchEvent(new Event('pointerlockchange'))
}
mouse.start()
mouse.start(true)
assert.equal(requests, 1)
assert(mouse.accepts(canvas))
assert(!mouse.accepts(doc))
// A card appeared before the browser replied.
mouse.stop()
change(canvas)
assert.equal(releases, 1)
assert(!mouse.accepts(canvas))
assert(!css.has('looking'))
// The card closed, but the asynchronous release has yet to arrive.
mouse.start()
change(null)
assert.equal(pauses, 0)
assert.equal(requests, 2)
change(canvas)
assert(mouse.fixed)
assert(mouse.accepts(doc))
focused = false
assert(!mouse.accepts(canvas))
focused = true
// External loss (Escape). The actual menu controls resumption.
change(null)
assert.equal(pauses, 1)
assert.equal(requests, 2)
assert(!mouse.accepts(canvas))
mouse.start()
doc.dispatchEvent(new Event('pointerlockerror'))
assert(mouse.accepts(canvas))
mouse.start()
assert.equal(requests, 3)
mouse.start(true)
assert.equal(requests, 4)
change(canvas)
mouse.stop()
mouse.stop()
change(null)
assert.equal(pauses, 1)
assert.equal(releases, 2)
// A browser policy may reject without dispatching pointerlockerror. A new
// real keystroke should retry. A previous attempt must not unlock this one.
let decline,
  attempts = 0
canvas.requestPointerLock = () => {
  attempts++
  return new Promise((resolve, reject) => {
    decline = reject
  })
}
mouse.start()
assert(mouse.accepts(canvas))
decline(new Error('no activation'))
await Promise.resolve()
assert(mouse.accepts(canvas))
mouse.start(true)
const old = decline
doc.dispatchEvent(new Event('pointerlockerror'))
mouse.start(true)
old(new Error('late failure'))
await Promise.resolve()
mouse.start(true)
assert.equal(attempts, 3)
change(canvas)
assert(mouse.fixed)
mouse.stop()
change(null)
// Returning to a visible tab should not capture until another gesture.
doc.hidden = true
mouse.start(true)
assert.equal(attempts, 3)
doc.hidden = false
mouse.start()
assert.equal(attempts, 3)
mouse.start(true)
assert.equal(attempts, 4)
change(canvas)
assert(mouse.accepts(doc))
mouse.stop()
change(null)
assert.equal(pauses, 1)
canvas.requestPointerLock = undefined
mouse.start()
assert(mouse.accepts(canvas))
mouse.stop()
assert(!mouse.accepts(canvas))

// Synchronous throws, missing API, or rejected promises from exitPointerLock
// must never wedge `leaving`, and late exit rejections must not affect a newer stop().
let exitReject
let retryAttempts = 0
let resolveSilent
canvas.requestPointerLock = () => {
  retryAttempts++
  return new Promise((resolve) => {
    resolveSilent = resolve
  })
}
doc.pointerLockElement = canvas
doc.exitPointerLock = () => {
  throw new Error('SecurityError')
}
mouse.stop()
doc.pointerLockElement = null
mouse.start(true)
assert(mouse.accepts(canvas))
assert.equal(retryAttempts, 1)

// A requestPointerLock promise that resolves without locking must clear requesting.
resolveSilent()
await Promise.resolve()
mouse.start(true)
assert.equal(retryAttempts, 2)
change(canvas)

// Missing exitPointerLock must not wedge leaving.
doc.exitPointerLock = undefined
mouse.stop()
doc.pointerLockElement = null
mouse.start(true)
assert(mouse.accepts(canvas))
assert.equal(retryAttempts, 3)
change(canvas)

// Rejected exitPointerLock promise clears leaving cleanly.
doc.exitPointerLock = () =>
  new Promise((_, reject) => {
    exitReject = reject
  })
mouse.stop()
assert(!mouse.accepts(canvas))
exitReject(new Error('exit rejected'))
await Promise.resolve()
doc.pointerLockElement = null
mouse.start(true)
assert(mouse.accepts(canvas))
assert.equal(retryAttempts, 4)
change(canvas)

// A stale exit rejection arriving after pointerlockchange + a second stop must not clear the new leaving state.
let staleExitReject
let exitCalls = 0
doc.exitPointerLock = () => {
  exitCalls++
  return new Promise((_, reject) => {
    if (exitCalls === 1) staleExitReject = reject
  })
}
mouse.stop()
change(null)
mouse.start(true)
change(canvas)
mouse.stop()
staleExitReject(new Error('stale exit'))
await Promise.resolve()
mouse.start()
change(null)
assert.equal(pauses, 1)

console.log('Mouse sensitivity, escape, capture races and no-lock controls verified')
