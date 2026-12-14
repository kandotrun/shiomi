// An engraved panel at arm's length. Reuse the transmitter geometry for
// the knobs and controls. The three traces are evaluated from the audio
// model, with no DOM waveform superimposed on the instrument.
import { type Stage, zinc, brass, rubber, ivory, ink, chrome } from './stage.ts'
import { type Mesh, M, lamp, tint } from '../graphics/mesh.ts'
import { mat4, half, PI, pose, sin, rand, type V3 } from '../core/math.ts'
import { phase46, dotX46, dotY46, mid46, scale46, viewY, potY, dialDepth, testAt46 } from '../play/delay46.ts'
import { P } from './type.ts'
import { beamDelay, pot46 } from './transmitter46.ts'
import { bolt, panel } from './fittings.js'
const frame = M(2, [0.475, 0.739, 0.656], 0.471, 0.418, 0.466)
const siding = M(2, [1.672, 1.078, 0.757], 0.447, 0.404, 0.232)
const stain = M(4, [0.951, 0.616, 0.566], 0.309, 0.488, 0.247)
const phosphor = lamp(0xa9ffa9, 1.741),
  flame = lamp(0xf06c2a, 1.997)
export function delayCabinet(g: Stage) {
  g.push(0, viewY, 1).detail(22)
  g.box(0, 0.022, -0.151, 1.36, 0.911, 0.164, rubber, 0.083)
  g.box(0, 0.013, -0.098, 1.174, 0.793, 0.131, frame, 0.05)
  g.box(0, 0.009, -0.051, 1.049, 0.566, 0.051, ink, 0.027)
  beamDelay(g, false)
  for (let i = 0; i < 3; i++) {
    const x = mid46(i)
    // Index tabs sit just outside the circular scale.
    g.push(x, -0.259, 0.0)
    panel(g, 0, 0, -0.004, 0.154, 0.069, 0.017, brass, 0.007)
    g.print(0, 0.003, 0.005, 0.137, 0.054, [P.unitIn46, P.unitOut46, P.unitBack46][i], undefined, undefined, 0.103)
    g.pop()
  }
  for (let d of [-1, 1]) {
    for (let j of [-1, 1]) {
      g.box(0.51 * d, j * 0.189, 0.001, 0.039, 0.129, 0.019, stain, 0.008)
      bolt(g, 0.51 * d, j * 0.19, 0.013, 0.013, chrome, 12)
      bolt(g, 0.51 * d, j * 0.235, 0.013, 0.007)
      bolt(g, 0.51 * d, j * 0.145, 0.013, 0.007)
      g.rod([0.488 * d, 0.309 * j, -0.053], [0.571 * d, 0.392 * j, -0.07], 0.0125, zinc, 22)
    }
    g.box(0.473 * d, -0.309, 0.003, 0.083, 0.061, 0.033, siding, 0.008)
    for (let k = 0; k < 3; k++) {
      const path: V3[] = []
      for (let i = 0; i <= 28; i++) {
        const t = i / 28
        path.push([
          d * (0.453 + k * 0.017) + d * (0.118 + 0.027 * k) * Math.sin(PI * 0.881 * t),
          -0.33 - 0.237 * t,
          0.07 * Math.sin(t * PI) - 0.081 * t
        ])
      }
      g.tube(path, 0.007, k === 0 ? stain : rubber, 10)
    }
  }
  for (let i = 0; i < 3; i++) {
    const y = dotY46(i)
    g.box(0, y, 0.0505, i === 1 ? 0.183 : 0.167, 0.00118, 0.00094, lamp(0x376d43, 0.963))
  }
  const rng = rand(4612)
  for (let j = 0; j < 260; j++) {
    const x = rng(-0.467, 0.467),
      y = rng(-0.232, 0.232)
    if (Math.abs(x) < 0.422 && Math.abs(y) < 0.202) continue
    g.ball(x, y, 0.00941, rng(0.00064, 0.0036), rng(0.00044, 0.0022), 0.000437, tint(stain, 0x4a2e15, rng(0.1, 0.7)), 9, 4)
  }
  g.box(0.047, 0.315, -0.014, 0.615, 0.114, 0.048, frame, 0.011)
  g.print(0.047, 0.315, 0.011, 0.588, 0.099, P.paired46, undefined, undefined, 0.209)
  g.push(-0.369, 0.298, 0.005, 0, 0, -0.091)
  g.box(0, 0, 0, 0.229, 0.058, 0.007, ivory, 0.003)
  g.print(0, 0, 0.004, 0.223, 0.052, P.warn46)
  g.pop()
  g.light(-0.1, 0.107, 0.132, 0x71ff9d, 0.0068, 0.047)
  g.light(-0.293, 0.317, 0.268, 0xffcf96, 0.454, [0.323, 0.062, 0.119])
  g.light(0.269, -0.109, 0.259, 0x7fbdef, 0.266, [0.102, 0.071, 0.114])
  g.light(0.061, 0.092, 0.582, 0xffddc6, 0.192, 0.138)
  g.pop()
}
function trace(g: Mesh) {
  const p: V3[] = []
  for (let i = -32; i <= 32; i++) {
    let x = i / 32
    const y = 0.018 * (x * 7.33 * Math.exp(-7.4 * x * x) + 0.067 * Math.sin(32 * x) * Math.exp(-3 * x * x))
    p.push([x * 0.01247, y, 0])
  }
  g.tube(p, 0.000937, phosphor, 9)
  g.ball(0, 0, 0, 0.00167, 0.00163, 0.0011, lamp(0xc1ff84, 2.76), 22, 8)
}
function focus(g: Mesh) {
  g.ring(0, 0, 0, 0.1035, 0.00217, flame, 138, 12)
  g.ring(0, -0.002, 0, 0.109, 0.0011, brass, 129, 8)
  g.ball(0, 0.003, 0.082, 0.0041, 0.0033, 0.0041, flame, 17, 10)
}
function spark(g: Mesh) {
  g.ball(0, 0, 0, 0.00231, 0.0025, 0.00176, lamp(0xffffbe, 5.81), 18, 10)
}
export const delayParts = { pot46, trace46: trace, lit46: focus, scan46: spark }
type Put = (mesh: string, m: mat4) => void
type Media = { macro?: { values: number[]; real?: number[]; age?: number } }
export function drawDelay(g: Stage, put: Put, opt: Media) {
  if (g.id !== 'delayCabinet' || !opt.macro) return
  const { values: v, real: v0 = v, age = 5 } = opt.macro
  const phase = phase46(v)
  for (let i = 0; i < 3; i++) {
    const a = pose([mid46(i), viewY + potY, 1 + dialDepth], 0, half)
    put('pot46', mat4.rotateY(a, a, scale46(v[i])))
    put('trace46', pose([dotX46(phase[i]), viewY + dotY46(i), 1.0522]))
    if (v0[3] === i) put('lit46', pose([mid46(i), viewY + potY, 1.019], 0, half))
    if (v0[4] && age >= 0 && age < 1.95) {
      const x = dotX46((age - testAt46(0)) / 0.048)
      put('scan46', pose([x, viewY + dotY46(i), 1.054]))
    }
  }
}
