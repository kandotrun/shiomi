import { smooth, mix, PI, cos, sin, type V3, type V4 } from '../core/math.ts'
// The child fits inside the toy. The old front rim is still exactly level
// with the 2.4 m doorway and the far rail meets the tap on the other side.
export const enamelScale = 28
export const rimHeight = 0.7035
export const mouth = 1.427
export const farZ = mouth + (0.978 - 0.204) * enamelScale
export const bottom41 = (0.114 - rimHeight) * enamelScale
export const middle41 = mouth + (0.978 - 0.591) * enamelScale
export const globe41: V3 = [0, -rimHeight * enamelScale, mouth + 0.978 * enamelScale]
export const toyRest41: V3 = [-0.1065, 0.1148, 0.591 - 0.508 / enamelScale]
export const screwRest41: V3 = [0.09, 0.7081, 0.98]
export function inside41([x, y, z]: V3): V3 {
  return [-x * enamelScale, (y - rimHeight) * enamelScale, globe41[2] - z * enamelScale]
}
// RoundedTap turns down through a 42 mm bend and swivels 46 mrad on its valve.
const spout41: V3 = [0.366 - 0.243 * sin(0.046), 0.984 - 0.0891, 0.031 + 0.243 * cos(0.046)]
export const outlet41 = inside41(spout41)
export type Slat = [number, number, number, number, number] // x,z,width,depth,elevation
export const slats41: Slat[] = [
  [0, 1.614, 11.284, 3.188, 0],
  [0.001, 6.924, 2.544, 3.796, -0.174],
  [0, 13.136, 4.328, 4.568, -0.436],
  [-1.596, 19.061, 2.833, 3.446, -0.699],
  [-3.163, farZ, 15.638, 2.228, 0]
]
export const phase41 = ['', 'linked fromMother41 !drain41', '', '!linked !drain41 turnSeat41', ''] as const
export const mark41 = {
  start: [0, 0, 1.367],
  shoe: [-2.49, 0.102, 1.31],
  board: [0, 1.19, 13.229],
  far: [-2.814, 0, farZ],
  valve: [-9.328, 1.019, farZ + 0.343],
  porcelain: [-10.351, bottom41, 15.999],
  receiver: [2.81, bottom41 + 3.54, 12.75]
} satisfies Record<string, V3>
export function depth41(openness: number, empty: number) {
  const tide = mix(-2.864, -1.649, smooth(0.041, 0.88, openness))
  // Quadratic drawdown. The final third is visibly slower as head falls.
  const passed = smooth(0.006, 10.536, empty)
  return mix(tide, bottom41 - 0.04, passed * (1.897 - 0.897 * passed))
}
export function filmOfWater(open: number, t: number, empty: number, side = 1) {
  const y = depth41(open, empty)
  // The lip narrows near the bottom. Keep the meniscus inside its radius.
  const corner = 0.123 - 0.01 * smooth(3.47, 12.72, -y) - 0.069 * smooth(14.602, -bottom41, -y)
  const q = drip41(t, y).age * 0.597,
    r = ((t + 0.319) * 0.393) % 1.78
  const water = {
    centre: [0, y, middle41 * side, enamelScale] as V4,
    bounds: [0.445 + corner, 0.218 + corner, corner] as V3,
    bob: [-0.323 * side, 0.076 * side, 0.4 + 0.2 * cos(t)] as V3,
    ringA: [-spout41[0] * side, (0.591 - spout41[2]) * side, q, 1.271] as V4,
    ringB: [0.011 * side, 0.002 * side, r, 0.545 + 0.631 * open] as V4
  }
  return { surface: y, mirrorLip: 0.043, bath: empty < 10.411 ? water : undefined }
}

// Follow the foot of the falling water, not the centre of the bead.
// The meniscus and the extra geometry sample the same clock at any frame rate.
export function drip41(t: number, surface: number) {
  const period = 2.09 / 0.597
  const clock = (((t + 0.347) % period) + period) % period
  const distance = outlet41[1] - surface
  const release = 0.174
  const collision = Math.sqrt(Math.max(0, (distance - release) / 4.905))
  const age = (period + clock - collision) % period
  const height = outlet41[1] - release - 4.905 * clock * clock
  return { age, clock, height, period, collision }
}
