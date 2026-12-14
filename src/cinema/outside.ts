import { type V3, smooth, mix, sin, cos, clamp } from '../core/math.ts'
import { window53 } from '../play/shadow52.ts'

type Cue = [number, string, number?]
type Frame = { from: V3; to: V3; fov: number; [key: string]: unknown }
type Lens = (x: number, T: number, t: number, d: number, s: number) => Frame
type Cut = [number, string, Lens]
type Reel = (id: string, title: string, d: number, c: Cue[], shots: Cut[]) => unknown

export const visitorLength = 63.75
export const visitorCues: Cue[] = [
  [0.62, 'フィルムが回り出す。', 1.237],
  [6.05, '白電話のベル。', 1.391],
  [8.147, 'psaWhere'],
  [12.1, 'homeAnswer'],
  [15.613, 'psaAfter'],
  [22.63, 'againThere53'],
  [25.139, 'フィルムを巻き戻す。', 1.064],
  [26.57, 'backThere53'],
  [28.162, 'psaAfter'],
  [34.524, 'notThere53'],
  [43.015, 'コツ、コッ。', 1.271],
  [48.653, 'nails53'],
  [51.469, 'ガラスを、もう二度。', 1.179],
  [54.408, 'soft53'],
  [60.513, '映写機が止まる。', 1.47]
]
const taps = [43.015, 43.36, 51.469, 51.814]
function transport(a: number) {
  // Ramp the motor for eight frames. Integrate velocity so both flanges
  // keep their angles at a cut and slip back in reverse during the rewind.
  const ramp = 0.333333
  return a < 0 ? 0 : a < ramp ? (a * a) / (2 * ramp) : a - ramp * 0.5
}
export function strip53(t: number) {
  const run = (a: number, b: number) => transport(t - a) - transport(t - b)
  return 0.00762 * 24 * (run(0.438, 21.255) - 4.47 * run(24.94, 26.176) + run(27.498, 60.217))
}
const inRoom = { twoSeats52: true, peeled52: true }
function room(from: V3, to: V3, fov: number, t: number, extras: Record<string, unknown> = {}): Frame {
  const visit = smooth(41.974, 43.099, t)
  const lit = smooth(38.473, 40.388, t)
  const end = smooth(60.281, 60.562, t)
  const flags = end > 0.89 ? { ...inRoom, dark52: true } : inRoom
  return {
    from,
    to,
    fov,
    iris: 0.0047,
    shake: 0.0016,
    curve: 0.016,
    edge: 1.678,
    chroma: 0.907,
    stain: 0.229,
    sun: -0.021,
    halo: 1.236,
    mist: 0.012,
    exposure: 1.093,
    flags,
    stock53: strip53(t),
    slide52: [t >= 8 ? -1 : 1, 1, 0.94 - 0.924 * end, Math.floor(t * 24)],
    hall53: window53(t, lit, visit, false, taps),
    ...extras
  }
}

// One physical strip, in a different room. On replay the knocks are conspicuously
// absent. Use the original clock for the marionette strings, NOT for the visitor.
export function knockTwice(reel: Reel, bird: { shots: Cut[] }) {
  function exposure(t: number) {
    let start = 0
    for (const [end, , act] of bird.shots) {
      if (t < end) return act((t - start) / (end - start), t - start, t, end - start, smooth(start, end, t))
      start = end
    }
    throw new Error('outside gate ' + t)
  }
  const cut = (end: number, fn: Lens): Cut => [end, 'lantern', fn]
  const original = (end: number): Cut => [
    end,
    'boothSet',
    (_x, _T, t) => {
      const a = exposure(t + 12.661)
      a.stain = 0.59
      return a
    }
  ]
  reel('outside', '保護者の方へ', visitorLength, visitorCues, [
    cut(3.875, (x, T, t, d, s) =>
      room([3.152 + 0.18 * s, 1.484 + 0.26 * x, 5.15 - 0.194 * s], [4.115, 1.385 + 0.183 * s, 5.76], 38 - 4 * x, t, {
        focus: 0.872 + 0.531 * s,
        iris: 0.0107,
        alpha: smooth(0, 0.616, t),
        roll: -0.052 + 0.058 * s
      })
    ),
    cut(8, (x, T, t, d, s) =>
      room([0.971 - 0.612 * s, 0.961 + 0.023 * x, 6.125 - 0.058 * x], [-3.06, 1.315 + 0.522 * s, 5.771], 49 - 6 * s, t, {
        friend52: [1, 2.177, 0.006, 4],
        shake: 0.0034,
        roll: 0.023 - 0.021 * s,
        alpha: 1 - 0.774 * smooth(7.88, 8, t)
      })
    ),
    original(11.252),
    original(12.026),
    original(15.26),
    original(17.379),
    original(21.394),
    cut(25.11, (x, T, t, d, s) =>
      room([-0.413 - 0.25 * x, 0.685 - 0.04 * s, 5.345], [1.114, 0.602 + 0.15 * s, 5.892], 36 - 4 * s, t, {
        roll: -0.03 + 0.016 * s,
        focus: 1.53 + 1.122 * s,
        iris: 0.009,
        shake: 0.002
      })
    ),
    // A few frames of leader run backwards through the slit. Never replay voice in reverse.
    cut(27.75, (x, T, t, d, s) =>
      room([3.657, 1.683 + 0.112 * x, 6.452 - 0.132 * s], [4.213, 1.611, 5.795], 28, t, {
        roll: 0.066 - 0.061 * s,
        focus: 0.86 - 0.076 * x,
        iris: 0.0078,
        sun: 0.036
      })
    ),
    [
      29.928,
      'boothSet',
      (x, _T, t, _d, s) => {
        const a = exposure(t + 0.112)
        a.fov = 24.3 - 3.1 * s
        a.from = [0.415 - 0.05 * s, 0.296, 1.636]
        a.to = [0.047 - 0.043 * s, 0.267, 0.948]
        return a
      }
    ],
    [
      33.411,
      'boothSet',
      (x, _T, t, d, s) => {
        const a = exposure(t + 0.112)
        a.fov = Number(a.fov) * (0.925 - 0.178 * s)
        a.focus = Number(a.focus || 0.781)
        return a
      }
    ],
    cut(37.184, (x, T, t, d, s) =>
      room([-0.301 - 0.11 * s, 0.207 + 0.089 * x, 6.157], [1.263, 0.278 + 0.178 * s, 6.29], 30, t, {
        focus: 1.58,
        iris: 0.006,
        roll: 0.016 - 0.059 * s
      })
    ),
    // The optical axis turns away from the screen for the first time. This
    // is her view from the shorter of the two seats, not the adult player's.
    cut(43.721, (x, T, t, d, s) => {
      const pan = smooth(0.419, 4.722, T)
      const pan2 = smooth(1.011, 4.923, T)
      const az = 3.424 - 2.382 * pan + 0.016 * sin(T * 2.16)
      const from: V3 = [0.78 + 0.211 * pan, 1.048 + 0.084 * s + 0.011 * cos(T * 2.887), 6.213 + 0.254 * pan]
      const to: V3 = [
        from[0] + 4.72 * cos(az),
        1.69 - 0.405 * sin(pan * 3.142) + 0.021 * sin(T * 3.256),
        from[2] + 4.72 * sin(az)
      ]
      return room(from, to, mix(55, 39, pan2), t, {
        roll: 0.086 * sin(pan * 5.37),
        focus: 4.096 + 1.729 * pan,
        shake: 0.0052
      })
    }),
    cut(48.791, (x, T, t, d, s) =>
      room([3.164 + 0.428 * x, 1.163 + 0.21 * s, 8.361 + 0.963 * s], [4.031, 1.516 + 0.061 * s, 11.408], 40 - 9 * s, t, {
        shake: 0.0018,
        iris: 0.0068,
        roll: -0.023 + 0.016 * s
      })
    ),
    cut(53.862, (x, T, t, d, s) =>
      room([3.613 + 0.164 * x, 1.613 - 0.046 * s, 10.563 + 0.032 * x], [3.861, 1.558 + 0.033 * s, 11.427], 25 - 3 * x, t, {
        shake: 0.00081,
        focus: 0.843,
        iris: 0.0066,
        sun: -0.074,
        chroma: 0.824
      })
    ),
    cut(58.417, (x, T, t, d, s) =>
      room(
        [3.779 + 0.218 * x, 1.403 + 0.131 * s, 10.074 + 0.092 * s],
        [4.179 + 0.061 * s, 1.588, 11.412],
        22 + 0.37 * x,
        t,
        { shake: 0.0015, focus: 1.361, iris: 0.0034, sun: -0.068 }
      )
    ),
    cut(visitorLength, (x, T, t, d, s) =>
      room([0.325 - 0.342 * x, 0.883 + 0.13 * s, 5.497 - 0.179 * x], [3.975, 1.634, 11.433], 35 - 1.6 * s, t, {
        shake: 0.0017,
        focus: 6.47,
        iris: 0.009,
        alpha: 1 - smooth(62.639, 63.697, t),
        roll: -0.021 + 0.025 * s
      })
    )
  ])
}
