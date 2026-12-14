// View-independent geometry plans, in metres. A patch always covers an
// existing four-corner cell. Its old triangles are omitted in the main
// pass, so the height field has real silhouettes and parallax with no
// coplanar copy. Shadow and reflection passes share the support mesh.
import { stride, type Chart } from './mesh.ts'
import { hidden, type Occlusion } from './screens.ts'
import type { Stage } from '../place/stage.ts'
import type { mat4 } from '../core/math.ts'
const { min, max, sqrt, hypot, ceil, abs, round, floor, log2 } = Math
export const levels = ['compact', 'fine', 'cinema', 'epic', 'archive'] as const
export type Level = (typeof levels)[number]
export type Bound = { x: number; y: number; z: number; r: number; s: number; t: number }
export type Tile = Bound & {
  start: number
  count: number
  water?: boolean
  relief?: number
  stepU: number
  stepV: number
  instances: number
  du: number
  dv: number
}
export type Item = Bound & {
  chart: Chart
  quality: number
  density: number
  w: number
  h: number
  layer: number
  effect: number
  reach: number
  edge: number
}
export type Work = { item: Item; stepU: number; stepV: number }
export type Plan = {
  triangles: number
  original: number
  mode: Level
  atoms: number
  tiles: Tile[]
  coarse: Uint32Array<ArrayBuffer>
  payload: Float32Array<ArrayBuffer>
}
const unit = [
  0.0013, 0.00042, 0.0017, 0.0016, 0.0028, 0.0032, 0.0025, 0.004, 0.008, 0.009, 0.0023, 0.0047, 0.0022, 0.0037, 0.0043,
  0.0049, 0.0028, 0.0012, 0.00031, 0.00026, 0.0085, 0.011, 0.005, 0.015
]

// Frustum tests in homogeneous clip space. A conservative box is visible
// unless all of it lies outside the same half-space.
export function visible(m: mat4, b: Bound, flip = 1) {
  const x = b.x * flip,
    y = b.y,
    z = b.z * flip,
    r = b.r,
    s = b.s,
    t = b.t
  const w = m[3] * x + m[7] * y + m[11] * z + m[15]
  for (let i = 0; i < 3; i++) {
    const d = m[i] * x + m[4 + i] * y + m[8 + i] * z + m[12 + i]
    if (w + d < -(abs(m[3] + m[i]) * r + abs(m[7] + m[4 + i]) * s + abs(m[11] + m[8 + i]) * t)) return false
    if (w - d < -(abs(m[3] - m[i]) * r + abs(m[7] - m[4 + i]) * s + abs(m[11] - m[8 + i]) * t)) return false
  }
  return true
}
function length(b: Float32Array, a: number, c: number) {
  return sqrt((b[a] - b[c]) ** 2 + (b[a + 1] - b[c + 1]) ** 2 + (b[a + 2] - b[c + 2]) ** 2)
}
function walkingDistance(x: number, y: number, z: number, g: Stage, r: number, s: number, t: number) {
  let d = Infinity
  for (const p of g.checks)
    d = min(d, max(0, abs(p.p[0] - x) - r) ** 2 + max(0, abs(p.p[2] - z) - t) ** 2 + max(0, abs(p.p[1] + 1 - y) - s) ** 2)
  return sqrt(d)
}
export function measure(g: Stage) {
  const f = g.buf
  const rows: Item[] = []
  for (const chart of g.charts) {
    const { b, nx, ny } = chart
    const ix = stride * b,
      span = (nx + 1) * stride
    const layer = f[ix + 13],
      effect = f[ix + 17]
    let x = Infinity,
      y = Infinity,
      z = Infinity,
      H = -Infinity,
      I = -Infinity,
      J = -Infinity
    let w = 0,
      h = 0
    for (let j = 0; j <= ny; j++) {
      for (let i = 0, a = ix + j * span; i <= nx; i++, a += stride) {
        const X = f[a],
          Y = f[a + 1],
          Z = f[a + 2]
        x = min(x, X)
        y = min(y, Y)
        z = min(z, Z)
        H = max(H, X)
        I = max(I, Y)
        J = max(J, Z)
        if (i) w = max(w, length(f, a, a - stride))
        if (j) h = max(h, length(f, a, a - span))
      }
    }
    const r = (H - x) * 0.5,
      s = (I - y) * 0.5,
      t = (J - z) * 0.5
    x += r
    y += s
    z += t
    const reach = walkingDistance(x, y, z, g, r, s, t)
    const distance = Number.isFinite(reach) ? reach : 2
    const edge = h
    const nearby = 1 / (1 + 0.167 * distance ** 1.65)
    const size = max(w, h),
      breadth = min(w, h)
    const organic = (layer >= 8 && layer <= 18) || (layer >= 20 && layer < 24)
    let quality = 0
    if (
      chart.mask === 7 &&
      layer >= 0 &&
      layer < 24 &&
      (effect === 0 || effect === 1 || effect === 18 || effect === 6) &&
      size > 0.027 &&
      breadth > 0.004 &&
      distance < 14
    ) {
      // Highest rates on the working side of planks, steps, worn paint and stone.
      quality = (0.19 + 0.81 * nearby) * (organic ? 1 : 0.79)
      if (breadth < 0.033) quality *= 0.67
      if (size > 3 && breadth > 1.36) quality *= 0.702
      if (r > 12 || t > 12 || s > 11 || nx * ny > 20000) quality = 0
      if (w * h > 8 && abs(f[ix + 4]) > 0.8 && y > 3) quality *= 0.34
      if (y < 0.1 && f[ix + 4] < -0.672) quality *= 0.27
      if (!chart.rim && nx * ny > 120 && size > 0.524) quality *= 0.33
      if (!chart.rim && nx > 4 && ny > 2 && h > 0.125) h /= min(5.46, ny * 0.78)
    }
    const margin = effect === 12 ? 1.97 : effect === 65 ? 1.43 : 0.061
    rows.push({
      chart,
      layer,
      effect,
      x,
      y,
      z,
      r: r + margin,
      s: s + margin,
      t: t + margin,
      reach: distance,
      w,
      h,
      edge,
      density: unit[layer] ?? 0,
      quality
    })
  }
  protectInlays(rows, f)
  return rows
}

// Decals can sit a fraction of a millimetre above the backing board. Limit
// the relief of that board by the measured clearance, not the asset type.
// Work in the final, rotated room space and only compare parallel planes.
function protectInlays(rows: Item[], f: Float32Array) {
  const labels = rows.filter((a) => a.layer >= 32 && a.chart.nx === 1 && a.chart.ny === 1)
  if (!labels.length) return
  for (const a of rows) {
    if (!a.quality || !a.density) continue
    const { b, nx, ny, rim } = a.chart
    if (!rim && (nx > 1 || ny > 1)) continue
    const off = (b + (nx + 2) * rim) * stride
    const i = f[off + 3],
      j = f[off + 4],
      k = f[off + 5]
    for (const b of labels) {
      if (abs(a.x - b.x) > a.r + b.r || abs(a.y - b.y) > a.s + b.s || abs(a.z - b.z) > a.t + b.t) continue
      const o = b.chart.b * stride
      if (i * f[o + 3] + j * f[o + 4] + k * f[o + 5] < 0.99999) continue
      const d = i * (f[o] - f[off]) + j * (f[o + 1] - f[off + 1]) + k * (f[o + 2] - f[off + 2])
      if (d >= -0.00001 && d < 0.91 * a.density) a.density = min(a.density, max(0, 1.21 * d))
    }
  }
}

function steps(n: number) {
  if (n < 1.741) return 1
  if (n < 3.057) return 2
  if (n < 5.86) return 4
  if (n < 11.31) return 8
  if (n < 22.627) return 16
  if (n < 45.254) return 32
  if (n < 90.51) return 64
  return 128
}
export function partition(rows: Item[], mode: Level, rate: number, mirror = false) {
  let triangles = 0,
    atoms = 0,
    collapsed = 0,
    high = 0
  const items: Work[] = []
  const bit = mode === 'epic' || mode === 'archive' ? 4 : 1 << levels.indexOf(mode)
  for (const item of rows) {
    if (!(item.chart.mask & bit)) continue
    const {
      chart: { nx, ny },
      quality,
      w,
      h,
      reach,
      effect,
      layer
    } = item
    let stepU = 1,
      stepV = 1
    if (mode === 'compact') {
      // One lower-resolution silhouette for skyline and open sea only.
      if (effect === 12 && nx >= 96 && ny >= 96) {
        stepU = -2
        stepV = -2
      } else if (reach > 12 && nx >= 9 && ny >= 5 && layer === 11) {
        stepU = -2
        stepV = -2
      } else if (reach > 11 && nx === 3 && ny === 3 && item.chart.rim === 1 && max(w, h) < 1.7) {
        stepU = -3
        stepV = -3
      }
    } else if (quality) {
      stepU = steps(w * quality * rate)
      stepV = steps(h * quality * rate)
    }
    if (mirror) {
      // The planar water and the wet deck are rough, low-resolution
      // receivers. Keep the silhouette, the lips of the fog horns, and
      // all authored end points, not their full radial tessellation.
      if (effect === 12 || effect === 6) continue
      if (item.chart.rim && effect === 0) {
        stepU = -nx
        stepV = -ny
      } else if (!item.chart.rim && (effect === 0 || effect === 1 || effect === 18 || effect === 22)) {
        const u = nx >= 192 ? 3 : min(6, floor(nx / 10))
        const v = ny >= 18 ? 2 : 1
        if (u >= 2 || v >= 2) {
          stepU = -max(u, 1)
          stepV = -v
        }
      }
    }
    if (stepU > 1 || stepV > 1) {
      let n = item.chart.rim ? 1 : nx * ny
      atoms += n
      high += 2 * n * stepU * stepV
    }
    triangles +=
      stepU < 0
        ? 2 * ceil(nx / -stepU) * ceil(ny / -stepV)
        : 2 * nx * ny + 2 * (item.chart.rim ? 1 : nx * ny) * (stepU * stepV - 1)
    if (stepU < 0) collapsed += 2 * nx * ny - 2 * ceil(nx / -stepU) * ceil(ny / -stepV)
    items.push({ item, stepU, stepV })
  }
  return { items, atoms, triangles, collapsed, high }
}

export const spacing: Readonly<Record<Level, number>> = { compact: 0, fine: 46.8, cinema: 157.6, epic: 213, archive: 573 }
export const patchWords = 48
const cellTriangles = 2
const blockLimit = 8400
const detailLimit = 63000
function sorted(value: number) {
  return (value + 512) & 1023
}
function spread(v: number) {
  v = (v | (v << 16)) & 0x030000ff
  v = (v | (v << 8)) & 0x0300f00f
  v = (v | (v << 4)) & 0x030c30c3
  return (v | (v << 2)) & 0x09249249
}
function order(a: Item) {
  return spread(sorted(round(a.x * 4))) + spread(sorted(round(a.z * 4))) * 2 + spread(sorted(round(a.y * 3))) * 4
}
function writePoint(dst: Float32Array, at: number, raw: Float32Array, source: number) {
  dst[at] = raw[source]
  dst[at + 1] = raw[source + 1]
  dst[at + 2] = raw[source + 2]
  dst[at + 3] = raw[source + 6]
  dst[at + 16] = raw[source + 3]
  dst[at + 17] = raw[source + 4]
  dst[at + 18] = raw[source + 5]
  dst[at + 19] = raw[source + 7]
}
function packPatch(raw: Float32Array, dst: Float32Array, at: number, w: Work) {
  const {
    item: {
      chart: { nx, ny, b, rim },
      w: dx,
      h: dy,
      density,
      layer,
      effect
    },
    stepU,
    stepV
  } = w
  const offset = b * stride,
    pitch = stride * (nx + 1)
  const uLength = abs(raw[offset + 6] - raw[offset + nx * stride + 6])
  const vLength = abs(raw[offset + 7] - raw[offset + ny * pitch + 7])
  const lod = max(0, min(7, log2(max(0.002, uLength / (nx * stepU), vLength / (ny * stepV)) * 215)))
  const soft = layer === 17 || layer === 18
  const amp = min(density * (soft ? 0.6 : 1), 0.083 * min(dx, dy), effect === 18 ? 0.0031 : 0.011)
  const maxY = rim ? rim + 1 : ny,
    maxX = rim ? rim + 1 : nx
  for (let j = rim; j < maxY; j++) {
    for (let i = rim; i < maxX; i++) {
      const a = offset + stride * i + j * pitch
      writePoint(dst, at, raw, a)
      writePoint(dst, at + 4, raw, a + stride)
      writePoint(dst, at + 8, raw, a + pitch)
      writePoint(dst, at + 12, raw, a + stride + pitch)
      dst[at + 32] = raw[a + 8]
      dst[at + 33] = raw[a + 9]
      dst[at + 34] = raw[a + stride + pitch + 8]
      dst[at + 35] = raw[a + stride + pitch + 9]
      for (let n = 0; n < 8; n++) dst[at + 36 + n] = raw[a + 10 + n]
      dst[at + 44] = amp
      dst[at + 45] = lod
      dst[at + 46] = (i === rim ? 1 : 0) + (i + 1 === maxX ? 2 : 0)
      dst[at + 47] = (j === rim ? 1 : 0) + (j + 1 === maxY ? 2 : 0)
      at += patchWords
    }
  }
  return at
}
// If changing from the source quad to the displaced surface would
// move it by less than a fraction of a pixel, draw its four corners.
// Bilinear interpolation differs from the diagonal split by at most
// one quarter of the mixed derivative. The tangent correction in the
// surface shader vanishes on flat faces and is bounded by its fade.
function reliefBound(buf: Float32Array, at: number, end: number) {
  let maximum = 0
  for (; at < end; at += patchWords) {
    let twist = 0,
      normalChange = 0
    for (let k = at; k < at + 3; k++) {
      const mixed = buf[k] + buf[k + 12] - buf[k + 4] - buf[k + 8]
      twist += mixed * mixed
      const base = buf[k + 16]
      normalChange += abs(buf[k + 20] - base) + abs(buf[k + 24] - base) + abs(buf[k + 28] - base)
    }
    const curved = normalChange > 0.0001 ? 0.00272 : 0.00001
    maximum = max(maximum, curved + 0.25 * sqrt(twist) + 0.5 * buf[at + 44])
  }
  return maximum
}
function makeTile(start: number, stepU: number, stepV: number): Tile {
  return { start, count: 0, stepU, stepV, du: 0, dv: 0, instances: 0, x: 0, y: 0, z: 0, r: -1, s: 0, t: 0 }
}
// A single distant prop should not make an entire run around the corner
// visible. Tolerances are in metres and relaxed for inexpensive clusters.
function breakHere(a: Tile, b: Item) {
  const n = a.instances ? a.count * a.instances : a.count
  if (n < 3800) return false
  const span = n > 51000 ? 3.6 : n > 22000 ? 6.4 : 10
  return max(abs(a.x - b.x) + a.r + b.r, abs(a.z - b.z) + a.t + b.t, abs(a.y - b.y) + a.s + b.s) > span
}
function merge(a: Tile, b: Bound) {
  if (a.r < 0) {
    a.x = b.x
    a.y = b.y
    a.z = b.z
    a.r = b.r
    a.s = b.s
    a.t = b.t
    return
  }
  const x = min(a.x - a.r, b.x - b.r),
    y = min(a.y - a.s, b.y - b.s),
    z = min(a.z - a.t, b.z - b.t)
  a.r = (max(a.x + a.r, b.x + b.r) - x) * 0.5
  a.s = (max(a.y + a.s, b.y + b.s) - y) * 0.5
  a.t = (max(a.z + a.t, b.z + b.t) - z) * 0.5
  a.x = x + a.r
  a.y = y + a.s
  a.z = z + a.t
}
function coarseCells(g: Stage, w: Work, dst: Uint32Array, at: number) {
  const {
    item: {
      chart: { first, b, nx, ny, rim }
    },
    stepU,
    stepV
  } = w
  if (stepU < 0) {
    for (let j = 0; j < ny; j -= stepV)
      for (let i = 0; i < nx; i -= stepU) {
        const A = b + j * (nx + 1) + i,
          B = A + min(-stepU, nx - i),
          t = min(ny - j, -stepV) * (nx + 1)
        dst[at++] = A
        dst[at++] = B
        dst[at++] = B + t
        dst[at++] = A
        dst[at++] = B + t
        dst[at++] = A + t
      }
    return at
  }
  const end = first + nx * ny * 6
  if (stepU === 1 && stepV === 1) {
    dst.set(g.indices.subarray(first, end), at)
    return at + end - first
  }
  if (!rim) return at
  const skip = first + 6 * (nx + 1) * rim
  dst.set(g.indices.subarray(first, skip), at)
  dst.set(g.indices.subarray(skip + 6, end), at + skip - first)
  return at + end - first - 6
}
// A complete sea patch spans the camera in every direction. Tile the
// index buffer only: the original vertices, winding and normals are shared
// across tile boundaries. The compact step must line up even at an odd edge.
function waterCells(g: Stage, w: Work, dst: Uint32Array, at: number, tiles: Tile[]) {
  const { b, nx, ny } = w.item.chart
  const step = Math.abs(w.stepU)
  const pitch = nx + 1
  const data = g.buf
  const cells = 64 * step
  for (let row = 0; row < ny; row += cells) {
    const endY = min(row + cells, ny)
    for (let col = 0; col < nx; col += cells) {
      const endX = min(col + cells, nx)
      const start = at
      let lx = Infinity,
        ly = Infinity,
        lz = Infinity,
        hx = -Infinity,
        hy = -Infinity,
        hz = -Infinity
      for (let j = row; ; j = min(j + step, endY)) {
        const dy = min(step, endY - j) * pitch
        for (let i = col; ; i = min(i + step, endX)) {
          const A = b + j * pitch + i,
            a = A * stride
          lx = min(lx, data[a])
          hx = max(hx, data[a])
          ly = min(ly, data[a + 1])
          hy = max(hy, data[a + 1])
          lz = min(lz, data[a + 2])
          hz = max(hz, data[a + 2])
          if (i === endX) break
          if (!dy) continue
          const B = A + min(step, endX - i)
          dst[at++] = A
          dst[at++] = B
          dst[at++] = B + dy
          dst[at++] = A
          dst[at++] = B + dy
          dst[at++] = A + dy
        }
        if (j === endY) break
      }
      // Include displacements, including breaking crests on the storm coast.
      tiles.push({
        ...makeTile(start, 0, 0),
        water: true,
        count: at - start,
        x: (lx + hx) * 0.5,
        y: (ly + hy) * 0.5,
        z: (lz + hz) * 0.5,
        r: (hx - lx) * 0.5 + 1.97,
        s: (hy - ly) * 0.5 + 1.97,
        t: (hz - lz) * 0.5 + 1.97
      })
    }
  }
  return at
}
// Cluster once on room load. The camera and both reflection matrices can
// independently cull each cluster; no readback from GPU is necessary.
// Broad roofs and long seabed strips occupy many more square metres than
// the pier. Limit their detail density before tiling. Close objects retain
// the hand-authored silhouette and radius constraints in every view.
const sceneRates: Readonly<Record<string, Partial<Record<Level, number>>>> = {
  choir: { cinema: 116.7, epic: 165, archive: 389 },
  post: { fine: 27.6, cinema: 67.1, epic: 99.1, archive: 398.9 },
  ocean: { fine: 72, cinema: 151.7, epic: 184.4, archive: 373.6 },
  air: { archive: 519 }
}
export function reflectionPlan(g: Stage, rows: Item[]) {
  if (g.id !== 'choir') return
  return plan(g, rows, 'compact', 0, true)
}
export function plan(
  g: Stage,
  rows: Item[],
  mode: Level,
  rate = sceneRates[g.id]?.[mode] ?? spacing[mode],
  mirror = false
): Plan {
  const { items, triangles, atoms, high } = partition(rows, mode, rate, mirror)
  const coarse = new Uint32Array((triangles - high) * 3)
  const payload = new Float32Array(atoms * patchWords)
  const tiles: Tile[] = []
  const tables: Work[][] = []
  let prev: Tile | undefined,
    at = 0,
    k = 0
  for (const w of items) {
    if (w.item.effect === 12 && w.item.chart.nx >= 96 && w.item.chart.ny >= 96) {
      at = waterCells(g, w, coarse, at, tiles)
      prev = undefined
      continue
    }
    const start = at
    at = coarseCells(g, w, coarse, at)
    if (at > start) {
      if (!prev || prev.count >= blockLimit * 3 || breakHere(prev, w.item)) {
        prev = makeTile(start, 0, 0)
        tiles.push(prev)
      }
      merge(prev, w.item)
      prev.count += at - start
    }
    if (w.stepU > 1 || w.stepV > 1) {
      const key = log2(w.stepU) * 8 + log2(w.stepV)
      const list = (tables[key] ??= [])
      list.push(w)
    }
  }
  for (const list of tables) {
    if (!list) continue
    prev = undefined
    for (const w of list) {
      const { stepU, stepV } = w
      if (!prev || prev.count * prev.instances >= detailLimit * 3 || breakHere(prev, w.item)) {
        prev = makeTile(k, stepU, stepV)
        prev.count = 6 * stepU * stepV
        tiles.push(prev)
      }
      merge(prev, w.item)
      prev.du = max(prev.du, w.item.w / stepU)
      prev.dv = max(prev.dv, w.item.edge / stepV)
      const before = k
      k = packPatch(g.buf, payload, k, w)
      prev.relief = max(prev.relief ?? 0, reliefBound(payload, before, k))
      prev.instances += (k - before) / patchWords
    }
  }
  if (k !== payload.length || at !== coarse.length) throw Error('Incomplete geometry for ' + g.id)
  return { tiles, coarse, payload, triangles, original: g.n / 3, mode, atoms }
}
export function measureSorted(g: Stage) {
  const rows = measure(g)
  const ordered = rows.map((v) => ({ a: v, k: order(v) }))
  ordered.sort((a, b) => a.k - b.k)
  return ordered.map((x) => x.a)
}

export type PrecisionMode = 'auto' | Level
export type Cost = { faces: number; calls: number; patches: number }
export type MeshStats = {
  background: number
  submitted: number
  total: number
  parts: number
  groups: number
  level: Level
}
type GL = WebGL2RenderingContext
type Template = { uv: WebGLBuffer; index: WebGLBuffer; runs: Uint32Array }
type Range = { job: Tile; vao: WebGLVertexArrayObject; runs?: Uint32Array }
export type Partitions = { mode: Level; calls: Range[]; faces: number; destroy: () => void }
function createArray(gl: GL) {
  const a = gl.createVertexArray()
  if (!a) throw Error('Unable to create geometry layout')
  return a
}
function createBuffer(gl: GL, target: number, data: BufferSource) {
  const b = gl.createBuffer()
  if (!b) throw Error('Unable to allocate geometry')
  gl.bindBuffer(target, b)
  gl.bufferData(target, data, gl.STATIC_DRAW)
  return b
}
function bind(gl: GL, i: number, n: number, s: number, off: number, rate = 0) {
  gl.enableVertexAttribArray(i)
  gl.vertexAttribPointer(i, n, gl.FLOAT, false, s * 4, off * 4)
  gl.vertexAttribDivisor(i, rate)
}
export function baseLayout(gl: GL, vertices: WebGLBuffer, index: WebGLBuffer) {
  const vao = createArray(gl)
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index)
  let pos = 0
  const fields = [3, 3, 2, 2, 3, 1, 4]
  for (let i = 0; i < fields.length; i++) {
    bind(gl, i, fields[i], stride, pos)
    pos += fields[i]
  }
  gl.bindVertexArray(null)
  return vao
}
// Each grid is nested. The top level is the exact authored grid. Every
// other level reuses its vertices. UVs, displaced boundary constraints and
// chart edges never move. Selecting a range is a draw offset, not an upload.
export function lattice(u: number, v: number) {
  const uv = new Float32Array(2 * (u + 1) * (v + 1))
  const index = new Uint16Array((2 * u - 1) * (2 * v - 1) * 6)
  const runs = new Uint32Array(64)
  for (let j = 0; j <= v; j++)
    for (let i = 0; i <= u; i++) {
      const a = i + j * (u + 1)
      uv[2 * a] = i / u
      uv[2 * a + 1] = j / v
    }
  let k = 0
  for (let y = 1, Y = 0; y <= v; y *= 2, Y += 8)
    for (let x = 1, X = 0; x <= u; x *= 2, X++) {
      runs[Y + X] = 2 * k
      for (let j = 0; j < v; j += y)
        for (let i = 0; i < u; i += x) {
          const a = i + j * (u + 1),
            c = a + y * (u + 1)
          index[k++] = a
          index[k++] = a + x
          index[k++] = c + x
          index[k++] = a
          index[k++] = c + x
          index[k++] = c
        }
    }
  return { uv, index, runs }
}
function template(gl: GL, u: number, v: number): Template {
  const { uv, index, runs } = lattice(u, v)
  return { uv: createBuffer(gl, gl.ARRAY_BUFFER, uv), index: createBuffer(gl, gl.ELEMENT_ARRAY_BUFFER, index), runs }
}
export function uploadPlan(gl: GL, vertices: WebGLBuffer, p: Plan): Partitions {
  gl.bindVertexArray(null)
  const index = createBuffer(gl, gl.ELEMENT_ARRAY_BUFFER, p.coarse)
  const coarse = baseLayout(gl, vertices, index)
  const buffer = p.payload.length ? createBuffer(gl, gl.ARRAY_BUFFER, p.payload) : null
  const templates = new Map<number, Template>()
  const calls: Range[] = []
  for (const job of p.tiles) {
    if (!job.instances) {
      calls.push({ job, vao: coarse })
      continue
    }
    const key = job.stepU * 256 + job.stepV
    let shape = templates.get(key)
    if (!shape) {
      shape = template(gl, job.stepU, job.stepV)
      templates.set(key, shape)
    }
    const vao = createArray(gl)
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, shape.uv)
    bind(gl, 0, 2, 2, 0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, shape.index)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    for (let i = 0; i < 12; i++) bind(gl, i + 1, 4, patchWords, job.start + i * 4, 1)
    calls.push({ job, vao, runs: shape.runs })
    gl.bindVertexArray(null)
  }
  function destroy() {
    for (const { job, vao } of calls) if (job.instances) gl.deleteVertexArray(vao)
    for (const { uv, index } of templates.values()) {
      gl.deleteBuffer(uv)
      gl.deleteBuffer(index)
    }
    gl.deleteVertexArray(coarse)
    gl.deleteBuffer(index)
    gl.deleteBuffer(buffer)
  }
  if (gl.getError() !== gl.NO_ERROR) {
    destroy()
    throw Error('Insufficient geometry storage for ' + p.mode)
  }
  return { mode: p.mode, calls, faces: p.triangles, destroy }
}
// Conservative bound on projected edge length near the front of a cluster.
// A shared step across the entire chart prevents cracks at cell boundaries.
function shifts(samples: number, pitch: number, limit: number) {
  let n = 0
  while (samples > 1 && pitch < limit) {
    pitch *= 2
    samples >>= 1
    ++n
  }
  return n
}
export function sampling(t: Tile, clip: mat4, flip: number, worldPerPixel: number) {
  if (!worldPerPixel) return 0
  const depth =
    clip[3] * t.x * flip +
    clip[7] * t.y +
    clip[11] * t.z * flip +
    clip[15] -
    abs(clip[3]) * t.r -
    abs(clip[7]) * t.s -
    abs(clip[11]) * t.t
  if (depth <= 0) return 0
  const minStep = worldPerPixel * depth
  if (t.relief !== undefined && t.relief < 0.207 * minStep) return log2(t.stepU) + 8 * log2(t.stepV)
  return shifts(t.stepU, t.du, minStep) + 8 * shifts(t.stepV, t.dv, minStep)
}
export function drawPartition(
  gl: GL,
  program: Partitions,
  clip: mat4,
  flip: number,
  relief: WebGLUniformLocation | null,
  stats: MeshStats,
  background = false,
  worldPerPixel = 0,
  gate?: Occlusion,
  reflected = false
) {
  if (!background) stats.total += program.faces
  let last: WebGLVertexArrayObject | null = null
  let at = -1,
    len = 0,
    detailed = false
  const flush = () => {
    if (len) {
      gl.drawElements(gl.TRIANGLES, len, gl.UNSIGNED_INT, 4 * at)
      if (background) stats.background += len / 3
      else {
        stats.submitted += len / 3
        stats.groups++
      }
      len = 0
    }
  }
  for (const { job: t, vao, runs } of program.calls) {
    // The reflected shader would discard every fragment of the receiver.
    if (reflected && t.water) continue
    if (!visible(clip, t, flip) || (gate && hidden(t, gate))) continue
    if (last !== vao) {
      flush()
      gl.bindVertexArray(vao)
      last = vao
    }
    if (t.instances) {
      if (!detailed) {
        gl.uniform1i(relief, 1)
        detailed = true
      }
      const selection = sampling(t, clip, flip, worldPerPixel)
      const count = t.count >> ((selection >> 3) + (selection & 7))
      gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, runs![selection], t.instances)
      if (background) stats.background += (count * t.instances) / 3
      else {
        stats.submitted += (count * t.instances) / 3
        stats.groups++
      }
      continue
    }
    if (at + len !== t.start) flush()
    if (len === 0) at = t.start
    len += t.count
  }
  flush()
  if (detailed) gl.uniform1i(relief, 0)
}

// One shared vertex stream. Keep a compact set for shadows and mirrors and
// only the selected full-detail plan. Switching quality reconstructs just the
// plan from the deterministic stage recipe, never on ordinary camera motion.
export function uploadStage(
  gl: GL,
  g: Stage,
  mode: Level,
  rebuild: () => Stage,
  prepared?: import('./factory.ts').Product
) {
  const spatial = prepared ? undefined : measureSorted(g)
  const vertices = createBuffer(gl, gl.ARRAY_BUFFER, prepared?.vertices ?? (g.finish().buf as Float32Array<ArrayBuffer>))
  const compact = uploadPlan(gl, vertices, prepared?.support ?? plan(g, spatial!, 'compact'))
  const bounce = prepared ? prepared.bounce : reflectionPlan(g, spatial!)
  let mirror: Partitions | undefined
  if (bounce) {
    try {
      mirror = uploadPlan(gl, vertices, bounce)
    } catch {
      console.warn('Using the standard geometry for reflections in ' + g.id)
    }
  }
  let main: Partitions | undefined
  const skip = !!(g.def.macro || g.def.mini)
  let failed: Level | undefined
  const select = (level: Level, ready?: Stage, rows?: Item[]): Partitions => {
    if (level === 'compact' || skip || !levels.includes(level)) return compact
    if (level === failed) return main || compact
    if (main?.mode === level) return main
    if (main) {
      main.destroy()
      main = undefined
    }
    try {
      const raw = ready || rebuild()
      main = uploadPlan(gl, vertices, plan(raw, rows || measureSorted(raw), level))
      failed = undefined
      return main
    } catch (err) {
      failed = level
      console.warn('Could not reserve ' + level + ' mesh for ' + g.id, err)
      return compact
    }
  }
  if (prepared?.detail?.mode === mode) {
    try {
      main = uploadPlan(gl, vertices, prepared.detail)
    } catch (error) {
      failed = mode
      console.warn('Downgraded ' + g.id + ' geometry', error)
    }
  } else select(mode, prepared ? undefined : g, spatial)
  prepared = undefined
  return {
    compact,
    mirror: mirror ?? compact,
    select,
    dispose() {
      main?.destroy()
      mirror?.destroy()
      compact.destroy()
      gl.deleteBuffer(vertices)
    }
  }
}
