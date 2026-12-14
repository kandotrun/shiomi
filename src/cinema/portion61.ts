import { sin, cos, PI, smooth, dist, mix, blend, type V3 } from '../core/math.ts'
import { mikan, snapshots61, threshold61, type Moving61 } from '../place/mikan61.ts'
import type { Diver } from './bellman.ts'

type Cue = [number, string, number?]
type Frame = { from: V3; to: V3; fov: number; [key: string]: unknown }
type Lens = (x: number, T: number, t: number, d: number, s: number) => Frame
type Cut = [number, string, Lens]
type Reel = (id: string, title: string, d: number, c: Cue[], shots: Cut[]) => unknown
const counter = 'counter61',
  cove = 'cove61',
  front = 'slip61'
const kitchen = { exposure: 0.997, halo: 0.574, curve: 0.006, iris: 0.0032, stain: 0.231, shake: 0.00037 }
const dawn = { exposure: 0.923, halo: 0.611, curve: 0.005, iris: 0.00276, stain: 0.194, shake: 0.000325 }
const bell = { exposure: 0.95, halo: 0.559, curve: 0.008, iris: 0.0046, stain: 0.264, shake: 0.000713 }
const a61: V3 = [-0.057, 0, 1.199],
  b61: V3 = [0.055, 0.0, 1.151]
export const openAt61 = 12.356
function order(t: number) {
  const dt = t - openAt61,
    other = 1 - smooth(4.731, 5.697, t)
  const ttl: Moving61[] = [...mikan(counter, a61, 0.043, false)]
  if (t >= 4.731)
    ttl.push(
      ...mikan(counter, [b61[0] + other * 0.301, b61[1] + other * 0.48, b61[2] - 0.064 * other], -0.172 - 0.431 * other)
    )
  const crown: V3 = [a61[0], 0.2085, a61[2]]
  if (dt >= -0.054) {
    // The crown falls 20 cm onto the counter, hops twice, and wobbles
    // to rest. The shot is overcranked 3:1 for the flight only.
    const f = Math.max(0, dt / 3)
    const launch = 0.358,
      first = 0.462,
      last = 0.507
    const hop = (l: number, h: number) => 4.905 * (f - l) * (h - f)
    const rise =
      f < launch
        ? Math.max(0.00577, 0.2085 + 1.18931 * f - 4.905 * f * f)
        : 0.00577 + (f < first ? hop(launch, first) : f < last ? hop(first, last) : 0)
    const skid = Math.min(0.536, f)
    const r = Math.max(0, f - last)
    crown[0] -= skid * 0.153
    crown[1] =
      rise + 0.004 * smooth(-0.054, 0.003, dt) * Math.exp(-f * 3) + 0.00199 * Math.exp(-r * 22) * smooth(first, last, f)
    crown[2] += 0.167 * skid
    ttl.push({
      room: counter,
      mesh: 'cap61',
      p: crown,
      yaw: 6.12 * skid,
      pitch:
        -0.213 * smooth(-0.054, 0, dt) - (PI * 2 - 0.213) * Math.min(1, skid / first) + 0.14 * sin(108 * r) * Math.exp(-24 * r),
      roll: -0.281 * sin(18 * skid) * Math.exp(-r * 21)
    })
  } else ttl.push({ room: counter, mesh: 'cap61', p: crown, yaw: 0.044 })
  if (dt > -2.97 && dt < 1.76) {
    const snatch = 1 - smooth(-2.97, -1.128, dt) + smooth(0.084, 1.191, dt)
    const up = smooth(-0.193, 0.117, dt)
    ttl.push({
      room: counter,
      mesh: 'pop61',
      p: [-0.057 + 0.145 * snatch, 0.20861 + 0.104 * snatch + 0.005 * up, 1.198 - 0.133 * snatch],
      yaw: 0.218 + 0.121 * snatch,
      pitch: 0.031 - 0.323 * up + 0.058 * snatch,
      roll: 0.013 + 0.126 * snatch
    })
  }
  return ttl
}
// A photograph is always a physical object on the counter. Incoming and
// outgoing cuts can share its centre while switching the time of day.
function photo(i: number, turn: number, push: number, close = 0.232, lean = 0.021): Lens {
  const [x, z] = snapshots61[i]
  return (u, T, t, d, s) => {
    const from: V3 = [x + lean * (1 - 1.51 * s), close + push * (1 - s), z + 0.074 - 0.043 * s]
    const to: V3 = [x + turn * 0.176 * (s - 0.461), 0.0019, z + turn * 0.047 * (s - 0.514)]
    return {
      ...kitchen,
      from,
      to,
      fov: 35.83,
      roll: turn * 0.417 + 0.024 * s,
      focus: dist(from, to),
      extra: order(t),
      iris: 0.00233,
      shake: 0.000282
    }
  }
}
function glass(from: V3, to: V3, fov: number, t: number) {
  return { ...kitchen, from, to, fov, focus: dist(from, to), extra: order(t) }
}
function water(from: V3, to: V3, fov: number, t: number) {
  const extra: Moving61[] = [
    ...mikan(cove, [-0.061, 0, 1.176], PI - 0.238, true),
    ...mikan(cove, [0.062, 0, 1.226], PI + 0.254, false, true)
  ]
  // Two knots in the narrows. The boat crosses the reflected path of the sun
  // between the last two words, clear of the steamer lights.
  extra.push({
    room: cove,
    mesh: 'crossing61',
    p: [(t - 62) * 0.934 - 4, -1.276 + 0.106 * sin(t * 1.61), 48.81 - 1.37 * sin(t * 0.094)],
    yaw: 0.099 + 0.037 * cos(t * 0.216),
    pitch: 0.028 * sin(t * 1.71),
    roll: 0.019 * cos(t * 1.577)
  })
  return { ...dawn, from, to, fov, focus: dist(from, to), extra }
}
const share: Cue[] = [
  [1.137, 'bought61'],
  [5.816, 'stopper61'],
  [8.615, 'oneOnly61'],
  [12.24, '（栓の抜ける音）', 1.51],
  [16.176, 'companions61'],
  [20.996, 'unfair61'],
  [26.823, 'split61'],
  [29.447, 'tooMuch61'],
  [36.337, 'comeWith61'],
  [41.151, 'askHer61'],
  [45.721, 'iceBag61'],
  [53.219, '（自転車のベル）', 1.73],
  [58.62, '（潮騒と、遠くの汽笛）', 2.41],
  [63.127, 'each61'],
  [73.714, 'leftOver61']
]
function portion(reel: Reel) {
  reel('portion', '一人分', 87.75, share, [
    [
      5.88,
      counter,
      (u, T, t, d, s) =>
        glass(
          [-0.183 + 0.122 * s, 0.237 + 0.114 * s, 1.312 + 0.131 * s],
          [-0.119 + 0.09 * s, 0.01 + 0.067 * s, 0.948 + 0.211 * s],
          37.731,
          t
        )
    ],
    [
      9.793,
      counter,
      (u, T, t, d, s) => ({
        ...glass(
          [0.22 - 0.076 * s, 0.111 + 0.086 * s, 1.538 - 0.03 * s],
          [-0.011 - 0.038 * s, 0.118 + 0.058 * s, 1.199],
          38,
          t
        ),
        focus: 0.406 - 0.024 * s
      })
    ],
    [
      12.284,
      counter,
      (u, T, t, d, s) => glass([-0.162 + 0.039 * s, 0.247 - 0.01 * s, 1.29 + 0.018 * s], [-0.057, 0.207, 1.199], 24.168, t)
    ],
    [
      14.75,
      counter,
      (u, T, t, d, s) => {
        const h = smooth(0.318, 1.205, T)
        const center: V3 = [-0.059 - 0.049 * h, 0.241 - 0.22 * h, 1.201 + 0.054 * h]
        const l = t - openAt61
        return {
          ...glass(
            [0.038 - 0.043 * s, 0.166 + 0.006 * sin(29 * l) * Math.exp(-6.67 * Math.max(0, l)), 1.474 - 0.02 * s],
            center,
            35.972,
            t
          ),
          roll: -0.024 + 0.083 * h
        }
      }
    ],
    [20.767, counter, photo(0, 0.081, 0.066, 0.197)],
    [26.445, counter, photo(1, -0.123, 0.079, 0.217, -0.018)],
    [
      29.371,
      counter,
      (u, T, t, d, s) => glass([-0.301 + 0.018 * s, 0.116, 0.963 - 0.095 * s], [-0.159, 0.053, 0.679], 32.78, t)
    ],
    [
      33.846,
      counter,
      (u, T, t, d, s) => ({
        ...glass([-0.113 + 0.048 * s, 0.083 + 0.042 * s, 1.418], [-0.05, 0.052 + 0.024 * s, 1.197], 34.37, t),
        extra: [...mikan(counter, a61, 0.14, false, true)],
        roll: 0.041 * s
      })
    ],
    [39.608, counter, photo(2, 0.141, 0.041, 0.218, 0.014)],
    [
      45.123,
      'shop61',
      (u, T, t, d, s) => ({
        from: [-2.156 + 0.156 * s, 1.056 + 0.064 * s, 2.262],
        to: [-0.428 - 0.198 * s, 1.323 + 0.178 * s, 8.627],
        fov: 39 - 4 * s,
        flags: { raised61: true, tapeDown61: true, coins61: true },
        exposure: 0.984,
        shake: 0.00237,
        stain: 0.174,
        iris: 0.0057,
        halo: 0.591
      })
    ],
    [
      50.74,
      counter,
      (u, T, t, d, s) => ({
        ...glass([-0.059 + 0.133 * s, 0.233 - 0.083 * s, 1.514], [-0.014, 0.112, 1.166], 43, t),
        iris: 0.004119,
        focus: 0.386 - 0.031 * s
      })
    ],
    [57.639, counter, photo(3, -0.079, 0.089, 0.203, 0.023)],
    [
      62.437,
      cove,
      (u, T, t, d, s) => ({
        ...water([-0.476 + s * 0.544, 0.445 - 0.117 * s, 2.378 + 0.166 * s], [1.636, 0.646 - 0.124 * s, 17.57], 31.722, t),
        iris: 0.0012,
        shake: 0.00174
      })
    ],
    [
      68.616,
      cove,
      (u, T, t, d, s) => ({
        ...water(
          [-0.321 + 0.031 * s, 0.414 - 0.118 * s, 0.456 + 0.102 * s],
          [0.073 - 0.043 * s, 0.128 + 0.025 * s, 1.271],
          41.211,
          t
        ),
        iris: 0.00212
      })
    ],
    [
      73.973,
      cove,
      (u, T, t, d, s) => ({
        ...water(
          [-0.059 + 0.159 * s, 0.152 - 0.06 * s, 0.901 + 0.086 * s],
          [0.044 + 0.019 * s, 0.127 - 0.05 * s, 1.217],
          31.179,
          t
        ),
        focus: 0.332 - 0.096 * s,
        iris: 0.00346
      })
    ],
    [
      81.221,
      cove,
      (u, T, t, d, s) => ({
        ...water(
          [0.156 - 0.062 * s, 0.134 + 0.007 * s, 0.837 + 0.043 * s],
          [-0.008 - 0.051 * s, 0.114 + 0.072 * s, 1.202],
          33.427,
          t
        ),
        focus: 0.387 - 0.074 * s,
        iris: 0.0038
      })
    ],
    [
      87.75,
      cove,
      (u, T, t, d, s) => {
        const a = smooth(0.436, 4.214, T)
        return {
          ...water(
            [-0.011 - 0.082 * s, 0.125 + 0.015 * s, 0.774 - 0.229 * s],
            [0.002 + 0.067 * s, 0.121 + 0.032 * s, 1.176],
            41.851,
            t
          ),
          iris: 0.00321 - 0.00247 * a,
          focus: 0.413 + 0.23 * s + 0.512 * a * a * a,
          shake: 0.000114,
          exposure: 0.932 * (1 - smooth(85.962, 87.695, t))
        }
      }
    ]
  ])
}

const starLines: Cue[] = [
  [2.178, 'sixSheets61'],
  [5.696, '（紙をめくる音）', 1.2],
  [6.337, 'saved61'],
  [10.628, 'change61'],
  [16.349, '（風鈴）', 1.5],
  [20.716, 'callHouse61'],
  [25.561, 'vacant61'],
  [27.894, 'present61'],
  [32.318, 'passPaper61'],
  [40.348, 'missing61'],
  [43.27, 'draw61'],
  [47.176, '（鉛筆でなぞる音）', 1.421],
  [50.141, 'send61'],
  [55.94, 'letGo61'],
  [59.411, '（後ろで、重い足音）', 2.283],
  [63.56, 'holding61'],
  [68.943, '（戸が持ち上がる）', 2.28]
]
function morning(p: V3, q: V3, fov: number, t: number) {
  const x = mix(0.381, 0.076, smooth(3, 6.034, t))
  return {
    ...kitchen,
    from: p,
    to: q,
    fov,
    extra: mikan(counter, [-0.057, 0, 1.199], 0.142, true),
    focus: dist(p, q) + x * 0.016
  }
}
function packet(t: number, still = false) {
  const z =
    1.146 -
    0.187 * smooth(34.426, 36.922, t) -
    0.015 * smooth(37.143, 37.68, t) -
    0.013 * smooth(60.317, 60.634, t) +
    0.034 * smooth(68.446, 69.291, t)
  const x = -0.138 + 0.176 * (1 - smooth(33.16, 35.981, t))
  const y = threshold61 + 0.0002
  const extra: Moving61[] = []
  const room = front
  const lift = smooth(68.137, 69.947, t) * (1 - smooth(72.313, 72.379, t))
  extra.push(
    { room, mesh: 'lock58', p: [0, 0.00487 * lift, 0.871] },
    { room, mesh: 'handle58', p: [0, 0.0131 * lift, 0.871] }
  )
  if (t < 32.05) return extra
  extra.push({ room, mesh: 'paperRun61', p: [x, y + 0.168 * (1 - smooth(32.122, 33.729, t)), z] })
  // The notch is the same impression as the shop's stamp. Fill only the
  // missing point, in real time; even the shakier stroke follows the lead.
  const begin = 47.114,
    ink = 0.003225
  if (t < begin - 1.352) return extra
  const middle = x + 0.000827,
    end = [x + 0.00414, z + 0.0212]
  const grain = 0.00018 * (still ? 0 : sin(17.019 * t))
  const stroke = (ax: number, az: number, bx: number, bz: number, u: number) => {
    const xx = mix(ax, bx, u),
      zz = mix(az, bz, u),
      w = Math.hypot(xx - ax, zz - az)
    if (w > 0.0001)
      extra.push({
        room,
        mesh: 'graphite60',
        p: [0.5 * (xx + ax), y + ink, 0.5 * (zz + az)],
        size: [w + 0.00036, 1, 1.196],
        yaw: Math.atan2(az - zz, xx - ax)
      })
    return [xx, zz]
  }
  const a = smooth(begin, 47.685, t),
    b = smooth(47.692, 48.521, t)
  const one = stroke(x - 0.00473, z + 0.02184, middle, z + 0.00953, a)
  const two = stroke(middle, z + 0.00953, end[0], end[1], b)
  const [xx, zz] = a < 1 ? one : two
  const u = 1 - smooth(begin - 1.312, begin, t) + smooth(48.689, 49.731, t)
  if (t < 49.874)
    extra.push({
      room,
      mesh: 'pencil60',
      p: [xx - 0.061 * u + grain, y + ink + 0.091 * u, zz + 0.069 * u],
      pitch: 0.323 + 0.051 * sin(t * 5.86),
      roll: 0.501 + 0.054 * sin(7.71 * t)
    })
  return extra
}
type Guest = Diver & { room: string }
const boots = (t: number): Guest[] =>
  [0, 1].map((i) => {
    const q = t - 58.876 - 0.719 * i
    const approach = smooth(-2.013, 0.513, q)
    const landing = 0.033 * Math.exp(-9.14 * Math.max(0, q - 0.512)) * sin(Math.max(0, q - 0.512) * 14.7)
    return {
      room: front,
      p: [i ? 0.894 : 0.353, 0.0012, i ? 1.435 + 0.943 * (1 - approach) : 1.837 + 1.116 * (1 - approach)],
      yaw: PI + (i ? 0.339 : 0.18),
      nod: 0.277,
      turn: i ? 0.163 : -0.172,
      lean: 0.098 + landing,
      slump: 0.095 + landing,
      cycle: 0.248 + Math.min(0.449, q) * 0.647,
      walk: 1 - smooth(0.166, 0.612, q),
      knees: 0.037 + landing
    }
  })
function post(p: V3, q: V3, fov: number, t: number) {
  return { ...bell, from: p, to: q, fov, focus: dist(p, q), extra: packet(t), divers: t > 56.595 ? boots(t) : [] }
}
function star(reel: Reel) {
  reel('star', '星の配達', 75.875, starLines, [
    [
      5.81,
      counter,
      (x, T, t, d, s) =>
        morning(
          [0.319 - 0.156 * s, 0.257 + 0.067 * s, 1.326 - 0.156 * s],
          [0.0 + 0.064 * s, 0.047 - 0.029 * s, 1.023 - 0.04 * s],
          42,
          t
        )
    ],
    [
      10.687,
      counter,
      (x, T, t, d, s) => morning([0.034 - 0.079 * s, 0.202 + 0.061 * s, 1.031], [0.017 - 0.12 * s, 0.005, 0.936], 37.446, t)
    ],
    [15.945, counter, (x, T, t, d, s) => ({ ...photo(0, 0.094, 0.106, 0.189)(x, T, t, d, s), extra: [] })],
    [
      18.695,
      'shop61',
      (x, T, t, d, s) => ({
        from: [-0.216 + 0.246 * s, 1.416 + 0.066 * s, 6.29 + 0.62 * s],
        to: [-1.612, 1.917, 8.216],
        exposure: 0.996,
        flags: { raised61: true, tapeDown61: true },
        iris: 0.0097,
        shake: 0.001853,
        fov: 36.128
      })
    ],
    [21.385, front, (x, T, t, d, s) => post([0.961 - 0.056 * s, 1.622, 1.598 + 0.042 * s], [1.186, 1.568, 1.013], 35, t)],
    [
      26.115,
      front,
      (x, T, t, d, s) =>
        post([-0.329 + 0.174 * s, 1.471 + 0.033 * s, 3.136 - 0.494 * s], [0.051, 1.117, 0.902], 52.28 - 2 * s, t)
    ],
    [
      30.997,
      front,
      (x, T, t, d, s) => post([-0.173 + 0.024 * s, 1.162 - 0.16 * s, 1.536 - 0.103 * s], [0.017, 0.982, 0.931], 33.617, t)
    ],
    [
      34.517,
      front,
      (x, T, t, d, s) =>
        post(
          [-0.526 + 0.157 * s, 0.254 - 0.051 * s, 1.562 - 0.105 * s],
          [-0.082, 0.165 - 0.096 * s, 1.147 - 0.013 * s],
          45,
          t
        )
    ],
    [
      39.816,
      front,
      (x, T, t, d, s) =>
        post([-0.233 + 0.093 * s, 0.326 - 0.18 * s, 1.284 - 0.169 * s], [-0.131, 0.057, 1.079 - 0.118 * s], 39.414, t)
    ],
    [
      43.241,
      front,
      (x, T, t, d, s) => post([-0.017 - 0.003 * s, 0.072 + 0.009 * s, 1.162 - 0.007 * s], [-0.149, 0.061, 0.899], 25.613, t)
    ],
    [
      49.383,
      front,
      (x, T, t, d, s) => {
        const a = smooth(0.17, 3.962, T)
        return {
          ...post([-0.121 + 0.018 * a, 0.183 - 0.063 * a, 1.124 - 0.089 * a], [-0.137, 0.055, 0.98 - 0.017 * a], 36.651, t),
          iris: 0.0014,
          shake: 0.000121
        }
      }
    ],
    [
      54.336,
      front,
      (x, T, t, d, s) => post([-0.139 - 0.008 * s, 0.118 + 0.067 * s, 1.082 + 0.101 * s], [-0.139, 0.055, 0.962], 36, t)
    ],
    [
      58.933,
      front,
      (x, T, t, d, s) => post([-0.417 + 0.068 * s, 0.078 + 0.003 * s, 1.013 + 0.031 * s], [-0.128, 0.059, 0.898], 26.613, t)
    ],
    [
      62.866,
      front,
      (x, T, t, d, s) => ({
        ...post([-0.116 - 0.006 * s, 0.146 + 0.011 * s, 1.183], [-0.134, 0.056, 0.972 - 0.019 * s], 29.594, t),
        iris: 0.003214
      })
    ],
    [
      68.693,
      front,
      (x, T, t, d, s) => {
        const a = smooth(1.902, 4.892, T)
        const eye = blend([-0.291, 0.147, 1.126], [-0.162, 0.117, 1.017], a)
        return {
          ...post(eye, blend([-0.138, 0.057, 0.961], [0.662, 0.128, 1.641], a), 48 + 8 * a, t),
          roll: -0.044 * a,
          iris: 0.00267,
          focus: 0.226 + 0.75 * a
        }
      }
    ],
    [
      73.861,
      front,
      (x, T, t, d, s) => {
        const settle = Math.exp(-9.9 * Math.max(0, t - 72.36)) * sin(107 * Math.max(0, t - 72.36)) * 0.00293
        return {
          ...post([-0.092 - 0.035 * s, 0.065 + settle, 1.152 - 0.076 * s], [-0.133, 0.061, 0.901], 31.824, t),
          iris: 0.002127,
          shake: 0.000061
        }
      }
    ],
    [
      75.875,
      front,
      (x, T, t, d, s) => ({ ...post([-0.129, 0.078, 1.176], [-0.145, 0.059, 0.991], 37, t), exposure: 0, halo: 0 })
    ]
  ])
}
export function lastMorning61(reel: Reel) {
  portion(reel)
  star(reel)
}
