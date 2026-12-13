// The GPU need not keep a wall poster from the first room alive in the last.
// Pages are local to one mesh bank. A 2D-array draw keeps its original UVs,
// mip levels and anisotropy. Relabel the layer once, before transferring.
// Rebuilding a higher subdivision plan doesn't touch this vertex stream.
import { stride } from './mesh.ts'
import { P } from '../place/type.ts'
const decalBase = 32
export const printingPress = [P.redCart, P.phonePair, P.stamps, P.lastPier]
export function sources(id: string) {
  if (id === 'lightbox') return printingPress.slice()
  return [] as number[]
}
export function collect(vertices: Float32Array, keys: Set<number>) {
  for (let n = 13; n < vertices.length; n += stride) {
    const key = vertices[n] - decalBase
    if (key >= 0) keys.add(key)
  }
}
export function localize(vertices: Float32Array, keys: number[], fixed = false) {
  const seen = new Map<number, number>()
  for (let i = 0; i < keys.length; i++) seen.set(keys[i], i)
  for (let i = 13; i < vertices.length; i += stride) {
    const j = vertices[i] - decalBase
    if (j < 0) continue
    let slot = seen.get(j)
    if (slot === undefined) {
      if (fixed) throw Error('Unbaked decal ' + j + ' in prop. Run node tools/plates.mjs.')
      seen.set(j, (slot = keys.length))
      keys.push(j)
    }
    vertices[i] = decalBase + slot
  }
  if (keys.length > 256) throw Error('More than 256 different images in one set')
  return keys
}
