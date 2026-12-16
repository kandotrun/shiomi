import { type V3, type mat4, PI, TAU, half, X, Y, Z, pose, sin, cos, rand, max, abs, smooth } from '../core/math.ts'
import { M, lamp, trace, type Mesh, type Material, tint } from '../graphics/mesh.ts'
import {
  type Stage,
  bakelite,
  ink,
  copper,
  marine,
  rail,
  ivory,
  chalk,
  cream,
  enamel,
  cloth,
  wood,
  bark,
  walnut,
  fuse,
  rust,
  zinc,
  chrome,
  coal,
  brass,
  rubber,
  gun,
  red,
  green
} from './stage.ts'
import { arrow as arrowFromDoor, deck, edge, rails, shutter, faded, pedal, pool, yellow } from './routes.js'
import {
  skyLights,
  ash,
  wet,
  tile,
  salmon,
  stucco,
  plank,
  sash,
  facade,
  rooftop,
  canopy,
  ac,
  aerial,
  power
} from './town.js'
import { back, bolt, threshold } from './fittings.js'
import { floodTube, signal } from './lamps.ts'
import { P } from './type.ts'
import { plate } from './timeBell.ts'
import { wire, voiceHorn } from './mast46.ts'
import { phone, receiver, stool } from './objects.js'
import { hill } from './bay.js'
import { bowl } from './house.js'
import { cradleCable, exchangeWheel } from './rotary57.ts'
const brick = M(2, [2.021, 0.321, 0.181], 1.088, 0.263, 0.193)
const green57 = M(3, [0.252, 0.73, 0.784], 1.518, 0.321, 0.241)
const silver = M(3, [1.814, 1.729, 1.662], 1.592, 0.269, 0.533)
const cola = M(8, [0.167, 0.172, 0.181], 1.435, 0.223, 0.538)
const signalGold = M(2, [2.435, 1.344, 0.539], 1.13, 0.234, 0.436, 0.236)
const case57 = M(3, [0.491, 0.274, 0.146], 0.851, 0.28, 0.16)
const curl57 = M(8, [0.797, 0.112, 0.073], 1.071, 0.357, 0.153)
const line57 = M(3, [0.394, 0.331, 0.263], 1.313, 0.299, 0.241)
const mask57 = M(2, [0.919, 0.202, 0.13], 1.712, 0.359, 0.218)
export const breakY57 = -2.246

// The foot rests are the leaf springs of the hook switch. The paint
// and white arrows stay on the moving mesh, never over empty water.
function arrow(g: Mesh, x: number, y: number, z: number, turn: number, span: number) {
  arrowFromDoor(g, x, y, z, turn + PI, span)
}
function leaf(g: Mesh, on = true, tip = 0) {
  const m = on ? brick : silver
  g.box(0, -0.187, 0, 3.878, 0.249, 4.522, cola, 0.039, 3)
  for (let j = -8; j <= 8; j++) {
    const z = 0.265 * j
    g.box(0, -0.063, z, 3.967, 0.124, 0.256, m, 0.019, 3)
    for (let side of [-1, 1]) {
      g.push(1.838 * side, 0.001, z)
      g.cyl(0, 0, 0, 0.027, 0.015, line57, 12, 0.003)
      g.box(0, 0.008, 0, 0.027, 0.004, 0.003, ink)
      g.box(-0.109 * side, 0, 0, 0.098, 0.007, 0.244, j % 3 ? m : cola)
      g.pop()
    }
  }
  g.box(0, -0.216, 0, 3.524, 0.211, 4.694, copper, 0.034, 2)
  for (const sign of [-1, 1]) {
    g.box(1.958 * sign, -0.093, 0, 0.109, 0.191, 4.579, rust, 0.022)
    g.box(0, -0.074, 2.26 * sign, 3.852, 0.181, 0.134, signalGold, 0.021)
    for (const n of [-1, 1]) {
      g.box(1.735 * sign, -0.231, n * 1.963, 0.325, 0.366, 0.246, brass, 0.035)
      g.cyl(1.735 * sign, -0.891, n * 1.963, 0.08, 1.164, gun, 18)
      g.cyl(1.735 * sign, -1.262, n * 1.963, 0.162, 0.471, chrome, 27, 0.021)
    }
  }
  if (tip === 2) {
    for (const r of [0.784, 0.896]) g.ring(0, 0.009, 0, r, 0.028, ivory, 112, 9)
    for (const s of [-1, 1])
      g.push(0.189 * s, 0.015, 0.054, -s * 0.771)
        .box(0, 0, 0, 0.133, 0.017, 0.614, silver, 0.011)
        .pop()
  } else arrow(g, 0, 0.009, 1.483, tip, 1.007)
}
function link57(
  g: Stage,
  x: number,
  y: number,
  z: number,
  part: keyof typeof phaseParts57,
  open = true,
  size: V3 = [1, 1, 1]
) {
  g.phase(
    (open ? 'linked' : '!linked') + ' !drop57',
    part,
    [x, y, z],
    0,
    (n) => n.floor(0, 0, 3.984, 4.554, 0, 'wet').block(0, 0, 3.984, 4.554, 0.313, -0.313, 'climb'),
    [0, -9.744, 0],
    size
  )
}
function screw(g: Mesh) {
  g.box(0, 0, 0, 0.072, 0.121, 0.086, fuse, 0.012)
  g.push(0, 0, 0.047, 0, half).cyl(0, 0, 0, 0.034, 0.013, chrome, 12, 0.006).pop()
  g.box(0, 0, 0.056, 0.046, 0.004, 0.004, coal)
}
function mast(g: Stage, x: number, y: number, z: number, sign: number, a = 0, tall = 2.712, width = 1.951) {
  g.push(x, y, z, a)
  for (const s of [-1, 1]) {
    const dx = width * 0.387 * s
    g.cyl(dx, tall * 0.479, 0, 0.057, tall + 0.109, green57, 24, 0.006)
    for (const h of [0.201, 0.381, 1.153, tall - 0.201]) {
      g.cyl(dx, h, 0, 0.073, 0.088, brass, 26, 0.005)
      g.push(dx, h, 0.056)
      screw(g)
      g.pop()
    }
    g.box(dx, 0.068, 0, 0.254, 0.136, 0.285, cola, 0.029)
    for (const k of [-1, 1]) g.cyl(dx + 0.092 * k, 0.142, 0.082, 0.019, 0.031, chrome, 10)
  }
  const sy = tall - 0.251,
    h = sign === P.turn57 ? width / 3.955 : width / 3.181
  g.box(0, sy, 0.132, width + 0.118, h + 0.127, 0.12, cola, 0.021, 3)
  g.box(0, sy, 0.185, width + 0.068, h + 0.063, 0.071, brass, 0.013)
  g.print(0, sy, 0.227, width, h, sign, undefined, undefined, 0.344)
  for (const s of [-1, 1]) {
    g.push((width * 0.5 + 0.012) * s, sy, 0.209)
    screw(g)
    g.pop()
  }
  g.pop()
}
function badge(g: Stage, d: 0 | 4, x: number, y: number, z: number) {
  g.cyl(x, y - 0.302, z, 2.221, 0.572, cola, 144, 0.093, 3)
  g.cyl(x, y - 0.074, z, 2.038, 0.122, copper, 144, 0.047, 4)
  g.ring(x, y - 0.031, z, 1.806, 0.071, brass, 128, 11)
  g.print(x, y + 0.014, z, 3.558, 3.558, d === 4 ? P.num57_4 : P.num57_0, [-1, 0, 0], Z, 0.529)
  for (let i = 0; i < 24; i++) {
    const a = (i * PI) / 12
    g.push(x + 2.117 * cos(a), y - 0.023, z + 2.117 * sin(a), -a)
    g.box(0, 0.031, 0, 0.126, 0.032, 0.287, i % 2 ? gun : signalGold, 0.013)
    g.pop()
  }
}
function springHouse(g: Stage) {
  threshold(g, -4.221, 4.221, 3.154, true, green57, brass)
  deck(g, 0, 0, 4.369, 8.442, 8.738, { m: wet, throat: true, edgePaint: 1, surface: 'quay', support: 5.331, curb: false })
  g.box(0, 3.272, 1.341, 8.549, 0.254, 3.418, case57, 0.033)
  for (const s of [-1, 1]) {
    g.box(3.938 * s, 1.573, 2.473, 0.291, 3.237, 0.314, green57, 0.023)
    g.block(3.938 * s, 2.473, 0.291, 0.31, 3.227)
    rails(g, s * 4.063, 0, 4.295, 8.554, half, 1.041, 'rail', silver)
    rails(g, s * 2.873, 0, 8.599, 2.558, 0, 1.017, 'rail', silver)
    for (const h of [2.366, 2.451, 2.534]) g.box(3.938 * s, h, 2.473, 0.311, 0.037, 0.34, copper, 0.011)
    g.push(2.693 * s, 0, 8.433, PI)
    g.cyl(0, 0.783, 0, 0.128, 1.566, ink, 24, 0.016)
    for (let j = 0; j < 6; j++) g.cyl(0, j * 0.267 + 0.16, 0, 0.134, 0.118, j < 3 ? brick : signalGold, 24)
    signal(g, 0, 1.667, 0, 0.115, 0xff512d, 1.74)
    g.pop()
  }
  floodTube(g, 0, 3.043, 1.756, 2.855, 0xffefd4, 3.721)
  g.push(0, 2.629, 2.849, PI)
  plate(g, 0, 0, 0.051, 2.186, 0.678, P.dial57)
  g.pop()
  g.push(2.956, 0, 3.551, -1.944)
  g.box(0, 0.448, 0, 1.382, 0.885, 0.685, walnut, 0.032)
  g.box(0, 0.901, 0, 1.443, 0.055, 0.727, wood, 0.014)
  for (const s of [-1, 1]) g.box(s * 0.325, 0.478, 0.351, 0.594, 0.684, 0.024, case57, 0.009)
  g.block(0, 0, 1.411, 0.715, 0.956)
  g.push(0.255, 0.932, -0.054, -0.089).detail(97)
  phone(g, false)
  g.pop()
  g.push(-0.309, 0.944, 0.052, -0.134, half)
  g.box(0, 0, -0.015, 0.322, 0.217, 0.014, cream, 0.002)
  g.print(0, 0, 0.001, 0.305, 0.141, P.hush57)
  g.item('overtime57', 0, 0, 0, 0.183, 2.255)
  g.pop()
  g.pop()
  g.push(-2.71, 0, 3.688, 1.693)
  g.box(0, 1.226, 0, 1.179, 2.452, 0.51, green57, 0.069, 3)
  g.block(0, 0, 1.179, 0.51, 2.492)
  for (let k = 0; k < 7; k++) {
    const h = 0.384 + k * 0.262
    g.box(0, h, 0.27, 0.968, 0.201, 0.017, coal, 0.003)
    for (const s of [-1, 1]) g.box(s * 0.513, h, 0.277, 0.028, 0.118, 0.036, chrome)
    for (let j = -8; j <= 8; j++) {
      g.push(0.053 * j, h, 0.28, 0, half)
      g.cyl(0, 0, 0, 0.019, 0.022, j % 5 ? brass : rust, 12, 0.003)
      g.cyl(0, 0.013, 0, 0.012, 0.026, ink, 12)
      g.pop()
    }
  }
  plate(g, 0, 2.196, 0.298, 0.842, 0.249, P.key57)
  g.pop()
  g.pin('behind57', -0.113, 1.216, 0.666)
  mast(g, -2.757, 0, 8.323, P.rise57, PI - 0.149)
  arrow(g, 0, 0.014, 6.819, 0, 1.11)
  g.safe(0, 0, 1.298, 0, 3.562, 19.73, 1.34, '呼び出し')
  g.safe(0, 0, 6.29, -0.016, 1.406, 13.274, 1.966, '赤い桟橋')
  g.lesson(0.021, 6.27, 6.299, 4.871, 'つないだまま、赤い桟橋へ。走って跳ぶ。', 'linked !four57', 0)
  g.lesson(0.021, 6.27, 6.299, 4.871, 'Ｑで電話をかけると、赤い桟橋が浮かぶ。', '!linked !four57', 0)
}
// The line must be broken twice in very different places. Neither a
// missing cable nor falling while a step is submerged consumes the reach.
function ringWalk(g: Stage) {
  springHouse(g)
  link57(g, 0.014, 0.434, 12.627, 'left57')
  g.lesson(0.015, 12.57, 3.995, 4.6, '次は右の４へ。そこまで、電話を切らない。', '!four57', 0.434)
  g.pin('rouge57', 0.015, 0.462, 12.627)
  const x = -2.637,
    y = 0.743,
    z = 18.668
  deck(g, x, y, z, 4.52, 4.676, { surface: 'plate', m: line57, support: 6.282, edgePaint: 1 })
  badge(g, 4, x, y, z)
  g.safe(x, y, z, -5.563, 0.841, 24.691, 1.865, '４の足場')
  g.pin('four57', x, y + 0.099, z)
  g.pin('white57', -5.596, 0.541, 24.694)
  mast(g, x - 1.414, y, 16.662, P.rest57, -0.19, 2.524, 1.433)
  g.lesson(x, z, 4.741, 4.768, 'ここでＱ。電話を切って、白い桟橋を浮かべる。', 'linked !zero57', y)
  g.lesson(x, z, 4.742, 4.768, '右の白い桟橋から、大きな受話器の下へ。', '!linked !zero57', y)
  arrow(g, x - 0.642, y + 0.034, z + 1.848, -0.492, 0.624)
  link57(g, -5.596, 0.491, 24.694, 'white57', false)
  const post = -6.074,
    bar = 0.356,
    end = 30.758
  deck(g, post, bar, end, 4.163, 5.337, { surface: 'plate', m: green57, support: 5.841, edgePaint: 1 })
  for (let s of [-1, 1]) rails(g, post + s * 2.026, bar, end, 5.261, half, 1.001, 'rail', brass)
  // An adult handset at a child's scale. The centre sags lower than the
  // mouth and the ear. The clearance below its shell demands a crouch.
  g.push(post, bar + 1.502, end, 0.027, PI, -0.023, 18.444)
  receiver(g, bakelite, true)
  g.pop()
  for (const k of [-1, 1]) {
    g.cyl(post + 2.266 * k, bar + 0.874, end, 0.21, 1.869, brass, 48, 0.04)
    g.cyl(post + 2.266 * k, bar + 1.771, end, 0.251, 0.126, cola, 48, 0.037)
  }
  g.block(post, end, 5.272, 0.781, 1.667, bar + 1.033, 'soft')
  for (const k of [-1, 1]) g.block(post + k * 1.925, end, 1.527, 1.315, 2.53, bar, 'rail')
  cradleCable(g, [post - 2.832, bar + 2.144, end + 0.239], [-17.162, 16.465, 38.534], 5.61, 0.083, 17, curl57)
  g.pin('bar57', post, bar + 1.63, end)
  g.lesson(-5.931, 26.89, 4.672, 9.494, 'Ｃでかがんで、受話器の下をくぐる。', '!zero57', bar)
  arrow(g, post + 0.706, bar + 0.019, end + 1.892, 0.562, 0.789)
  const bx = -2.961,
    by = 0.123,
    bz = 37.33
  deck(g, bx, by, bz, 4.482, 4.66, { surface: 'plate', m: cola, support: 5.634, edgePaint: 1 })
  badge(g, 0, bx, by, bz)
  mast(g, bx - 1.5, by, bz + 1.96, P.rise57, PI - 0.18, 2.392, 1.402)
  g.pin('zero57', bx, 0.173, bz)
  g.safe(bx, by, bz, 0.343, 0.919, 43.373, 2.211, '０の足場')
  g.pin('black57', -7.81, 3.816, 24.112)
  g.pin('next57', -0.117, 0.447, 43.584)
  g.lesson(bx, bz, 4.444, 4.788, 'Ｑで家につないで、左奥の赤い桟橋へ。', '!linked !drop57', by)
  g.lesson(bx, bz, 4.444, 4.788, '走って赤い桟橋を渡る。白い輪で切る。', 'linked !drop57', by)
  arrow(g, bx + 0.779, by + 0.036, bz + 1.797, 0.54, 0.667)
  link57(g, 0.116, 0.445, 43.299, 'right57')
  link57(g, 2.674, 0.652, 49.272, 'long57', true, [1, 1, 1.202])
  link57(g, 2.446, 0.199, 56.012, 'cut57', true, [1.263, 1, 1.212])
  g.pin('stop57', 2.448, 0.21, 56.016)
  g.pin('up57', 2.274, 2.779, 59.291)
  g.pin('down57', 2.446, breakY57 + 1.63, 56.01)
  g.lesson(0.116, 43.299, 4.26, 4.688, '走ったまま、左へ跳ぶ。', 'linked !drop57', 0.445)
  g.lesson(2.674, 49.272, 4.194, 5.769, '正面、赤い桟橋の白い輪に向かって跳ぶ。', 'linked !drop57', 0.652)
  g.block(2.446, 58.969, 7.09, 0.334, 2.58, -0.109)
  mast(g, 2.446, 0.17, 58.962, P.turn57, PI, 2.28, 3.01)
  g.lesson(2.446, 56.011, 5.167, 5.646, 'Ｑで電話を切る。下に落ちて、やりすごす。', 'linked !drop57', 0.199)
  deck(g, 2.446, breakY57, 56.141, 6.421, 6.446, { surface: 'wood', edgePaint: 1, support: 4.114 })
  for (const k of [-1, 1]) rails(g, 2.446 + 3.113 * k, breakY57, 56.17, 6.222, half, 0.779, 'rail', green57)
  rails(g, 2.446, breakY57, 53.12, 6.421, 0, 1.119, 'rail', green57)
  arrow(g, 1.411, breakY57 + 0.007, 58.011, -0.38, 0.984)
  g.safe(2.446, breakY57, 56.141, 0.243, breakY57 + 1.17, 62.614, 2.841, '受話器の裏')
  g.lesson(2.446, 56.141, 6.423, 6.44, 'そのまま、向こうの灯りまで跳ぶ。', '!linked', breakY57)
}

// A living room floor suspended under the exchange. The bench and
// plugged-in handset are residues of the first evening in chapter one.
function table(g: Stage) {
  const y = breakY57 + 0.232,
    z = 65.945
  deck(g, 0, y, z, 9.681, 9.067, { surface: 'wood', support: 4.554, edgePaint: 1 })
  g.safe(0, y, 63.612, 0.041, y + 0.976, 67.316, 2.137, '海の家')
  g.push(0, y, z, PI)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      g.box(s * 3.412, 1.559, t * 2.972, 0.138, 3.124, 0.142, wood, 0.016, 3)
      g.block(s * 3.412, t * 2.972, 0.138, 0.142, 3.124)
      g.box(s * 3.412, 2.893, t * 2.972, 0.183, 0.239, 0.19, line57, 0.018)
    }
    g.box(s * 3.412, 3.021, 0, 0.196, 0.179, 6.554, walnut, 0.009)
    g.box(0, 3.164, s * 2.972, 7.472, 0.182, 0.189, bark, 0.014)
    rails(g, s * 4.632, 0, 0, 8.867, half, 0.752, 'rail', bark)
    g.box(s * 3.412, 0.574, -1.421, 0.088, 1.122, 2.876, case57, 0.009)
    g.block(s * 3.412, -1.421, 0.088, 2.876, 1.121)
    facade(g, 3.412 * s, 1.84, -1.479, 2.883, 1.433, -half * s, true, 3, sash)
    g.block(s * 3.412, -1.421, 0.088, 2.876, 1.288, 1.112)
    g.box(s * 2.711, 0.674, -2.883, 1.296, 1.363, 0.12, ash, 0.021)
    g.block(s * 2.711, -2.883, 1.296, 0.121, 1.363)
    g.push(s * 2.724, 1.358, -2.906, 0.54 * s)
    bowl(g, 0, 0, 0, 0.111, enamel, false, true)
    g.pop()
  }
  rails(g, 0, 0, -4.344, 9.307, 0, 0.787, 'rail', walnut)
  g.push(0.27, 0, -1.341)
  g.box(0, 0.818, 0, 1.875, 0.065, 0.824, wood, 0.014, 3)
  for (const s of [-1, 1])
    for (const t of [-1, 1]) g.box(0.868 * s, 0.418, 0.334 * t, 0.081, 0.817, 0.081, walnut, 0.016, 3)
  g.block(0, 0, 1.847, 0.824, 0.853)
  g.push(0.147, 0.851, 0.067, -0.071)
  phone(g, false)
  g.item('ringback57', 0, 0.125, 0, 0.175, 2.184)
  g.pin('rest57', 0, 0.187, -0.076)
  g.pop()
  g.push(-0.504, 0.867, 0.03, 0.163, half)
  g.box(0, 0, -0.008, 0.262, 0.371, 0.017, cream, 0.006)
  g.print(0, 0, 0.001, 0.223, 0.082, P.flat57)
  g.item('back57', 0, 0, 0, 0.136, 1.982)
  g.pop()
  g.push(1.128, 0, 0.736, -0.222)
  stool(g)
  g.block(0, 0, 0.391, 0.381, 0.332)
  g.pin('bunny57', 0, 0.327, 0)
  g.pop()
  g.pop()
  // A lamp connected to the wires overhead, light catches copper ribs.
  g.push(-0.077, 3.121, -0.736)
  g.cyl(0, -0.495, 0, 0.008, 0.99, ink, 16)
  g.cyl(0, -1.049, 0, 0.084, 0.143, brass, 48, 0.004)
  g.lathe(
    0,
    -1.065,
    0,
    [
      [0.431, -0.241],
      [0.411, -0.211],
      [0.369, -0.178],
      [0.156, -0.028],
      [0.155, 0.031],
      [0.152, 0.035],
      [0.093, 0.043],
      [0.056, 0.052]
    ],
    green57,
    79
  )
  g.ring(0, -1.306, 0, 0.43, 0.009, brass, 88, 8)
  g.cyl(0, -1.305, 0, 0.412, 0.004, lamp(0xffe5b5, 2.784), 81)
  g.ball(0, -1.294, 0, 0.081, 0.081, 0.081, lamp(0xffedc8, 6.877), 52, 31)
  g.light(0, -1.479, 0, 0xffd6a3, 3.242, 0.25)
  g.glow(0, -1.385, 0, 0xffbf72, 0.137, 0.256)
  g.pop()
  g.pop()
  g.pin('lamp57', 0, y + 1.511, 66.91)
}
function parasol(g: Mesh, m: Material) {
  const ribs = 10
  g.cyl(0, -0.416, 0, 0.009, 0.975, brass, 20)
  const q: V3[] = []
  for (let i = 0; i <= 24; i++) {
    const t = (PI * i) / 21
    q.push([0.066 * (1 - cos(t)), -0.87 - 0.066 * sin(t), 0])
  }
  g.tube(q, 0.019, wood, 12)
  g.cyl(0, 0.064, 0, 0.017, 0.091, zinc, 16, 0.004)
  g.cyl(0, -0.149, 0, 0.022, 0.092, gun, 18, 0.005)
  for (let i = 0; i < ribs; i++) {
    const angle = TAU / ribs,
      pts: V3[] = []
    g.push(0, 0, 0, i * angle)
    const fn = (u: number, v: number): V3 => {
      const r = 0.577 * (1 - v) + 0.012,
        h = 0.045 * r * sin(PI * u)
      return [sin(angle) * u * r, -0.611 * r * r - 0.063 * r + h, (1 - u + cos(angle) * u) * r + h]
    }
    for (const k of [-1, 1]) {
      g.grid(8, 12, 0.352, 0.688, m, (u, v) => {
        if (k < 0) u = 1 - u
        const a = u * angle,
          h = (1 - v) * 0.749 + 0.082
        return [...fn(u, v), k * sin(a) * h, k, k * cos(a) * h]
      })
    }
    for (let j = 0; j <= 12; j++) pts.push(fn(0, j / 12))
    g.tube(pts, 0.0048, gun, 6)
    g.ball(...pts[0], 0.009, 0.008, 0.01, copper, 12, 7)
    g.rod([0, -0.167, 0], pts[8], 0.0038, zinc, 7)
    g.pop()
  }
}
export const phaseParts57 = {
  left57: (g: Mesh) => leaf(g, true, -0.435),
  white57: (g: Mesh) => leaf(g, false, -0.077),
  right57: (g: Mesh) => leaf(g, true, 0.437),
  long57: (g: Mesh) => leaf(g, true, -0.043),
  cut57: (g: Mesh) => leaf(g, true, 2),
  wine57: (g: Mesh) => parasol(g, M(17, [1.919, 0.128, 0.095], 0.673, 0.419, 0.071, 0.09)),
  cotton57: (g: Mesh) => parasol(g, M(17, [1.815, 1.598, 1.169], 0.98, 0.773, 0.13, 0.144)),
  jade57: (g: Mesh) => parasol(g, M(17, [0.296, 0.679, 0.758], 0.997, 0.721, 0.084, 0.016))
}
const highUmbrellas = (() => {
  const result: { p: V3; roll: number; angle: number; f: number; r: number; k: number }[] = []
  const rng = rand(41571)
  for (let i = 0; i < 53; i++) {
    const x = (i % 2 ? 1 : -1) * rng(8.7, 20.45)
    const y = rng(0.484, 16.332)
    result.push({
      p: [x, y, rng(5, 74)],
      roll: rng(-0.722, 0.722),
      angle: rng(-PI, PI),
      f: rng(0.161, 0.478),
      r: rng(0.772, 1.797),
      k: i % 3
    })
  }
  result.push(
    { p: [-3.907, 3.014, 12.672], roll: -0.627, angle: -0.44, f: 0.461, r: 1.052, k: 0 },
    { p: [-3.656, 2.833, 23.67], roll: 0.285, angle: 1.58, f: 0.343, r: 0.926, k: 1 },
    { p: [3.219, 1.191, 37.695], roll: 0.517, angle: 2.1, f: 0.217, r: 1.031, k: 0 }
  )
  return result
})()
export function wind57(
  g: Stage,
  put: (id: string, m: mat4) => void,
  opt: { time: number; flags?: Record<string, boolean> }
) {
  if (g.id !== 'lastline') return
  for (let i = 0; i < highUmbrellas.length; i++) {
    const {
        p: [x, y, z],
        roll,
        angle,
        f,
        r,
        k
      } = highUmbrellas[i],
      a = opt.time * f + angle * 3.94
    const cy = y + 0.478 * sin(a) + 0.075 * cos(2.63 * a)
    put(
      ['wine57', 'cotton57', 'jade57'][k],
      pose(
        [x + 0.236 * cos(a), cy, z + 0.193 * cos(a * 1.984)],
        angle + 0.263 * a,
        roll + 0.216 * sin(a),
        PI + 0.614 * cos(a),
        r
      )
    )
  }
}
// Windows on the gable walls are visible from the landing. Recess the
// panes behind the pipe runs. A strip of paper flaps on one of the shutters.
function sideLight(g: Stage, w: number, h: number, d: number, i: number, j: number) {
  for (const k of [-1, 1]) {
    g.push(w * k * 0.5, 0, 0, k * half)
    for (let f = -1.48; f > -h + 0.541; f -= 3.31) {
      const n = i % 3 === 0 && f > -2 ? 1 : 2
      for (let t = 0; t < n; t++) {
        const xx = n === 1 ? -0.452 : (t ? -1 : 1) * d * 0.231
        const width = n === 1 ? 3.54 : 1.752
        const dusk =
          i % 3 || j > 0
            ? M(1, [0.19, 0.231, 0.249], 1.1, 0.11, 0.583)
            : M(17, [1.26, 0.59, 0.2], 0.61, 0.723, 0.069, 0.784)
        g.push(xx, f, 0)
        g.box(0, -0.03, 0.025, width + 0.282, 1.661, 0.133, case57, 0.031)
        g.box(0, 0, 0.091, width + 0.09, 1.391, 0.062, sash, 0.017)
        g.box(0, 0, 0.124, width, 1.313, 0.016, dusk)
        for (let b = 1; b <= 5; b++) g.box(width * (b / 6 - 0.5), 0, 0.146, 0.027, 1.307, 0.042, cola, 0.005)
        g.box(0, 0.336, 0.143, width, 0.035, 0.049, cola)
        g.box(0, 0.795, 0.161, width + 0.251, 0.072, 0.393, green57, 0.014)
        g.box(0, -0.765, 0.122, width + 0.422, 0.091, 0.291, ash, 0.009)
        if ((i + t) % 3 === 0) {
          for (let v = 0; v < 8; v++)
            g.box(width * 0.237, 0.615 - 0.152 * v, 0.193, width * 0.523, 0.144, 0.043, green57, 0.006)
        }
        g.pop()
      }
    }
    for (const sign of [-1, 1]) {
      const x = sign * (d * 0.5 - 0.38)
      g.cyl(x, -h * 0.52, 0.134, 0.061, h, rust, 18)
      g.box(sign * d * 0.5, -h * 0.501, 0, 0.182, h + 0.112, 0.156, line57, 0.014)
      for (let y = -h + 0.218; y < 0; y += 1.564) g.cyl(x, y, 0.134, 0.085, 0.104, chrome, 21, 0.014)
    }
    g.box(0, -0.041, 0.066, d + 0.144, 0.173, 0.19, green57, 0.021)
    if (k === 1 && h > 4.5) {
      const t = [P.store, P.coop55, P.shop55, P.street55][i % 4]
      g.box(0, -3.044, 0.082, d - 0.825, 0.98, 0.224, green57, 0.051)
      g.print(0, -3.044, 0.202, 3.121, 0.881, t, undefined, undefined, 0.237)
    }
    g.pop()
  }
}
function sunkenStreet(g: Stage) {
  const pick = rand(18372)
  const rock = M(11, 0x4d4849, 6.842, 0.717)
  for (let n = 0; n <= 22; n++) {
    const a = (TAU * n) / 23
    hill(g, 165 * sin(a), 33 + 155 * cos(a), pick(38, 72), pick(9, 36), -a, rock)
  }
  // The same two streets repeat above and below the exchange. The roof
  // ridges and meter boxes point down at the cable instead of at the sky.
  for (const s of [-1, 1]) {
    const centres: V3[] = []
    for (let i = 0; i < 11; i++) {
      const x = s * (pick(15.441, 23.67) + (i % 3 ? 0 : 5.711)),
        z = 1.37 + i * 8.617
      const w = pick(4.644, 8.336),
        h = pick(5.783, 9.121),
        level = pick(9.347, 18.623)
      const a = -s * half + pick(-0.386, 0.386)
      g.push(x, level, z, a, 0, PI + pick(-0.266, 0.266)).detail(4)
      g.box(0, -h / 2, 0, w, h, 6.256, [green57, stucco, ash, line57, case57][i % 5], 0.056)
      g.box(0, -h - 0.115, 0, w + 0.591, 0.403, 6.571, coal, 0.043)
      g.box(0, 0, 0, w + 0.694, 0.241, 6.88, bark, 0.056)
      rooftop(g, 0, 0.071, 0, w + 0.78, 7.217, 1.684, 0, i % 3 === 0, i % 2 ? tile : green57)
      sideLight(g, w, h, 6.256, i, -1)
      for (let j = 0; j < 2; j++) {
        const y = -1.57 - 3.065 * j
        facade(g, -0.176, y, 3.198, w - 0.891, 1.711, -0.018, (i + 2 * j) % 4 !== 0, 4, sash)
        g.box(0, y - 0.92, 3.39, w - 0.397, 0.091, 0.78, stucco, 0.016)
        g.box(0, y - 0.37, 3.72, w - 0.493, 0.044, 0.044, green57)
        for (let dx = -w / 2 + 0.371; dx < w / 2 - 0.346; dx += 0.319)
          g.box(dx, y - 0.636, 3.725, 0.022, 0.614, 0.022, green57)
      }
      if (i % 2) canopy(g, 0, -4.727, 3.149, w, 1.039, 0, i % 3 ? salmon : green57)
      if (i % 4 === 1) ac(g, w * 0.38, -3.122, 3.705, 0, 1.167, true)
      if (i % 3 !== 1) aerial(g, w * 0.23, 1.349, -0.19, 3.493, 0.627)
      g.pop()
      const q: V3 = [x - s * 4.721, level - 4.167, z]
      centres.push(q)
      const q0 = centres[i - 1]
      if (q0)
        for (const h of [-0.13, 0, 0.19])
          wire(g, [q0[0], q0[1] + h, q0[2]], [q[0], q[1] + h, q[2]], pick(0.696, 1.214), 0.026, cola)
      g.push(s * (abs(x) + 6.91), -6.76, z, a, pick(-0.16, 0.16), pick(-0.243, 0.243)).detail(4)
      const hi = pick(3.5, 8.064)
      g.box(0, hi / 2, 0, w + 1.91, hi, 7.634, i % 2 ? sash : stucco)
      g.box(0, hi, 0, w + 2.215, 0.276, 8.044, stucco)
      facade(g, 0.072, hi - 1.668, 3.817, w, 1.764, 0, false, 4)
      g.push(0, hi, 0)
      sideLight(g, w + 1.91, hi, 7.634, 1 + i, 1)
      g.pop()
      if (i % 2) rooftop(g, 0, hi, 0, w + 2.846, 8.817, 1.579, 0)
      g.pop()
    }
    g.push().detail(6)
    for (let i = 1; i < 5; i++) {
      const x = s * pick(12.12, 16.81),
        z = i * 15.446
      power(g, x, -5.87, z, 12.617, pick(0.11, 0.36), false)
      wire(g, [x, 6.32, z], [x + s * 6.118, 9.224, z + 0.3], 1.157, 0.036)
    }
    cradleCable(g, [s * 4.819, -5.899, 5.491], [s * 12.03, 10.92, 23.905], 2.833, 0.084, 19)
    cradleCable(g, [s * 14.93, 9.227, 52.391], [s * 10.983, 6.154, 77.582], 8.436, 0.119, 22, curl57)
    for (let i = 0; i < 7; i++) {
      const x = s * pick(8.84, 14.772),
        z = 5 + i * 10.62
      const h = pick(0.02, 6.337)
      g.push(x, h, z, -half * s - 0.118)
      g.cyl(0, -7, 0, 0.115, 14, cola, 27)
      for (const y of [-2.06, -1.981, -1.228, -1.158, -0.38, -0.273]) g.cyl(0, y, 0, 0.133, 0.047, brick, 24)
      g.push(0, 0.092, 0, -0.097, i % 3 === 0 ? 0.386 : 1.385 + 0.118 * i)
      voiceHorn(g)
      g.pop()
      g.pop()
    }
    g.pop()
  }
}
function surging(g: Stage) {
  g.push().detail(1)
  const band = 66
  function dist(k: number, m: number, r: number) {
    const n = (2 * (k - band)) / m - 1
    return n * r * (0.887 + 0.113 * n * n) + Math.sign(n) * 228 * ((max(0, abs(n) - 1) * m * 0.5) / band) ** 2.122
  }
  g.grid(634 + 2 * band, 856 + 2 * band, 68, 92, trace(pool, 12), (u, v, i, j) => [
    dist(i, 634, 34),
    -4.82,
    34 - dist(j, 856, 46),
    0,
    1,
    0
  ])
  g.pop()
}
export function lastline(g: Stage) {
  skyLights(g, 0.244, 3.022, 0.173, 0.619, 0xffc18a)
  ringWalk(g)
  table(g)
  if (!g.layoutOnly) {
    surging(g)
    sunkenStreet(g)
  }
  exchangeWheel(g)
}
