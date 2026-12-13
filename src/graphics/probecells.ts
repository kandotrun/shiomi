// Spatial candidates for the box-projected specular field. 64 x 32 x 128
// cells, flattened into one RGBA8 texture. The weights are still evaluated
// at the actual fragment. No bilinear filtering across unrelated probe IDs.
import type { LightProbe } from '../place/stage.ts'
const { min, max } = Math
const NX = 64,
  NY = 32,
  NZ = 128
export const empty = 255,
  dominant = 254
export function cellIndex(x: number, y: number, z: number) {
  return 4 * (x + (y & 7) * 64 + ((y >> 3) * 128 + z) * 512)
}
// Tight interval bounds for each component, precomputed once per axis.
function line(n: number, k: number, origin: number, probes: LightProbe[]) {
  const t = new Float32Array(n * 16)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < probes.length; j++) {
      const p = probes[j],
        start = i * 0.5 + origin,
        end = start + 0.5
      const c = p[k],
        lo = p[k + 3],
        hi = p[k + 6]
      const f = (v: number) => (v - c) ** 2 + 21 * max(0, lo - v, v - hi) ** 2
      const closest = f(max(start, min(c, end)))
      t[i * 16 + 2 * j] = closest
      t[i * 16 + 2 * j + 1] = max(f(start), f(end))
    }
  return t
}
export function probeCells(probes: LightProbe[]) {
  const count = probes.length
  if (count < 4 || count > 8) throw Error('Four to eight probe volumes required')
  for (const p of probes)
    for (let j = 0; j < 3; j++) {
      if (p[j + 3] > p[j] || p[j + 6] < p[j]) throw Error('Probe must be inside its projected volume')
    }
  const X = line(NX, 0, -16, probes),
    Y = line(NY, 1, -4, probes),
    Z = line(NZ, 2, -2, probes)
  const table = new Uint8Array(4 * NX * NY * NZ)
  const low = new Float64Array(8)
  const base = new Float32Array(16)
  table.fill(empty)
  for (let z = 0; z < NZ; z++)
    for (let y = 0; y < NY; y++) {
      for (let j = 0; j < count * 2; j++) base[j] = 0.78 + Y[16 * y + j] + Z[16 * z + j]
      for (let x = 0; x < NX; x++) {
        const at = cellIndex(x, y, z)
        let first = Infinity,
          second = Infinity,
          third = Infinity,
          best = -1
        for (let j = 0; j < count; j++) {
          low[j] = base[j * 2] + X[16 * x + j * 2]
          const high = base[j * 2 + 1] + X[16 * x + j * 2 + 1]
          if (high < first) {
            third = second
            second = first
            first = high
            best = j
          } else if (high < second) {
            third = second
            second = high
          } else if (high < third) third = high
        }
        // The final smoothstep is zero below .012. The ratio of the second
        // weight to the first is a safe upper bound on the blend argument.
        let primary = true,
          n = 0
        for (let j = 0; j < count; j++) {
          if (j !== best && low[j] < first * 9.2) primary = false
          if (low[j] <= third * 1.00002) {
            if (n < 4) table[at + n] = j
            n++
          }
        }
        if (primary) {
          table[at] = best
          table[at + 3] = dominant
        } else if (n > 4) table[at] = empty // general evaluation on ambiguous cells
      }
    }
  return table
}
