import { type V3, smooth, mix, blend, sin, cos } from '../core/math.ts'
import { angle58 as shot, move58, take58, type Setup58 } from './home58.ts'
import { type Score59, type Cut59, guests59, glow59 } from '../play/porch59.ts'

type Eye = { p: V3; q: V3; l: number; roll: number }
// No zoom or shake inside the final Q window. Leave both pairs of
// soles visible, even with vertical letterboxing and spoken captions.
export function doorEye59(q: Score59, t: number, still = false, cut?: Cut59, age = 0): Eye {
  const choose = (a: number, b: number) => (still ? 0.5 : smooth(a, b, t))
  const f = (from: V3, to: V3, a: number, b: number) => blend(from, to, choose(a, b))
  if (cut) {
    const n = smooth(0.067, 0.598, age)
    return {
      p: [-0.706, 0.994, 2.419],
      q: [-0.094, 0.97, -0.142],
      l: 73.17 - n * 1.23,
      roll: still ? 0 : 0.006 * Math.exp(-age * 6.7) * sin(59 * age)
    }
  }
  if (t < 3.276)
    return {
      p: f([0.089, 1.392, 1.813], [0.142, 1.59, 1.452], 0, 3.72),
      q: f([0, 1.181, -2.682], [0.017, 1.519, -4.041], 0, 3.666),
      l: 59 - 17 * choose(-0.521, 3.581),
      roll: 0
    }
  if (t < 6.211)
    return {
      p: f([0.372, 0.294, 0.621], [0.277, 0.449, 0.569], 2.945, 6.537),
      q: f([0.137, 0.523, -4.789], [-0.239, 0.728, -2.639], 3.021, 6.477),
      l: 38 + 4 * choose(4.177, 6.523),
      roll: still ? 0 : -0.042
    }
  if (t < 7.942)
    return {
      p: f([0.56, 1.517, 1.089], [0.394, 1.648, 1.019], 6.089, 8.039),
      q: f([-0.184, 1.423, -1.452], [-0.23, 1.571, -0.768], 6.082, 8.117),
      l: 39 - 7 * choose(5.887, 8.319),
      roll: 0.016
    }
  if (t < 10.467)
    return {
      p: f([0.428, 1.217, 0.47], [0.167, 1.263, 0.514], 7.692, 10.713),
      q: f([-0.139, 1.29, -0.142], [-0.106, 1.319, -0.146], 7.725, 10.908),
      l: 39 - 8 * choose(7.506, 10.731),
      roll: still ? 0 : 0.039
    }
  if (t < 12.696)
    return {
      p: f([0.826, 1.301, 0.74], [0.933, 1.409, 0.617], 10.131, 12.815),
      q: f([0.479, 1.448, -2.321], [0.219, 1.365, -1.214], 10.356, 12.879),
      l: 37,
      roll: still ? 0 : -0.031
    }
  if (t < q.two + 0.266) {
    const u = choose(12.697, q.one - 0.033)
    return { p: [-0.706, 0.943 + 0.051 * u, 2.419], q: [-0.094, 0.97, -0.142], l: 69.76 + 3.41 * u, roll: 0 }
  }
  const u = choose(q.two + 0.252, q.stop)
  return {
    p: f([0.19, 1.73, 1.996], [0.315, 1.738, 1.558], q.two + 0.224, q.stop),
    q: [0.442, 1.849, 0.85],
    l: 56 - 7 * u,
    roll: still ? 0 : -0.061 * u
  }
}
type Cue = { op: string; key?: string; where?: string; text?: string; beat?: string }
type SetUp = [Setup58, number?, number?]

// The locked door is seen from the child's height. The father first
// looks down at that child, then has to lift his gaze to find the adult.
const hall = shot([-0.17, 0.939, 2.597], [0, 1.038, 0.071], 54, [0.081, 1.193, 2.621], [0, 1.126, 0.066], 51)
const baseboard = shot(
  [0.356, 0.188, 1.187],
  [-0.129, 0.219, 0.233],
  41,
  [-0.243, 0.144, 1.274],
  [-0.317, 0.277, 0.116],
  43,
  -0.014
)
const locked = shot(
  [0.387, 0.816, 0.451],
  [0.008, 0.933, 0.145],
  41,
  [0.353, 0.848, 0.468],
  [-0.027, 0.926, 0.122],
  35,
  -0.016
)
const listing = shot(
  [-1.233, 1.436, 0.467],
  [-0.063, 1.422, 0.013],
  41,
  [-1.14, 1.236, 0.413],
  [-0.075, 1.176, 0.019],
  35,
  0.004
)
const foot = shot(
  [0.016, 0.184, 1.535],
  [-0.412, 0.225, 0.78],
  33,
  [-0.056, 0.139, 1.619],
  [-0.453, 0.205, 0.727],
  31,
  -0.016
)
const small = shot([0.029, 0.945, 1.704], [-0.404, 1.719, 0.736], 48, [-0.032, 1.019, 1.688], [-0.409, 1.674, 0.833], 42, 0)
const sameHeight = shot([0.226, 1.685, 1.988], [-0.421, 1.754, 0.825], 34, [0.278, 1.693, 1.947], [-0.441, 1.758, 0.71], 32)
const wrist = shot([0.231, 0.631, 1.338], [-0.055, 0.574, 0.821], 31, [0.247, 0.665, 1.424], [-0.114, 0.614, 0.774], 31)
const lift = shot([0.047, 0.994, 1.714], [-0.425, 1.615, 0.869], 42, [0.21, 1.654, 1.893], [-0.445, 1.732, 0.734], 35)
const admitted = shot([-0.116, 1.718, 1.69], [-0.297, 1.791, 0.931], 26, [-0.208, 1.76, 1.733], [-0.304, 1.785, 0.88], 23)
const behind = shot(
  [-1.21, 1.673, 0.389],
  [0.692, 1.555, 2.478],
  44,
  [-1.269, 1.638, 0.413],
  [0.492, 1.502, 2.617],
  41,
  -0.012
)
const glass = shot(
  [0.295, 1.666, 1.396],
  [-0.326, 1.874, 0.822],
  29,
  [0.188, 1.683, 1.447],
  [-0.321, 1.857, 0.861],
  27,
  0.013
)
const meal = shot([0.582, 1.445, 1.215], [0.821, 0.863, 2.224], 32, [0.616, 1.422, 1.315], [0.924, 0.869, 2.344], 37)
const mouth = shot(
  [0.235, 1.789, 1.817],
  [0.426, 1.783, 0.84],
  38,
  [0.315, 1.777, 1.409],
  [0.415, 1.798, 0.837],
  33,
  -0.041
)
const backs = shot([0.119, 1.394, 2.696], [0.04, 1.527, 0.797], 47, [0.027, 1.335, 2.666], [0.017, 1.611, 0.617], 42)
const bothHands = shot(
  [0.015, 0.867, 1.68],
  [-0.016, 0.659, 1.086],
  38,
  [0.034, 0.863, 1.537],
  [-0.016, 0.753, 1.145],
  44,
  0.003
)
const lockedCuts: Record<string, SetUp> = {
  'table58.feet58': [baseboard, 0, 2],
  gone59: [baseboard, 1, 2],
  'table58.hand58': [locked, 0, 2],
  waitOn59: [locked, 1, 2],
  know59: [listing],
  'table58.edge58': [locked],
  atLast59: [locked, 0, 2],
  'table58.front58': [listing, 0, 2],
  takeMe59: [listing, 1, 2],
  thatKid59: [hall, 0, 2],
  myJob59: [hall, 1, 2],
  tooHigh59: [baseboard]
}
const meetCuts: Record<string, SetUp> = {
  'table58.feet58': [foot, 0, 2],
  drip59: [foot, 1, 2],
  'table58.hand58': [wrist],
  cloth59: [lift],
  daughter59: [sameHeight, 0, 2],
  thanks59: [sameHeight, 1, 2],
  down59: [small, 0, 3],
  'table58.foot58': [small, 1, 3],
  neck59: [small, 2, 3],
  thankless59: [behind],
  'table58.front58': [sameHeight, 0, 2],
  answer59: [sameHeight, 1, 2],
  again59: [admitted, 0, 2],
  whatTell59: [admitted, 1, 2],
  stepUp59: [glass, 0, 2],
  stepUp2nd59: [glass, 1, 2],
  twelve59: [behind, 0, 2],
  mine59: [behind, 1, 2],
  beatMe59: [behind],
  cable59: [sameHeight, 0, 3],
  onHold59: [sameHeight, 1, 3],
  'table58.edge58': [sameHeight, 2, 3],
  poorChild59: [glass],
  angry59: [foot, 0, 2],
  junk59: [foot, 1, 2],
  truck59: [small],
  nope59: [wrist],
  'table58.his58': [meal],
  lid59: [sameHeight],
  waitMeal59: [meal]
}
const throughFingers = shot(
  [0.188, 1.665, 1.631],
  [-0.386, 1.772, 0.925],
  43,
  [0.159, 1.693, 1.565],
  [-0.337, 1.732, 0.936],
  38
)
const goingToTown = shot([0.136, 1.1, 2.834], [-0.274, 1.441, 0.612], 47, [-0.121, 1.13, 2.917], [-0.366, 1.352, 0.611], 49)
const shoesBehind = shot([1.444, 1.411, 3.62], [2.765, 1.444, 3.828], 54, [1.957, 1.254, 3.696], [2.64, 1.423, 3.828], 49)
const backdoor = shot([2.009, 0.735, 3.878], [2.628, 0.626, 3.863], 67, [2.143, 0.686, 3.729], [2.751, 0.548, 3.75], 53)
Object.assign(meetCuts, {
  'table58.touch59': [glass],
  'table58.visitor59': [throughFingers],
  clean59: [admitted],
  see59: [sameHeight],
  mineMole59: [admitted],
  pair59: [meal, 1, 2],
  pairAgain59: [meal, 1, 2],
  going59: [sameHeight],
  whenOpen59: [behind],
  start59: [sameHeight],
  hat59: [small],
  stuck59: [throughFingers],
  leave59: [sameHeight],
  tellKey59: [wrist],
  brightKey59: [wrist],
  itsMine59: [small],
  goOn59: [sameHeight],
  dontFollow59: [goingToTown],
  taste59: [admitted],
  thirdTime59: [behind],
  favourite59: [meal]
})
const porchWalkCuts: Record<string, SetUp> = {
  'table58.bedroom': [shoesBehind],
  amI59: [backdoor, 0, 2],
  yes59: [backdoor, 1, 2],
  bothHands59: [shoesBehind, 0, 2]
}
export function walkout59(cue: Cue | undefined, elapsed: number, duration: number, still: boolean) {
  const shot = porchWalkCuts[cue?.where || cue?.key || ''] || take58[cue?.where || '']
  if (!shot) return
  const [s, i = 0, n = 1] = shot
  return move58(s, (i + elapsed / Math.max(0.1, duration)) / n, still)
}
const twins: Record<string, SetUp> = {
  'table58.front58': [backs, 0, 2],
  twoMen59: [backs, 1, 2],
  'table58.hand58': [mouth],
  stopHim59: [small],
  'table58.foot58': [bothHands, 0, 3],
  mustChoose59: [bothHands, 1, 3],
  foundYou59: [mouth],
  red59: [mouth]
}
function glimpse59(cut: Cut59, cue: Cue, t: number, length: number, still: boolean) {
  const id = cue.key || cue.where || ''
  if (!id && cue.op === 'door') return
  const lockedOut = cut.who === 'locked59',
    two = cut.who === 'both59'
  const list = lockedOut ? lockedCuts : two ? twins : meetCuts
  let use = list[id]
  if (!two && !lockedOut && cue.where === 'table58.foot58' && cue.beat !== 'sealAir') use = [foot]
  if (two && cue.where === 'table58.front58' && cue.beat === 'below14') use = [mouth]
  if (two && cue.text?.startsWith('右手に')) use = [bothHands, 2, 3]
  if (!use && cue.where) use = take58[cue.where]
  if (!use) return
  const [setting, i = 0, n = 1] = use
  return move58(setting, (i + t / Math.max(0.13, length)) / n, still)
}
type Cast = ReturnType<typeof guests59>
function family59(d: Cast, cue: Cue, t: number, length: number, age: number, stamp?: number) {
  const u = smooth(0.011, 0.527, t) * (1 - smooth(-0.361, 0.011, t - length))
  const [man, twin] = d
  if (!man) return
  const r = cue.key || cue.where || ''
  if (twin) {
    const warning = r === 'stopHim59' ? u : 0
    man.turn! += 0.579 * warning
    man.tilt! -= 0.123 * warning
    man.lean! += 0.179 * warning
    if (r === 'twoMen59') twin.nod! += 0.171 * u
    if (r === 'foundYou59') {
      twin.lean! += 0.179 * u
      twin.tilt! += 0.308 * u
      twin.turn! += 0.273 * u
    }
    return
  }
  const drop =
    r === 'down59'
      ? smooth(0.36, 1.022, t)
      : r === 'neck59'
        ? 1 - smooth(0.036, 1.293, t)
        : r === 'table58.foot58' && cue.beat === 'sealAir'
          ? 1
          : 0
  if (r === 'cloth59') {
    const h = 1 - smooth(0.782, 1.854, t)
    man.nod! += 0.493 * h
    man.turn! += 0.188 * h
    man.lean! += 0.056 * h
  }
  const upset = r === 'cable59' || r === 'onHold59' || r === 'poorChild59' ? u : 0
  const watch = r === 'stepUp59' || r === 'stepUp2nd59' ? u : 0
  man.sink = 0.131 * drop + 0.038 * upset
  man.lean! += 0.165 * drop + 0.082 * upset + 0.094 * watch
  man.turn! += 0.172 * drop - 0.156 * upset - 0.082 * watch + (r === 'lid59' ? 0.54 * u : 0)
  man.nod! += 0.398 * drop + 0.131 * upset + 0.068 * watch + (r === 'lid59' ? 0.276 * u : 0)
  man.tilt! += 0.119 * drop + sin(age * 0.933) * 0.034 + (r === 'thanks59' ? 0.097 * u : 0)
  const swipe = r === 'stuck59' || cue.beat === 'grateMask'
  if (swipe) {
    // The faceplate is stuck. The same hand tests the same latch twice.
    const h = smooth(0.015, 0.498, t) * (1 - smooth(-0.574, -0.088, t - length))
    man.unlatch59 = h
    man.reach = { ...man.reach, [-1]: h }
    man.tilt! -= 0.145 * h
    man.nod! += 0.134 * h
  }
  if (r === 'goOn59') man.nod! += 0.102 * u
  if (stamp != null) {
    const t = age - stamp
    const h = smooth(0.313, 0.642, t) * (1 - smooth(0.671, 0.779, t))
    if (h > 0) {
      man.foot = { 1: [0.176, 0.12 + 0.113 * h, 0.032 + 0.039 * h] }
      man.toes = { 1: -0.155 * h }
      man.lean! -= 0.074 * h
      man.slump! += 0.044 * h
    }
  }
}
export function doorScene59(
  q: Score59,
  t: number,
  age: number,
  still = false,
  cut?: Cut59,
  cue?: Cue,
  elapsed = 0,
  length = 1,
  stamp?: number
) {
  const divers = guests59(q, t, age, cut)
  if (cut && cue) family59(divers, cue, elapsed, length, age, stamp)
  const eye =
    (cue && cut && glimpse59(cut, cue, elapsed, length, still)) || doorEye59(q, t, still, cut, age - (cut?.at || 0))
  const closed = !!cut && age - cut.at >= 0.31
  const flicker = still
    ? 1
    : 1 - 0.86 * smooth(10.187, 10.41, t) * (1 - smooth(10.642, 10.86, t)) - 0.811 * smooth(q.two - 0.483, q.two - 0.117, t)
  return {
    eye,
    divers,
    bright: closed ? 1 : (1 - 0.33 * smooth(6.55, 7.68, t) + 0.473 * smooth(12.233, 13.576, t)) * flicker,
    lighting: glow59(t, q, closed)
  }
}
