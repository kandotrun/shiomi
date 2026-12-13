// Authoring units are metres. Positive z faces the observer, positive y points up.
// Each surface grid has its own continuous, non-overlapping light chart.
import {
  mat4,
  mat,
  pose,
  pt,
  dir,
  dist,
  sin,
  cos,
  PI,
  TAU,
  half,
  zero,
  X,
  Y,
  Z,
  max,
  min,
  norm,
  cross,
  sub,
  add,
  mul,
  dot,
  mad,
  mix,
  clamp,
  round,
  ceil,
  floor,
  hypot,
  length,
  linear,
  abs
} from '../core/math.ts'
import { physical } from '../place/type.ts'
import type { Color, V2, V3, V4, Scale } from '../core/math.ts'
export type Material = { id: number; c: V3; tile: number; r: number; m: number; emit: number; fx: number }
export type Sample = [number, number, number, number, number, number, number?, number?]
export type Profile = [number, number, number?, number?]
export type Chart = {
  b: number
  nx: number
  ny: number
  sx: number
  sy: number
  rim: number
  shadow: boolean
  mask: number
  first: number
  x: number
  y: number
}
export type Path = Array<V3 | V4>
export type Geometry = { buf: Float32Array; indices: Uint32Array; size: V2 }
const aspect: Readonly<Record<number, number>> = physical

// Bound the chord error of circular sections in world units. Keep
// low-sided nuts and intentionally faceted props exactly as authored.
export function segments(n: number, r: number, arc = TAU, tolerance = 0.00048) {
  if (n <= 6 || r < 0.012) return n
  const delta = 2 * Math.acos(clamp(1 - tolerance / r, -1, 1))
  return max(n, min(96, 4 * ceil((abs(arc) / delta) * 0.25)))
}
/** Thickness controls the edge profile. Large joined panels meet almost
 * flush, whereas exposed wooden stock and castings have wider arrises.
 * An explicit zero preserves a mitre, a cut plane or a hidden face.
 */
export function stockRadius(w: number, h: number, d: number, m: Material) {
  const s = min(w, h, d),
    run = max(w, h, d),
    wide = w + h + d - s - run
  if (s <= 0.0025 || m.id >= 32 || m.fx === 3 || m.fx === 9 || m.fx === 12 || m.fx === 14) return 0
  if (m.emit > 0.16 && m.id < 0) return min(0.031, s * 0.347)
  if (m.id === 18) return min(0.00113, 0.199 * s)
  if (m.id === 17) return min(0.031, 0.246 * s)
  if (wide > 1.64 && run > 2.44) return min(0.00156, s * 0.063)
  if (m.id === 13 || m.id === 14 || m.id === 15) return min(0.0087, 0.086 * s)
  if ((m.id >= 8 && m.id <= 12) || m.id === 20 || m.id === 21) return min(0.014, 0.095 * s)
  if (m.id === 19) return min(0.019, s * 0.142)
  return min(0.0075, s * 0.105)
}
export function endRadius(r: number, h: number, n: number, cap: number, m: Material) {
  if (cap !== 3 || n <= 6 || r < 0.014 || h < 0.004 || m.id >= 32) return 0
  return min(r * 0.067, h * 0.157, m.emit > 0.2 ? 0.012 : 0.005)
}

// Insert tangent-continuous bends at actual joints. Pieces along a spline,
// closed loops, knots, wire and sections with changing radius stay untouched.
export function elbows(line: Path, r: number): Path {
  if (
    line.length < 3 ||
    line.length > 42 ||
    r < 0.004 ||
    line.some((p) => p.length === 4) ||
    dist(line[0], line[line.length - 1]) < 1e-5
  )
    return line
  let out: Path | undefined
  for (let j = 1; j < line.length - 1; j++) {
    const p = line[j] as V3,
      u = sub(line[j - 1], p),
      v = sub(line[j + 1], p)
    const a = length(u),
      b = length(v),
      d = dot(u, v) / max(1e-8, a * b)
    const reach = min(0.414 * min(a, b), r * 3.49)
    if (d < -0.926 || d > 0.913 || reach < r * 0.49) {
      out?.push(p)
      continue
    }
    out ??= line.slice(0, j)
    const steps = min(12, max(4, ceil(Math.acos(-d) * sqrt(reach / 0.0098))))
    const left = mul(u, reach / a),
      right = mul(v, reach / b)
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      out.push(mad(mad(p, left, (1 - t) ** 2), right, t * t))
    }
  }
  if (!out) return line
  out.push(line[line.length - 1])
  return out
}

export const stride = 18
export const M = (id: number, c: Color = 0xffffff, tile = 1, r = 0.5, m = 0, emit = 0, fx = 0): Material => ({
  id,
  c: linear(c),
  tile,
  r,
  m,
  emit,
  fx
})
export const solid = (c: Color, r = 0.5, m = 0) => M(-1, c, 1, r, m)
export const lamp = (c: Color, e = 4) => M(-1, c, 1, 0.3, 0.05, e)
export const trace = (material: Material, fx: number) => ({ ...material, fx })
export const decal = (id: number, r = 0.55, e = 0) => M(32 + id, 0xffffff, 1, r, 0, e, 2)
export function tint(m: Material, color: Color, amount = 1): Material {
  const [r, g, b] = linear(color)
  return { ...m, c: [r * m.c[0] * amount, g * m.c[1] * amount, b * m.c[2] * amount] }
}
const faces = [
  [0, 1, 2],
  [1, 2, 0],
  [2, 0, 1]
]
const axes = [X, Y, Z]
const patchMax = 640
export class Mesh {
  buf: Float32Array
  indices: Uint32Array
  charts: Chart[]
  count: number
  n: number
  matrix: mat4
  density: number
  stack: [mat4, number, boolean][]
  seed: number
  shadow: boolean
  physicalUV: boolean
  private tiers = 7
  // Bit zero is compact, bit one adds fittings, bit two adds fine fibres.
  tier(mask:number,fn:(g:this)=>void){
    const before=this.tiers
    this.tiers &= this.density ? mask : (mask & 1)
    if(this.tiers)fn(this)
    this.tiers=before
    return this
  }
  size?: V2
  private radius(r: number) {
    const m = this.matrix
    return r * Math.sqrt(max(m[0] ** 2 + m[1] ** 2 + m[2] ** 2, m[8] ** 2 + m[9] ** 2 + m[10] ** 2))
  }
  constructor(density = 32) {
    this.buf = new Float32Array(stride * 8192)
    this.indices = new Uint32Array(24576)
    this.charts = []
    this.count = 0
    this.n = 0
    this.matrix = mat()
    this.density = density
    this.stack = []
    this.seed = 5
    this.shadow = true
    this.physicalUV = false
  }
  push(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s: Scale = 1) {
    this.stack.push([this.matrix, this.density, this.shadow])
    this.matrix = pose([x, y, z], ry, rx, rz, s, mat4.clone(this.matrix))
    return this
  }
  pop() {
    const parent = this.stack.pop()
    if (!parent) throw Error('Mesh transform underflow')
    ;[this.matrix, this.density, this.shadow] = parent
    return this
  }
  detail(n: number) {
    this.density = this.density ? n : 0
    return this
  }
  nocast() {
    this.shadow = false
    return this
  }
  at(x: number, y: number, z: number) {
    return pt(this.matrix, x, y, z)
  }
  reserve(vertices: number, indices: number) {
    if ((this.count + vertices) * stride > this.buf.length) {
      const b = new Float32Array(max((vertices + this.count) * stride, this.buf.length * 2))
      b.set(this.buf)
      this.buf = b
    }
    if (this.n + indices > this.indices.length) {
      const b = new Uint32Array(max(indices + this.n, this.indices.length * 2))
      b.set(this.indices)
      this.indices = b
    }
  }
  // callback returns [x,y,z,nx,ny,nz,u,v] in local space. The last two values are optional.
  grid(
    nx: number,
    ny: number,
    w: number,
    h: number,
    m: Material,
    fn: (u: number, v: number, i: number, j: number) => Sample,
    res = 1,
    rim = 0
  ) {
    let M = this.matrix,
      b = this.count,
      C = m.c,
      D = this.density * res,
      dt = m.tile
    const limit = this.physicalUV && D > 48 ? 2048 : patchMax
    let sx = min(limit, max(1, round(abs(w) * D + 1e-6) + 1)),
      sy = min(limit, max(1, round(abs(h) * D + 1e-6) + 1))
    if (!this.physicalUV) rim = 0
    // A millimetre bevel shouldn't use as many light texels as the rest of a wall.
    // Each side keeps space for at least one filtered sample where the footprint allows.
    let aL = rim && min(0.279, 1.182 / max(sx - 1, 1)),
      aH = rim && min(0.279, 1.182 / max(sy - 1, 1))
    if (D > 0)
      this.charts.push({
        x: 0,
        y: 0,
        b,
        nx,
        ny,
        sx,
        sy,
        rim,
        mask: this.tiers,
        shadow: this.shadow && (this.tiers&4)!==0 && m.fx !== 2 && m.fx !== 3 && m.emit <= 0,
        first: this.n
      })
    this.reserve((nx + 1) * (ny + 1), nx * ny * 6)
    let buf = this.buf,
      I = this.indices,
      off = this.n
    let l0 = 1 / (M[0] * M[0] + M[1] * M[1] + M[2] * M[2]),
      l1 = 1 / (M[4] * M[4] + M[5] * M[5] + M[6] * M[6]),
      l2 = 1 / (M[8] * M[8] + M[9] * M[9] + M[10] * M[10])
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        let u = i / nx,
          v = j / ny,
          P = fn(u, v, i, j),
          A = P[3] * l0,
          B = P[4] * l1,
          F = P[5] * l2
        let x = M[0] * A + M[4] * B + M[8] * F,
          y = M[1] * A + M[5] * B + M[9] * F,
          z = M[2] * A + M[6] * B + M[10] * F,
          k = 1 / (sqrt(x * x + y * y + z * z) || 1)
        let a = this.count++,
          o = a * stride,
          p = P[0],
          q = P[1],
          r = P[2]
        buf[o] = M[0] * p + M[4] * q + M[8] * r + M[12]
        buf[o + 1] = M[1] * p + M[5] * q + M[9] * r + M[13]
        buf[o + 2] = M[2] * p + M[6] * q + M[10] * r + M[14]
        buf[o + 3] = x * k
        buf[o + 4] = y * k
        buf[o + 5] = z * k
        buf[o + 6] = (P[6] ?? u * w) / dt
        buf[o + 7] = (P[7] ?? v * h) / dt
        buf[o + 8] = !rim ? u : i <= rim ? (aL * i) / rim : 1 - (aL * (nx - i)) / rim
        buf[o + 9] = !rim ? v : j <= rim ? (aH * j) / rim : 1 - (aH * (ny - j)) / rim
        buf[o + 10] = C[0]
        buf[o + 11] = C[1]
        buf[o + 12] = C[2]
        buf[o + 13] = m.id
        buf[o + 14] = m.r
        buf[o + 15] = m.m
        buf[o + 16] = m.emit
        buf[o + 17] = m.fx
        if (i && j) {
          let c = a - nx - 2
          I[off++] = c
          I[off++] = c + 1
          I[off++] = a
          I[off++] = c
          I[off++] = a
          I[off++] = a - 1
        }
      }
    this.n = off
    return this
  }
  // Face normal is U cross V. Optional offset lets two panels share the same grain.
  plane(x: number, y: number, z: number, w: number, h: number, m: Material, U = X, V = Y, du = 0, dv = 0) {
    let n = norm(cross(U, V))
    return this.grid(1, 1, w, h, m, (u, v) => {
      let a = (u - 0.5) * w,
        b = (v - 0.5) * h
      return [x + U[0] * a + V[0] * b, y + U[1] * a + V[1] * b, z + U[2] * a + V[2] * b, ...n, u * w + du, v * h + dv]
    })
  }
  print(x: number, y: number, z: number, w: number, h: number, id: number | Material, u = X, v = Y, e = 0) {
    let N = cross(u, v),
      m = typeof id === 'number' ? decal(id, 0.52, e) : id
    const native = aspect[m.id - 32]
    if (native) {
      let tu = length(dir(this.matrix, ...u)),
        tv = length(dir(this.matrix, ...v))
      let ratio = (native * tv) / tu
      w = min(w, h * ratio)
      h = w / ratio
    }
    return this.grid(1, 1, w, h, m, (a, b) => [...mad(mad([x, y, z], u, (a - 0.5) * w), v, (b - 0.5) * h), ...N, a, b])
  }
  // Rounded boxes use tangent continuous normals. Additional rows are concentrated at the edges.
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    m: Material,
    rad = stockRadius(w, h, d, m),
    quality = 1,
    mask = 63
  ) {
    let a = [w / 2, h / 2, d / 2],
      p = [x, y, z],
      r = min(rad, ...a.map((t) => t * 0.99))
    let c = r > 0 ? max(quality, r > 0.035 ? 4 : r > 0.018 ? 3 : r > 0.0085 ? 2 : 1) : 0,
      L = 1 + 2 * c
    const value = (i: number, e: number) =>
      c === 0
        ? i
          ? e
          : -e
        : i <= c
          ? -e + r * (1 - Math.tan((1 - i / c) * PI * 0.25))
          : e - r * (1 - Math.tan((1 - (L - i) / c) * PI * 0.25))
    for (let k = 0; k < 3; k++) {
      let [i, j, f] = faces[k]
      for (let s = -1; s <= 1; s += 2) {
        if (!(mask & (1 << (k * 2 + (s > 0 ? 1 : 0))))) continue
        this.grid(
          L,
          L,
          a[i] * 2,
          a[j] * 2,
          m,
          (_, __, iu, iv) => {
            let b: V3 = [0, 0, 0],
              n: V3 = [0, 0, 0]
            b[i] = value(iu, a[i]) * s
            b[j] = value(iv, a[j])
            b[f] = s * a[f]
            if (c) {
              let o: V3 = [
                clamp(b[0], -a[0] + r, a[0] - r),
                clamp(b[1], -a[1] + r, a[1] - r),
                clamp(b[2], -a[2] + r, a[2] - r)
              ]
              n = norm(sub(b, o))
              b = mad(o, n, r)
            } else n[f] = s
            return [b[0] + x, b[1] + y, b[2] + z, ...n, b[i] * s + a[i] + p[i] * s, b[j] + a[j] + p[j]]
          },
          1,
          c
        )
      }
    }
    return this
  }
  // A path of [radius,height,optional radial/vertical normal] around the y axis, bottom to top.
  lathe(x: number, y: number, z: number, rings: Profile[], m: Material, n = 20, arc = TAU, offset = 0) {
    let ds = [0],
      R = 0,
      F = rings.length - 1
    rings.forEach(([r, h], i) => {
      R = max(R, r)
      if (i) ds[i] = ds[i - 1] + hypot(r - rings[i - 1][0], h - rings[i - 1][1])
    })
    n = segments(n, this.radius(R), arc)
    let xy = rings.map(([r, h, nr, nh], i) => {
      let a = rings[max(0, i - 1)],
        b = rings[min(F, i + 1)]
      return [r, h, nr ?? b[1] - a[1], nh ?? a[0] - b[0]]
    })
    return this.grid(n, F, R * arc, ds[F], m, (u, v, i, j) => {
      let a = u * arc + offset,
        si = sin(a),
        co = cos(a),
        [r, h, b, c] = xy[j]
      return [x + si * r, y + h, z + co * r, b * si, c, b * co, R * a, ds[j]]
    })
  }
  cyl(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    m: Material,
    n = 20,
    bevel: number | undefined = undefined,
    cap = 3
  ) {
    bevel ??= endRadius(r, h, n, cap, m)
    let t = h / 2,
      b = min(h * 0.48, r * 0.95, bevel)
    n = segments(n, this.radius(r))
    const rings: Profile[] = []
    if (b) {
      const cuts = b > 0.018 ? 6 : b > 0.006 ? 4 : b > 0.0028 ? 3 : 2
      for (let j = 0; j <= cuts; j++) {
        const a = (half * j) / cuts
        rings.push([r - b + b * sin(a), -t + b - b * cos(a), sin(a), -cos(a)])
      }
      for (let j = 0; j <= cuts; j++) {
        const a = (half * j) / cuts
        rings.push([r - b + b * cos(a), t - b + b * sin(a), cos(a), sin(a)])
      }
    } else rings.push([r, -t, 1, 0], [r, t, 1, 0])
    this.lathe(x, y, z, rings, m, n)
    if (cap & 1) this.disc(x, y - t, z, r - b, m, n, -1)
    if (cap & 2) this.disc(x, y + t, z, r - b, m, n, 1)
    return this
  }
  disc(x: number, y: number, z: number, r: number, m: Material, n = 20, s = 1, id = false) {
    n = segments(n, this.radius(r))
    return this.grid(
      n,
      1,
      r * 4,
      r,
      m,
      (u, v) => {
        let a = u * TAU,
          dx = sin(a) * s * r * (1 - v),
          dz = cos(a) * r * (1 - v)
        return [x + dx, y, z + dz, 0, s, 0, id ? dx / (2 * r) + 0.5 : dx, id ? 0.5 - (s * dz) / (2 * r) : -s * dz]
      },
      0.85
    )
  }
  ring(x: number, y: number, z: number, r: number, t: number, m: Material, n = 24, f = 6, arc = TAU, start = 0) {
    const rings: Profile[] = []
    if (f >= 6 && t > 0.009) f = segments(max(f, 8), this.radius(t), TAU, 0.00079)
    for (let j = 0; j <= f; j++) {
      let a = (j * TAU) / f
      rings.push([r + t * cos(a), t * sin(a), cos(a), sin(a)])
    }
    return this.lathe(x, y, z, rings, m, n, arc, start)
  }
  ball(x: number, y: number, z: number, rx: number, ry: number, rz: number, m: Material, n = 16, f = 8) {
    n = segments(n, this.radius(max(rx, rz)), TAU, 0.00043)
    f = max(f, ceil(n * 0.478))
    return this.grid(n, f, TAU * max(rx, rz), PI * ry, m, (u, v) => {
      let a = TAU * u,
        b = PI * (v - 0.5),
        i = sin(a) * cos(b),
        j = sin(b),
        k = cos(a) * cos(b)
      return [x + rx * i, y + ry * j, z + rz * k, i / rx, j / ry, k / rz]
    })
  }
  // Pipe/cable uses parallel transport to avoid twisting near elbows.
  tube(path: Path, r: number, m: Material, n = 8) {
    if (n > 6) path = elbows(path, r)
    n = segments(n, this.radius(r), TAU, 0.00037)
    const K = path.length - 1
    let L = 0,
      U: V3,
      V: V3
    const frames = path.map((p, i): [V3, V3, number] => {
      if (i) L += dist(path[i - 1], p)
      let W = norm(sub(path[min(K, i + 1)], path[max(0, i - 1)]))
      if (!V) V = abs(W[0]) < 0.8 ? X : Z
      U = norm(cross(W, V))
      V = cross(U, W)
      return [U, V, L]
    })
    return this.grid(n, K, r * TAU, L, m, (u, v, i, j) => {
      let [A, B, l] = frames[j],
        a = u * TAU
      let N = mad(mul(A, sin(a)), B, cos(a)),
        p = path[j]
      return [...mad(p, N, p[3] ?? r), ...N, a * r, l]
    })
  }
  rod(a: V3, b: V3, r: number, m: Material, n = 10) {
    return this.tube([a, b], r, m, n)
  }
  beam(a: V3, b: V3, w: number, d: number, m: Material, bevel?: number) {
    let v = sub(b, a)
    this.push(...mul(add(a, b), 0.5), Math.atan2(v[0], v[2]), Math.atan2(hypot(v[0], v[2]), v[1]))
    this.box(0, 0, 0, w, length(v), d, m, bevel)
    return this.pop()
  }
  quad(A: V3, B: V3, C: V3, D: V3, m: Material) {
    let N = norm(cross(sub(B, A), sub(D, A)))
    return this.grid(1, 1, max(dist(A, B), dist(C, D)), max(dist(A, D), dist(B, C)), m, (_, __, i, j) => [
      ...(j ? (i ? C : D) : i ? B : A),
      ...N
    ])
  }
  pack(width = 1536) {
    if (this.stack.length) throw new Error('Unbalanced mesh stack ' + this.stack.length)
    let H = 0,
      rows = new Map<number, { x: number; y: number }>()
    // Shelves are grouped by exact height for micro charts, decreasing height for large ones.
    const queue = this.charts.sort((a, b) => b.sy - a.sy || b.sx - a.sx)
    for (let c of queue) {
      let { sx, sy, b, nx, ny } = c
      let height = sy <= 12 ? sy : sy <= 64 ? ceil(sy / 3) * 3 : ceil(sy / 6) * 6
      let row = rows.get(height)
      if (!row || row.x + sx > width) {
        row = { x: 0, y: H }
        H += height
        rows.set(height, row)
        // Avoid a partially empty shelf per height for uncommon large charts.
        if (height > 12) {
          let best: [number, { x: number; y: number }] | undefined
          for (let [h, r] of rows)
            if (h >= height && r !== row && r.x + sx <= width && (!best || h < best[0])) best = [h, r]
          if (best) {
            rows.delete(height)
            H -= height
            row = best[1]
          }
        }
      }
      c.x = row.x
      c.y = row.y
      row.x += sx
      let end = (b + (nx + 1) * (ny + 1)) * stride
      for (let o = b * stride; o < end; o += stride) {
        this.buf[o + 8] = c.x + 0.5 + this.buf[o + 8] * (sx - 1)
        this.buf[o + 9] = c.y + 0.5 + this.buf[o + 9] * (sy - 1)
      }
    }
    this.size = [width, max(1, H)]
    return this
  }
  finish(): Geometry {
    return {
      buf: this.buf.subarray(0, this.count * stride),
      indices: this.indices.subarray(0, this.n),
      size: this.size || [1, 1]
    }
  }
}
const { sqrt } = Math
