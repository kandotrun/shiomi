import {
  type Stage,
  brass,
  zinc,
  chrome,
  gun,
  copper,
  red,
  rubber,
  ink,
  walnut,
  paper,
  cream,
  ivory,
  cloth
} from './stage.ts'
import { type Material, type Mesh, M, trace, lamp } from '../graphics/mesh.ts'
import { type V3, half, PI, TAU, sin, cos, rand, X, Y, Z, abs, smooth, max, min } from '../core/math.ts'
import { P } from './type.ts'
import { bolt } from './fittings.js'
import { bicycle } from './ward.ts'

const paint = M(2, [1.437, 0.364, 0.261], 0.657, 0.272, 0.299)
const saddle = M(17, 0xb83724, 0.151, 0.686)
const yellow = M(4, 0xffb72d, 0.094, 0.306, 0.129)
const lacquer = M(4, 0xb72923, 0.077, 0.282, 0.117)
const key = M(1, 0xd8c6a2, 0.064, 0.198, 0.765)
const flute = M(1, 0x9c8d7b, 0.022, 0.33, 0.681)
const badTooth = M(4, 0x702219, 0.031, 0.559)
const warm = M(16, 0xb9915a, 0.244, 0.577)
export const latchWidth = 0.389

// Two cuts of the same key. One was bought in town the day after the
// other was lost. The handle and teeth are separate polished facets.
export function roomKey(g: Mesh, old: boolean, showTag = true) {
  g.push().detail(56)
  const a = old ? flute : key
  g.push(0.013, 0.0028, 0, 0, 0, -0.487).ring(0, 0, 0, 0.0106, 0.00126, a, 46, 13).pop()
  g.ring(0.01, 0.0001, 0, 0.0113, 0.00121, a, 48, 13)
  g.ring(0.003, 0.00026, 0, 0.0063, 0.0021, a, 36, 12)
  g.push(0.02, 0, 0, -0.164).detail(64)
  g.box(0.014, 0, 0, 0.024, 0.00374, 0.0247, a, 0.00212)
  g.box(0.021, 0, 0, 0.038, 0.00323, 0.016, a, 0.0013)
  g.box(0.022, 0.00174, 0, 0.017, 0.00081, 0.019, chrome, 0.00034)
  g.box(0.035, 0, 0, 0.0063, 0.004, 0.02, a, 0.0006)
  g.box(0.057, 0, -0.002, 0.043, 0.00271, 0.0088, a, 0.00072)
  g.box(0.055, 0.0012, -0.003, 0.04, 0.00063, 0.00151, flute, 0.0002)
  g.box(0.054, 0.00142, 0.0014, 0.043, 0.00049, 0.00127, a, 0.00015)
  for (let i = 0; i < 6; i++) {
    g.push(0.042 + 0.0063 * i, 0, 0.0023, -0.746)
    const w = [0.0046, 0.009, 0.0058, 0.0074, 0.009, 0.0041][i]
    g.box(0, 0, 0, w, 0.002423, w, a, 0.00038)
    g.pop()
  }
  for (let v = 0; v < 6; v++) g.box(0.015 + 0.00168 * v, 0.0023, 0.001, 0.00072, 0.00048, 0.009, key, 0.00012)
  g.pop()
  if (showTag) nameTag(g, old)
  g.pop()
}
export function nameTag(g: Mesh, old: boolean) {
  g.push(-0.005, 0.00118, -0.001, 0.269)
  g.ring(-0.004, 0, 0, 0.0054, 0.0016, old ? lacquer : yellow, 39, 13)
  g.box(-0.042, 0, 0, 0.068, 0.0063, 0.037, old ? lacquer : yellow, 0.00312)
  g.box(-0.042, 0.00273, 0, 0.055, 0.00146, 0.026, old ? badTooth : warm, 0.00063)
  g.box(-0.042, 0.00346, 0, 0.053, 0.00084, 0.024, cream, 0.00036)
  g.print(-0.042, 0.00398, 0, 0.052, 0.0234, P.myKey00, X, [0, 0, -1], 0.076)
  if (old) {
    const rng = rand(699)
    // Tooth marks on both faces in imperfect pairs
    for (let i = 0; i < 7; i++) {
      const x = rng(-0.073, -0.044),
        z = rng(0.0145, 0.0171)
      g.push(x, 0.00303, z, rng(-0.68, 0.538))
      g.ball(0, 0, 0, 0.00231, 0.00019, 0.00091, badTooth, 17, 7)
      g.ball(0, 0.00004, 0.00065, 0.00242, 0.00022, 0.00044, paint, 19, 9)
      g.pop()
    }
  }
  g.pop()
}
const lip = M(2, [1.07, 0.655, 0.394], 0.076, 0.191, 0.231)
function flap(g: Mesh) {
  g.push().detail(48)
  g.box(0, 0.104, 0, 0.378, 0.208, 0.012, paint, 0.005)
  g.box(0, 0.119, 0.006, 0.348, 0.158, 0.005, lip, 0.002)
  g.box(0, 0.119, 0.009, 0.341, 0.152, 0.004, paint, 0.002)
  g.box(0, 0.181, 0.013, 0.113, 0.013, 0.033, brass, 0.003)
  g.box(0, 0.172, 0.029, 0.109, 0.017, 0.01, copper, 0.003)
  g.print(0, 0.092, 0.0117, 0.243, 0.062, P.post00, X, Y, 0.113)
  g.cyl(0, 0.147, 0.014, 0.017, 0.012, gun, 29, 0.002)
  for (let k of [-1, 1]) {
    g.box(k * 0.182, 0.117, -0.014, 0.007, 0.176, 0.027, paint, 0.002)
    for (let y of [0.028, 0.18]) bolt(g, k * 0.164, y, 0.011, 0.0053, brass)
  }
  g.pop()
}
function tray(g: Mesh) {
  g.box(0, -0.006, 0, 0.351, 0.012, 0.181, warm, 0.004)
  const rng = rand(9301)
  for (let j = 0; j < 56; j++) {
    const x = rng(-0.159, 0.158),
      z = rng(-0.081, 0.08),
      r = rng(0.00036, 0.0014)
    g.ball(x, 0.00018, z, r, 0.36 * r, 0.39 * r, j % 2 ? flute : lip, 8, 6)
  }
  for (let k of [-1, 1]) {
    g.box(k * 0.174, 0.009, 0, 0.005, 0.028, 0.181, brass, 0.002)
    g.box(0, 0.002, k * 0.088, 0.351, 0.005, 0.005, flute, 0.002)
  }
}
export const mailParts = {
  lid00: flap,
  keyTray00: tray,
  old00: (g: Mesh) => roomKey(g, true),
  new00: (g: Mesh) => roomKey(g, false)
}
export function mailMotion(elapsed: number) {
  const s = smooth(0.136, 0.794, elapsed)
  return {
    tilt: s * 2.241 + sin((elapsed - 0.794) * 25) * 0.043 * s * Math.exp(-max(elapsed - 0.794, 0) * 7.4),
    tray: 0.179 * smooth(0.715, 1.527, elapsed)
  }
}
export function keyMovement(which: number, elapsed: number) {
  const t = elapsed - 1.284 - 0.399 * which,
    rock = max(t, 0)
  if (t < -0.31) return null
  const land = smooth(-0.31, 0, t),
    slide = smooth(-0.147, 0.105, t)
  return {
    y: 0.134 * (1 - land) + 0.021 * abs(sin(rock * 19.52)) * Math.exp(-rock * 8.439),
    z: -0.079 * (1 - slide),
    yaw: (which ? 0.188 : -0.227) + 0.412 * (1 - slide),
    roll: (which ? 1 : -1) * (0.693 * (1 - land) + 0.29 * Math.exp(-rock * 5.35) * sin(rock * 23.14))
  }
}
export function letterbox(g: Stage) {
  g.push().detail(46)
  g.box(0, 0.113, -0.099, 0.377, 0.236, 0.018, paint, 0.008)
  for (const k of [-1, 1]) {
    g.box(k * 0.193, 0.11, -0.047, 0.015, 0.23, 0.145, paint, 0.005)
    g.box(0, 0.113 + 0.118 * k, -0.049, 0.4, 0.014, 0.169, paint, 0.006)
    g.box(k * 0.19, 0.011, 0.036, 0.012, 0.031, 0.027, copper, 0.003)
  }
  g.box(0, 0.206, -0.066, 0.381, 0.044, 0.051, ink, 0.006)
  g.box(0, 0.011, -0.04, 0.37, 0.017, 0.136, gun, 0.003)
  g.push(0, 0.006, 0.036, 0, 0, half)
  for (let i = -4; i <= 4; i++) g.cyl(0, i * 0.039, 0, 0.008, 0.038, i % 2 ? brass : copper, 26, 0.001)
  g.pop()
  g.actor('lid00', 'lid00', 0, 0.006, 0.037)
  g.actor('keyTray00', 'keyTray00', 0, 0.034, -0.034)
  for (let k of [-1, 1]) {
    const id = k === 1 ? 'old00' : 'new00'
    g.actor(id, id, k * 0.072, 0.0377, -0.034 + k * 0.036)
  }
  g.item('post00', 0, 0.101, 0.081, 0.244, 2.17)
  g.item('pick00', 0, 0.066, 0.169, 0.212, 2.16)
  g.pin('drop00', 0, 0.135, 0.115)
  g.pin('thing00', 0, 0.044, 0.151)
  g.light(0, 0.178, 0.219, 0xffca82, 0.128, [0.073, 0.031, 0.038])
  g.pop()
}

export function carrierBike(g: Stage) {
  bicycle(g, 0, 0, 0, false)
  g.push(-0.584, 0.76, -0.074, 0, -0.107).detail(41)
  g.box(0, 0.013, 0, 0.461, 0.036, 0.304, walnut, 0.014)
  for (let k of [-1, 1]) {
    for (let j of [-1, 1]) {
      g.rod([0.208 * j, 0.015, k * 0.149], [j * 0.186, 0.216, k * 0.165], 0.01, chrome, 14)
      g.rod([0.117 * j, -0.015, k * 0.115], [0.139 * j, -0.298, k * 0.166], 0.008, zinc, 16)
    }
    g.box(0.024, -0.302, k * 0.175, 0.234, 0.021, 0.121, rubber, 0.006)
    g.box(0.034, 0.206, k * 0.167, 0.323, 0.037, 0.038, warm, 0.013)
    g.rod([-0.218, 0.208, k * 0.158], [0.198, 0.211, k * 0.158], 0.012, chrome, 18)
  }
  g.box(0, 0.064, 0, 0.41, 0.084, 0.296, saddle, 0.035)
  for (let k of [-1, 1])
    for (let j of [-1, 1]) {
      g.box(0.151 * k, 0.105, 0.089 * j, 0.017, 0.005, 0.017, cloth, 0.0024)
      for (let i = 0; i < 3; i++)
        g.rod([0.148 * k, 0.108, 0.087 * j + i * 0.002], [0.153 * k, 0.108, 0.086 * j + i * 0.002], 0.00081, paper, 7)
    }
  g.push(-0.22, 0.188, 0, 0, 0, 0.12)
  g.box(0, 0, 0, 0.028, 0.339, 0.316, cream, 0.012)
  g.box(0.016, 0.002, 0, 0.034, 0.311, 0.292, saddle, 0.016)
  g.box(-0.027, 0.089, 0, 0.008, 0.061, 0.087, red, 0.004)
  g.pop()
  g.item('cycle00', 0, 0.158, -0.012, 0.261, 2.07)
  g.pin('saddle00', 0, 0.117, 0.017)
  g.pop()
}
