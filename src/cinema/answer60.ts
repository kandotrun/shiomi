import { sin, cos, smooth, dist, type V3 } from '../core/math.ts'
import { leaves } from './hand60.ts'

type Cue = [number, string, number?]
type Frame = { from: V3; to: V3; fov: number; [key: string]: unknown }
type Lens = (x: number, T: number, t: number, d: number, s: number) => Frame
type Cut = [number, string, Lens]
type Reel = (id: string, title: string, d: number, c: Cue[], shots: Cut[]) => unknown
const n = 'negatives60',
  k = 'table58'
const deskLight = { exposure: 1.004, halo: 0.473, stain: 0.337, mist: 0.021, curve: 0.006, iris: 0.00411, shake: 0.00059 }
const flag = { cup58: true, served58: true, also58: true }
const houseLight = { flags: flag, iris: 0.011, exposure: 0.788, halo: 0.718, curve: 0.017, stain: 0.271, shake: 0.00272 }
const photo = (x: number, y: number, z: number, u: number, v: number, fov: number, t: number, part = false): Frame => {
  let from: V3 = [x, y, z],
    to: V3 = [u, 0.034, v]
  return { from, to, fov, ...deskLight, focus: dist(from, to), extra: part ? leaves(t) : [] }
}
const oneDoor =
  (age: number): Lens =>
  (x, T, t, d, s) => {
    // Hold the keyline of the threshold across the two prints. The practical
    // on the landing has come on since last year.
    const a = age ? -0.204 : -0.428
    const h = age ? 0.165 + 0.04 * s : 0.194 - 0.029 * s
    return {
      ...photo(a + 0.004 * sin(x * 2), h, 1.197 - 0.011 * s, a + 0.004, 1.148, 45, t),
      sun: -0.17 * age,
      roll: age ? -0.041 + 0.006 * s : 0.01 - 0.007 * s,
      iris: 0.00196
    }
  }
function chair(x: number, T: number, t: number, d: number, s: number): Frame {
  return {
    from: [0.261 - 0.157 * s, 1.103 + 0.394 * s, 1.852 - 0.084 * s],
    to: [1.088 + 0.468 * s, 0.944 + 0.722 * s, 2.33],
    fov: 38.278 - 5.665 * s,
    ...houseLight,
    roll: 0.012 - 0.013 * s,
    focus: 0.877 + 0.304 * s + 0.293 * smooth(0.35, 0.76, x),
    iris: 0.023,
    divers: [
      {
        room: k,
        p: [1.615, 0.001, 2.298],
        yaw: -1.688,
        pitch: 0.15,
        tilt: 0.035 + 0.016 * cos(1.428 * t) - 0.123 * sin(3.14159 * smooth(0.285, 0.61, x)),
        turn: -0.287 + 0.619 * smooth(0.186, 0.584, x) - 0.497 * smooth(0.749, 1, x)
      }
    ]
  }
}
export const candlesLength = 75.5
export const candlesCues: Cue[] = [
  [0.581, '風鈴。', 1.183],
  [2.828, 'smallGlass60'],
  [7.624, 'smile60'],
  [11.823, 'シャッターが下りる。', 1.238],
  [17.061, '自転車のベル。', 1.038],
  [21.132, '犬がほえる。', 1.236],
  [24.08, 'hereCake60'],
  [29.286, 'nineteen60'],
  [36.044, '自転車のベル。', 1.113],
  [42.381, 'newChair60'],
  [50.247, 'sameAge60'],
  [58.655, '犬がほえる。', 1.349],
  [61.746, 'closeSmile60'],
  [65.686, 'hearsBell60'],
  [72.311, '自転車のベル。', 1.155]
]
const candles: Cut[] = [
  [
    4.517,
    k,
    (x, T, t, d, s) => ({
      ...houseLight,
      from: [1.031 + 0.014 * s, 0.973 + 0.023 * s, 2.046 - 0.023 * s],
      to: [1.057, 0.883, 2.298],
      fov: 35,
      focus: 0.316 - 0.045 * s,
      iris: 0.016,
      alpha: smooth(0.01, 0.33, x)
    })
  ],
  [
    11.82,
    n,
    (x, T, t, d, s) => {
      const p = photo(-0.447 + 0.016 * s, 0.247 - 0.047 * s, 0.991 - 0.009 * s, -0.423, 0.95, 37.6, t)
      return {
        ...p,
        roll: 0.023 - 0.066 * s,
        focus: (p.focus as number) + 0.208 * (1 - smooth(0.034, 0.314, x)),
        iris: 0.009,
        exposure: 1.033 + 2.378 * smooth(0.965, 1, x)
      }
    }
  ],
  [
    13.104,
    n,
    (x, T, t, d, s) => ({
      ...photo(-0.431, 0.171, 0.982, -0.426, 0.949, 41, t),
      alpha: 1 - smooth(0, 0.132, x),
      exposure: 14.2
    })
  ],
  [
    18.922,
    n,
    (x, T, t, d, s) => ({
      ...photo(-0.231 + 0.03 * s, 0.22 - 0.046 * s, 1.119 - 0.116 * s, -0.204, 0.994 - 0.036 * s, 39.42, t),
      alpha: smooth(0, 0.225, x),
      roll: 0.028 * s
    })
  ],
  [
    24.223,
    k,
    (x, T, t, d, s) => ({
      ...houseLight,
      from: [-0.031 + 0.196 * s, 1.15 - 0.224 * s, 1.072 - 0.168 * s],
      to: [-0.041, 1.17, 0.129],
      fov: 58 - 6 * s,
      iris: 0.01,
      light: { table58: 1.14 - x * 0.23 },
      torch: [
        [1.647, 1.877, 1.658],
        [0.074, 1.221, 0.067],
        [0.474, 0.377, 0.28]
      ]
    })
  ],
  [34.979, n, oneDoor(0)],
  [
    42.133,
    n,
    (x, T, t, d, s) => {
      const tx = -0.425 + 0.221 * smooth(0.205, 0.832, x)
      return {
        ...photo(tx, 0.163 + 0.009 * s, 1.312, tx, 1.219, 39.426, t),
        roll: -0.014 + 0.023 * s,
        iris: 0.009,
        shake: 0.00047
      }
    }
  ],
  [50.52, n, oneDoor(1)],
  [
    57.543,
    n,
    (x, T, t, d, s) => ({
      ...photo(-0.299 + 0.02 * s, 0.325 + 0.092 * s, 1.118 + 0.085 * s, -0.315, 1.144 - 0.044 * s, 47, t),
      iris: 0.003,
      roll: -0.052 + 0.113 * s
    })
  ],
  [
    61.338,
    k,
    (x, T, t, d, s) => ({
      ...houseLight,
      from: [-1.177 + 0.08 * s, 2.312 - 0.137 * s, 3.743 - 0.049 * s],
      to: [-1.085, 2.4 - 0.133 * s, 4.054],
      fov: 47,
      focus: 0.349 + 0.128 * s
    })
  ],
  [66.518, k, chair],
  [
    71.041,
    n,
    (x, T, t, d, s) => ({
      ...photo(-0.302, 0.384 - 0.118 * s, 1.128 - 0.122 * s, -0.31, 0.986, 49, t),
      alpha: 1 - smooth(0.639, 1, x),
      iris: 0.0038
    })
  ],
  [candlesLength, k, (x, T, t, d, s) => ({ ...chair(x, T, t, d, s), alpha: 0 })]
]

export const filingLength = 60.25
export const filingCues: Cue[] = [
  [0.456, '録音機のボタンを押す。', 1.385],
  [2.581, 'witness60'],
  [9.177, 'tableSide60'],
  [14.431, 'burned60'],
  [21.628, 'first60'],
  [26.451, 'reject60'],
  [31.108, '判を押す。', 1.37],
  [33.315, 'signHere60'],
  [37.214, 'help60'],
  [41.317, '鉛筆の音。', 1.328],
  [56.976, '黒電話が鳴る。', 1.57]
]
const filing: Cut[] = [
  [
    7.465,
    n,
    (x, T, t, d, s) => ({
      ...photo(-0.739 + 0.075 * s, 0.125 + 0.023 * s, 1.404 - 0.047 * s, -0.636, 1.243, 37, t, true),
      alpha: smooth(0.01, 0.236, x),
      iris: 0.012,
      focus: 0.19 + 0.079 * s,
      roll: 0.028 + 0.076 * s
    })
  ],
  [
    13.054,
    n,
    (x, T, t, d, s) => ({
      ...photo(0.22 + 0.038 * s, 0.215 - 0.024 * s, 1.075 - 0.017 * s, 0.257, 0.958, 36, t, true),
      iris: 0.005
    })
  ],
  [
    19.981,
    k,
    (x, T, t, d, s) => ({
      ...houseLight,
      from: [0.048 - 0.036 * s, 1.103 - 0.069 * s, 2.012 - 0.164 * s],
      to: [0.604, 0.896, 2.414],
      fov: 44 - 1.885 * s,
      iris: 0.009,
      light: { table58: 0.653 }
    })
  ],
  [
    25.664,
    k,
    (x, T, t, d, s) => ({
      ...houseLight,
      from: [-1.27 - 0.108 * s, 1.221 + 0.112 * s, 3.242 - 0.04 * s],
      to: [-1.676, 0.973, 3.855],
      fov: 41.827,
      light: { table58: 0.712 },
      sun: -0.071,
      shake: 0.00193
    })
  ],
  [
    29.858,
    n,
    (x, T, t, d, s) => ({
      ...photo(0.198 + 0.081 * s, 0.256, 1.137 - 0.054 * s, 0.254, 1.073, 39.81, t, true),
      iris: 0.00162
    })
  ],
  [
    33.13,
    n,
    (x, T, t, d, s) => {
      const blow = Math.max(0, t - 31.108),
        move = 0.00385 * Math.exp(-blow * 9.33) * sin(132 * blow)
      return {
        ...photo(0.482 - 0.055 * s, 0.092 + 0.011 * s + move, 1.068 - 0.04 * s, 0.37, 0.937, 33, t, true),
        iris: 0.01,
        shake: 0.00042
      }
    }
  ],
  [
    38.916,
    k,
    (x, T, t, d, s) => ({
      ...houseLight,
      from: [1.901 - 0.273 * s, 1.143 + 0.222 * s, 2.652 + 0.079 * s],
      to: [2.533, 1.293, 2.409],
      fov: 43.368,
      iris: 0.014,
      light: { table58: 0.614 }
    })
  ],
  [
    43.212,
    n,
    (x, T, t, d, s) => ({
      ...photo(0.307 - 0.078 * s, 0.12 + 0.099 * s, 1.282 - 0.051 * s, 0.221, 1.182, 36, t, true),
      iris: 0.0082,
      roll: -0.083 + 0.114 * s
    })
  ],
  [
    52.556,
    n,
    (x, T, t, d, s) => ({
      ...photo(0.204 + 0.093 * s, 0.18 - 0.058 * sin(x * 2.48), 1.229 + 0.031 * s, 0.223 + 0.075 * s, 1.176, 32.5, t, true),
      iris: 0.0062,
      roll: -0.061 + 0.075 * s
    })
  ],
  [
    57.762,
    n,
    (x, T, t, d, s) => ({
      ...photo(0.28, 0.346 + 0.134 * s, 1.149 - 0.093 * s, 0.268, 1.136 - 0.094 * s, 47.6, t, true),
      iris: 0.003,
      alpha: 1 - smooth(0.776, 1, x)
    })
  ],
  [filingLength, n, (x, T, t) => ({ ...photo(0.075, 0.215, 0.92, 0.043, 0.667, 35, t, true), alpha: 0 })]
]
export function whatRemains(reel: Reel) {
  reel('candles', 'ろうそく', candlesLength, candlesCues, candles)
  reel('filing', '第一号様式', filingLength, filingCues, filing)
}
