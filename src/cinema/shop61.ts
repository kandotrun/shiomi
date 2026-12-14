import { angle58 as frame, move58, type Setup58 } from './home58.ts'
import { half, sin, cos, smooth, dist, type V3 } from '../core/math.ts'
import { mikan, type Moving61 } from '../place/mikan61.ts'

type Cut = readonly [Setup58, number?, number?]
type Cue = { op: string; key?: string; where?: string }

// Match on the same threshold, from both sides of the counter. The last
// time we see the empty chair, the camera is at a child's height.
const catch61 = frame([0.118, 0.358, 8.872], [-0.56, 0.116, 8.229], 41, [-0.032, 0.312, 8.753], [-0.662, 0.147, 8.211], 36)
const speaking = frame([-0.312, 1.659, 9.714], [0.025, 1.418, 8.176], 47, [-0.208, 1.529, 9.335], [0.391, 1.343, 8.178], 46)
const hearing = frame([-0.126, 1.521, 6.793], [-1.038, 1.921, 7.868], 49, [-0.201, 1.53, 6.872], [-1.021, 1.971, 7.871], 44)
const top = frame([1.541, 1.549, 9.944], [0.299, 1.377, 8.13], 53, [1.331, 1.481, 9.9], [0.011, 1.537, 8.091], 45)
const open = frame([0.253, 1.599, 8.942], [-0.114, 2.377, 8.131], 57, [0.079, 1.58, 8.938], [-0.398, 1.273, 4.139], 56)
const through = frame([0.256, 1.167, 6.598], [0.364, 1.218, 8.373], 46, [0.182, 1.317, 6.263], [0.711, 1.42, 9.562], 44)
const fan = frame([1.211, 1.141, 2.452], [2.047, 1.098, 1.251], 37, [1.32, 1.029, 2.274], [2.243, 1.054, 1.269], 34)
const clock = frame([-0.974, 1.434, 1.927], [-1.641, 1.594, 0.23], 32, [-1.163, 1.383, 1.884], [-1.648, 1.554, 0.212], 28)
const handset = frame([-1.152, 1.287, 0.624], [-1.713, 1.011, 1.221], 41, [-1.203, 1.158, 0.761], [-1.726, 0.99, 1.256], 37)
const fromHere = frame([-1.391, 1.428, 1.988], [-1.63, 0.895, 1.478], 39, [-1.462, 1.313, 1.839], [-1.58, 0.892, 1.481], 34)
const inTime = frame(
  [-1.326, 1.206, 1.68],
  [-1.449, 0.891, 1.47],
  32,
  [-1.448, 1.213, 1.656],
  [-1.529, 0.892, 1.48],
  29,
  -0.023
)
const seal = frame([-1.533, 1.293, 1.601], [-1.628, 0.889, 1.507], 31, [-1.571, 1.247, 1.576], [-1.606, 0.891, 1.489], 32)
const pay = frame([-1.397, 1.018, 1.899], [-1.548, 0.883, 1.393], 29, [-1.454, 1.069, 1.836], [-1.533, 0.903, 1.412], 26)
const blank = frame([1.013, 0.721, 3.051], [1.468, 0.454, 2.057], 39, [1.112, 0.545, 2.844], [1.443, 0.374, 2.073], 38)
const girl = frame([1.962, 1.302, 1.69], [2.257, 0.921, 1.512], 31, [2.188, 1.244, 1.648], [2.344, 0.924, 1.526], 28)
const child = frame([-0.674, 0.897, 3.629], [0.298, 1.302, 8.711], 41, [-0.685, 0.944, 3.915], [0.158, 1.212, 8.704], 36)
const lookBack = frame(
  [-0.541, 1.421, 8.441],
  [0.615, 1.353, 12.339],
  48,
  [-0.371, 1.189, 8.488],
  [1.052, 1.223, 11.716],
  44
)
const shoes = frame([-0.943, 0.316, 7.119], [-0.374, 0.111, 8.014], 32, [-0.821, 0.267, 7.354], [-0.249, 0.114, 8.137], 31)
const paper = frame([-1.14, 1.198, 2.116], [-1.49, 0.898, 1.41], 38, [-1.187, 1.124, 1.861], [-1.476, 0.903, 1.458], 31)
const turned = frame([-0.569, 1.06, 3.918], [-2.005, 0.919, 6.343], 44, [-0.692, 1.237, 4.241], [-2.439, 0.751, 6.539], 37)
const tag = frame([-1.403, 1.033, 6.289], [-2.122, 0.544, 6.511], 46, [-1.516, 1.195, 6.263], [-2.238, 0.744, 6.41], 42)
const frost = frame([-1.657, 1.259, 5.918], [-2.411, 0.857, 6.273], 49, [-1.943, 1.32, 6.148], [-2.584, 0.703, 6.21], 43)
const takeOut = frame([-1.986, 1.343, 5.976], [-2.529, 0.72, 6.23], 44, [-1.966, 1.281, 6.078], [-2.359, 1.11, 6.416], 42)
const bottle = frame([-1.871, 1.177, 6.168], [-2.341, 1.098, 6.429], 37, [-2.074, 1.233, 6.283], [-2.336, 1.029, 6.539], 35)
const over: Record<string, Cut> = {
  'shop61.left61': [catch61, 0, 2],
  open61: [catch61, 1, 2],
  greet61: [hearing],
  shout61: [speaking, 0, 2],
  tell61: [speaking, 1, 2],
  'shop61.roll61': [top, 0, 2],
  wrong61: [top, 1, 2],
  hold61: [catch61],
  now61: [open, 1, 2],
  voice61: [through],
  'shop61.inside61': [fan, 0, 2],
  vow61: [fan, 1, 2],
  tomorrow61: [clock]
}
const ticket: Record<string, Cut> = {
  'shop61.docket61': [fromHere],
  small61: [inTime, 0, 2],
  hands61: [inTime, 1, 2],
  clock61: [handset],
  'shop61.drop61': [seal, 0, 3],
  sometime61: [seal, 1, 3],
  decide61: [seal, 2, 3],
  till61: [paper, 0, 2],
  kept61: [inTime],
  thin61: [pay, 0, 2],
  ofCourse61: [pay, 1, 2],
  oneQuestion61: [handset],
  window61: [child, 0, 2],
  'shop61.empty61': [child, 1, 2],
  stairs61: [through],
  ahead61: [lookBack, 0, 2],
  'shop61.high61': [lookBack, 1, 2],
  another61: [shoes],
  alone61: [blank, 0, 2],
  again61: [girl],
  first61: [child],
  glad61: [paper],
  onStep61: [through],
  weight61: [top],
  morningWork61: [open],
  oldTrick61: [shoes],
  showed61: [girl],
  'shop61.left61': [blank],
  pass61: [turned],
  'shop61.cream61': [tag]
}
const frost61: Record<string, Cut> = { 'shop61.cream61': [frost], orange61: [takeOut], rule61: [bottle] }

// The crown remains attached. It is not removed until we see the bottle
// again on the counter. Keep the label facing Mio as she turns to show it.
function hold(key: string, k: number, t: number) {
  const lid61 = key === 'shop61.cream61' ? smooth(0.067, 1.351, t) : 1
  const a = key === 'orange61' ? k : key === 'rule61' ? 1 : 0
  const b = key === 'rule61' ? k : 0
  const reach = smooth(0.082, 0.37, a),
    raise = smooth(0.387, 0.923, a)
  const toward = smooth(0.502, 0.974, a)
  const angle = 2.237 + 0.234 * raise + 0.085 * b
  const base: V3 = [
    -2.584 + raise * 0.122 + toward * 0.122,
    0.51 + 0.499 * raise - 0.114 * smooth(0.284, 1, b),
    6.229 + 0.201 * toward + 0.097 * b
  ]
  const extra: Moving61[] = mikan('shop61', base, 1.785 + 0.658 * raise - 0.54 * b)
  if (key !== 'shop61.cream61') {
    const loose = 1 - reach
    const x = 0.041 + loose * 0.02
    const z = 0.096 + 0.363 * loose
    const p: V3 = [
      base[0] + x * cos(angle) + z * sin(angle),
      base[1] + 0.088 + loose * 0.312,
      base[2] + z * cos(angle) - x * sin(angle)
    ]
    const size: V3 = [-1, 1, 1]
    extra.push({
      room: 'shop61',
      mesh: loose > 0.45 ? 'reach' : 'clamp',
      p,
      yaw: angle,
      pitch: -0.591 * loose,
      roll: -half,
      size
    })
    extra.push({
      room: 'shop61',
      mesh: 'rightSleeve',
      p,
      yaw: angle - 0.107,
      pitch: -0.527 + 0.821 * raise,
      roll: -half,
      size
    })
  }
  return { extra, lid61 }
}
export function shopEye61(
  active: string | undefined,
  cue: Cue | undefined,
  t: number,
  duration: number,
  still: boolean,
  raised: boolean
) {
  if (!cue || !active) return
  const k = cue.key || cue.where || ''
  const u = t / Math.max(0.1, duration)
  let edit: Cut | undefined
  if (active === 'liftTogether61') {
    edit = k === 'shop61.roll61' && raised ? [open, 0, 2] : over[k]
  } else if (active === 'ticket61') {
    edit =
      k === 'shop61.pay61'
        ? duration > 2
          ? [blank, 1, 2]
          : [paper, 1, 2]
        : k === 'shop61.docket61' && duration > 1.73
          ? [seal]
          : ticket[k]
  } else if (active === 'line61') edit = [handset]
  else if (active === 'read61' && cue.op === 'say') edit = [girl]
  else if (active === 'bottle61') edit = frost61[k]
  if (!edit) return
  const [s, index = 0, n = 1] = edit
  const shot = move58(s, (index + u) / n, still)
  const ice = active === 'bottle61' ? hold(k, u, t) : undefined
  const focus = dist(shot.p, shot.q)
  return { ...shot, focus, iris: Math.min(0.0061, focus * 0.0054), ...ice }
}
