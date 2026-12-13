import assert from 'node:assert/strict'
import { layout } from '../src/play/space.js'
import { breakerAt, shelterAt, Swash } from '../src/audio/shore.ts'
import { cutwater as q, islands, wharfPoles, westSpray } from '../src/graphics/quay.ts'

const g = layout('waiting')
const near = (x, y, d = 0.00001) => assert.ok(Math.abs(x - y) < d, x + ' vs ' + y)
near(q.water, g.water)
assert.equal(new Set(westSpray.map(([x, z]) => x + '/' + z)).size, westSpray.length)
for (const [x, z, w, d] of islands) {
  const wlk = g.walk.find((t) => Math.abs(t.x - x) < 0.0001 && Math.abs(t.z - z) < 0.0001 && t.tag === 'wet')
  assert(wlk)
  near(wlk.w * 2, w)
  near(wlk.d * 2, d)
  for (const [px, pz, r] of wharfPoles)
    assert(
      Math.hypot(Math.max(0, Math.abs(x - px) - w / 2), Math.max(0, Math.abs(z - pz) - d / 2)) > r,
      'fender inside the pier at ' + px + ' ' + pz
    )
}
for (const [mesh, test, z] of [
  ['westTicket', 'linked', 10.275],
  ['westStub', '!linked', 20.775]
]) {
  const p = g.phases.find((t) => t.mesh === mesh)
  assert.equal(p.test, test)
  near(p.surfaces[0].z, z)
  assert(p.surfaces[0].y + p.drop[1] < q.water)
}
const [x, z, w, d] = q.building
const roof = g.walk.find((t) => t.tag === 'wet' && t.y > 3)
near(roof.y, q.roof + q.floor)
near(roof.x, x)
near(roof.z, z)
near(shelterAt(...g.points.seven40), 1)
near(shelterAt(...g.points.line40), 0)
near(shelterAt(...g.points.left40), 0)
near(shelterAt(x, 1.818, z), 1)
for (const [dx, dz] of [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1]
]) {
  let last = 1
  for (let i = -80; i <= 82; i++) {
    const f = shelterAt(x + (w / 2 + i * 0.02) * dx, 1.79, z + (d / 2 + i * 0.02) * dz)
    assert(f <= last && last - f < 0.031 && f >= 0 && f <= 1)
    last = f
  }
  near(last, 0)
}
const treads = g.walk.filter((b) => b.tag === 'rim' && b.x < -2.58 && b.z > 29.6 && b.w < 0.65).sort((a, b) => a.z - b.z)
assert.equal(treads.length, 17)
treads.forEach((b, i) => near(b.y, q.floor + (q.roof * (i + 1)) / 17))
let blasts = 0,
  loud = 0
const outside = new Swash(),
  inside = new Swash()
const bed = {
  noise() {
    blasts++
  },
  tone() {}
}
const ear = { x: -1.233, z: 24.971, yaw: 0.161 }
for (let n = 0; n < 510; n++) {
  const t = n * 0.063
  const a = breakerAt(t, ear, 1, false, true)
  const b = breakerAt(t, { x: -ear.x, z: -ear.z, yaw: ear.yaw + Math.PI }, -1, false, true)
  const c = breakerAt(t, { ...ear, yaw: ear.yaw + Math.PI }, 1, false, true)
  assert.equal(a.hit, b.hit)
  near(a.level, b.level)
  near(a.pan, b.pan)
  near(a.pan, -c.pan)
  assert(Math.abs(a.pan) <= 0.932)
  if (a.level > 0.36 && a.rate > 0.19) loud++
  inside.play(
    t,
    ear,
    1,
    {
      noise() {
        assert.fail('exterior splash in closed room')
      },
      tone() {}
    },
    false,
    true,
    1
  )
  outside.play(t, ear, 1, bed, false, true, 0)
}
assert(loud > 20 && blasts > 5 && blasts < 530)
console.log('Terminal alignment, 17 treads, doorway acoustics and reflected sea orientation checked')
