import assert from 'node:assert/strict'
import { Stage } from '../src/place/stage.ts'
import { M, trace } from '../src/graphics/mesh.ts'
import { stage } from '../src/place/index.js'
import { camera } from '../src/graphics/render.js'
import { lookAt, PI } from '../src/core/math.ts'
import { lattice, sampling, plan, measureSorted, levels, visible, patchWords } from '../src/graphics/refinement.ts'

// Every decimated index span must still cover the full unit square with
// oriented triangles and exactly four coincident corners.
for (let u = 1; u <= 128; u *= 2)
  for (let v = 1; v <= 128; v *= 2) {
    const { index, runs, uv } = lattice(u, v)
    const N = (u + 1) * (v + 1)
    let n = 0
    for (let dy = 1, Y = 0; dy <= v; dy *= 2, Y += 8)
      for (let dx = 1, X = 0; dx <= u; dx *= 2, X++) {
        assert.equal(runs[Y + X], 2 * n)
        let end = n + (6 * u * v) / (dx * dy),
          area = 0
        for (; n < end; n += 3) {
          const a = 2 * index[n],
            b = 2 * index[n + 1],
            c = 2 * index[n + 2]
          assert(a < 2 * N && b < 2 * N && c < 2 * N)
          const det = (uv[b] - uv[a]) * (uv[c + 1] - uv[a + 1]) - (uv[c] - uv[a]) * (uv[b + 1] - uv[a + 1])
          assert(det > 0)
          area += det * 0.5
        }
        assert.equal(area, 1)
      }
    assert.equal(n, index.length)
  }
// A non-divisible sea patch must cover each cell exactly once, with
// matching corner indices on both sides of every cluster boundary.
{
  const nx = 211,
    ny = 157,
    scene = new Stage('test-water', { density: 1 })
  scene.grid(nx, ny, 44, 38, trace(M(0, 0x405077), 12), (u, v) => [44 * u, 0, 38 * (1 - v), 0, 1, 0])
  const rows = measureSorted(scene)
  for (const [mode, step] of [
    ['compact', 2],
    ['fine', 1]
  ]) {
    const p = plan(scene, rows, mode)
    const cells = new Set()
    assert(p.tiles.length > 1)
    for (const t of p.tiles) {
      assert(t.water)
      for (let i = t.start; i < t.start + t.count; i += 6) {
        const [A, B, C, D, E, F] = p.coarse.subarray(i, i + 6)
        const x = A % (nx + 1),
          y = Math.floor(A / (nx + 1))
        assert(x < nx && y < ny && x % step === 0 && y % step === 0 && !cells.has(A))
        cells.add(A)
        assert.equal(B - A, Math.min(step, nx - x))
        assert.equal(F - A, (nx + 1) * Math.min(step, ny - y))
        assert.equal(D, A)
        assert.equal(E, C)
        assert.equal(C - B, F - A)
        for (const index of [A, B, C, F]) {
          assert(Math.abs(t.x - (44 * (index % (nx + 1))) / nx) <= t.r)
          assert(Math.abs(t.z - 38 * (1 - Math.floor(index / (nx + 1)) / ny)) <= t.t)
        }
      }
    }
    assert.equal(cells.size, Math.ceil(nx / step) * Math.ceil(ny / step))
  }
}
const world = stage('harbor'),
  data = measureSorted(world)
const targets = [1.7, 6, 20, 30, 100]
const place = [0, 1.5, 7.2]
const [ry, rx] = lookAt(place, [0, 1.1, 25])
const view = camera(place, ry, rx, (65 * PI) / 180, 16 / 9)
let order = 0
for (const level of levels) {
  const p = plan(world, data, level)
  const target = targets[order++] * 1e6
  assert(Math.abs(p.triangles - target) / target < 0.055, level + ' mesh budget ' + p.triangles)
  let coarse = 0,
    instances = 0,
    total = 0,
    screen = 0,
    tight = 0
  for (const t of p.tiles) {
    const tris = (t.count / 3) * Math.max(1, t.instances)
    if (t.instances) {
      assert.equal(t.start, instances * patchWords)
      instances += t.instances
      assert.equal(t.count, t.stepU * t.stepV * 6)
    } else {
      assert.equal(t.start, coarse)
      coarse += t.count
    }
    total += tris
    assert(Number.isFinite(t.x + t.y + t.z + t.r + t.s + t.t) && Math.min(t.r, t.s, t.t) >= 0)
    assert(visible(view.vp, t, -1) === visible(view.vp, { ...t, x: -t.x, z: -t.z }))
    if (!visible(view.vp, t)) continue
    tight += tris
    let old = 100
    for (const height of [480, 720, 1080, 1440, 2160, 4320, Infinity]) {
      const s = sampling(t, view.vp, 1, 2.44 / (height * view.proj[5]))
      if (t.instances) assert(1 << (s & 7) <= t.stepU && 1 << (s >> 3) <= t.stepV)
      const shift = (s & 7) + (s >> 3)
      assert(shift <= old)
      old = shift
      if (height === 1080) screen += tris >> shift
    }
    assert.equal(old, 0)
  }
  assert.equal(total, p.triangles)
  assert.equal(instances * patchWords, p.payload.length)
  assert.equal(coarse, p.coarse.length)
  assert(screen <= tight && tight <= total && screen > 0)
  if (level === 'epic') assert(screen < 0.63 * total)
  for (let i = 0; i < p.coarse.length; i++) if (p.coarse[i] >= world.count) throw Error('Out of bounds')
  assert(p.payload.every(Number.isFinite))
  console.log(level, {
    total,
    tight,
    screen,
    blocks: p.tiles.length,
    residentMB: ((p.payload.byteLength + p.coarse.byteLength) / 1048576).toFixed(1)
  })
}

// Clone the exact transferable payload and ensure the browser can discard
// its worker-side copy without losing actor, light, route or bounds data.
const { prepare, revive, transfer, Factory } = await import('../src/graphics/factory.ts')
const raw = stage('gantry')
const product = prepare(raw, 'fine')
const received = structuredClone(product, { transfer: transfer(product) })
assert.equal(product.vertices.byteLength, 0)
assert(received.vertices.length && received.detail?.tiles.length)
const restored = revive(raw.def, received)
for (const id of Object.keys(received.layout)) assert.deepEqual(restored[id], raw[id], id)
assert.deepEqual(restored.ambient, raw.ambient)
assert.deepEqual(restored.isSea, raw.isSea)
const local = await new Factory().build('home', 'compact', () => stage('home'))
assert.equal(local.layout.id, 'home')
assert(!local.detail && local.support.tiles.length)

// Rays that actually cross anywhere in the opening must survive the cropped
// frustum. Include a mirrored camera and corner cases near the sill.
const { aperture } = await import('../src/graphics/aperture.ts')
const { rand, mat4, mat, pose } = await import('../src/core/math.ts')
const rng = rand(471)
let crossings = 0
for (let i = 0; i < 4800; i++) {
  const origin = [rng(-11, 11), rng(-2, 7), rng(0.41, 37) * (i % 2 ? 1 : -1)]
  const mirror = i % 3 === 1
  const from = [origin[0], mirror ? 0.18 - origin[1] : origin[1], origin[2]]
  const through = [rng(-1.21, 1.21), rng(0.054, 2.321), 0]
  const k = rng(1, 3.471)
  const point = through.map((v, j) => from[j] + (v - from[j]) * k)
  const [ry, rx] = lookAt(origin, [through[0], mirror ? 0.18 - through[1] : through[1], 0])
  const v = camera(origin, ry + rng(-1.41, 1.41), rx + rng(-1, 1), rng(0.414, 1.78), rng(1.22, 2.35), 0.034, 144)
  const vp = mirror ? mat4.multiply(mat(), v.vp, pose([0, 0.18, 0], 0, 0, 0, [1, -1, 1])) : v.vp
  const p = { x: point[0], y: point[1], z: point[2], r: 0, s: 0, t: 0 }
  if (!visible(vp, p)) continue
  ++crossings
  const crop = aperture(vp, 1479, 769)
  assert.notEqual(crop, null, 'valid doorway rejected')
  if (crop) assert(visible(crop.matrix, p), 'clipped a visible ray')
}
assert(crossings > 650)
console.log('View through the door', crossings, 'visible rays')
