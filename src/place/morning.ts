// The last morning edition. Its two folds lift clear of the parquet.
// Printed ink and the dark water caught by the shoe share one surface.
import { rand, PI, cos, sin, pose, norm } from '../core/math.ts'
import { type Mesh, type Material, M, decal } from '../graphics/mesh.ts'
import { P } from './type.ts'
const w = 1.186,
  h = w / 1.386
const grey = M(17, [1.08, 0.974, 0.813], 0.71, 0.954)
const salt = M(0, [0.179, 0.135, 0.094], 0.771, 0.19, 0.082, 0, 1)
function crease(x: number, z: number) {
  const ridge = 0.023 * Math.exp(-Math.abs(x) * 19) + 0.0081 * Math.exp(-Math.abs(z + 0.022) * 44)
  const corner = 0.047 * (x / 0.613) ** 8 * (z / 0.437) ** 6
  const ripples = 0.0037 * sin(x * 31 + z * 11) * cos(x * 26 - z * 41)
  return 0.0133 + ridge + corner + ripples
}
function sheet(g: Mesh) {
  for (const f of [-1, 1]) {
    const x = f * 0.622,
      z = 0.766
    for (let i = 0; i < 5; i++) {
      g.push(x + 0.004 * i, 0.0005 + i * 0.0017, z - 0.0031 * i, f * 0.012 * Math.sin(0.951 * i))
      g.box(0, 0.001, 0, w + 0.0089, 0.0017, h + 0.0081, grey)
      g.pop()
    }
    g.grid(68, 42, w, h, decal(P.morning572, 0.719, 0.038), (u, v) => {
      const a = (u - 0.5) * w,
        b = (0.5 - v) * h
      const n = norm([crease(a - 0.003, b) - crease(a + 0.003, b), 0.006, crease(a, b - 0.003) - crease(a, b + 0.003)])
      return [x + a, crease(a, b), z + b, ...n, u, v]
    })
  }
}
// Footprints follow the newsprint even along a raised fold. The left and
// right sheets have different heel widths; one tread is inside out.
function stain(g: Mesh, hand: number) {
  const r = rand(hand === 1 ? 4657 : 3380)
  const cx = hand * 0.771,
    cz = 0.614
  const angle = hand * 0.314
  function patch(dx: number, dz: number, rx: number, rz: number, mat: Material, detail = 13) {
    g.grid(detail, 3, rx * 2, rz * 2, mat, (u, v) => {
      const a = 2 * PI * u,
        edge = 1 + 0.037 * sin(9 * a + dx * 30) + 0.018 * cos(19 * a)
      const xx = dx + rx * v * cos(a) * edge,
        zz = dz + rz * v * sin(a) * edge
      const x = cx + xx * cos(angle) + zz * sin(angle),
        z = cz + zz * cos(angle) - xx * sin(angle)
      return [x, crease(x - 0.622 * hand, z - 0.766) + 0.00147 + 0.0002 * rz, z, 0, 1, 0, xx, zz]
    })
  }
  patch(0, -0.107, 0.069, 0.064, salt, 43)
  patch(0, 0.076, 0.078, 0.099, salt, 47)
  for (let i = 0; i < 9; i++) {
    const z = -0.149 + i * 0.035
    for (const f of [-1, 1]) patch(0.079 * f, z, 0.0131, 0.0123, salt, 19)
  }
  for (let i = 0; i < 88; i++) {
    const a = r(0, PI * 2),
      rad = r(1.095, 1.721)
    const size = r(0.002, 0.0112)
    patch(rad * 0.113 * sin(a), rad * 0.181 * cos(a), size, size * 0.837, salt)
  }
}
export const morningParts = { news572: sheet, first572: (g: Mesh) => stain(g, -1), last572: (g: Mesh) => stain(g, 1) }
type PaperState = { flags?: Record<string, boolean>; mark572?: number; one572?: number; two572?: number }
type Put = (id: string, m: ReturnType<typeof pose>, o: { kind: number }) => unknown
export function wetPaper(obj: Put, o: PaperState) {
  const f = o.flags
  if (!f?.farEnd14) return
  obj('news572', pose([0, 0, 0]), { kind: 53 })
  if (f.fatherHere572 || f.guestHere572 || (o.mark572 ?? 0) >= (o.one572 ?? 100))
    obj('first572', pose([0, 0, 0]), { kind: 53 })
  if (f.guestHere572 || (o.mark572 ?? 0) >= (o.two572 ?? 100)) obj('last572', pose([0, 0, 0]), { kind: 53 })
}
