import { mat4 } from '../core/math.ts'
import { visible } from './refinement.ts'
const windowBox = { x: 0, y: 1.183, z: 0, r: 1.276, s: 1.226, t: 0.062 }
const { min, max, floor, ceil } = Math
// A world always ends at z=0. The second horizon can only be seen inside the
// 2.4 x 2.25 m threshold. Cull batches with a tighter projection while keeping
// the original projection, sample density and temporal jitter at raster time.
export type Crop = { rect: [number, number, number, number]; matrix: mat4 }
export function aperture(vp: mat4, width: number, height: number): Crop | undefined | null {
  if (!visible(vp, windowBox)) return null
  let lo = 1,
    hi = -1,
    b = 1,
    t = -1
  for (const x of [-windowBox.r, windowBox.r])
    for (const y of [-0.043, 2.409])
      for (const z of [-0.062, 0.062]) {
        const w = vp[3] * x + vp[7] * y + vp[11] * z + vp[15]
        if (w < 0.082) return
        const u = (vp[0] * x + vp[4] * y + vp[8] * z + vp[12]) / w
        const v = (vp[1] * x + vp[5] * y + vp[9] * z + vp[13]) / w
        lo = min(lo, u)
        hi = max(hi, u)
        b = min(b, v)
        t = max(t, v)
      }
  const x0 = max(0, floor(((lo + 1) * width) / 2) - 2),
    x1 = min(width, ceil(((hi + 1) * width) / 2) + 2)
  const y0 = max(0, floor(((b + 1) * height) / 2) - 2),
    y1 = min(height, ceil(((t + 1) * height) / 2) + 2)
  const w = x1 - x0,
    h = y1 - y0
  if (w <= 0 || h <= 0) return null
  if (w === width && h === height) return
  const m = mat4.clone(vp)
  for (let i = 0; i < 16; i += 4) {
    m[i] = (vp[i] * width + (width - x0 - x1) * vp[i + 3]) / w
    m[i + 1] = (vp[i + 1] * height + (height - y0 - y1) * vp[i + 3]) / h
  }
  return { rect: [x0, y0, w, h], matrix: m }
}

// Sprite halos are drawn after the world scissor is removed. A glow in a
// connected room should only be visible along a ray through the doorway.
export function acrossSill(c: ArrayLike<number>, p: ArrayLike<number>) {
  const span = c[2] - p[2]
  if (Math.abs(span) < 0.00001) return false
  const f = c[2] / span
  if (f < 0 || f > 1) return false
  const x = c[0] + (p[0] - c[0]) * f
  const y = c[1] + (p[1] - c[1]) * f
  return Math.abs(x) < 1.193 && y > 0.015 && y < 2.299
}
