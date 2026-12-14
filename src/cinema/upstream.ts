import { type V3, pt, pose, blend, sin, cos, clamp, mix, PI, TAU, dist, smooth, rand, mat4 } from '../core/math.ts'
import { filmOfWater, bottom41, dial41, inside41, toyRest41 } from '../play/lid.ts'
import { buoyancy41 } from '../place/heavyShoes.ts'
import { hand14 } from '../place/handset.ts'
import { oneFish14 } from '../place/perch.ts'
import { handset14, ready14, type OldCall } from './history.ts'

type Cue = [number, string, number?]
type Frame = { from: V3; to: V3; fov: number; iris?: number; focus?: number; [key: string]: unknown }
type Lens = (x: number, T: number, t: number, d: number, s: number, flags: OldCall) => Frame
type Cut = [number, string, Lens]
type Reel = (id: string, title: string, d: number, c: Cue[], shots: Cut[]) => unknown
export const length14 = 47.375
export const voices14: Cue[] = [
  [0.604, 'hundred14'],
  [3.287, '排水口から、空気が二度に分かれて上がってくる。', 2.786],
  [7.132, 'coolOff'],
  [11.303, 'rule'],
  [ready14 + 0.539, 'one'],
  [ready14 + 2.13, 'two'],
  [ready14 + 3.75, 'three'],
  [22.511, 'which14'],
  [26.13, 'there14'],
  [30.18, 'fish14'],
  [36.002, 'extra14'],
  [38.422, '受話器を置く。', 1.572],
  [40.979, '……コトン。', 1.279],
  [43.477, 'どこかでベルが鳴り出す。', 2.489]
]
function backwash14(t: number, f: OldCall) {
  const back = 13.638 + t
  const body = buoyancy41(back, !!f.floatUp41)
  const base = inside41(toyRest41)
  const eye: V3 = [base[0] - 0.176, base[1] + 3.549, base[2] - 0.947]
  const head = body ? pt(body, ...eye) : eye
  const bath = filmOfWater(0, 203.882 + t, 15, 1, back)
  const lit = {
    ...bath,
    open: 0,
    drainTime41: 15,
    flap41: 3,
    screw41: f.stayLow41 ? 3 : -1,
    back41: back,
    time: 203.882 + t,
    water: { basin: -100 },
    flags: { drain41: true, dry41: true, turnSeat41: true, fromMother41: true, ...f }
  }
  return { head, lit }
}
const l = rand(192826)
const breaths = Array.from({ length: 176 }, (_, i) => ({
  when: (i < 87 ? 2.744 : 4.143) + l(0, 0.778),
  rad: l(0.0033, 0.025),
  vx: l(-0.31, 0.31),
  vz: l(-0.153, 0.176),
  dz: l(-0.283, 0.283),
  dx: l(-0.096, 0.079) + ((i % 3) - 1) * 0.177,
  spin: l(0, TAU),
  fast: l(0.12, 0.735)
}))
export function bubbles14(t: number) {
  const [x, y, z] = dial41[9]
  return breaths.flatMap(({ when, rad, vx, vz, dz, dx, spin, fast }) => {
    const age = t - when
    if (age <= 0 || age > 3.8) return []
    const u = age * fast,
      v = spin + 11.348 * u
    const r = rad * smooth(0, 0.158, age) * (1 + 0.114 * u)
    const p: V3 = [
      x + dx + vx * u + 0.04 * cos(v + u),
      y + 0.025 + (1.4 + rad * 12) * u + 0.034 * sin(v),
      z + dz + vz * u + 0.047 * sin(v)
    ]
    const size: V3 = [r, r * (0.821 + 0.153 * sin(16 * u + spin)), r * 1.021]
    return [{ p, room: 'basin', mesh: 'clearBead14',flags:{translucent:true,noMirror:true,noShadow:true}, yaw: v, pitch: 0.416 * sin(v), roll: 0.273 * cos(v * 0.6), size }]
  })
}
function relay14(t: number, f: OldCall) {
  const gone = t - handset14(f),
    still = 1 - smooth(0, 0.122, gone)
  const squeeze = Math.sin(196 * gone) * Math.exp(-Math.max(0, gone) * 31) * smooth(0, 0.014, gone)
  const hot = [[0.176, 0.086, 0.191], [0.074 * still + 0.001, 0.0162 * still + 0.001, 0.002], 0.096]
  return {
    trip14: gone,
    light: { post14: 1.371 },
    lighting: [hot, [[-0.045, -0.047, 0.218], [0.013, 0.009, 0.004], 0.073]],
    exposure: 1.267,
    shake: 0.000072,
    halo: 0.86,
    sun: 0.128,
    roll: -0.047 + 0.0061 * squeeze
  }
}
function inHand14(t: number) {
  const { aim } = hand14(t)
  return {
    grasp14: t,
    light: { night: 1.383 },
    exposure: 1.334,
    halo: 0.691,
    lighting: [
      [[aim[0] - 0.114, aim[1] + 0.036, aim[2] + 0.078], [0.016, 0.018, 0.026], 0.038],
      [[-1.209, 1.131, 2.233], [0.118, 0.072, 0.022], 0.081]
    ]
  }
}
function window14(t: number) {
  const fish = oneFish14(t)
  const [x, y, z] = fish.p
  return {
    grasp14: t,
    extra: [fish],
    exposure: 1.196,
    light: { ocean: 1.309 },
    time: t + 4.037,
    lighting: [[[x + 0.311, y + 0.239, z + 0.026], [0.043, 0.129, 0.161], 0.184]],
    sun: -0.138,
    curve: 0.389,
    stain: 0.324,
    tide: 0.092
  }
}
export function secondEar(reel: Reel) {
  const shots: Cut[] = []
  const cut = (end: number, room: string, fn: Lens) => shots.push([Math.round(24 * end) / 24, room, fn])
  cut(2.784, 'basin', (x, T, t, d, s, f) => {
    const {
      head: [h, y, z],
      lit
    } = backwash14(t, f)
    return {
      ...lit,
      from: [h + 0.934 - 0.446 * s, y - 0.834 + 0.695 * s, z - 2.159 + 0.344 * x],
      to: [h + 0.047, y - 0.073, z + 0.273],
      fov: 42 - 7 * x,
      roll: -0.078 + s * 0.083,
      iris: 0.016,
      halo: 0.636,
      alpha: smooth(0, 0.223, x)
    }
  })
  cut(6.76, 'basin', (x, T, t, d, s, f) => {
    const { lit } = backwash14(t, f)
    const [a, b, c] = dial41[9]
    const r = 1 - smooth(0.045, 0.961, x)
    return {
      ...lit,
      from: [a - 0.348 * r, b + 1.57 * r + 0.434, c - 0.528 * r],
      to: [a, b + 0.044, c],
      fov: 64 - 23 * s,
      iris: 0.009 + 0.019 * s,
      roll: 0.029 + 0.933 * s,
      shake: 0.004,
      focus: 0.62 + 1.124 * r,
      extra: bubbles14(t),
      lighting: [[[a + 0.47, b + 0.561, c - 0.22], [0.124, 0.218, 0.216], 0.233]],
      tide: 0.433,
      curve: 0.295,
      exposure: 1.363
    }
  })
  cut(11.148, 'night', (x, T, t, d, s) => {
    const { aim, cap } = hand14(t)
    const from = pt(cap, 0.008 + 0.068 * s, -0.144 - 0.064 * s, -0.009 + 0.099 * s)
    return {
      ...inHand14(t),
      from,
      to: aim,
      fov: 40.1 + 5.09 * s,
      focus: dist(from, aim) - 0.001,
      iris: 0.00092,
      roll: -0.397 + 0.061 * x,
      shake: 0.00018,
      stain: 0.141,
      exposure: 1.412
    }
  })
  cut(14.92, 'night', (x, T, t, d, s) => {
    const { aim } = hand14(t)
    return {
      ...inHand14(t),
      from: [-1.488 + 0.111 * s, 1.071 + 0.041 * s, 3.312 + 0.126 * x],
      to: blend(aim, [-1.782, 0.948, 2.511], 0.58 * x),
      fov: 44.3,
      iris: 0.00647,
      focus: 0.477 + 0.291 * s,
      roll: 0.032 + x * 0.032
    }
  })
  cut(21.781, 'post14', (x, T, t, d, s, f) => {
    const seconds = handset14(f) - t
    const from: V3 = [-0.111 + 0.164 * s, 0.069 + 0.025 * x, 0.631 - 0.024 * s]
    const to: V3 = [0.083 + 0.011 * s, 0.119 + 0.002 * sin(T), 0.118]
    return {
      ...relay14(t, f),
      from,
      to,
      fov: 42.74 + 1.031 * x,
      iris: 0.00153,
      focus: dist(from, to) + 0.008 + 0.029 * smooth(2.1, 3, seconds),
      roll: -0.04 + 0.013 * s
    }
  })
  cut(24.997, 'night', (x, T, t, d, s) => ({
    ...inHand14(t),
    from: [-0.951 - 0.153 * x, 1.311 - 0.078 * s, 2.163 + 0.088 * x],
    to: hand14(t).aim,
    fov: 39.315,
    iris: 0.0094,
    roll: 0.071 - 0.034 * s,
    shake: 0.0023
  }))
  cut(29.219, 'ocean', (x, T, t, d, s) => ({
    ...window14(t),
    from: [-1.857 - 0.391 * s, 1.379 + 0.314 * s, 2.109 - 0.572 * s],
    to: blend([-2.427, 1.715, 1.317], oneFish14(t).p, s),
    fov: 60 - 9.944 * s,
    focus: 1.025 - 0.287 * s,
    iris: 0.00813,
    roll: 0.072 - 0.064 * s,
    shake: 0.00231
  }))
  cut(33.501, 'ocean', (x, T, t, d, s) => {
    const fish = oneFish14(t)
    const eye = pt(pose(fish.p, fish.yaw, fish.pitch, fish.roll, fish.size), -0.109, 0.00488, 0.019)
    return {
      ...window14(t),
      from: [-2.459 - 0.081 * x, 1.627 + 0.074 * s, 1.429 + 0.071 * x],
      to: blend(fish.p, eye, 0.17 + 0.49 * s),
      fov: 39.7 - 8 * s,
      iris: 0.0026,
      roll: -0.038 + 0.083 * x,
      shake: 0.00027
    }
  })
  cut(35.79, 'ocean', (x, T, t, d, s) => ({
    ...window14(t),
    from: [-2.215 - 0.057 * s, 1.632 + 0.07 * x, 1.314 - 0.073 * x],
    to: blend(oneFish14(t).p, [-3.196, 1.737, 1.514], 0.623),
    fov: 62,
    focus: 0.667 + 0.641 * s,
    iris: 0.00633,
    roll: -0.039,
    shake: 0.003
  }))
  cut(38.297, 'night', (x, T, t, d, s) => {
    const aimed = hand14(t).aim
    return {
      ...inHand14(t),
      from: [-1.246 - 0.137 * s, 1.162 + 0.144 * x, 2.145 - 0.154 * x],
      to: blend(aimed, [-1.706, 1.074, 2.482], 0.16),
      fov: 45.179,
      roll: 0.081 - 0.113 * x,
      iris: 0.00643,
      shake: 0.00217
    }
  })
  cut(40.907, 'night', (x, T, t, d, s) => ({
    ...inHand14(t),
    from: [-1.488 + 0.034 * s, 1.067 - 0.011 * x, 2.172],
    to: [-1.74 + 0.071 * x, 0.993, 2.401],
    fov: 42.785,
    iris: 0.0026,
    roll: 0.014 - 0.022 * x,
    shake: 0.004 * Math.exp(-T * 7.388)
  }))
  cut(43.311, 'ocean', (x, T, t, d, s) => ({
    from: [-2.784 - 0.126 * x, 1.687 + 0.012 * x, 1.253 - 0.073 * x],
    to: [-1.626, 1.571, 2.278],
    fov: 71.2 + 3 * x,
    focus: 2.269 - 0.163 * s,
    roll: 0.084 - 0.068 * s,
    iris: 0.008,
    sun: -0.115,
    edge: 1.092,
    tide: 0.134,
    stain: 0.667,
    shake: 0.004,
    light: { ocean: 0.818 },
    exposure: 1.255,
    divers: [
      {
        room: 'ocean',
        p: [-.879, 0, 2.849],
        yaw: -2.256,
        turn: 0.263 - 0.318 * s,
        nod: 0.19 - 0.416 * s,
        reach: { 1: 0.594 }
      }
    ]
  }))
  cut(length14, 'shaft', (x, T, t, d, s) => ({
    from: [-1.907 + 0.72 * s, 1.266 + 0.331 * x, 2.531 + 0.792 * s],
    to: [-2.184, 1.225 + 0.241 * s, 2.181],
    fov: 38.11 + 18 * x,
    roll: -0.049 + 0.096 * s,
    shake: 0.0071,
    focus: 0.422 + 1.067 * s,
    iris: 0.00551,
    light: { shaft: 0.672 },
    cradle: 0.00297 * Math.max(0, sin(t * 69)),
    alpha: 1 - smooth(0.713, 0.991, x),
    halo: 0.69
  }))
  reel('upstream', '六回目', length14, voices14, shots)
}
