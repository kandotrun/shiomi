// The editor makes a paper record of an optical soundtrack. Each light strip
// has seven frames. Below it the perforations shuttle behind two rollers.
import { type Stage, ink, brass, rubber, chrome, gun, ivory, red } from './stage.ts'
import { type Mesh, M, lamp, tint } from '../graphics/mesh.ts'
import { PI, TAU, half, cos, sin, type mat4, pose, rand, clamp } from '../core/math.ts'
import { bolt } from './fittings.js'
import { ink572, track572, matching572 } from '../play/footsteps.ts'
import { P } from './type.ts'
export const headEye = 1.14,
  headDepth = 0.927,
  headSpan = 0.868
const shell = M(2, 0x1b564c, 0.43, 0.36, 0.263)
const bakelite = M(1, 0x3b241b, 0.71, 0.364, 0.487)
const border = M(2, 0x986e3b, 0.215, 0.413, 0.712)
const paper = M(0, 0xffe8ad, 0.432, 0.561, 0.057, 0.829)
const warm = lamp(0xffb451, 1.867),
  rose = lamp(0xef5b29, 1.563)
const signal = M(0, 0x27170e, 0.618, 0.547, 0.068)
const cherry = M(1, 0x9c251c, 0.244, 0.265, 0.283)
const ember = M(0, 0xcb411e, 0.638, 0.31, 0.221, 0.374)
const space = 0.068
const chan = 0.0505
const band = 0.0276
const headX = (n: number) => space * (n - 3)
function printedSound(g: Mesh, index: number, film = false) {
  const strikes = track572(index, film)
  g.box(0, 0, -0.0022, space + 0.000043, 0.0907, 0.004, paper)
  for (const f of [-1, 1]) {
    g.box(0, f * 0.0431, 0.00004, space, 0.0044, 0.0008, signal)
    for (let i = 0; i < 4; i++) g.box((i - 1.5) * 0.017, 0.0371 * f, 0.00042, 0.008, 0.006, 0.00061, ink, 0.0002)
  }
  g.box(-0.03384, 0, 0.0008, 0.000389, 0.066, 0.00066, signal)
  g.box(0, 0, 0.00074, 0.0679, 0.001, 0.00051, signal)
  // Variable-area track. Narrow dark sections are the attacks. The coarse shape is
  // readable through the ruby pointer and the fine line is anti-aliased by MSAA.
  const rng = rand(224 + index)
  const edges: number[] = []
  for (let i = 0; i <= 115; i++) {
    const t = (i * 0.441) / 115
    const noise = 0.921 * (0.721 + 0.279 * Math.cos(i * 2.316)) + rng(0.0, 0.188)
    edges.push(Math.min(0.031, 0.0011 + 0.0308 * ink572(t, strikes) * noise))
  }
  g.grid(115, 1, 0.067, 0.062, signal, (u, v) => {
    const a = edges[Math.round(u * 115)]
    return [(u - 0.5) * 0.0678, a * (2 * v - 1), 0.00132, 0, 0, 1, u, v]
  })
}
function can(g: Mesh, small = false) {
  g.push(0, 0, 0, 0, half)
  g.cyl(0, 0.009, 0, 0.052, 0.017, rubber, 60, 0.0023)
  for (const r of [0.019, 0.024, 0.041, 0.046, 0.048]) g.ring(0, 0.018, 0, r, 0.0012, gun, 58)
  g.cyl(0, 0.023, 0, 0.017, 0.018, brass, 48, 0.0021)
  g.cyl(0, 0.032, 0, 0.009, 0.007, bakelite, 40)
  for (let j = 0; j < 36; j++) {
    const a = (j * TAU) / 36
    g.push(0, 0, 0, a)
    g.box(0, 0.0183, 0.044, 0.0014, 0.0017, j % 6 === 0 ? 0.01 : 0.0043, ivory)
    g.pop()
  }
  if (!small) g.cyl(0.029, 0.034, 0, 0.007, 0.032, chrome, 21)
  g.cyl(0.029, 0.052, 0, 0.0086, 0.0184, bakelite, 24, 0.0036)
  g.pop()
}
function pointer(g: Mesh) {
  for (let f of [-1, 1]) {
    g.box(f * 0.033, 0, 0.041, 0.0029, 0.201, 0.0034, cherry, 0.00073)
    g.box(f * 0.0318, 0, 0.042, 0.00061, 0.198, 0.0021, ember)
    g.box(0, f * 0.099, 0.041, 0.0684, 0.004, 0.0042, ember, 0.0011)
    g.box(0, f * 0.115, 0.028, 0.036, 0.013, 0.013, cherry, 0.003)
    g.box(0, f * 0.107, 0.035, 0.0042, 0.017, 0.013, brass, 0.0006)
    g.box(0, f * 0.119, 0.041, 0.0034, 0.022, 0.0027, rose, 0.00071)
    g.box(0, f * 0.114, 0.0181, 0.049, 0.015, 0.0121, border, 0.003)
    for (let s of [-1, 1]) bolt(g, 0.0122 * s, 0.115 * f, 0.034, 0.00272, brass, 16)
  }
}
function meter(g: Mesh, x: number, col: number) {
  g.push(x, 0.204, 0.007)
  g.box(0, 0, 0, 0.158, 0.093, 0.024, bakelite, 0.012)
  g.box(0, 0, 0.012, 0.151, 0.085, 0.009, gun, 0.008)
  g.box(0, 0, 0.016, 0.145, 0.079, 0.005, paper, 0.005)
  for (let j = 0; j < 31; j++) {
    const thick = j % 5 === 0
    g.push(0, -0.051, 0.0192, 0, 0, -(j - 15) * 0.059)
    g.box(0, 0.074, 0, 0.0012, thick ? 0.012 : 0.006, 0.001, j > 23 ? red : ink)
    g.pop()
  }
  g.box(0.0, -0.036, 0.023, 0.147, 0.012, 0.007, bakelite, 0.003)
  g.print(0, -0.022, 0.021, 0.051, 0.0186, col)
  g.pop()
}
function pointerArm(g: Mesh) {
  g.box(0, 0.039, 0, 0.00121, 0.073, 0.0022, red, 0.00045)
  g.cyl(0, 0, 0, 0.0026, 0.005, brass, 16)
}
export function reader572(g: Stage) {
  g.push(0, headEye, 1).detail(34)
  g.box(0, 0, -0.187, 2.411, 2.16, 0.173, bakelite, 0.026)
  g.box(0, 0, -0.067, 0.837, 0.649, 0.124, ink, 0.034)
  g.box(0, 0, -0.025, 0.819, 0.635, 0.047, shell, 0.019)
  g.box(0, 0, -0.003, 0.804, 0.598, 0.014, border, 0.006)
  g.box(0, 0, 0.003, 0.799, 0.593, 0.009, shell, 0.004)
  g.box(0, 0, 0.009, 0.597, 0.301, 0.016, gun, 0.011)
  g.box(0, 0, 0.016, 0.592, 0.291, 0.007, border, 0.006)
  g.box(0, 0, 0.018, 0.587, 0.286, 0.009, bakelite, 0.004)
  g.box(0, 0, 0.023, 0.558, 0.205, 0.005, rubber, 0.0023)
  g.print(0, 0.136, 0.0232, 0.476, 0.025, P.number572)
  g.print(0, 0.207, 0.01, 0.197, 0.04088, P.edit572)
  g.print(0, -0.216, 0.01, 0.123, 0.03617, P.pin572)
  g.print(0, -0.164, 0.009, 0.08, 0.02926, P.rehearse572)
  meter(g, -0.206, P.broadcast572)
  meter(g, 0.206, P.rehearse572)
  for (let i = 0; i < 7; i++) {
    g.push(headX(i), chan, band)
    printedSound(g, i, true)
    g.pop()
  }
  for (const f of [-1, 1]) {
    g.box(0.365 * f, 0, 0.014, 0.009, 0.419, 0.017, gun, 0.004)
    g.box(0.362 * f, 0, 0.011, 0.013, 0.431, 0.006, border, 0.003)
    g.box(0.34 * f, 0.005, 0.021, 0.033, 0.472, 0.033, bakelite, 0.009)
    for (let i = 0; i < 11; i++) {
      g.box(0.34 * f, (i - 5) * 0.034, 0.039, 0.023, 0.012, 0.006, rubber, 0.0023)
      g.box(0.34 * f, (i - 5) * 0.034 - 0.005, 0.042, 0.023, 0.0017, 0.002, brass)
    }
    for (let k of [-1, 1]) {
      bolt(g, 0.341 * f, 0.217 * k, 0.038, 0.0067, brass, 21)
      bolt(g, 0.371 * f, 0.262 * k, 0.011, 0.0096, chrome, 33)
      bolt(g, 0.279 * f, 0.132 * k, 0.022, 0.0055, brass, 28)
      g.rod([-0.25, 0.113 * k, 0.028], [0.25, 0.113 * k, 0.028], 0.0032, chrome, 20)
      g.rod([0.38 * f, 0.163 * k, 0.009], [0.38 * f, 0.163 * k, 0.076], 0.0112, chrome, 22)
      g.ring(0.38 * f, 0.163 * k, 0.041, 0.01, 0.0021, border, 24)
    }
    g.rod([0.38 * f, -0.163, 0.076], [0.38 * f, 0.163, 0.076], 0.0113, chrome, 25)
    g.rod([0.38 * f, -0.11, 0.076], [0.38 * f, 0.11, 0.076], 0.0141, gun, 29)
    g.cyl(0.259 * f, 0, 0.031, 0.018, 0.206, ink, 44)
    for (let i = -1; i <= 1; i++) g.ring(0.259 * f, i * 0.101, 0.031, 0.0183, 0.0015, brass, 37)
    g.box(0.277 * f, 0, 0.034, 0.054, 0.209, 0.031, shell, 0.0051)
    for (let i of [-1, 1]) bolt(g, 0.29 * f, i * 0.089, 0.049, 0.0047, chrome, 19)
    g.box(0.254 * f, 0.139, 0.034, 0.019, 0.009, 0.007, red, 0.002)
    g.box(0.197 * f, -0.218, 0.009, 0.155, 0.123, 0.008, border, 0.0062)
    g.box(0.197 * f, -0.218, 0.015, 0.149, 0.118, 0.006, ink, 0.004)
    g.print(f * 0.133, -0.167, 0.018, 0.03, 0.011, f < 0 ? P.broadcast572 : P.rehearse572)
  }
  const r = rand(47082)
  for (let i = 0; i < 199; i++) {
    const x = r(-0.362, 0.362),
      y = r(-0.288, 0.288)
    if (Math.abs(x) < 0.306 && Math.abs(y) < 0.26) continue
    g.ball(x, y, 0.008, r(0.0006, 0.0063), r(0.0005, 0.003), 0.00073, tint(shell, 0x703428, r(0.18, 0.71)), 10, 5)
  }
  g.light(-0.291, 0.261, 0.266, 0xffcc83, 0.562, [0.198, 0.176, 0.218])
  g.light(0.166, -0.139, 0.294, 0x8fc7da, 0.526, 0.219)
  g.light(0.018, 0.042, 0.498, 0xffe8b4, 0.177, 0.146)
  g.pop()
}
export const analysisParts = {
  register572: pointer,
  needle572: pointerArm,
  knob572: can,
  ...Object.fromEntries(Array.from({ length: 7 }, (_, j) => ['track572_' + j, (g: Mesh) => printedSound(g, j, false)]))
}
type Output = (id: string, m: mat4) => void
export function analysisMotion(
  g: Stage,
  put: Output,
  opt: { macro?: { values: number[]; age?: number; real?: number[] } }
) {
  if (g.id !== 'reader572' || !opt.macro) return
  const { values, age = 20, real = values } = opt.macro
  const [pos, n] = values
  const here = real[0],
    match = matching572(here, real[1])
  const center = Math.round(n)
  for (let i = -1; i <= 7; i++) {
    const j = matching572(i, center)
    const m = i + n - center
    const x = headX(m)
    if (Math.abs(x) > 0.286) continue
    put('track572_' + j, pose([x, headEye - chan, 1 + band]))
  }
  put('register572', pose([headX(pos), headEye, 1]))
  for (let i of [-1, 1]) {
    const upper = i === -1
    const t = age - (upper ? 0.061 : 0.744)
    const v = ink572(t, track572(upper ? here : match, upper))
    const rebound = t < 0 ? 0 : 0.871 * ink572(t - 0.042, track572(upper ? here : match, upper))
    const w = clamp(0.761 * v + 0.539 * rebound, 0, 1)
    put('needle572', pose([i * 0.206, headEye + 0.153, 1.03], 0, 0, 0.852 - w * 1.733))
    put('knob572', pose([i * 0.197, headEye - 0.218, 1.019], 0, 0, (upper ? pos : n) * -0.69))
  }
}
