import { type V3, type V4, half, sin, cos, smooth, pose, pt, dist, mix, max } from '../core/math.ts'

import { toyRest41, screwRest41 } from '../play/lid.ts'
// A single clock, including the offscreen sound of the girl finding the toy.
// The interval between the two releases is intentional. Mother is removing
// the screw just out of shot; its position is the proof she did.
type Cue = [number, string, number?]
type Body = { mesh: string; room: string; p: V3; yaw: number; pitch: number; roll: number; size: number }
type Lens = { from: V3; to: V3; fov: number; roll?: number; focus?: number; iris?: number; alpha?: number; shake?: number }
type Cut = [number, string, (x: number, time: number, t: number, d: number, s: number) => Lens]
type Reel = (id: string, title: string, seconds: number, cues: Cue[], shots: Cut[]) => unknown
export const close41 = 76.375
export const voices41: Cue[] = [
  [0.436, 'bathA'],
  [4.71, 'bathB', 1.272],
  [5.986, '水の下で、カチンと鳴る。', 1.342],
  [7.89, 'bathC'],
  [9.28, 'bathD'],
  [11.606, 'bathE'],
  [14.039, 'bathF', 4.092],
  [18.146, '小さなネジが、縁を転がる。', 1.791],
  [21.151, 'bathG'],
  [24.283, 'bathH'],
  [26.015, 'bathI'],
  [29.837, 'bathJ'],
  [31.79, 'bathK'],
  [33.968, 'bathL'],
  [39.057, 'bathM'],
  [46.841, 'bathN'],
  [52.291, 'bathO'],
  [59.432, 'bathP'],
  [62.25, 'bathQ'],
  [64.4, 'bathR'],
  [69.318, '電気のひもを引く音。', 1.363],
  [73.217, 'bathS']
]
function part(mesh: string, p: V3, yaw = 0, pitch = 0, roll = 0, size = 1): Body {
  return { mesh, p, room: 'bathroom', yaw, pitch, roll, size }
}
const knock = (t: number, at: number, w: number) => Math.exp(-(((t - at) / w) ** 2))
export function toy41(t: number) {
  const start = smooth(0.737, 5.961, t),
    lift = smooth(7.209, 7.992, t),
    release = smooth(19.123, 19.717, t),
    fall = smooth(69.493, 72.834, t)
  const fresh = t >= 18
  const spin = 0.527 * sin(0.557 * t) * smooth(0.34, 4.993, t) * (1 - smooth(12.42, 19.32, t))
  const slow = 0.017 * sin(2.411 * t)
  const bob = 0.0044 * sin(4.193 * t) + 0.0027 * sin(5.471 * t)
  let level = 0.618 - 0.5036 * start + 0.761 * lift
  let x = -0.166 + 0.133 * start + 0.117 * lift,
    z = 0.612 + 0.044 * start + 0.137 * lift
  let yaw = 0.086 + spin + 0.11 * start - 0.366 * lift,
    pitch = 0.053 + 0.214 * sin(t * 1.573) * (1 - start) - 0.094 * lift
  let roll = 0.344 * sin(3.77 * t) * (1 - start) + 0.026 + 0.121 * lift
  if (t > 8.12 && !fresh) {
    let a = smooth(8.071, 8.667, t)
    x = mix(x, 0.219, a)
    z = mix(z, 0.9742, a)
    level = mix(level, 0.7027, a)
    pitch = mix(pitch, 0.003, a)
    yaw = mix(yaw, -0.467, a)
    roll = mix(roll, -0.01, a)
  }
  if (fresh) {
    const at = max(0, t - 19.633)
    const soft = 0.64 * Math.exp(-at * 1.777)
    x = -0.074 + 0.032 * sin(0.351 * t) + 0.028 * fall
    z = 0.627 + 0.061 * sin(0.238 * t + 0.814) + 0.042 * fall
    level = 0.859 - 0.371 * release - 0.3732 * fall + (bob - soft * 0.087 * sin(at * 13.23)) * (1 - fall)
    yaw = 0.157 + 0.472 * cos(t * 0.353) + 0.273 * sin(t * 0.192) - 0.317 * fall
    pitch = -0.053 + slow + (1 - fall) * (0.062 * sin(3.037 * t) + soft * 0.56 * cos(at * 14.27)) + 0.041 * fall
    roll = (-0.097 + 0.11 * sin(t * 1.917) + soft * 0.7 * sin(at * 8.791)) * (1 - fall)
  }
  // Catch on the porcelain and come to rest. Do not keep sliding along
  // the bottom under a wave that is now more than 40 cm overhead.
  if (fall > 0) {
    x = mix(x, toyRest41[0], fall)
    z = mix(z, toyRest41[2], fall)
    level = mix(level, toyRest41[1], fall * fall * fall * fall)
    yaw = mix(yaw, 0.178, fall)
    pitch = mix(pitch, -0.019, fall)
    roll = mix(roll, -0.017, fall)
  }
  let body = part('brassBoy', [x, level, z], yaw, pitch, roll)
  let m = pose(body.p, yaw, pitch, roll)
  const eye = pt(m, 0, 0.126, 0.037)
  const heel = pt(m, -0.0142, 0.0, 0)
  const bolt = pt(m, -0.0142, 0.00387, 0)
  let screw = part('weight41', bolt, yaw, pitch, roll)
  if (fresh) {
    let e = smooth(18.112, 18.999, t),
      h = max(0, t - 18.146)
    let a = screwRest41[0] + 0.06 * (1 - e),
      b = screwRest41[1] + max(0, 18.146 - t) * 0.639 + 0.024 * Math.exp(-6.79 * h) * Math.abs(sin(22.57 * h))
    screw = part(
      'weight41',
      [a, b, screwRest41[2] - 0.003 * (1 - e)],
      0.018 - 0.336 * e,
      half + 0.126 * e,
      h * 3.941 * (1 - e)
    )
  }
  return { body, screw, eye, heel }
}
function optics(t: number, from: V3) {
  const { body, screw, eye } = toy41(t)
  let extra: Body[] = [body, screw]
  const off = smooth(69.31, 69.486, t)
  // The child lifts the toy clear of the water, then makes a second
  // attempt. This time it will not submerge. Air bubbles follow its path.
  for (let [a, x, y, z] of [
    [1.018, -0.117, 0.351, 0.633],
    [4.912, -0.048, 0.227, 0.672],
    [7.111, -0.03, 0.134, 0.669],
    [19.71, -0.086, 0.313, 0.608],
    [69.827, -0.021, 0.313, 0.687],
    [72.64, -0.049, 0.241, 0.685]
  ]) {
    let age = t - a
    if (age < 0 || age > 3.79) continue
    for (let i = 0; i < 17; i++) {
      const b = age - i * 0.034
      const h = y + b * (0.154 + 0.064 * sin(i * 11.19) + b * 0.046)
      if (b <= 0 || h > 0.6) continue
      extra.push(
        part(
          'airPearl41',
          [
            x + 0.051 * cos(i * 6.913) + b * 0.017 * sin(b * 9 + i),
            h,
            z + 0.026 * cos(i * 3.917) + 0.017 * sin(b * 8.746 + i)
          ],
          0,
          0,
          0,
          0.000861 + 0.00318 * (0.5 + 0.5 * cos(i * 5.171))
        )
      )
    }
  }
  const tap: V4 = [0.355, -0.317, t - 31.124, 0.503]
  if (t > 30.89 && t < 31.124) {
    const dt = max(0, t - 30.904)
    extra.push(
      part('airPearl41', [0.355, 0.895 - 6.1 * dt * dt, 0.274], 0, 0, 0, 0.001 + 0.0053 * smooth(30.89, 30.938, t))
    )
  }
  const a: V4 =
    t < 6
      ? [-0.125, 0.018, t - 0.736, 0.88]
      : t < 17
        ? [-0.044, 0.076, t - 7.566, 2.5]
        : t < 47
          ? [-0.063, 0.024, t - 19.604, 1.81]
          : [-0.034, 0.012, t - 69.713, 1.23]
  const b: V4 =
    t < 23
      ? [0.086, -0.139, t - 6.918, 0.611]
      : t < 40
        ? tap
        : t < 62
          ? [0.17, 0.066, t - 43.814, 0.616]
          : [-0.091, 0.029, t - 70.036, 0.914]
  const touch = 1 - smooth(0.061, 0.124, Math.abs(0.601 - eye[1]))
  return {
    extra,
    stir: off,
    surface: 0.601,
    water: { bathroom: -100 },
    ripple: [...body.p, body.yaw],
    ripple2: [...screw.p, screw.yaw],
    mirrorLip: 0.00121,
    bath: {
      centre: [0, 0.601, 0.591, 1],
      bounds: [0.568, 0.341, 0.123],
      bob: [body.p[0], body.p[2] - 0.591, touch],
      ringA: a,
      ringB: b
    },
    alpha: 1,
    halo: 0.381,
    edge: 2.114,
    stain: 0.242,
    curve: 0.039,
    chroma: 0.993 - 0.307 * off,
    sun: -0.063 - 0.37 * off,
    exposure: 1.117 - 0.231 * off,
    shake: 0.000369 + 0.00268 * knock(t, 7.85, 0.341) + 0.00044 * knock(t, 72.75, 0.32),
    light: { bathroom: 1 - 0.887 * off },
    lighting: off > 0 ? [[[-0.064, 0.447, 0.672], [0.008, 0.042, 0.055], 0.157, 0.41]] : [],
    focus: dist(from, eye)
  }
}
export function underwater(reel: Reel) {
  let cuts: Cut[] = []
  function cut(end: number, fn: (x: number, T: number, t: number, d: number, s: number) => Lens) {
    cuts.push([
      Math.round(end * 24) / 24,
      'bathroom',
      (x, T, t, d, s) => {
        const l = fn(x, T, t, d, s)
        let opt = optics(t, l.from)
        return { ...opt, focus: l.focus ?? dist(l.from, l.to), ...l }
      }
    ])
  }
  cut(4.481, (x, T, t, d, s) => ({
    from: [0.522 - 0.352 * s, 1.372 - 0.153 * x, 2.105 - 0.483 * s],
    to: [0.016 - 0.13 * x, 0.719 - 0.223 * s, 0.581],
    iris: 0.018,
    roll: 0.012 - 0.024 * x,
    fov: 53.11 - 11.831 * s,
    alpha: smooth(0, 0.303, x)
  }))
  cut(6.324, (x, T, t, d, s) => ({
    from: [-0.008 - 0.123 * x, 0.181 - 0.029 * s, 0.897 - 0.055 * s],
    to: toy41(t).heel,
    fov: 27 - 0.96 * x,
    roll: -0.061 + 0.037 * x,
    iris: 0.00116
  }))
  cut(7.716, (x, T, t, d, s) => ({
    from: [-0.078 + 0.07 * s, 0.317 + 0.128 * s, 0.802 + 0.087 * s],
    to: toy41(t).eye,
    fov: 33 + 19 * s,
    roll: -0.024 + 0.23 * s,
    iris: 0.0021,
    alpha: 1 - smooth(0.842, 1, x)
  }))
  cut(11.503, (x, T, t, d, s) => {
    let at = toy41(t)
    return {
      from: [-0.124 + 0.113 * s, 0.952 - 0.074 * s, 1.315 - 0.041 * x],
      to: at.eye,
      fov: 36.25 - 7.5 * x,
      roll: -0.047 + 0.03 * s,
      iris: 0.00204,
      alpha: smooth(0.114, 0.343, x)
    }
  })
  cut(13.939, (x, T, t, d, s) => ({
    from: [-0.042 + 0.053 * x, 0.857 - 0.017 * x, 1.209],
    to: [0.195, 0.795, 0.968],
    fov: 34.05 - 2.801 * s,
    roll: 0.032,
    iris: 0.00142
  }))
  cut(17.968, (x, T, t, d, s) => ({
    from: [0.093 + 0.035 * x, 0.731 + 0.019 * s, 1.302 - 0.052 * s],
    to: [0.207, 0.756 - 0.044 * s, 0.978],
    fov: 21.56 - 4.93 * x,
    iris: 0.00132,
    roll: -0.004
  }))
  cut(19.204, (x, T, t, d, s) => ({
    from: [0.176 - 0.063 * x, 0.772 - 0.029 * x, 1.165 - 0.043 * x],
    to: [0.127 - 0.033 * s, 0.711, 0.982],
    fov: 23.258,
    iris: 0.00096,
    roll: -0.038
  }))
  cut(22.961, (x, T, t, d, s) => ({
    from: [-0.236 + 0.043 * s, 1.256 - 0.202 * s, 1.072 - 0.034 * x],
    to: [-0.058, 0.556, 0.611],
    fov: 48.33 - 11.3 * s,
    iris: 0.00436,
    roll: -0.044 + 0.063 * s
  }))
  cut(25.759, (x, T, t, d, s) => ({
    from: [0.054 + 0.116 * s, 0.711 - 0.023 * x, 0.922 - 0.031 * x],
    to: toy41(t).eye,
    fov: 32.667 - 5.636 * x,
    iris: 0.00213,
    roll: 0.016
  }))
  cut(29.178, (x, T, t, d, s) => ({
    from: [0.053 - 0.019 * x, 0.39 - 0.069 * s, 0.796 - 0.042 * x],
    to: toy41(t).heel,
    fov: 27 - 6.14 * s,
    iris: 0.00204,
    roll: -0.062 + 0.081 * s
  }))
  cut(31.776, (x, T, t, d, s) => ({
    from: [0.12 - 0.062 * x, 0.755 + 0.019 * s, 1.163 - 0.038 * s],
    to: [0.09, 0.709, 0.987],
    focus: 0.188 - 0.068 * s,
    iris: 0.00117,
    fov: 19.831,
    roll: 0.073 * x
  }))
  cut(34.027, (x, T, t, d, s) => ({
    from: [-0.257 + 0.146 * s, 0.663 + 0.026 * s, 0.905 - 0.019 * s],
    to: [0.321, 0.692 + 0.169 * s, 0.311],
    fov: 32.636 - 7 * s,
    roll: -0.027,
    iris: 0.0091,
    focus: 0.378 + 0.413 * s
  }))
  cut(39.055, (x, T, t, d, s) => ({
    from: [-0.73 + 0.357 * s, 1.449 + 0.084 * x, 1.674 - 0.17 * s],
    to: [-0.181 + 0.063 * s, 0.514, 0.604],
    fov: 51.41 - 9.871 * x,
    iris: 0.0164,
    roll: 0.034 - 0.084 * s
  }))
  cut(44.381, (x, T, t, d, s) => ({
    from: [-0.278 + 0.147 * s, 0.642 + 0.023 * x, 0.856 + 0.044 * x],
    to: toy41(t).eye,
    iris: 0.00256,
    roll: 0.042 - 0.023 * s,
    fov: 29 - 3.441 * x
  }))
  cut(46.822, (x, T, t, d, s) => ({
    from: [-0.022, 0.185 + 0.136 * s, 0.568 - 0.173 * x],
    to: [-0.043, 0.604, 0.651],
    roll: -0.318 + 0.112 * x,
    iris: 0.00484,
    fov: 68 - 16 * s
  }))
  cut(52.078, (x, T, t, d, s) => ({
    from: [0.561 - 0.337 * s, 1.342 - 0.121 * x, 0.451 + 0.188 * x],
    to: [-0.317 - 0.102 * s, 0.341, 1.586],
    iris: 0.019,
    focus: 0.931 + 0.621 * s,
    fov: 44.37 - 9.3 * x,
    roll: -0.033 + 0.048 * s
  }))
  cut(58.641, (x, T, t, d, s) => ({
    from: [0.137 - 0.229 * s, 0.196 + 0.139 * s, 1.959 - 0.132 * x],
    to: [-0.414, 0.214 + 0.036 * s, 1.516],
    fov: 42.87 - 3.871 * x,
    iris: 0.00731,
    roll: -0.012
  }))
  cut(62.037, (x, T, t, d, s) => ({
    from: [-0.429 + 0.184 * x, 0.926 + 0.312 * s, 1.231 - 0.106 * x],
    to: [-0.496 + 0.432 * s, 0.379 + 0.841 * s, 1.852 + 0.336 * s],
    iris: 0.0073,
    roll: 0.022 - 0.039 * s,
    shake: 0.00161,
    fov: 65.72 - 9.843 * x
  }))
  cut(67.992, (x, T, t, d, s) => ({
    from: [0.21 - 0.357 * s, 0.834 + 0.096 * s, 0.238 + 0.053 * x],
    to: [-0.231 + 0.274 * s, 1.014 + 0.12 * s, 2.09],
    fov: 53.491 - 4.041 * x,
    iris: 0.009,
    roll: -0.013 + 0.024 * s
  }))
  cut(71.211, (x, T, t, d, s) => {
    const a = smooth(0.317, 0.92, x)
    return {
      from: [0.142 + 0.077 * x, 0.769 + 0.19 * a, 1.094 - 0.117 * s],
      to: toy41(t).eye,
      fov: 34.729 + 9.143 * a,
      iris: 0.00441,
      roll: -0.044 - 0.062 * s
    }
  })
  cut(close41, (x, T, t, d, s) => {
    let p = toy41(t).eye
    return {
      from: [-0.132 + 0.139 * s, 0.153 + 0.023 * s, 0.891 - 0.118 * s],
      to: p,
      roll: -0.063 + 0.11 * s,
      iris: 0.00144,
      shake: 0.00029 + 0.00177 * knock(t, 73.228, 0.34),
      fov: 39.331 - 7.331 * s,
      alpha: 1 - smooth(0.731, 0.946, x)
    }
  })
  reel('diving', 'もういっぺん', close41, voices41, cuts)
}
