// Reference prop in album 25. The portable recorder and its inspection
// model share every screw, the tape path, rotary stops and faded enamel.
import { type Stage, gun, brass, ivory, bakelite, rubber, zinc, red, chrome, wood, bark, coal, cream } from './stage.ts'
import { type Mesh, type Material, M, lamp } from '../graphics/mesh.ts'
import { X, Y, Z, TAU, half, PI, sin, cos, mix, smooth, clamp, abs, type V3, pose, type mat4 } from '../core/math.ts'
import { P } from './type.ts'
import { bolt } from './fittings.js'
import { drumReel } from './reels.js'
import { levels } from '../play/subtract.ts'
const black = M(8, 0x24231c, 0.069, 0.191, 0.216)
const enamel03 = M(4, [0.417, 0.711, 0.594], 0.446, 0.364, 0.522)
const silver = M(1, [0.926, 1.023, 0.931], 0.173, 0.331, 0.651)
const cobalt = M(10, 0x164443, 0.763, 0.292, 0.521)
const bronze = M(1, 0xc99457, 0.534, 0.335, 0.738)
const oxide03 = M(3, [0.227, 0.118, 0.073], 0.201, 0.318, 0.367)
const packet = M(7, 0x5e3022, 0.814, 0.284, 0.056)
const cherry = M(11, 0xc43421, 0.044, 0.233, 0.297)
const amber = lamp(0xff9421, 2.874)
const light = lamp(0xffe292, 1.734)
const r = 0.156,
  head = 0.173,
  face = 0.246,
  bed = 0.271
const back: V3 = [0, 0, -1]

export function clothesPin(g: Mesh, x: number, y: number, z: number, yaw = 0, k = 0.98, colour = cherry) {
  g.push(x, y + 0.013 * k, z, yaw, 0, 0, k).detail(57)
  for (let d of [-1, 1]) {
    g.push(0, 0, 0, 0, 0, d * 0.131)
    g.box(0, d * 0.006, 0, 0.087, 0.0064, 0.014, colour, 0.0019)
    g.box(-0.031, d * 0.004, 0, 0.019, 0.0041, 0.015, colour, 0.001)
    g.box(0.033, d * 0.009, 0, 0.021, 0.0051, 0.016, colour, 0.0014)
    for (let i = -3; i <= 3; i++) g.box(0.033 + i * 0.0023, d * 0.0114, 0, 0.0013, 0.0017, 0.013, colour, 0.00038)
    for (let i = 0; i < 3; i++) g.box(-0.04 + i * 0.004, d * 0.0016, 0, 0.0011, 0.0015, 0.013, colour, 0.00031)
    g.pop()
  }
  g.push(0.0, 0, 0, 0, half)
  for (let i = -3; i <= 3; i++) g.ring(0, 0.0017 * i, 0, 0.0056, 0.00093, chrome, 21, 7)
  g.pop()
  for (let k of [-1, 1]) {
    g.rod([0, 0.005 * k, 0.00748 * k], [0.014, 0.008 * k, 0.00748 * k], 0.00091, chrome, 8)
    g.rod([0.014, 0.008 * k, 0.00748 * k], [0.014, 0.012 * k, -0.00748 * k], 0.00091, chrome, 8)
  }
  g.pop()
}
function guide(g: Mesh, x: number, z: number, d: number, m: Material) {
  g.push(x, bed, z).detail(29)
  g.cyl(0, 0.009, 0, d + 0.0017, 0.015, black, 32, 0.0009)
  g.cyl(0, 0.0163, 0, d + 0.0034, 0.0023, bronze, 41, 0.00072)
  g.cyl(0, 0.032, 0, d, 0.031, m, 39, 0.00084)
  g.cyl(0, 0.048, 0, d + 0.0036, 0.0041, silver, 47, 0.0012)
  g.cyl(0, 0.051, 0, 0.0054, 0.0031, chrome, 23, 0.00071)
  g.box(0, 0.0526, 0.0, 0.0073, 0.00057, 0.0011, gun, 0.00025)
  g.pop()
}
function reel(g: Mesh, d: number) {
  drumReel(g, r, d < 0 ? 0.86 : 0.594, silver, 5)
  g.cyl(0, 0.017, 0, 0.052, 0.0027, silver, 56, 0.00068)
  g.cyl(0, 0.022, 0, 0.027, 0.015, gun, 43, 0.0022)
  g.cyl(0, 0.031, 0, 0.0148, 0.023, bronze, 51, 0.0017)
  g.ring(0, 0.038, 0, 0.0148, 0.00084, zinc, 40, 6)
  g.cyl(0, 0.043, 0, 0.011, 0.0022, black, 36, 0.00081)
  for (let i = 0; i < 3; i++) {
    g.push(0, 0, 0, (i * TAU) / 3)
    g.box(0.0, 0.023, 0.019, 0.014, 0.009, 0.025, chrome, 0.0032)
    g.cyl(0, 0.019, 0.037, 0.004, 0.003, brass, 14, 0.00066)
    g.box(0, 0.0206, 0.037, 0.006, 0.00031, 0.001, black, 0.00016)
    g.pop()
  }
}
function needle(g: Mesh) {
  g.rod([0.0, 0, 0], [0.0, 0.059, 0], 0.00084, oxide03, 10)
  g.box(0, 0.054, 0.0, 0.0023, 0.012, 0.0012, cherry, 0.00034)
}
function knob(g: Mesh) {
  g.push(0, 0, 0, 0, half).detail(39)
  g.cyl(0, 0.013, 0, 0.044, 0.021, black, 57, 0.003)
  g.cyl(0, 0.031, 0, 0.036, 0.023, black, 57, 0.002)
  g.cyl(0, 0.044, 0, 0.027, 0.0032, silver, 46, 0.0012)
  g.ring(0, 0.042, 0, 0.034, 0.0012, bronze, 48, 7)
  for (let i = 0; i < 30; i++) {
    g.push(0, 0, 0, (TAU * i) / 30)
    g.box(0.0, 0.029, 0.036, 0.003, 0.023, 0.0027, black, 0.00079)
    g.pop()
  }
  g.pop()
  g.box(0, 0.021, 0.0467, 0.0034, 0.027, 0.0014, ivory, 0.00069)
}
function twist(g: Mesh, inverted = false) {
  g.push(0, 0, 0, 0, inverted ? -0.438 : 0.438)
  g.cyl(0, 0, 0.017, 0.0053, 0.046, silver, 21, 0.002)
  g.cyl(0, 0.016, 0.017, 0.0086, 0.021, cherry, 23, 0.0033)
  g.pop()
}
const xL = -0.193,
  xR = -0.006
function meter(g: Mesh, x: number, s: number, active: boolean) {
  g.push(x, 0.171, face)
  g.box(0, 0.0, 0.007, 0.168, 0.097, 0.02, black, 0.0093)
  g.box(0, 0.0, 0.015, 0.158, 0.088, 0.008, bronze, 0.0043)
  g.box(0, 0.0, 0.019, 0.153, 0.083, 0.009, gun, 0.0031)
  g.box(0, 0.0, 0.024, 0.146, 0.074, 0.0027, light, 0.00093)
  g.print(0, 0.0, 0.0258, 0.146, 0.074, P.pairVU, X, Y, 0.341)
  if (!active) {
    g.push(0, -0.038, 0.0273, 0, 0, 0.764 - s)
    needle(g)
    g.pop()
  }
  g.box(0, -0.039, 0.03, 0.048, 0.011, 0.011, black, 0.0034)
  for (let j of [-1, 1]) bolt(g, 0.078 * j, -0.04, 0.01781, 0.0036, brass, 16)
  g.pop()
}
function pianoKey(g: Mesh, d: number, active: boolean) {
  const m = d === 2 ? cherry : black
  g.box(0, 0, 0, 0.046, 0.052, 0.019, m, 0.0036)
  g.box(0, 0.003, 0.0087, 0.036, 0.034, 0.004, m, 0.0012)
  for (let i = -3; i <= 3; i++) g.box(0.0, 0.003 + i * 0.0046, 0.0109, 0.034, 0.0011, 0.0013, m, 0.00055)
  g.box(0, -0.0155, 0.011, 0.028, 0.003, 0.0011, active ? amber : cream, 0.00044)
}

export function fieldRecorder(g: Mesh, active = false) {
  g.push().detail(active ? 826 : 102)
  g.box(0, 0.016, 0, 0.672, 0.032, 0.461, black, 0.011)
  g.box(0, 0.137, 0, 0.701, 0.241, 0.48, enamel03, 0.0141, 5)
  g.box(0.0, 0.137, 0.235, 0.695, 0.226, 0.022, enamel03, 0.0087)
  g.box(0.0, 0.26, 0, 0.698, 0.021, 0.482, silver, 0.006)
  g.box(0.0, 0.264, -0.04, 0.683, 0.017, 0.37, enamel03, 0.0043)
  for (let d of [-1, 1]) {
    const x = head * d
    for (let k of [-1, 1]) {
      g.cyl(0.308 * d, 0.014, k * 0.199, 0.022, 0.026, rubber, 23, 0.002)
      g.push(0.322 * d, 0.272, 0.216 * k, 0, -half)
      bolt(g, 0, 0, 0, 0.005, silver, 20)
      g.pop()
      bolt(g, 0.325 * d, 0.136 + k * 0.094, 0.246, 0.0061, chrome, 17)
    }
    g.cyl(x, bed + 0.004, -0.048, 0.157, 0.008, black, 64, 0.0025)
    if (!active) {
      g.push(x, bed + 0.032, -0.048, d * 0.629)
      reel(g, d)
      g.pop()
    }
    guide(g, d * 0.284, 0.151, 0.018, gun)
    guide(g, d * 0.121, 0.185, 0.019, chrome)
    guide(g, d * 0.174, 0.157, 0.022, rubber)
    g.rod([d * 0.296, 0.302, 0.034], [d * 0.297, 0.302, 0.141], 0.0045, bronze, 13)
    g.beam(
      [d * (head + (d < 0 ? 0.126 : 0.084)), bed + 0.032, -0.028],
      [d * 0.301, bed + 0.032, 0.157],
      0.002,
      0.026,
      oxide03,
      0.00042
    )
    g.beam([0.295 * d, bed + 0.032, 0.165], [d * 0.121, bed + 0.032, 0.203], 0.002, 0.024, oxide03, 0.00041)
    g.beam([0.121 * d, bed + 0.032, 0.203], [0, bed + 0.032, 0.198], 0.002, 0.024, oxide03, 0.00042)
    // Stamped steel clasp with catch and rolled hinge.
    g.box(0.311 * d, 0.189, face + 0.004, 0.029, 0.076, 0.011, silver, 0.0023)
    g.box(0.311 * d, 0.201, face + 0.011, 0.017, 0.046, 0.016, black, 0.0028)
    g.rod([d * 0.298, 0.177, face + 0.021], [d * 0.324, 0.177, face + 0.021], 0.004, brass, 13)
    for (let sign of [-1, 1])
      g.rod(
        [d * 0.311 + sign * 0.0111, 0.176, face + 0.019],
        [d * 0.311 + sign * 0.0111, 0.217, face + 0.011],
        0.0025,
        chrome,
        11
      )
    g.box(0.311 * d, 0.209, face + 0.016, 0.021, 0.043, 0.006, silver, 0.0019)
    g.box(0.35 * d, 0.153, -0.008, 0.014, 0.071, 0.186, black, 0.0056)
    g.rod([d * 0.36, 0.169, -0.09], [d * 0.36, 0.169, 0.072], 0.0091, chrome, 16)
  }
  g.box(0, bed + 0.029, 0.168, 0.184, 0.062, 0.083, silver, 0.0057)
  g.box(0, bed + 0.019, 0.209, 0.137, 0.031, 0.013, gun, 0.0027)
  for (let d of [-1, 1]) {
    g.push(0.073 * d, bed + 0.061, 0.169, 0, -half)
    bolt(g, 0, 0, 0, 0.0044, chrome, 17)
    g.pop()
  }
  // Eight turns of tape are locked under the cover by the red clothespin.
  clothesPin(g, 0.13, bed + 0.005, 0.221, -0.163, 1.094)
  meter(g, xL, 1.37, active)
  meter(g, xR, 0.51, active)
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.057 - 0.114
    g.box(x, 0.066, face + 0.002, 0.055, 0.066, 0.009, gun, 0.004)
    if (!active) {
      g.push(x, 0.069, face + 0.016)
      pianoKey(g, i, false)
      g.pop()
    }
  }
  g.print(xL, 0.106, face + 0.00058, 0.14, 0.027, P.lowerLeft03)
  g.print(xR, 0.106, face + 0.00058, 0.14, 0.027, P.lowerRight03)
  for (let i = 0; i < 10; i++) {
    const h = i * 0.0094 + 0.051
    g.box(-0.258, h, face + 0.001, 0.078 - (i > 6 ? 0.036 : 0), 0.0044, 0.0031, black, 0.00131)
  }
  g.print(0.171, 0.122, face + 0.0005, 0.194, 0.194, P.trim03)
  g.print(0.044, 0.063, face + 0.0005, 0.07, 0.036, P.minus03)
  g.print(0.178, 0.231, face + 0.0005, 0.21, 0.034, P.peg03)
  g.push(0.04, 0.061, face, 0, half)
  g.cyl(0, 0, 0, 0.014, 0.019, bronze, 7, 0.0017)
  g.ring(0, 0.011, 0.0, 0.011, 0.0022, chrome, 19, 9)
  g.pop()
  if (!active) {
    g.push(0.04, 0.061, face + 0.007)
    twist(g)
    g.pop()
    g.push(0.171, 0.122, face + 0.001, 0, 0, 0.819)
    knob(g)
    g.pop()
  }
  for (let i = 0; i < 4; i++) {
    g.push(0.304, 0.061 + i * 0.023, 0.246, 0, half)
    g.cyl(0, 0.003, 0.0, 0.0077, 0.006, gun, 18, 0.0014)
    g.cyl(0, 0.006, 0.0, 0.0045, 0.006, i < 2 ? amber : ivory, 17, 0.0017)
    g.pop()
  }
  g.pop()
}
export function listeningDeck(g: Stage) {
  g.push().detail(137)
  g.box(0, -0.051, -0.21, 1.481, 0.1, 1.634, wood, 0.016)
  g.box(0, 0.33, -0.74, 1.56, 1.442, 0.181, packet, 0.032)
  for (let k of [-1, 1]) {
    g.box(0.647 * k, 0.279, -0.384, 0.356, 0.571, 0.413, black, 0.02)
    for (let i = 0; i < 14; i++) g.box(0.636 * k, 0.039 + i * 0.036, -0.179, 0.251, 0.009, 0.021, gun, 0.0023)
    g.light(0.393 * k, 0.674, 0.047, k > 0 ? 0x69cbff : 0xffac6b, 0.763, [0.176, 0.231, 0.177])
  }
  g.light(-0.16, 0.318, 0.672, 0xffe4ab, 0.44, [0.114, 0.146, 0.141])
  g.pop()
  fieldRecorder(g, true)
}

export const deckParts: Record<string, (g: Mesh) => void> = {
  needle03: needle,
  volume03: knob,
  switchUp03: (g) => twist(g, true),
  switchDown03: (g) => twist(g, false),
  upper03: (g) => reel(g, -1),
  lower03: (g) => reel(g, 1)
}
for (let i = 0; i < 3; i++) {
  deckParts['source03' + i] = (g) => pianoKey(g, i, false)
  deckParts['press03' + i] = (g) => pianoKey(g, i, true)
}
export function mixMotion(
  g: Stage,
  put: (id: string, m: mat4) => void,
  opt: { macro?: { values: number[]; real: number[]; clock?: number; noMotion?: boolean } }
) {
  if (g.id !== 'listen03' || !opt.macro) return
  const m = opt.macro,
    v = m.values,
    V = m.real || v,
    t = m.clock ?? 0
  const run = V[0] >= 0 && t < 5.61
  const playing = run && !m.noMotion
  const main = playing ? smooth(0, 0.123, t) * (1 - smooth(5.541, 5.613, t)) : 1
  const tremor = playing ? 0.215 * sin(31 * t) + 0.116 * sin(74 * t + 0.511) : 0
  const balance = levels([V[0], v[1], V[2]])
  const left = V[0] < 0 ? 0 : balance.l,
    right = V[0] < 0 ? 0 : balance.r
  for (let n = 0; n < 2; n++) {
    const x = n ? xR : xL
    const level = n ? right : left
    const mark = level > 0 ? clamp(level * main + tremor, 0, 8.24) : 0
    put('needle03', pose([x, 0.133, face + 0.0271], 0, 0, 0.785 - 0.19635 * mark))
    const d = n ? 1 : -1
    put(n ? 'lower03' : 'upper03', pose([d * head, bed + 0.032, -0.048], d * 0.756 - (n ? 2.873 : 1.959) * t))
  }
  for (let i = 0; i < 3; i++) {
    const pressed = V[0] === i
    put(
      (pressed ? 'press03' : 'source03') + i,
      pose([-0.114 + (i - 1) * 0.057, 0.066, face + (pressed ? 0.011 : 0.024)], 0.0, pressed ? 0.116 : -0.192)
    )
  }
  put('volume03', pose([0.171, 0.122, face + 0.0009], 0, 0, (5 - v[1]) * 0.409))
  put(V[2] ? 'switchUp03' : 'switchDown03', pose([0.04, 0.061, face + 0.007]))
}
