import assert from 'node:assert/strict'
import { norm, sub } from '../src/core/math.ts'
import { layout, canStand, findTargets } from '../src/play/space.js'
import { fresh, afford } from '../src/play/director.js'
const s = fresh()
s.room = 'night'
s.flags = { adult: true, watch: true }
const g = layout(s.room),
  p = g.points.switch
let n = 0
// The cabinet and its wiring keep the player's shoulders off the door.
// Aimed from the floor in front of the machine, the lever remains visible.
for (let x = 0.35; x < 1.95; x += 0.085) {
  for (let z = 0.749; z <= 1.67; z += 0.072) {
    if (!canStand(g, x, z)) continue
    for (const y of [1.06, 1.574]) {
      const eye = [x, y, z]
      if (Math.hypot(...sub(eye, p)) > 1.8) continue
      s.player = { x, y, z }
      const hit = findTargets(s, eye, norm(sub(p, eye)), (room, key) => afford(s, room, key))
      assert.equal(hit?.id, 'switch', eye.join(' '))
      n++
    }
  }
}
assert(!canStand(g, 1.779, 0.464))
assert(n > 140)
console.log(n, 'directions to the first switch are clear from either standing height')
