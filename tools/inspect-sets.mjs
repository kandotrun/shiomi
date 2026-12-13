// Collect scene geometry counts including reusable and animated objects.
// Don't ship this or instrument shader/mesh hot loops at runtime.
import { sets, stage } from '../src/place/index.js'
import { Mesh, stockRadius, endRadius } from '../src/graphics/mesh.ts'
import { parts } from '../src/graphics/scene.js'
import fs from 'node:fs'
let id,
  totals,
  traced = false
const rows = {},
  sources = {},
  props = {},
  sizes = ['box', 'cyl', 'ring', 'tube', 'ball', 'quad', 'grid', 'lathe', 'print']
const trace = process.argv.includes('--sources')
const list = process.argv.slice(2).filter((k) => !k.startsWith('--'))
function report(name, kind, args, quality) {
  totals[name]++
  if (!kind) return
  totals[kind] = (totals[kind] || 0) + 1
  if (!trace) return
  let line = new Error().stack
    .split('\n')
    .slice(3)
    .find((s) => s.includes('/src/') && !s.includes('mesh.ts:'))
  if (!line) return
  const source = line
    .split('/src/')
    .pop()
    .replace(/:\d+\)?$/, '')
  const info = (sources[source] ??= { kind, behaviour: line.split('/src/')[0].trim().split(' (')[0], count: 0, rooms: {} })
  info.count++
  info.rooms[id] = (info.rooms[id] || 0) + 1
  info.examples ??= args
}
for (const name of sizes) {
  const m = Mesh.prototype[name]
  Mesh.prototype[name] = function (...args) {
    let kind = '',
      param
    if (name === 'box') {
      const [x, y, z, w, h, d, mat, b = stockRadius(w, h, d, mat), q = b > 0.0085 ? 2 : 1] = args
      const edge = Math.min(w, h, d),
        len = Math.max(w, h, d)
      if (mat.emit > 0.15 && len > 0.088) kind = 'flatLamp'
      else if (!b && edge > 0.009 && mat.fx !== 2 && len > 0.069) kind = edge > 0.059 ? 'largeSharp' : 'sharp'
      else if (b > 0.013 && q < 2 && !this.physicalUV) kind = 'lowFillet'
      param = { w, h, d, b, q, material: mat.id }
    }
    if (name === 'cyl') {
      const [x, y, z, r, h, mat, n = 20, b, cap = 3] = args
      if (n <= 6 && r > 0.019) kind = 'polygon'
      else if (!(b ?? endRadius(r, h, n, cap, mat)) && r > 0.026 && h > 0.005 && cap !== 0) kind = 'sharpCap'
      param = { r, h, n, b, material: mat.id }
    }
    if (name === 'tube') {
      const [p, r] = args
      if (p.length === 3 && r > 0.023) kind = 'elbow'
    }
    report(name, kind, param)
    return m.apply(this, args)
  }
}
for (id of [...Object.keys(sets), ...Object.keys(parts).map((i) => '@' + i)]) {
  if (list.length && !list.includes(id)) continue
  totals = Object.fromEntries(sizes.map((k) => [k, 0]))
  const dynamic = id.startsWith('@')
  const mesh = dynamic ? new Mesh(0) : stage(id)
  if (dynamic) parts[id.slice(1)](mesh)
  rows[id] = {
    ...totals,
    faces: mesh.n / 3,
    vertices: mesh.count,
    atlas: mesh.size,
    mb: +((mesh.count * 72 + mesh.n * 4) / 1048576).toFixed(2)
  }
  if (!dynamic)
    props[id] = {
      items: mesh.things.map((t) => t.id),
      actors: [...new Set(mesh.actors.map((a) => a.mesh))],
      checks: mesh.checks.length
    }
}
const total = {}
for (const [id, metrics] of Object.entries(rows)) {
  for (const [key, n] of Object.entries(metrics)) if (typeof n === 'number') total[key] = (total[key] || 0) + n
}
fs.mkdirSync('.work', { recursive: true })
fs.writeFileSync(
  '.work/' + (process.env.REPORT || 'inspect') + '.json',
  JSON.stringify({ total, rows, sources, props }, null, 1)
)
console.table(
  Object.fromEntries(
    Object.entries(rows)
      .filter(([id]) => !id.startsWith('@') && !sets[id].macro && !sets[id].mini)
      .map(([k, v]) => [
        k,
        {
          faces: v.faces,
          mb: v.mb,
          tall: v.atlas?.[1],
          boxes: v.box,
          hard: v.largeSharp || 0,
          caps: v.sharpCap || 0,
          emit: v.flatLamp || 0
        }
      ])
  )
)
console.log(Object.keys(sets).length + ' stages, ' + Object.keys(parts).length + ' moving parts', total)
