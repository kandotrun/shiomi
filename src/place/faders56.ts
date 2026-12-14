import { M, lamp, type Mesh } from '../graphics/mesh.ts'
import { type Stage, ink, gun, rubber, chrome, brass, copper, ivory, coal, red, walnut, ochre, bakelite } from './stage.ts'
import { pose, half, sin, cos, PI, type mat4 } from '../core/math.ts'
import { P } from './type.ts'
import { bolt, panel } from './fittings.js'
import { channelX56, rowY56, eye56 } from '../play/faders56.ts'

// View it first from the clock room and then through Mio's eyes. The rails,
// routing lamps and click stops are the exact same parts at both scales.
const green = M(3, [0.516, 0.733, 0.756], 0.51, 0.418, 0.218)
const pitted = M(4, [0.652, 0.785, 0.779], 0.317, 0.483, 0.117)
const rails = M(2, [0.243, 0.338, 0.352], 0.417, 0.33, 0.37)
const badge = M(8, [0.796, 0.851, 0.773], 0.344, 0.381)
const dark = M(2, 0x292828, 0.186, 0.21, 0.401)
const wine = M(1, 0x94140e, 0.15, 0.281, 0.144)
const lit = M(18, 0xffb34d, 0.125, 0.283, 0.018, 1.083)
const anodised = M(2, 0x6d6758, 0.304, 0.224, 0.623)
const mint = lamp(0x8ff3d4, 2.863),
  apricot = lamp(0xff8f36, 2.447)
const lines56 = [P.first56, P.guest56, P.copy56, P.loop56]
const yMeter = 0.258

function head(g: Mesh, r = 0.005) {
  g.push(0, 0, 0, 0, half)
  g.cyl(0, 0.0016, 0, r, 0.0034, anodised, 16, 0.00079, 2)
  g.pop()
  for (let i = 0; i < 2; i++)
    g.push(0, 0, 0.003323, 0, 0, 0.272 + i * half)
      .box(0, 0, 0, r * 1.2, 0.0012, 0.00035, rubber)
      .pop()
}
function scale(g: Mesh, x: number) {
  g.push(x, yMeter, 0).detail(g.density > 100 ? 816 : 82)
  g.box(0, 0, 0.006, 0.179, 0.111, 0.014, dark, 0.008, 3)
  g.box(0, 0.003, 0.011, 0.161, 0.093, 0.008, bakelite, 0.004)
  // A crescent of stamped graduations is visible under the needle.
  g.box(0, 0.008, 0.016, 0.153, 0.078, 0.006, lit, 0.005, 3)
  const a0 = -0.93,
    n = 32
  for (let i = 0; i <= n; i++) {
    const big = i % 4 === 0
    const a = a0 + (1.86 * i) / n,
      c = i > 24 ? wine : coal
    g.push(0, -0.049, 0.01915, 0, 0, -a)
    g.box(0, big ? 0.074 : 0.0764, 0, big ? 0.00137 : 0.000776, big ? 0.0112 : 0.005, 0.00025, c)
    g.box(0, 0.07983, 0, 0.00475, i > 24 ? 0.00317 : 0.00071, 0.00018, c)
    if (big) {
      if (i === 24) g.push(0, 0.062, 0, 0, half).ring(0, 0, 0, 0.0026, 0.000637, rubber, 18, 5).pop()
      else g.box(0, 0.062, 0, 0.0035, 0.0022, 0.00024, c)
    }
    g.pop()
  }
  for (const s of [-1, 1]) {
    g.push(s * 0.081, -0.0443, 0.013).detail(38)
    head(g, 0.0033)
    g.pop()
    g.push(0.0023 * s, -0.005, 0.0194, 0, 0, 0.53 * s)
      .box(0, 0.003, 0, 0.00117, 0.0079, 0.00025, ink)
      .pop()
  }
  g.push(0.009, -0.005, 0.0194).ring(0, 0.00268, 0, 0.00259, 0.000616, ink, 18, 5, PI, PI).pop()
  g.box(0, -0.037, 0.019, 0.148, 0.009, 0.008, dark, 0.0016)
  g.pop()
}
function strip(g: Mesh, i: number) {
  const x = channelX56(i)
  g.push(x, 0, 0).detail(g.density > 100 ? 961 : 81)
  g.box(0, -0.048, -0.006, 0.1785, 0.468, 0.0118, green, 0.0059, 3)
  g.box(0, -0.038, 0.00071, 0.023, 0.282, 0.00392, rails, 0.0044)
  g.box(0, -0.039, 0.0022, 0.014, 0.269, 0.002, rubber, 0.00091)
  g.push(0, 0.0001, 0.0011, 0, 0, 0.002 * sin(i + 6))
  g.box(0, -0.241, 0, 0.136, 0.053, 0.002, ink, 0.001)
  g.print(0, -0.241, 0.0016, 0.122, 0.0512, lines56[i])
  g.pop()
  for (const s of [-1, 1]) {
    for (let k = -10; k <= 10; k++)
      g.box(
        s * 0.036,
        -0.039 + k * 0.0112,
        0.00025,
        0.011 + (k % 5 === 0 ? 0.016 : 0),
        k % 5 === 0 ? 0.0021 : 0.00086,
        0.00032,
        badge
      )
    g.push(s * 0.073, -0.258, 0.0004)
    head(g)
    g.pop()
    g.push(s * 0.073, 0.155, 0.0004)
    head(g)
    g.pop()
    g.push(s * 0.08, -0.038, 0.0085)
    g.box(0, 0, 0, 0.0037, 0.32, 0.0153, anodised, 0.0018)
    g.pop()
  }
  for (let n = 0; n < 3; n++) {
    const y = rowY56(n)
    g.box(-0.057, y, 0.00041, 0.011, 0.006, 0.0004, ivory)
    g.push(0.058, y, 0.000113, 0, half)
    g.cyl(0, 0.001, 0, 0.0119, 0.0034, ink, 32, 0.000965)
    g.cyl(0, 0.0038, 0, 0.01, 0.00274, chrome, 42, 0.00061)
    g.cyl(0, 0.0057, 0, 0.00746, 0.00254, bakelite, 32, 0.00061)
    g.pop()
  }
  g.pop()
}
export function board56(g: Mesh) {
  g.push().detail(g.density > 100 ? 544 : 66)
  g.box(0, 0.01, -0.093, 1.054, 0.761, 0.142, rails, 0.031, 3)
  for (const d of [-1, 1]) {
    g.box(0.531 * d, 0.015, -0.065, 0.041, 0.79, 0.21, walnut, 0.011, 4)
    g.box(0.51 * d, 0.015, -0.054, 0.0098, 0.764, 0.139, brass, 0.00286)
  }
  g.box(0, 0.01, -0.026, 1.009, 0.73, 0.038, pitted, 0.014, 4)
  g.box(0, 0.261, -0.006, 0.796, 0.141, 0.0115, anodised, 0.005)
  for (let i = 0; i < 4; i++) {
    scale(g, channelX56(i))
    strip(g, i)
  }
  for (let d of [-1, 1]) {
    for (let n = 0; n < 3; n++) {
      const y = rowY56(n)
      g.box(d * 0.444, y, -0.0048, 0.098, 0.049, 0.006, ink, 0.003)
      g.print(d * 0.444, y, -0.00138, 0.0938, 0.046, [P.ear56, P.none56, P.town56][n])
    }
    for (let j = -1; j <= 1; j++) bolt(g, 0.478 * d, 0.33 * j + 0.011, -0.007, 0.00837, gun, 12)
    g.push(0.448 * d, 0.248, -0.007, 0, half)
    g.cyl(0, 0.003, 0, 0.027, 0.007, brass, 48, 0.00127)
    g.cyl(0, 0.014, 0, 0.024, 0.022, bakelite, 44, 0.004, 3)
    g.pop()
    g.push(0.448 * d, 0.248, 0.017, 0, 0, 0.68 * d)
    g.box(0, 0.014, 0, 0.00267, 0.015, 0.0019, ivory)
    g.pop()
  }
  g.print(0, -0.321, -0.0064, 0.175, 0.058, P.onward56)
  for (let s of [-1, 1])
    for (let n = 0; n < 23; n++) g.box(s * (0.121 + 0.012 * n), -0.32, -0.0067, 0.0058, 0.035, 0.00034, ink, 0.00013)
  g.pop()
}
export function macro56(g: Stage) {
  g.push(0, eye56, 1).detail(93)
  g.box(0, 0, -0.272, 6, 5, 0.099, walnut, 0.022)
  for (const i of [-1, 1]) {
    panel(g, i * 0.872, -0.047, -0.199, 0.574, 1.016, 0.027, gun)
    for (let k = 0; k < 26; k++) g.box(i * 0.763, -0.331 + k * 0.025, -0.181, 0.267, 0.012, 0.009, rubber, 0.004)
    g.box(0, i * 0.464, -0.148, 1.19, 0.012, 0.067, brass, 0.004)
  }
  g.detail(915)
  board56(g)
  for (let i = 0; i < 4; i++) g.light(channelX56(i), yMeter + 0.032, 0.064, 0xffc064, 0.006, 0.067, 0.3)
  g.light(-0.467, 0.616, 0.884, 0xffddb2, 1.566, [0.546, 0.15, 0.094], 0.7)
  g.light(0.451, -0.27, 0.462, 0xb4ddfd, 0.341, [0.419, 0.136, 0.117])
  g.light(0.07, -0.396, 0.226, 0xffac6b, 0.118, 0.052)
  g.pop()
}
function lever56(g: Mesh) {
  g.push().detail(211)
  g.box(0, 0, 0, 0.0168, 0.016, 0.04, coal, 0.00264)
  g.box(0, 0, 0.014, 0.098, 0.0457, 0.025, bakelite, 0.0053, 4)
  g.box(0, 0, 0.025, 0.097, 0.0417, 0.016, badge, 0.00455, 4)
  g.box(0, 0, 0.0332, 0.087, 0.00237, 0.0013, wine, 0.00063)
  for (let j = 0; j < 3; j++)
    for (const s of [-1, 1]) g.box(0, s * (0.0065 + j * 0.0037), 0.0336, 0.0814, 0.00124, 0.00198, ivory, 0.00048)
  g.pop()
}
function arm56(g: Mesh) {
  g.push().detail(140)
  g.box(0, 0.043, 0, 0.00146, 0.072, 0.00176, wine, 0.00054)
  g.box(0, 0.024, 0, 0.0031, 0.048, 0.00223, dark, 0.00062)
  g.pop()
}
function lamps(g: Mesh, v: number) {
  g.ball(0, 0, 0, 0.00782, 0.00782, 0.00364, [mint, lamp(0xfce6bd, 0.512), apricot][v], 26, 10)
}
export const consoleParts56 = {
  lever56,
  arm56,
  cyan56: (g: Mesh) => lamps(g, 0),
  off56: (g: Mesh) => lamps(g, 1),
  amber56: (g: Mesh) => lamps(g, 2)
}
type Put = (name: string, m: mat4) => void
export function panelMotion56(g: Stage, put: Put, opt: { time: number; macro?: { values: number[]; real?: number[] } }) {
  if (g.id !== 'liveDesk' || !opt.macro) return
  const { values: v, real = v } = opt.macro
  for (let i = 0; i < 4; i++) {
    const x = channelX56(i),
      at = real[i],
      t = opt.time + i * 0.542
    put('lever56', pose([x, eye56 + rowY56(v[i]), 1.016]))
    put(['cyan56', 'off56', 'amber56'][at], pose([x + 0.058, eye56 + rowY56(at), 1.007]))
    const active = (i === 2 || i === 3) && at !== 1
    const flutter = active ? 0.673 + 0.306 * sin(t * 3.19) * cos(t * 7.537) + 0.076 * sin(t * 31.1) : 0.026
    put('arm56', pose([x, eye56 + yMeter - 0.0482, 1.0219], 0, 0, 0.928 - flutter))
  }
}
