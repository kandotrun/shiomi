// The original offshore time service. The three rising test pedals are
// counterweighted on pairs of guides. The fourth is a lifting gangplank
// hinged at the lip of the outboard station, with a circuit to the studio.
import { stair48, hinge48, line48 as z, plank48 as reach } from '../play/tread48.ts'
import { type Stage, ink, gun, zinc, chrome, copper, brass, rubber, cream } from './stage.ts'
import { type Mesh, M, lamp } from '../graphics/mesh.ts'
import { type V3, half, PI, sin, X } from '../core/math.ts'
import { P } from './type.ts'
import { rails, deck, arrow, pedal } from './routes.js'
import { phone } from './objects.js'
import { marineLight, signal, floodTube } from './lamps.ts'
import { insulator, wire } from './mast46.ts'

const blue = M(2, [0.365, 0.779, 0.816], 0.874, 0.308, 0.374),
  rust = M(4, [0.918, 0.714, 0.591], 0.714, 0.443, 0.279)
const lip = M(2, [1.91, 1.361, 0.274], 1.02, 0.302, 0.312),
  silver = M(3, [1.029, 1.144, 1.176], 0.664, 0.266, 0.674)
const paint = M(2, [1.893, 0.373, 0.194], 0.928, 0.346, 0.237),
  gold = M(1, [1.431, 1.026, 0.438], 0.746, 0.331, 0.727)
const black = M(8, [0.264, 0.226, 0.193], 0.367, 0.418, 0.197),
  yellow = M(1, 0xee9c2a, 0.499, 0.229, 0.16)
const drop: V3 = [0, 0, -1]
const H = 0.741

export function plate(g: Mesh, x: number, y: number, d: number, w: number, h: number, id: number) {
  g.push(x, y, d)
  g.box(0, 0, 0, w + 0.032, h + 0.031, 0.026, gun, 0.009)
  g.print(0, 0, 0.0136, w, h, id, undefined, undefined, 0.296)
  for (const t of [-1, 1])
    for (const s of [-1, 1]) {
      g.push(t * (w * 0.5 - 0.016), s * (h * 0.5 - 0.016), 0.016, 0, half)
      g.cyl(0, 0, 0, 0.0078, 0.008, brass, 9, 0.001)
      g.pop()
    }
  g.pop()
}
function emergency(g: Stage) {
  // An old enamel dial phone inside a ventilated, rolled steel rain hood.
  g.push(-2.316, H, 44.658, half)
  g.block(0, 0.036, 0.904, 0.775, 2.328)
  g.item('top48', 0, 1.267, 0.324, 0.341, 2.677)
  g.pin('cream48', 0, 1.299, 0.216)
  g.pin('redLamp48', 0, 2.413, -0.023)
  g.pin('order48', 0, 0.81, 0.293)
  if (g.layoutOnly) {
    g.pop()
    return
  }
  g.push().detail(25)
  g.box(0, 0.564, 0, 0.699, 1.111, 0.438, blue, 0.046, 4)
  g.box(0, 0.081, 0, 0.756, 0.129, 0.561, rust, 0.023)
  g.box(0, 0.119, 0, 0.741, 0.084, 0.546, gun, 0.012)
  g.box(0, 0.568, 0.22, 0.606, 0.778, 0.043, ink, 0.016)
  g.box(0, 0.569, 0.237, 0.595, 0.765, 0.033, blue, 0.016)
  g.box(0, 1.12, 0.066, 0.873, 0.072, 0.69, silver, 0.018)
  g.box(0, 1.153, 0.069, 0.837, 0.016, 0.609, rubber, 0.006)
  for (const s of [-1, 1]) {
    for (const y of [0.242, 0.894]) g.box(0.308 * s, y, 0.25, 0.044, 0.088, 0.047, brass, 0.006)
    for (let j = 0; j < 7; j++) {
      g.box(0.144 * s, 0.308 + 0.041 * j, 0.256, 0.208, 0.021, 0.016, black, 0.006)
      g.push(0.144 * s, 0.32 + 0.041 * j, 0.267, 0, 0.371)
      g.box(0, 0, 0, 0.217, 0.025, 0.032, blue, 0.008)
      g.pop()
    }
    g.box(s * 0.398, 1.579, -0.036, 0.038, 0.943, 0.503, blue, 0.012)
    g.push(s * 0.401, 1.681, 0.263, 0, 0.257)
    g.box(0, 0, 0, 0.042, 0.822, 0.258, blue, 0.021)
    g.box(0, 0, 0.116, 0.053, 0.836, 0.041, cream, 0.02, 3)
    g.pop()
    g.cyl(0.404 * s, 0.112, 0.146, 0.028, 0.179, gun, 8, 0.004)
  }
  g.box(0, 1.596, -0.219, 0.807, 1.039, 0.099, silver, 0.033)
  for (let i = 0; i < 4; i++) {
    g.push(0, 2.045 + 0.047 * sin(i * 0.712), 0.111, 0, -0.138)
    g.box(0, i * 0.006, 0, 0.94 - 0.018 * i, 0.047, 0.841 - i * 0.007, i === 0 ? silver : i === 3 ? lip : blue, 0.016, 3)
    g.pop()
  }
  g.push(0, 1.161, 0.151, 0.052, 0, 0, 1.32)
  phone(g, false, false, false, yellow)
  g.pop()
  plate(g, 0, 1.777, -0.151, 0.652, 0.182, P.top48)
  plate(g, 0, 0.786, 0.271, 0.513, 0.131, P.signal48)
  floodTube(g, 0, 1.958, 0.217, 0.534, 0xffe7ae, 0.618)
  g.light(0.067, 1.789, 0.19, 0xffc380, 0.148, [0.174, 0.127, 0.257])
  g.cyl(0, 2.132, 0, 0.149, 0.063, rust, 30, 0.014)
  g.push(0, 2.151, 0, 0, 0, 0, 1.241)
  marineLight(g, 0, 0xff5b17)
  g.pop()
  g.glow(0, 2.391, 0.012, 0xff6726, 0.599, 0.987)
  g.light(0.081, 2.442, -0.111, 0xe54719, 0.831, 0.161)
  for (const u of [-1, 1]) {
    g.push(0.231 * u, 0.146, 0.005)
    g.rod([0, 0, 0], [u * 0.147, 0, -0.465], 0.031, black)
    g.rod([u * 0.147, 0, -0.457], [u * 0.147, 0.916, -0.457], 0.032, black)
    g.ring(u * 0.147, 0.241, -0.457, 0.031, 0.008, copper, 19, 7)
    g.pop()
  }
  g.pop().pop()
}

function gate(g: Mesh) {
  g.push().detail(14)
  for (let k = 0; k < 2; k++) {
    const y = k * 0.469
    g.box(0.886, y, 0, 1.791, 0.087, 0.086, lip, 0.021)
    for (let i = 0; i < 7; i++) {
      g.push(0.177 + i * 0.239, y, 0, 0, 0, -0.431)
      g.box(0, 0, 0, 0.092, 0.091, 0.09, ink, 0.009)
      g.pop()
    }
  }
  for (let s of [0.061, 0.811, 1.666]) g.rod([s, 0.023, 0], [s, 0.461, 0], 0.024, silver, 13)
  for (let s of [-1, 1]) {
    g.push(0.877, 0.243, s * 0.046, s < 0 ? PI : 0)
    plate(g, 0, 0, 0, 1.174, 0.368, P.steps48)
    g.pop()
  }
  g.pop()
}
// Bronze oscillator cast in one piece with a rolled rim. The bead on
// the inside sits slightly off centre, as a bell clapper at rest does.
function bell(g: Mesh, r: number) {
  g.push(0, 0, 0, 0, 0, 0, r).detail(8)
  g.lathe(
    0,
    0,
    0,
    [
      [0.891, 0, 0, -1],
      [0.977, 0],
      [1, 0.017],
      [1, 0.047],
      [0.987, 0.057],
      [0.909, 0.112],
      [0.825, 0.191],
      [0.778, 0.272],
      [0.704, 0.413],
      [0.653, 0.579],
      [0.608, 0.767],
      [0.561, 1.041],
      [0.551, 1.187],
      [0.538, 1.23],
      [0.497, 1.288],
      [0.413, 1.336],
      [0.294, 1.369],
      [0.051, 1.391],
      [0.036, 1.319],
      [0.388, 1.256],
      [0.456, 1.19],
      [0.518, 0.673],
      [0.594, 0.382],
      [0.67, 0.223],
      [0.74, 0.113],
      [0.891, 0]
    ],
    gold,
    71
  )
  for (const [h, w] of [
    [0.083, 0.944],
    [0.295, 0.762],
    [0.338, 0.739],
    [1.041, 0.559],
    [1.176, 0.555]
  ])
    g.ring(0, h, 0, w, 0.013, brass, 67, 8)
  g.cyl(0, 1.421, 0, 0.201, 0.236, silver, 29, 0.021)
  g.push(0, 1.237, 0, 0, 0, 0.076)
  g.cyl(0, -0.604, 0, 0.043, 1.328, rust, 15)
  g.ball(0, -1.198, 0, 0.151, 0.208, 0.151, gun, 26, 15)
  g.pop().pop()
}
function caisson(g: Stage, x: number, h: number, w: number, sign: number) {
  const foot = w * 0.5
  g.push(x, h, z)
  deck(g, 0, 0, 0, w, 2.521, { m: pedal, surface: 'plate', thick: 0.183, curb: false })
  g.block(0, 0, w, 2.495, 1.064, -1.067, 'climb')
  for (const s of [-1, 1]) {
    rails(g, 0, 0, 1.205 * s, w - 0.111, 0, 0.991, 'rail', blue)
  }
  if (g.layoutOnly) {
    g.pop()
    return
  }
  const height = h + 2.79
  g.push().detail(9)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      const dx = (foot - 0.321) * s,
        dz = 1.087 * t
      g.cyl(dx, -height / 2 - 0.353, dz, 0.171, height - 0.706, blue, 27)
      g.cyl(dx, -0.496, dz, 0.112, 0.747, chrome, 29, 0.012)
      for (const b of [-0.053, -0.611, -0.764, -1.223, -height + 0.316]) {
        g.cyl(dx, b, dz, 0.207, 0.073, rust, 27, 0.012)
        g.ring(dx, b + 0.034, dz, 0.197, 0.017, gun, 28, 8)
      }
      g.rod([dx, -0.472, dz], [dx, -1.371, -dz], 0.056, silver, 9)
    }
    g.rod([-0.881, -2.43, 1.1 * s], [0.881, -0.723, 1.1 * s], 0.052, silver)
    g.rod([0.881, -2.43, 1.1 * s], [-0.881, -0.723, 1.1 * s], 0.052, silver)
    g.box(0, -0.233, 1.176 * s, w, 0.214, 0.172, blue, 0.014)
    g.box(0, -0.841, 1.13 * s, w, 0.102, 0.132, rust, 0.014)
  }
  g.push(0, -1.441, 0)
  bell(g, 0.771)
  g.pop()
  g.push(foot, 0, 0, half)
  g.box(0, -0.438, -0.063, 2.151, 0.783, 0.114, blue, 0.029)
  for (const s of [-1, 1]) {
    g.box(s * 0.947, -0.627, -0.041, 0.11, 0.923, 0.127, rust, 0.019)
    for (let k = 0; k < 6; k++) g.box(0.782 * s, -0.417 - k * 0.059, 0, 0.143, 0.024, 0.053, gun, 0.009)
    g.rod([s * 1.053, -0.599, 0.023], [s * 1.053, -0.108, 0.023], 0.024, lip, 17)
    signal(g, s * 0.821, -0.202, 0.029, 0.058, 0xffcd75, 1.378)
    g.glow(s * 0.821, -0.202, 0.116, 0xffb661, 0.299, 0.656)
  }
  plate(g, 0, -0.431, 0.016, 1.166, 0.384, sign)
  g.box(0, -0.049, 0.01, 2.342, 0.111, 0.102, lip, 0.024, 3)
  for (let j = 0; j < 19; j++) g.box((j - 9) * 0.117, -0.046, 0.066, 0.043, 0.034, 0.011, black, 0.002)
  g.light(0, -0.463, 0.41, 0xffd48a, 0.387, 0.197)
  g.pop()
  arrow(g, 0.357, 0.007, 0, half, 0.689)
  g.pop().pop()
}

// "On the hour": steel footboard bolted to two long runners. Rests
// vertically down the caisson until the fourth stop is held by a call.
function finalNote(g: Mesh) {
  g.push().detail(12)
  g.box(reach / 2, -0.136, 0, reach, 0.232, 2.291, paint, 0.032)
  for (let i = 0; i < 16; i++) {
    const x = ((i + 0.5) * reach) / 16
    g.box(x, -0.041, 0, reach / 16 - 0.009, 0.083, 2.257, pedal, 0.011)
    for (const s of [-1, 1]) g.cyl(x, 0.005, s * 0.982, 0.022, 0.016, silver, 8, 0.003)
  }
  for (let s of [-1, 1]) {
    g.box(reach / 2, -0.071, s * 1.132, reach, 0.184, 0.079, lip, 0.012)
    g.rod([0.263, -0.269, s * 0.803], [reach - 0.073, -0.269, s * 0.803], 0.074, rust, 11)
    g.push(reach / 2, -0.141, 1.161 * s, s < 0 ? PI : 0)
    plate(g, 0, 0, 0.021, 0.617, 0.196, P.gong48)
    g.pop()
  }
  g.push(reach - 0.021, 0, 0, half)
  g.box(0, -0.083, 0, 2.331, 0.171, 0.063, lip, 0.011)
  for (let s of [-1, 1]) g.box(0.907 * s, 0.003, 0, 0.289, 0.025, 0.089, lamp(0xffdda3, 2.04), 0.007)
  g.pop()
  for (let i = 0; i < 2; i++) {
    g.push(1.562 + 1.913 * i, 0.007, 0, half)
    g.print(0, 0, 0, 0.843, 0.843, P.towards, X, drop, 0.238)
    g.pop()
  }
  g.pop()
}
function threshold(g: Stage) {
  g.push(-2.682, H, z)
  for (const s of [-1, 1]) {
    g.box(0, 0.057, s * 0.982, 0.256, 0.136, 0.23, rust, 0.018)
    g.box(0, 0.572, s * 0.982, 0.164, 1.118, 0.143, blue, 0.022)
    g.block(0, s * 0.982, 0.169, 0.151, 1.173)
    g.push(0, 1.141, s * 0.982)
    marineLight(g, 0, 0xffb545)
    g.pop()
  }
  g.rod([-0.164, 0.651, 0.889], [0.328, 0.651, 0.889], 0.118, gun, 24)
  g.phase('!gate48', 'stile48', [0.261, 0.651, 0.889], half, (b) => b.block(0.884, 0, 1.816, 0.129, 0.606, -0.078))
  g.pin('stile48', 0, 0.829, 0)
  g.pop()
  deck(g, -4.424, H, z, 3.331, 1.932, { m: silver, surface: 'plate', thick: 0.215 })
  for (const s of [-1, 1]) {
    rails(g, -4.413, H, z + 0.914 * s, 3.234, 0, 0.976, 'rail', cream)
    g.beam([-5.98, H - 0.171, z + s * 0.829], [-2.76, -1.11, z + s * 0.829], 0.116, 0.113, rust, 0.014)
  }
  g.pin('out48', -4.38, 1.007, z)
  g.pin('knees48', -7.709, 2.784, z)
  arrow(g, -2.073, H + 0.006, z, half, 0.586)
  arrow(g, -4.368, H + 0.006, z, half, 0.779)
  g.lesson(-3.778, z, 4.486, 2.446, '黄色い縁に向かって、Ｗとスペースを押し続ける。', 'gate48 !breath48', H)
}
function headworks(g: Stage) {
  const [h, y, d] = hinge48
  const x = h - 1.991
  deck(g, x, y, 47.968, 3.967, 6.149, { surface: 'plate', m: silver, thick: 0.346, curb: false })
  for (const k of [-1, 1]) {
    g.push(h, y, d + k * 1.224)
    g.rod([0, -0.027, -0.31], [0, -0.027, 0.31], 0.119, brass, 21)
    g.rod([0, -0.027, -0.246], [0, -0.027, 0.246], 0.149, rust, 27)
    g.rod([0, -0.027, -0.091], [0, -0.027, 0.091], 0.18, blue, 41)
    g.rod([0.274, 0.514, 0], [-0.29, -0.461, 0], 0.042, silver)
    g.push(0.263, 0.516, 0)
    marineLight(g, 0.017, 0xff5631)
    g.pop()
    g.pop()
  }
  rails(g, x, y, 44.983, 3.879, 0, 1.049, 'rail', cream)
  rails(g, x - 1.897, y, 47.972, 5.997, half, 1.049, 'rail', cream)
  rails(g, h - 0.11, y, 48.273, 1.293, half, 1.049, 'rail', cream)
  g.push(x - 1.003, y, d, half)
  g.box(0, 1.48, 0, 1.755, 3.176, 0.27, blue, 0.071, 3)
  g.block(0, 0, 1.754, 0.273, 3.138)
  plate(g, 0, 1.742, 0.149, 1.491, 0.53, P.gong48)
  plate(g, 0, 0.891, 0.149, 1.039, 0.271, P.bus46)
  floodTube(g, 0, 2.231, 0.263, 1.739, 0xffcd8e, 0.866)
  for (let s of [-1, 1]) {
    g.cyl(s * 0.831, 1.514, 0.148, 0.053, 3.285, silver, 20)
    signal(g, s * 0.434, 1.252, 0.173, 0.065, 0xff5924, 1.48)
  }
  g.pin('clockFace48', 0, 1.721, 0.193)
  g.pin('override48', 0, 0.912, 0.19)
  g.pop()
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const p = x + 1.662 * a,
        t = 47.96 + 2.799 * b
      g.cyl(p, 1.161, t, 0.238, 7.399, rust, 32)
      g.cyl(p, 1.924, t, 0.253, 4.97, blue, 34)
      for (let i = 0; i < 4; i++) g.ring(p, 0.096 + i * 1.352, t, 0.251, 0.031, zinc, 34, 7)
      g.beam([p, 4.731, t], [x - 1.661 * a, 0.238, t], 0.142, 0.138, silver, 0.01)
      g.beam([p, 4.733, t], [p, 0.243, 47.96 - 2.798 * b], 0.14, 0.149, silver, 0.013)
    }
  for (const j of [-1, 1]) {
    g.push(x - 1.883, y, 47.374 + 2.129 * j)
    g.cyl(0, 1.936, 0, 0.081, 3.974, blue, 21)
    g.push(0, 3.892, 0)
    insulator(g, 3)
    g.pop()
    g.pop()
  }
  const tip: V3 = [x - 1.883, y + 4.212, 47.374 - 2.129]
  const out: V3 = [tip[0], tip[1], 47.374 + 2.129]
  wire(g, tip, out, 0.383, 0.017)
  wire(g, out, [-15.139, 12.454, 51.553], 1.218, 0.024)
  wire(g, tip, [-15.139, 12.474, 48.511], 1.291, 0.022)
  g.pin('drop48', -16.131, 4.717, d)
  g.pin('lift48', h, 4.862, d)
  g.safe(-20.195, y, d, -20.183, y + 0.65, 51.21, 1.966, '時報試験所')
  arrow(g, -20.358, y + 0.015, 47.592, PI, 0.784)
  g.lesson(-16.616, d, 4.578, 2.591, '通話を切らずに、向こうの赤い看板まで渡る。', 'breath48 linked !lastBell48', y)
}
export function steps48(g: Stage) {
  emergency(g)
  threshold(g)
  for (let [j, a] of stair48.entries()) {
    caisson(g, a.x, a.h, a.w, [P.tap48_1, P.tap48_2, P.tap48_3][j])
    g.pin('test' + j + 'at48', a.x + a.w / 2, a.h - 0.192, z)
  }
  const last = stair48[2]
  g.safe(last.x, last.h, z, -19.384, 5.916, z, 1.827, '三つ目の予鈴')
  g.lesson(
    last.x,
    z,
    last.w + 0.128,
    2.867,
    'Ｑで放送室を呼び直す。赤い踏板が上がるまで待つ。',
    'breath48 !linked !lastBell48',
    last.h
  )
  g.phase(
    'breath48 linked|lastBell48',
    'bridge48',
    hinge48,
    0,
    (b) => {
      b.floor(reach / 2, 0, reach, 2.287, 0, 'wet')
      b.block(reach / 2, 0, reach, 2.286, 0.27, -0.271, 'climb')
    },
    [0, -5, 0]
  )
  headworks(g)
}
export const timeParts = { stile48: gate, bridge48: finalNote }
