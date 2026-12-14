import { smooth, blend, sin, cos, mix, type V3 } from '../core/math.ts'

// One axis for the empty place, a second for the growing child. An identical
// camera is used for the two exposures of the pencil mark. Editing follows
// completed lines, so pressing E and changing the reading speed remain safe.
export type Setup58 = { from: V3; toward: V3; fov: number; end: V3; to: V3; lens: number; roll: number }
export const angle58 = (
  from: V3,
  toward: V3,
  fov: number,
  end: V3 = from,
  to: V3 = toward,
  lens = fov,
  roll = 0
): Setup58 => ({ from, toward, fov, end, to, lens, roll })
const shot = angle58
const shadow = shot(
  [1.129, 0.213, 1.488],
  [1.924, 0.235, 2.555],
  31,
  [1.295, 0.211, 1.568],
  [1.972, 0.288, 2.53],
  26,
  -0.041
)
const bell = shot([1.667, 0.227, 2.798], [2.015, 0.306, 2.565], 24, [1.726, 0.248, 2.785], [2.017, 0.308, 2.56], 22)
const now = shot([1.701, 1.035, 1.788], [2.512, 1.28, 2.414], 53, [1.59, 1.68, 1.888], [2.481, 1.209, 2.468], 46, -0.04)
const rules = shot([-2.423, 1.948, 2.438], [-2.931, 2.031, 2.31], 28, [-2.433, 1.946, 2.35], [-2.931, 2.046, 2.301], 26)
const then = shot([-2.408, 0.95, 2.203], [-2.922, 1.227, 2.296], 27, [-2.412, 1.279, 2.278], [-2.923, 1.195, 2.301], 31)
const rising = shot(
  [-2.511, 1.067, 2.219],
  [-2.933, 1.234, 2.303],
  36,
  [-2.52, 1.657, 2.243],
  [-2.933, 1.678, 2.298],
  24,
  0.013
)
const one = shot(
  [-2.623, 1.643, 2.465],
  [-2.937, 1.772, 2.316],
  29,
  [-2.559, 1.751, 2.336],
  [-2.927, 1.785, 2.297],
  24,
  -0.012
)
const trough = shot([-2.057, 1.73, 2.762], [-2.94, 1.765, 2.308], 35, [-2.022, 1.646, 2.929], [-2.943, 1.447, 2.32], 48)
const names = shot([-2.617, 1.788, 2.302], [-2.937, 1.786, 2.303], 26, [-2.617, 1.788, 2.302], [-2.937, 1.786, 2.303], 26)
const tea = shot([-1.831, 1.328, 3.442], [-1.392, 1, 3.843], 37, [-1.754, 1.264, 3.486], [-1.381, 0.993, 3.848], 33)
const onlyLeft = shot(
  [1.559, 1.18, 2.807],
  [0.701, 0.821, 2.532],
  34,
  [1.443, 1.165, 2.824],
  [0.612, 0.875, 2.279],
  32,
  -0.018
)
const three = shot([0.766, 1.993, 2.539], [0.823, 0.839, 2.297], 43, [0.756, 1.802, 2.463], [0.851, 0.85, 2.255], 43, 0.044)
const fourth = shot([-0.242, 0.938, 2.968], [1.389, 0.822, 2.257], 51, [-0.275, 0.974, 2.885], [1.303, 0.925, 2.171], 42)
const inThere = shot([0.283, 0.161, 0.917], [0, 0.423, 0.073], 52, [0.228, 0.179, 0.983], [0, 0.558, 0.072], 41, -0.043)
const empty = shot([1.181, 1.031, 3.326], [2.562, 1.266, 2.446], 34, [1.268, 1.166, 3.386], [2.508, 1.247, 2.435], 32)
const ceramic = shot([2.047, 1.62, 2.107], [2.578, 1.188, 2.357], 38, [2.116, 1.58, 2.07], [2.597, 1.214, 2.457], 34)
const feet = shot([0.217, 0.532, 1.464], [0.107, 0.154, 0.35], 52, [0.055, 0.384, 1.536], [0.03, 0.154, 0.38], 48, -0.016)
const chime = shot([-0.576, 1.794, 3.144], [-1.046, 2.337, 4.069], 37, [-0.604, 1.781, 3.19], [-1.082, 2.355, 4.096], 32)
const sky = shot([-0.785, 1.639, 3.274], [-1.223, 1.67, 4.418], 48, [-0.804, 1.529, 3.231], [-1.093, 1.589, 4.327], 44)
const wave = shot(
  [-0.946, 1.504, 3.273],
  [-0.986, 1.571, 3.932],
  45,
  [-1.065, 1.563, 3.259],
  [-1.034, 1.568, 3.933],
  42,
  0.015
)
const latch = shot([-0.286, 1.068, 0.589], [0.034, 0.987, 0.044], 36, [-0.103, 0.991, 0.523], [0.083, 0.935, 0.071], 31)
export const take58: Record<string, [Setup58, number?, number?]> = {
  'table58.wheel58': [shadow],
  'table58.bell58': [bell, 0, 2],
  cheat58: [bell, 1, 2],
  handsOff58: [now],
  'table58.fly58': [rules],
  'table58.early58': [then],
  myMark58: [rising, 0, 2],
  'table58.mum58': [rising, 1, 2],
  higher58: [one, 0, 2],
  where58: [one, 1, 2],
  same58: [trough],
  'table58.tall58': [names],
  twoNames58: [names],
  also58: [names],
  'table58.blue58': [tea],
  'table58.his58': [onlyLeft, 0, 2],
  tellMe58: [onlyLeft, 1, 2],
  'table58.place58': [three],
  missing58: [fourth],
  'table58.front58': [inThere, 0, 2],
  opposite58: [inThere, 1, 2],
  'table58.kphone': [empty],
  'table58.hook58': [ceramic, 0, 2],
  won58: [ceramic, 1, 2],
  'table58.feet58': [feet],
  noShoes58: [feet],
  'table58.chime58': [chime, 0, 2],
  solve58: [chime, 1, 2],
  'table58.weather58': [sky],
  runUp58: [wave, 0, 3],
  twoBig58: [wave, 0.5, 1.5],
  'table58.edge58': [latch, 0, 2],
  latch58: [latch, 1, 2],
  keys58: [latch, 1, 2]
}

export function move58(setup: Setup58, k: number, still = false) {
  const { from, toward, fov, end, to, lens, roll } = setup
  const u = still ? 0.5 : smooth(0, 1, k)
  const p = blend(from, end, u)
  if (!still && from !== end && setup !== names) {
    const envelope = sin(u * Math.PI)
    p[1] += envelope * 0.0018 * sin(14 * u)
    p[0] += envelope * 0.0023 * cos(5 * u)
  }
  return { p, q: blend(toward, to, u), l: mix(fov, lens, u), roll: still ? 0 : roll }
}
export function home58(
  active: string | undefined,
  cue: { op: string; key?: string; text?: string; where?: string } | undefined,
  t: number,
  duration: number,
  still: boolean
) {
  if (!cue || !active?.endsWith('58')) return
  const id = cue.key || cue.where || (cue.text?.startsWith('澪　修一') ? 'also58' : '')
  const take = take58[id]
  if (!take) return
  const [s, index = 0, n = 1] = take
  return move58(s, (index + t / Math.max(0.1, duration)) / n, still)
}
