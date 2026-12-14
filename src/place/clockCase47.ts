// A seaside shop in a clock case. The marionette, brass regulator and wire
// use a common coordinate system, from crank teeth to the felt boot soles.
import { type Mesh, type Material, M, decal, lamp, tint } from '../graphics/mesh.ts'
import { type V3, mat4, mat, pose, PI, TAU, half, sin, cos, rand, pt } from '../core/math.ts'
import {
  type Stage,
  cream,
  brass,
  ivory,
  walnut,
  rubber,
  bark,
  zinc,
  ink,
  red,
  chrome,
  copper,
  bakelite,
  gun
} from './stage.ts'
import { panel, bolt } from './fittings.js'
import { girl, linkPart } from '../cinema/puppets.js'
import { cabinetOrigin, cabYaw, stageFloor, clockwork47, type ClapResult } from '../play/clap47.ts'
import { P } from './type.ts'
const teal = M(2, [0.276, 0.748, 0.692], 0.693, 0.319, 0.267)
const lacquer = M(8, 0x813028, 0.533, 0.293, 0.196)
const gilded = M(3, [1.861, 1.199, 0.478], 0.636, 0.21, 0.24)
const night = M(8, 0x174352, 0.414, 0.286, 0.133)
const rayon = M(8, 0xeba342, 0.347, 0.28, 0.217)
const eaves = M(3, [0.307, 0.382, 0.462], 0.967, 0.32, 0.41)
const sand = M(1, 0xbd9357, 0.445, 0.407)
const silk = M(8, 0xc54634, 0.561, 0.381)
const food = lamp(0xffbc51, 1.547)
const cloud = lamp(0xfee3a1, 1.175)
function spire(g: Mesh) {
  g.push(0.734, stageFloor - 0.015, -0.171)
  g.cyl(0, 0.028, 0, 0.134, 0.066, brass, 40, 0.011)
  for (let j = 0; j < 6; j++) {
    const y = 0.057 + j * 0.074,
      r = 0.103 - j * 0.0063
    g.lathe(
      0,
      y,
      0,
      [
        [r, 0],
        [r - 0.0063, 0.0742]
      ],
      j % 2 ? silk : cream,
      36
    )
    if (j % 2 === 0) {
      g.box(0, y + 0.022, r, 0.032, 0.053, 0.008, ink, 0.003)
      g.box(0, y + 0.026, r + 0.004, 0.024, 0.037, 0.005, food, 0.002)
    }
  }
  g.cyl(0, 0.505, 0, 0.125, 0.023, gilded, 43, 0.004)
  g.cyl(0, 0.553, 0, 0.066, 0.089, cloud, 28)
  g.cyl(0, 0.61, 0, 0.086, 0.033, teal, 34, 0.003)
  g.lathe(
    0,
    0.623,
    0,
    [
      [0.1, 0],
      [0.072, 0.015],
      [0.038, 0.055],
      [0.01, 0.068]
    ],
    brass,
    34
  )
  g.cyl(0, 0.712, 0, 0.009, 0.069, gilded, 19)
  g.ball(0, 0.754, 0, 0.018, 0.018, 0.018, silk, 21)
  for (let j = 0; j < 12; j++) {
    g.push(0, 0, 0, (TAU * j) / 12)
    g.cyl(0, 0.551, 0.112, 0.0038, 0.073, brass, 11)
    if (!(j % 2)) g.box(0, 0.553, 0.066, 0.005, 0.109, 0.006, eaves)
    g.pop()
  }
  g.ring(0, 0.584, 0, 0.112, 0.0045, brass, 36, 9)
  g.pop()
}
function storefront(g: Mesh) {
  g.push(-0.574, stageFloor - 0.008, -0.193)
  g.box(0, 0.238, 0, 0.746, 0.481, 0.155, bark, 0.023)
  g.box(0, 0.212, 0.082, 0.633, 0.403, 0.052, ink, 0.011)
  g.box(0, 0.202, 0.116, 0.605, 0.367, 0.019, night, 0.011)
  for (let k of [-1, 1]) {
    g.box(k * 0.329, 0.224, 0.126, 0.042, 0.45, 0.126, walnut, 0.004)
    g.box(k * 0.297, 0.224, 0.134, 0.017, 0.451, 0.044, gilded, 0.0017)
    for (let j = 0; j < 3; j++) {
      let x = k * (0.158 + j * 0.047)
      g.box(x, 0.242, 0.165, 0.042, 0.224, 0.011, food, 0.002)
      for (let i = 0; i < 3; i++) g.box(x, 0.17 + i * 0.063, 0.174, 0.046, 0.005, 0.009, bark)
      g.box(x, 0.102, 0.179, 0.039, 0.054, 0.01, j % 2 ? teal : night)
    }
  }
  for (let i = 0; i < 5; i++) {
    let x = (i - 2) * 0.0492
    g.box(x, 0.089, 0.136, 0.047, 0.146, 0.013, bark, 0.002)
    g.box(x, 0.248, 0.137, 0.046, 0.184, 0.008, ink)
    for (let y of [0.104, 0.059]) g.box(x, y, 0.15, 0.048, 0.006, 0.006, brass)
  }
  g.box(0, 0.411, 0.122, 0.665, 0.093, 0.069, sand, 0.006)
  for (let i = -6; i <= 6; i++) {
    g.push(i * 0.0545, 0.451, 0.181, 0, 0.226)
    const m = i % 2 === 0 ? silk : ivory
    g.box(0, 0, 0, 0.0539, 0.017, 0.198, m, 0.0054)
    g.push(0, -0.031, 0.093, 0.043)
    g.box(0, 0, 0, 0.0536, 0.062, 0.013, m, 0.004)
    g.ball(0, -0.027, 0, 0.027, 0.014, 0.006, m, 15, 6)
    g.pop()
    g.pop()
  }
  for (let k = 0; k < 4; k++) {
    const y = 0.547 + 0.031 * k
    g.box(0, y, 0.053, 0.846 - k * 0.024, 0.019, 0.361 - k * 0.068, eaves, 0.005)
  }
  for (let i = -11; i <= 11; i++) g.rod([i * 0.034, 0.571, 0.223], [i * 0.034, 0.656, 0.054], 0.0087, eaves, 9)
  g.box(0, 0.595, 0.224, 0.514, 0.181, 0.027, gilded, 0.008)
  g.print(0, 0.596, 0.239, 0.484, 0.148, P.store47, undefined, undefined, 0.486)
  const r = rand(6007)
  for (let i = 0; i < 14; i++) {
    let x = r(-0.292, 0.292),
      y = r(0.016, 0.038)
    g.box(x, y, 0.229, 0.03, y * 1.9, 0.033, i % 4 === 0 ? teal : i % 4 === 1 ? silk : i % 4 === 2 ? gilded : cream, 0.003)
  }
  g.pop()
}

function camWheel(g: Mesh) {
  g.cyl(0, 0.011, 0, 0.081, 0.028, brass, 46, 0.0054)
  g.cyl(0, 0.027, 0, 0.071, 0.014, ink, 42, 0.004)
  g.ring(0, 0.036, 0, 0.075, 0.0081, gilded, 49, 11)
  for (let j = 0; j < 24; j++) {
    g.push(0, 0, 0, (j * TAU) / 24)
    g.box(0, 0.014, 0.085, 0.014, 0.024, 0.021, brass, 0.002)
    if (j % 4 === 0) g.box(0, 0.034, 0.038, 0.012, 0.008, 0.066, gilded, 0.0011)
    g.pop()
  }
  g.cyl(0, 0.051, 0, 0.026, 0.045, copper, 27, 0.003)
  g.cyl(0, 0.074, 0, 0.017, 0.01, chrome, 8)
  g.box(0, 0.079, 0, 0.02, 0.002, 0.003, ink)
}
function ratchet(g: Mesh) {
  g.box(0, 0, 0, 0.171, 0.052, 0.053, gilded, 0.006)
  for (let s of [-1, 1]) g.cyl(s * 0.069, 0.022, 0, 0.023, 0.054, zinc, 29, 0.003)
  g.cyl(0, 0.054, 0, 0.013, 0.119, brass, 21, 0.002)
  g.cyl(0, 0.117, 0, 0.038, 0.018, silk, 29, 0.003)
  g.ring(0, 0.014, 0, 0.092, 0.009, rubber, 39, 8)
}
function gate47(g: Mesh) {
  g.box(0.141, 0.216, 0, 0.281, 0.431, 0.024, teal, 0.008)
  g.box(0.141, 0.243, 0.013, 0.226, 0.308, 0.007, night, 0.004)
  for (let i = 0; i < 4; i++) {
    g.box(0.064 + 0.051 * i, 0.243, 0.019, 0.043, 0.293, 0.008, eaves, 0.002)
    g.box(0.062 + 0.051 * i, 0.243, 0.024, 0.003, 0.289, 0.003, gilded)
  }
  g.push(0.136, 0.232, 0.028, 0, half)
  g.cyl(0, 0, 0, 0.091, 0.015, brass, 46, 0.006)
  g.disc(0, 0.0089, 0, 0.083, decal(P.aim47, 0.41, 0.281), 49, 1, true)
  g.pop()
  g.ball(0.248, 0.146, 0.031, 0.018, 0.019, 0.02, gilded, 21)
  g.box(0.248, 0.146, 0.016, 0.037, 0.111, 0.016, copper, 0.006)
}
function hammer(g: Mesh) {
  g.cyl(0, 0, 0, 0.051, 0.024, gilded, 29, 0.005)
  g.cyl(0, -0.075, 0, 0.006, 0.149, chrome, 9)
  g.ball(0, -0.155, 0, 0.021, 0.028, 0.021, copper, 23)
}
function wave47(g: Mesh) {
  for (let i = -9; i <= 9; i++) {
    const t = i % 3
    g.ball(i * 0.124, 0.006 * sin(i * 1.34), 0, 0.098, 0.036 + 0.006 * t, 0.008, teal, 21, 11)
    g.ball(i * 0.124 - 0.031, 0.013 + 0.006 * sin(i * 1.34), 0.004, 0.062, 0.027, 0.007, ivory, 21, 11)
    g.ball(i * 0.124 - 0.046, 0.006 * sin(i * 1.34), 0.009, 0.066, 0.031, 0.007, night, 21, 11)
  }
}
export const mechanismParts47 = {
  camWheel47: camWheel,
  gate47,
  ratchet47: ratchet,
  wave47,
  hammer47: hammer,
  blink47: (g: Mesh) => g.ball(0, 0, 0, 0.028, 0.026, 0.029, lamp(0xff591b, 4.761), 28, 14)
}
const top = 2.074
export function cabinet47(g: Stage) {
  g.push(...cabinetOrigin, cabYaw)
  g.block(0, 0.04, 2.449, 0.971, 2.518)
  g.item('box47', 0, 1.381, 0.466, 0.506, 2.959)
  g.inspect('box47', g.at(0, 1.375, 2.13), [1.231, 1.441, 1.729])
  g.pin('window47', 0.003, 1.437, 0.193)
  g.pin('shutter47', 0.808, 1.407, 0.023)
  g.pin('star47', -0.432, 1.392, 0.263)
  g.pin('dial47', 0, 0.841, 0.522)
  g.pin('clap47', 0.344, 1.067, 0.492)
  if (g.layoutOnly) {
    g.pop()
    return
  }
  g.detail(12)
  for (let s of [-1, 1]) {
    for (let d of [-1, 1]) {
      const x = s * 1.047,
        z = 0.307 * d
      g.cyl(x, 0.036, z, 0.114, 0.072, rubber, 29, 0.007)
      g.cyl(x, 0.092, z, 0.087, 0.091, copper, 27, 0.004)
      g.lathe(
        x,
        0.084,
        z,
        [
          [0.083, 0],
          [0.067, 0.061],
          [0.038, 0.137],
          [0.056, 0.393],
          [0.081, 0.488]
        ],
        walnut,
        31
      )
      for (let y of [0.184, 0.241, 0.492]) g.ring(x, y, z, 0.055, 0.0097, gilded, 31, 8)
    }
    g.beam([s * 1.047, 0.334, -0.308], [s * 1.047, 0.348, 0.301], 0.047, 0.036, bark, 0.006)
  }
  g.box(0, 0.518, 0, 2.409, 0.138, 0.904, teal, 0.041)
  g.box(0, 0.789, 0, 2.355, 0.449, 0.841, lacquer, 0.037)
  for (let y of [0.599, 0.994, 2.083, 2.134]) {
    g.box(0, y, 0, 2.439, 0.048, 0.899, y === 0.599 || y === 2.134 ? brass : walnut, 0.019)
  }
  panel(g, 0, 0.817, 0.422, 1.159, 0.311, 0.044, night, 0.024)
  g.print(0, 0.817, 0.445, 0.991, 0.233, P.chime47, undefined, undefined, 0.344)
  for (let d of [-1, 1]) {
    const x = d * 0.899
    panel(g, x, 0.8, 0.437, 0.489, 0.321, 0.039, bark, 0.015)
    g.print(x + 0.038 * d, 0.71, 0.459, 0.148, 0.066, d < 0 ? P.wind47 : P.white47, undefined, undefined, 0.31)
    for (let k = 0; k < 5; k++) {
      const w = 0.167 - 0.019 * k
      g.box(x - d * 0.109, 0.728 + 0.031 * k, 0.462, w, 0.016, 0.011, ink, 0.004)
      g.box(x - d * 0.109, 0.724 + 0.031 * k, 0.467, w, 0.0034, 0.003, brass)
    }
    g.push(x + 0.079 * d, 0.848, 0.465, 0, half)
    g.cyl(0, 0.008, 0, 0.083, 0.018, gilded, 40, 0.006)
    g.cyl(0, 0.019, 0, 0.072, 0.016, rubber, 36, 0.004)
    if (d > 0) {
      g.cyl(0, 0.026, 0, 0.056, 0.034, silk, 36, 0.005)
      g.cyl(0, 0.045, 0, 0.038, 0.009, lacquer, 37, 0.003)
      g.ring(0, 0.039, 0, 0.056, 0.0043, chrome, 36, 8)
    } else {
      g.cyl(0, 0.036, 0, 0.028, 0.062, chrome, 24, 0.0034)
      g.box(0, 0.081, 0, 0.147, 0.029, 0.024, gilded, 0.006)
      for (let r of [-1, 1]) g.ring(0.061 * r, 0.088, 0, 0.041, 0.009, gilded, 32, 8)
    }
    g.pop()
  }
  // Curtain and the painted flats are behind the free-moving scenery.
  g.box(0, 1.548, -0.389, 2.34, 1.073, 0.081, ink, 0.014)
  g.print(-0.585, 1.547, -0.345, 1.17, 0.981, P.bayDrop0, undefined, undefined, 0.432)
  g.print(0.585, 1.547, -0.345, 1.17, 0.981, P.bayDrop1, undefined, undefined, 0.432)
  g.box(0, 1.052, 0, 2.342, 0.148, 0.947, bark, 0.027)
  for (let j = 0; j < 13; j++)
    g.box((j - 6) * 0.171, stageFloor - 0.011, 0.029, 0.168, 0.022, 0.821, tint(walnut, 0xbd9357, (j % 7) * 0.067), 0.002)
  for (let s of [-1, 1]) {
    g.box(1.173 * s, 1.571, 0.002, 0.087, 1.111, 0.876, teal, 0.019)
    g.box(1.147 * s, 1.541, 0.437, 0.143, 1.119, 0.077, lacquer, 0.023)
    for (let i = 0; i < 3; i++)
      g.cyl(s * (1.098 + 0.041 * i), 1.548, 0.479, 0.021, 1.089, i === 1 ? teal : gilded, 18, 0.003)
    for (let y of [1.142, 1.244, 1.86, 1.988]) {
      g.box(s * 1.141, y, 0.436, 0.181, 0.038, 0.132, brass, 0.009)
      g.ball(s * 1.141, y, 0.506, 0.017, 0.016, 0.017, gilded, 17)
    }
    for (let i = 0; i < 5; i++) {
      g.cyl(
        s * (1.119 - i * 0.035),
        1.584 + 0.031 * i,
        0.317 + 0.037 * cos(3 * i),
        0.047,
        0.928 - 0.061 * i,
        i % 2 ? silk : lacquer,
        19
      )
      g.ball(s * (1.119 - i * 0.035), 1.123 + 0.061 * i, 0.317 + 0.037 * cos(3 * i), 0.047, 0.043, 0.047, gilded, 15)
    }
  }
  spire(g)
  storefront(g)
  // The threshold. The red string spools through a slit behind the door.
  g.box(0.833, 1.384, 0.007, 0.334, 0.521, 0.052, ink, 0.007)
  for (let s of [-1, 1]) g.box(0.838 + 0.156 * s, 1.391, 0.041, 0.029, 0.534, 0.082, copper, 0.004)
  g.box(0.834, 1.655, 0.037, 0.387, 0.052, 0.211, night, 0.012)
  for (let i = 0; i < 4; i++)
    g.box(0.831, 1.643 + 0.029 * i, 0.051, 0.441 - i * 0.083, 0.031, 0.229 - i * 0.03, bark, 0.008)
  g.cyl(0.831, 1.769, 0.041, 0.014, 0.083, gilded, 14)
  g.ball(0.831, 1.821, 0.041, 0.029, 0.033, 0.029, food, 19)
  for (let j = -5; j <= 5; j++) g.ball(j * 0.18, 1.95, 0.362, 0.109, 0.063, 0.032, j % 2 === 0 ? silk : rayon, 26, 9)
  g.box(0, 2.008, 0.011, 2.401, 0.119, 0.892, lacquer, 0.019)
  g.box(0, 1.974, 0.45, 2.399, 0.051, 0.041, gilded, 0.013)
  g.rod([-0.756, 1.956, 0.169], [0.761, 1.956, 0.169], 0.013, zinc, 12)
  for (let j = -11; j <= 11; j++) {
    const x = j * 0.098
    g.ball(x, 2.037, 0.459, 0.011, 0.009, 0.009, copper, 11)
    g.ball(x, 2.037, 0.467, 0.0069, 0.0069, 0.0061, j % 3 === 0 ? food : cloud, 9)
  }
  g.print(0, 2.014, 0.461, 0.322, 0.108, P.manual47, undefined, undefined, 0.194)
  g.box(0, top, 0.007, 2.465, 0.087, 0.959, night, 0.03)
  for (const x of [-0.781, 0.715]) {
    g.light(x, 1.814, 0.283, x < 0 ? 0xffce76 : 0xffac67, 0.118, [0.113, 0.189, 0.157])
    g.cyl(x, 1.904, 0.162, 0.033, 0.064, brass, 17, 0.005)
    g.ball(x, 1.859, 0.162, 0.029, 0.037, 0.029, food, 16)
    g.glow(x, 1.853, 0.165, 0xffac35, 0.278, 0.064)
  }
  g.light(0.021, 1.883, 0.397, 0xffe5b3, 0.269, [0.417, 0.073, 0.076])
  g.light(-0.438, 0.919, 0.916, 0xffb266, 0.159, [0.304, 0.193, 0.223])
  g.light(0.731, 1.228, 0.339, 0x42a8d0, 0.066, [0.137, 0.132, 0.091])
  g.ball(0.344, 1.068, 0.462, 0.032, 0.031, 0.023, lacquer, 24)
  g.push(0.344, 1.068, 0.46, 0, half)
  g.ring(0, 0.011, 0, 0.035, 0.006, brass, 25, 9)
  g.pop()
  g.pop()
}

type Put = (mesh: string, m: mat4, extra?: { occluder: number[] }) => void
// Exact support plane for the two ellipsoids making up the sole and toe.
export function sole47(m: mat4) {
  const y = (cy: number, ry: number) => pt(m, 0, cy, 0.009)[1] - Math.hypot(m[1] * 0.023, m[5] * ry, m[9] * 0.039)
  return Math.min(y(-0.095, 0.008), y(-0.085, 0.019))
}
type Board47 = { clock47?: { at: number; after: number; red?: boolean; result?: ClapResult }; time?: number }
export function carousel47(g: Stage, put: Put, opt: Board47) {
  if (g.id !== 'choir') return
  const u = opt.clock47
  const k = clockwork47(u?.at ?? 0, u?.after ?? -1, u?.result)
  const root = pose(cabinetOrigin, cabYaw)
  const local: Put = (name, m, ex) => put(name, mat4.multiply(mat(), root, m), ex)
  const parts: [string, mat4][] = []
  const palms: V3[] = []
  // Seat the nearer sole on the planks and keep the strings fixed to the wrists.
  const head = girl(
    (name: string, m: mat4) => {
      parts.push([name, m])
    },
    {
      p: [k.x, k.foot, 0.219],
      lines: false,
      yaw: k.yaw,
      nod: k.chin,
      turn: 0.398 * k.tug - 0.169 * k.turn - 0.761 * k.home + k.orient,
      step: k.pace,
      walk: k.walking,
      lifted: k.palm,
      wave: k.wave,
      tilt: 0.109 * k.wave - 0.047 * k.tug,
      roll: 0.054 * k.tug - 0.016 * k.wave
    }
  )
  const dy = stageFloor + k.hop - Math.min(...parts.filter(([id]) => id === 'boot').map(([, m]) => sole47(m)))
  for (const [name, m] of parts) {
    m[13] += dy
    if (name === 'wrist') palms.push(pt(m, 0, -0.044, 0.009))
    const sphere =
      name === 'boot'
        ? [0, -0.081, 0.007, 0.0264]
        : name === 'kidDress'
          ? [0, 0.048, 0.003, 0.092]
          : name === 'kidFace'
            ? [0, 0.034, 0.007, 0.082]
            : undefined
    local(name, m, sphere ? { occluder: sphere } : undefined)
  }
  const ringY = 1.947
  linkPart(local, 'onString', pt(head, 0, 0.092, -0.023), [k.x + 0.015, ringY, 0.176], 0.873)
  if (palms.length === 2) {
    linkPart(local, 'onString', palms[0], [k.x - 0.183, ringY, 0.222], 0.881)
    let last = palms[1]
    for (let i = 1; i <= 9; i++) {
      const s = i / 9
      const p: V3 = [
        palms[1][0] + (k.pulley - palms[1][0]) * s,
        palms[1][1] + (ringY - palms[1][1]) * s - 0.807 * s * (1 - s) * k.loose,
        palms[1][2] + (0.142 - palms[1][2]) * s + 0.051 * sin(s * PI) * k.loose
      ]
      linkPart(local, 'thickString', last, p, 0.817)
      last = p
    }
  }
  const hinge = 1.553 * k.gate
  local('gate47', pose([0.972 - 0.281 * cos(hinge), 1.131, 0.094 + 0.281 * sin(hinge)], hinge))
  local('wave47', pose([sin(k.coil * 2.13) * 0.029, 1.096 + cos(k.coil * 3.12) * 0.0074, 0.488], 0, 0, 0, 0.897))
  local('camWheel47', pose([-0.819, 0.842, 0.483], 0, half, k.coil, 0.685))
  local('camWheel47', pose([0.819, 0.842, 0.483], 0, half, -k.coil, 0.685))
  local('ratchet47', pose([k.pulley, 1.915, 0.134], 0, half, k.coil, 0.561))
  local('hammer47', pose([0.036, 1.959, 0.086], 0, 0, k.bell))
  const pin = u?.red && u?.after < 0 ? 1 : k.blink
  if (pin > 0.05) local('blink47', pose([0.344, 1.069, 0.478], 0, 0, 0, pin))
}
