import { type Mesh, M, trace } from '../graphics/mesh.ts'
import { brass, ivory, zinc, wood } from './stage.ts'
import { cos, sin, TAU, PI, half, type V3 } from '../core/math.ts'

const cotton = M(17, [1.321, 1.423, 1.413], 0.188, 0.731, 0.027, 0.028, 67)
const tape = M(17, [0.104, 0.209, 0.293], 0.176, 0.57, 0.022, 0.022, 67)
const salt = M(17, [1.132, 0.153, 0.1], 0.149, 0.547, 0.016, 0.052, 67)
const pearl = trace(ivory, 67)

// The skirt and the sleeves are open surfaces. A wavy elliptical cross
// section keeps the side and rear views readable on the return journey.
function dress(g: Mesh, n: number) {
  const dye = n === 2 ? salt : tape
  const seam = (u: number, v: number): V3 => {
    const a = TAU * u
    const r = 0.211 - 0.026 * sin(3.067 * v) - 0.09 * v ** 19
    const x = r * cos(a)
    const lift = 0.016 * cos(2 * a + 0.7 * n) * (1 - v)
    const tuck = sin(5 * a + 0.616 * n + 2.236 * v)
    const back = 0.057 + 0.029 * v + 0.0062 * sin(a * 9.64 - 0.421 * v) + 0.012 * tuck * (1 - 0.49 * v)
    const z = back * sin(a) + 0.0072 * sin(a * 19 + v * 3.56) + 0.019 * sin(PI * v)
    return [x, -0.628 + 0.641 * v + lift - 0.036 * v ** 5 * Math.abs(cos(a)), z]
  }
  function normal(u: number, v: number): V3 {
    const [x, , z] = seam(u - 0.001, v)
    const [a, , b] = seam(u + 0.001, v)
    const s = 1 / Math.hypot(b - z, a - x)
    return [(b - z) * s, 0.061 - v * 0.109, (x - a) * s]
  }
  g.grid(84, 31, 1.051, 0.645, cotton, (u, v) => [...seam(u, v), ...normal(u, v), 1.051 * u, 0.65 * v])
  for (const t of [0.017, 0.027]) {
    const hem: V3[] = []
    for (let i = 0; i <= 78; i++) hem.push(seam(i / 78, t))
    g.tube(hem, 0.0024, t < 0.02 ? cotton : dye, 5)
  }
  for (const s of [-1, 1]) {
    const fx = s > 0 ? 68 : 69
    const cuff = trace(dye, fx)
    const sleeve = trace(cotton, fx)
    g.push(s * 0.178, -0.071, 0, 0, 0, s * (0.387 + 0.053 * sin(3 * n)))
    const end = 0.438 + n * 0.009
    g.grid(46, 24, 0.472, end, sleeve, (u, v) => {
      const a = TAU * u
      const r = 0.058 + 0.029 * v + v * (0.008 * sin(a * 6 + v * 3) + 0.008 * sin(16 * v + a))
      return [
        cos(a) * r,
        end * (v - 1) + v ** 6 * 0.036,
        0.691 * r * sin(a) + 0.021 * sin(4.781 * v),
        cos(a),
        0.15,
        1.207 * sin(a),
        0.42 * u,
        v * end
      ]
    })
    // The thick bias tape catches the light at the free end.
    g.push(0, -end, 0, 0, 0, 0, [1, 1, 0.726])
    g.ring(0, 0.004, 0, 0.057, 0.005, sleeve, 28, 7)
    g.lathe(
      0,
      0,
      0,
      [
        [0.061, 0.003],
        [0.064, 0.006],
        [0.066, 0.048],
        [0.064, 0.054]
      ],
      cuff,
      33
    )
    g.ring(0, 0.022, 0, 0.064, 0.003, sleeve, 29, 6)
    g.ring(0, 0.037, 0, 0.064, 0.002, sleeve, 29, 6)
    g.pop()
    g.ball(0, -0.007, 0, 0.083, 0.073, 0.072, sleeve, 28, 14)
    g.pop()
    // Folded sailor collar and two rows of trim.
    g.grid(15, 10, 0.226, 0.125, dye, (u, v) => {
      const x = s * (0.006 + 0.193 * u - 0.044 * v * u)
      const y = -0.223 + u * 0.143 + v * (0.219 - 0.116 * u)
      return [x, y, 0.104 - 0.048 * u + 0.009 * sin(8 * u) + 0.013 * sin(PI * v), s * 0.172, 0.149, 1, u * 0.224, v * 0.131]
    })
    for (const j of [0, 1]) {
      const path: V3[] = []
      for (let i = 0; i <= 22; i++) {
        const f = i / 22
        path.push([s * (0.007 + 0.19 * f), -0.209 + 0.141 * f + j * 0.014, 0.112 - 0.048 * f + 0.009 * sin(8 * f)])
      }
      g.tube(path, 0.0027, cotton, 6)
    }
    g.tube(
      [
        [0, 0.024, 0],
        [s * 0.112, 0.006, 0],
        [s * 0.188, -0.023, 0],
        [s * 0.178, -0.044, 0],
        [0, -0.126, -0.029]
      ],
      0.0062,
      wood,
      8
    )
  }
  for (let i = 0; i < 4; i++) {
    const y = -0.552 + 0.087 * i
    g.ball(0, y, seam(0.25, (y + 0.628) / 0.641)[2] + 0.003, 0.009, 0.01, 0.003, pearl, 12, 7)
  }
  g.ring(0, 0.005, 0, 0.085, 0.012, dye, 33, 8)
  g.ball(0, -0.199, 0.102, 0.029, 0.033, 0.024, n === 2 ? salt : tape, 26, 12)
  for (const s of [-1, 1])
    g.tube(
      [
        [0, -0.198, 0.119],
        [s * 0.01, -0.242, 0.113],
        [s * 0.038, -0.296, 0.108],
        [s * 0.044, -0.342, 0.091]
      ],
      0.0136,
      n === 2 ? salt : tape,
      8
    )
}

export function laundry50(g: Mesh) {
  g.push().nocast().detail(21)
  const line: V3[] = []
  for (let i = -32; i <= 32; i++) {
    const a = i / 10
    line.push([a * 1.41, 17.047 + 0.021 * a * a, 53.88])
  }
  g.tube(line, 0.0148, zinc, 12)
  for (let n = -2; n <= 2; n++) {
    const base = 16.896 + 0.021 * n * n
    g.push(1.41 * n, base, 53.88, 0.31 * n)
    const hook: V3[] = [
      [0, -0.021, 0],
      [0, 0.098, 0]
    ]
    for (let k = 0; k < 24; k++) {
      const a = (k / 23) * PI * 1.6
      hook.push([0.033 * sin(a), 0.144 - 0.036 * cos(a), 0])
    }
    g.tube(hook, 0.0065, brass, 11)
    dress(g, n)
    g.pop()
  }
  g.pop()
}
