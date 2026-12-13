// Surface nets for the soft parts of an articulated prop. Dimensions in mm.
// Evaluate only the small boxes occupied by each lobe of tissue. Adjacent cells
// weld at a single vertex and share a normal even where two fingers join.
import { stride, type Mesh, type Material } from '../graphics/mesh.ts'
import { min, max, clamp, sqrt, floor, mix } from '../core/math.ts'
import type { V3 } from '../core/math.ts'

type Paint = (x: number, y: number, z: number) => number
export class Sculpt {
  private readonly nx: number
  private readonly ny: number
  private readonly nz: number
  private readonly sz: number
  private readonly field: Float32Array
  private readonly step: number
  private readonly origin: V3
  constructor(origin: V3, size: V3, step = 1.245) {
    this.origin = origin
    this.step = step
    this.nx = Math.ceil(size[0] / step) + 1
    this.ny = Math.ceil(size[1] / step) + 1
    this.nz = Math.ceil(size[2] / step) + 1
    this.sz = this.nx * this.ny
    this.field = new Float32Array(this.sz * this.nz).fill(64)
  }
  stroke(a: V3, b: V3, r: number, s = r, blend = 3, depth = 1) {
    const [ox, oy, oz] = this.origin,
      { step, nx, ny, nz, sz, field } = this
    const [ax, ay, az] = a
    const dx = b[0] - ax,
      dy = b[1] - ay,
      dz = (b[2] - az) / depth
    const inv = 1 / max(0.00001, dx * dx + dy * dy + dz * dz)
    const span = blend + max(r, s) * max(depth, 1) + step * 2.18
    const x0 = max(0, floor((min(ax, b[0]) - ox - span) / step))
    const x1 = min(nx, (max(ax, b[0]) - ox + span) / step + 1)
    const y0 = max(0, floor((min(ay, b[1]) - oy - span) / step))
    const y1 = min(ny, (max(ay, b[1]) - oy + span) / step + 1)
    const z0 = max(0, floor((min(az, b[2]) - oz - span) / step))
    const z1 = min(nz, (max(az, b[2]) - oz + span) / step + 1)
    for (let k = z0; k < z1; k++) {
      const z = (k * step + oz - az) / depth
      for (let j = y0; j < y1; j++) {
        const y = j * step + oy - ay
        let o = k * sz + j * nx + x0
        for (let i = x0; i < x1; i++, o++) {
          const x = i * step + ox - ax
          const t = clamp((x * dx + y * dy + z * dz) * inv)
          const u = x - t * dx,
            v = y - t * dy,
            w = z - t * dz
          const d = sqrt(u * u + v * v + w * w) - mix(r, s, t)
          const p = field[o],
            f = clamp(0.5 + (0.5 * (p - d)) / blend)
          field[o] = p + (d - p) * f - f * (1 - f) * blend
        }
      }
    }
    return this
  }
  // Inking a surface instead of a plane lets the print stay attached at a grazing angle.
  front(x: number, y: number) {
    const { nx, sz, nz, step, field: d, origin } = this
    let X = (x - origin[0]) / step,
      Y = (y - origin[1]) / step
    const i = floor(X),
      j = floor(Y),
      u = X - i,
      v = Y - j
    let p = 64
    for (let k = nz - 1; k >= 0; k--) {
      const o = k * sz + j * nx + i
      let h = mix(mix(d[o], d[o + 1], u), mix(d[o + nx], d[o + 1 + nx], u), v)
      if (h <= 0) return origin[2] + (k - h / (p - h)) * step
      p = h
    }
    return origin[2]
  }
  form(g: Mesh, m: Material, tint: Paint) {
    const { nx, ny, nz, sz, field: d, step } = this
    const [ox, oy, oz] = this.origin
    const neighbours = [1, nx, sz]
    const cells = new Uint32Array(d.length)
    const corners = [0, 1, nx, nx + 1, sz, sz + 1, sz + nx, sz + nx + 1]
    const edges = [0, 2, 4, 6, 0, 1, 4, 5, 0, 1, 2, 3]
    const start = g.count
    // Reserve actual surface data rather than all the interior cells.
    g.reserve(24576, 136000)
    let last = g.count + 24572
    for (let k = 1; k < nz - 2; k++)
      for (let j = 1; j < ny - 2; j++) {
        let o = k * sz + j * nx + 1
        for (let i = 1; i < nx - 2; i++, o++) {
          if (d[o] > step * 4) continue
          const a = d[o],
            b = d[o + 1],
            c = d[o + nx],
            e = d[o + nx + 1]
          const f = d[o + sz],
            h = d[o + sz + 1],
            q = d[o + sz + nx],
            r = d[o + sz + nx + 1]
          if (
            a < 0
              ? b < 0 && c < 0 && e < 0 && f < 0 && h < 0 && q < 0 && r < 0
              : b >= 0 && c >= 0 && e >= 0 && f >= 0 && h >= 0 && q >= 0 && r >= 0
          )
            continue
          let x = 0,
            y = 0,
            z = 0,
            n = 0
          for (let t = 0; t < 12; t++) {
            const s = edges[t],
              l = o + corners[s],
              u = d[l],
              v = d[l + neighbours[t >> 2]]
            if (u < 0 === v < 0) continue
            const m = u / (u - v)
            n++
            x += (s & 1) + (t < 4 ? m : 0)
            y += ((s >> 1) & 1) + (t >= 4 && t < 8 ? m : 0)
            z += (s >> 2) + (t >= 8 ? m : 0)
          }
          if (!n) continue
          x = ox + (i + x / n) * step
          y = oy + (j + y / n) * step
          z = oz + (k + z / n) * step
          let dx = b + e + h + r - a - c - f - q,
            dy = c + e + q + r - a - b - f - h,
            dz = f + h + q + r - a - b - c - e
          const len = 1 / max(0.0001, sqrt(dx * dx + dy * dy + dz * dz))
          if (g.count >= last || g.n + 18 > g.indices.length) {
            g.reserve(12288, 77000)
            last = g.count + 12284
          }
          const v = g.count++
          cells[o] = v
          const p = v * stride,
            B = g.buf
          B[p] = x * 0.001
          B[p + 1] = y * 0.001
          B[p + 2] = z * 0.001
          B[p + 3] = dx * len
          B[p + 4] = dy * len
          B[p + 5] = dz * len
          B[p + 6] = (x * 0.001) / m.tile
          B[p + 7] = (y * 0.001) / m.tile
          const shade = tint(x, y, z)
          B[p + 10] = m.c[0] * (0.191 + 0.809 * shade)
          B[p + 11] = m.c[1] * shade
          B[p + 12] = m.c[2] * shade
          B[p + 13] = m.id
          B[p + 14] = m.r
          B[p + 15] = m.m
          B[p + 16] = m.emit
          B[p + 17] = m.fx
          for (let l = 0; l < 3; l++) {
            if (a < 0 === d[o + neighbours[l]] < 0) continue
            const one = neighbours[(l + (a < 0 ? 1 : 2)) % 3],
              two = neighbours[(l + (a < 0 ? 2 : 1)) % 3]
            const V = cells[o - one],
              W = cells[o - one - two],
              Y = cells[o - two],
              I = g.indices
            I[g.n++] = v
            I[g.n++] = V
            I[g.n++] = W
            I[g.n++] = v
            I[g.n++] = W
            I[g.n++] = Y
          }
        }
      }
    if (g.count === start) throw Error('Empty sculpt')
  }
}
