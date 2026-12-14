import { sin, cos, mix, smooth, type V3 } from '../core/math.ts'

// The last hand that signs the carbon copy isn't Haruko's. Keep the
// accelerations, the ink on the page and the scratches on the same clock.
const takase = [
  [
    [48, 3, 54, 15],
    [7, 19, 56, 15, 95, 13],
    [28, 27, 29, 45],
    [29, 29, 73, 25, 71, 43],
    [29, 44, 71, 42],
    [15, 55, 14, 94],
    [15, 56, 65, 52, 92, 50, 89, 90, 83, 97, 76, 92],
    [35, 65, 36, 85],
    [35, 66, 69, 62, 68, 81],
    [36, 83, 68, 81]
  ],
  [
    [3, 10, 14, 17],
    [0, 34, 12, 40],
    [3, 82, 8, 80, 18, 52],
    [21, 24, 58, 18],
    [24, 36, 26, 55],
    [24, 36, 54, 32, 54, 51],
    [25, 54, 53, 51],
    [39, 5, 39, 68, 38, 96],
    [38, 54, 30, 68, 18, 79],
    [41, 59, 50, 68],
    [60, 12, 98, 8],
    [79, 11, 74, 25],
    [65, 26, 64, 74],
    [65, 26, 93, 24, 93, 71],
    [65, 39, 92, 37],
    [65, 50, 92, 48],
    [65, 63, 92, 60],
    [64, 73, 93, 71],
    [73, 76, 63, 86, 50, 95],
    [84, 77, 96, 90]
  ],
  [
    [3, 8, 14, 16],
    [0, 31, 12, 40],
    [3, 82, 8, 78, 20, 52],
    [32, 9, 88, 6],
    [28, 19, 25, 36],
    [29, 19, 94, 16, 89, 31],
    [60, 8, 59, 41],
    [35, 26, 49, 25],
    [34, 35, 48, 34],
    [71, 24, 82, 23],
    [71, 33, 84, 32],
    [58, 40, 47, 53, 34, 62, 20, 67],
    [58, 41, 73, 51, 95, 58, 99, 58],
    [47, 60, 77, 57],
    [32, 72, 82, 69, 80, 87, 73, 82],
    [56, 72, 54, 98]
  ]
]
type Line = { x: number; z: number; t: number; pen: boolean }
let time = 0
const strokes: Line[] = []
const nibWidth = 0.000714
for (let i = 0; i < takase.length; i++) {
  for (const stroke of takase[i]) {
    for (let j = 0; j < stroke.length; j += 2) {
      let x = 0.195 + [0, 0.033, 0.088][i] + stroke[j] * 0.00028,
        z = 1.161 + stroke[j + 1] * 0.000281 - 0.052 * (x - 0.232)
      x += 0.000389 * sin(time * 25.61) + 0.048 * (z - 1.174)
      z += 0.000431 * cos(time * 21.83)
      if (strokes.length) {
        const old = strokes[strokes.length - 1]
        const distance = Math.hypot(x - old.x, z - old.z)
        time += (j === 0 ? 0.035 : 0.016) + distance / (j === 0 ? 0.221 : 0.119)
      }
      strokes.push({ x, z, t: time, pen: j > 0 })
    }
  }
  time += i === 1 ? 0.379 : 0.215
}
export const pencilDown = 40.485,
  pencilUp = 52.426
type Key = { room: string; mesh: string; p: V3; yaw?: number; roll?: number; pitch?: number; size?: V3 }
export function leaves(t: number) {
  const room = 'negatives60'
  const out: Key[] = []
  const mark = [0.37, 0.03424, 0.937] as V3
  if (t >= 31.107) out.push({ room, mesh: 'marked60', p: mark, yaw: -0.144 })
  if (t > 29.391 && t < 33.848) {
    const r = 1 - smooth(30.253, 31.128, t) + smooth(31.623, 33.466, t)
    out.push({
      room,
      mesh: 'stamp60',
      p: [0.37 + 0.015 * r, 0.03395 + 0.267 * r, 0.937 - 0.03 * r],
      yaw: -0.144,
      pitch: 0.155 * r,
      roll: -0.061 * r
    })
  }
  if (t < pencilDown - 2.136) return out
  const last = strokes[strokes.length - 1]
  const u = ((t - pencilDown) * last.t) / (pencilUp - pencilDown)
  const h = 0.03409
  let { x, z } = strokes[0]
  let lift = 0
  for (let i = 1; i < strokes.length; i++) {
    const a = strokes[i - 1],
      b = strokes[i]
    if (u < a.t) break
    const f = smooth(0, 1, (u - a.t) / (b.t - a.t)) * 0.51 + Math.min(1, (u - a.t) / (b.t - a.t)) * 0.49
    x = mix(a.x, b.x, f)
    z = mix(a.z, b.z, f)
    if (b.pen) {
      const length = Math.hypot(x - a.x, z - a.z)
      if (length > 0.000003)
        out.push({
          room,
          mesh: 'graphite60',
          p: [(a.x + x) * 0.5, h, (a.z + z) * 0.5],
          size: [length + nibWidth * 0.687, 1, 1 + 0.113 * cos(i * 2.65)],
          yaw: -Math.atan2(z - a.z, x - a.x)
        })
    } else lift = Math.sin(Math.PI * f) * 0.00388
  }
  if (t < pencilUp + 2.146) {
    let f = 1 - smooth(pencilDown - 2.136, pencilDown, t) + smooth(pencilUp + 0.111, pencilUp + 2.146, t)
    const undulation = 0.027 * sin(t * 9.644) - 0.016 * cos(t * 5.064)
    // Left-handed: ferrule in front and screen left of the graphite.
    out.push({
      room,
      mesh: 'pencil60',
      p: [x - 0.13 * f, h + lift + 0.085 * f, z + 0.031 * f],
      pitch: 0.388 + undulation,
      roll: 0.41 + 0.13 * sin(t * 1.232) + undulation
    })
  }
  return out
}

// Export numeric stroke spans for the offline foley pass.
export const nibTimings = strokes.flatMap(({ x, pen, t }, i) => {
  if (!pen) return []
  const clock = (at: number) => pencilDown + (at * (pencilUp - pencilDown)) / strokes[strokes.length - 1].t
  return [[clock(strokes[i - 1].t), clock(t), x]]
})
