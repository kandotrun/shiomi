// Test the shaded triangles themselves, not just the walking colliders.
// The physics tests cover thin phase actors, gates and dynamic railings.
// Each body sample is placed on the actual controller recording at eye level
// or along the spine. Leave feet, elbows and the reach of the hands free.
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { shaftTest } from './move.mjs'
import { stage } from '../src/place/index.js'
import { routes } from './routes.mjs'
const routesByName = { shaft: shaftTest, ...routes }
const name = process.argv[2]
const rooms = [...new Set(Object.keys(routesByName).map((t) => t.split('_')[0]))]
if (!name) {
  let bad = 0
  for (const room of rooms) {
    const result = spawnSync(process.execPath, [fileURLToPath(import.meta.url), room], { stdio: 'inherit' })
    if (result.status !== 0) bad++
  }
  process.exit(bad ? 1 : 0)
}
if (!rooms.includes(name)) throw Error('No route for ' + name)
const { buf: b, indices: I } = stage(name).finish()
const R = 0.16
const list = Object.keys(routesByName).filter((t) => t === name || t.startsWith(name + '_'))
const H = new Map()
const key = (x, y, z) => x + 130 + (y + 60) * 512 + (z + 47) * 131072
for (let run of list) {
  let a = routesByName[run](Number(process.env.CLEAR_FPS || 60), !!process.env.CLEAR_ASSIST),
    pt = 0
  for (let [t, p] of a.record) {
    for (let h = 0; h <= Math.max(0.0, p.legs.eye - 0.316); h += 0.217) {
      let y = p.y - h,
        c = key(Math.floor(p.x), Math.floor(y), Math.floor(p.z))
      if (!H.has(c)) H.set(c, [])
      H.get(c).push([pt, p.x, y, p.z, h, run, t, p.legs.grounded])
    }
    pt++
  }
}
function intersects(limit, px, py, pz, a, b, c, d, e, f) {
  const aa = a * a + b * b + c * c,
    dd = d * d + e * e + f * f,
    ad = a * d + b * e + c * f,
    ap = a * px + b * py + c * pz,
    dp = d * px + e * py + f * pz
  const disc = aa * dd - ad * ad
  let q = px * px + py * py + pz * pz
  let s = (dd * ap - ad * dp) / disc,
    t = (aa * dp - ad * ap) / disc
  if (s >= 0 && t >= 0 && s + t <= 1) return q - s * ap - t * dp < limit * limit
  function seg(z, K, G) {
    if (G === 0) return z < limit * limit
    let i = Math.min(1, Math.max(0, K / G))
    return z + i * (G * i - 2 * K) < limit * limit
  }
  return seg(q, ap, aa) || seg(q, dp, dd) || seg(q - 2 * ap + aa, dp - ap - ad + aa, aa + dd - 2 * ad)
}
const out = new Map()
for (let n = 0; n < I.length; n += 3) {
  const p = I[n] * 18,
    t = I[n + 1] * 18,
    c = I[n + 2] * 18
  const x = b[p],
    y = b[p + 1],
    z = b[p + 2],
    i = b[t],
    j = b[t + 1],
    k = b[t + 2],
    u = b[c],
    v = b[c + 1],
    w = b[c + 2]
  const x0 = Math.floor(Math.min(x, i, u) - R),
    x1 = Math.floor(Math.max(x, i, u) + R)
  const y0 = Math.floor(Math.min(y, j, v) - R),
    y1 = Math.floor(Math.max(y, j, v) + R)
  const z0 = Math.floor(Math.min(z, k, w) - R),
    z1 = Math.floor(Math.max(z, k, w) + R)
  for (let X = x0; X <= x1; X++)
    for (let Y = y0; Y <= y1; Y++)
      for (let Z = z0; Z <= z1; Z++) {
        const history = H.get(key(X, Y, Z))
        if (!history) continue
        for (let [pt, px, py, pz, h, run, tm, grounded] of history) {
          if (!intersects(h === 0 ? R : 0.123, px - x, py - y, pz - z, i - x, j - y, k - z, u - x, v - y, w - z)) continue
          let f = run + ' ' + [px, py, pz].map((n) => Math.floor(n)).join()
          const val = out.get(f)
          if (!val || h < val[0]) out.set(f, [h, tm, grounded, px, py, pz, x, y, z, i, j, k, u, v, w])
        }
      }
}
console.log(name, (I.length / 3).toLocaleString('en-US'), 'triangles,', out.size, 'contacts on', list.join(', '))
if (out.size) process.exitCode = 1
for (let [q, v] of [...out].sort((a, b) => a[1][0] - b[1][0]))
  console.log(q, v.map((n) => (typeof n === 'number' ? n.toFixed(2) : n)).join(' '))
