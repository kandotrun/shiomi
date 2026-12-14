import { M, type Mesh } from '../graphics/mesh.ts'
import {
  type Stage,
  brass,
  cream,
  ivory,
  zinc,
  copper,
  rubber,
  gun,
  ink,
  rust,
  wood,
  walnut,
  paper,
  chrome,
  marine,
  cloth
} from './stage.ts'
import { PI, half, TAU, sin, cos, type V3 } from '../core/math.ts'
import { voiceHorn, wire } from './mast46.ts'
import { P } from './type.ts'
import { deck, rails, arrow, edge, yellow, rope } from './routes.js'
import { desk, book, deskLamp } from './objects.js'
import { signal } from './lamps.ts'
import { landing49, z49 } from '../play/hoist49.ts'
import { head50 as floor, row50 as row } from '../play/assembly50.ts'
import { plate } from './timeBell.ts'
import { laundry50 } from './laundry50.ts'

const red = M(2, [1.375, 0.313, 0.139], 0.942, 0.354, 0.204, 0.026)
const green = M(2, [0.211, 0.57, 0.542], 1.142, 0.388, 0.252)
const iron = M(4, [0.67, 0.811, 0.867], 0.796, 0.52, 0.471)
const handle = M(13, [2.13, 1.521, 0.638], 0.233, 0.247, 0.012, 0.084)
const string = M(17, [2.213, 2.009, 1.762], 0.106, 0.633, 0, 0.232)
const lip = M(2, [2.053, 1.41, 0.441], 0.924, 0.33, 0.27, 0.099)
const dot = M(0, [2.17, 0.371, 0.102], 0.16, 0.226, 0.2, 1.5)
const first = -5.666,
  low = 14.388

function post(g: Stage, x: number, y: number, z: number, height: number) {
  g.push(x, y, z)
  g.box(0, 0.036, 0, 0.217, 0.073, 0.24, iron, 0.013)
  g.cyl(0, 0.091, 0, 0.102, 0.051, brass, 21, 0.004)
  g.cyl(0, height * 0.5, 0, 0.057, height, green, 26, 0.011)
  for (const d of [0.19, 0.29, height - 0.18, height - 0.077]) g.cyl(0, d, 0, 0.06, 0.047, cream, 24, 0.005)
  g.ball(0, height, 0, 0.065, 0.056, 0.065, copper, 26, 14)
  g.pop()
}
export function bridgeGate50(g: Mesh) {
  g.box(0, 0.888, 0, 1.611, 0.104, 0.123, red, 0.018, 3)
  for (let i = -3; i <= 3; i++) g.box(i * 0.21, 0.888, 0, 0.087, 0.105, 0.124, cream, 0.011, 3)
  for (const d of [-1, 1]) {
    g.box(d * 0.778, 0.46, 0, 0.083, 0.881, 0.091, zinc, 0.009)
    g.cyl(d * 0.777, 0.901, 0, 0.059, 0.156, brass, 18, 0.008)
  }
  g.rod([-0.744, 0.485, 0], [0.744, 0.485, 0], 0.018, rubber, 12)
}

function bell(g: Stage) {
  const a = -9.171
  g.push(a, landing49, z49 - 0.939)
  g.item('bellCord50', 0.066, 1.263, 0.299, 0.413, 2.681)
  g.block(0, 0, 1.09, 0.327, 2.21)
  if (!g.layoutOnly) {
    for (const s of [-1, 1]) post(g, s * 0.437, 0, -0.051, 2.302)
    g.box(0, 1.945, 0, 1.157, 0.602, 0.219, green, 0.049, 4)
    g.box(0, 1.944, 0.082, 1.134, 0.552, 0.094, cream, 0.028, 4)
    plate(g, 0, 1.884, 0.13, 1.016, 0.286, P.cord50)
    g.box(0, 2.219, 0.106, 1.184, 0.049, 0.339, zinc, 0.017)
    for (let i = -2; i <= 2; i++) signal(g, i * 0.185, 2.121, 0.142, 0.0257, i === 0 ? 0xffc269 : 0xff7235, 0.484)
    g.box(0.04, 1.82, 0.091, 0.083, 0.069, 0.398, brass, 0.013)
    g.tube(
      [
        [0.04, 1.875, 0.26],
        [0.056, 1.736, 0.294],
        [0.042, 1.527, 0.316],
        [0.061, 1.384, 0.317]
      ],
      0.0144,
      string,
      14
    )
    g.lathe(
      0.068,
      1.381,
      0.313,
      [
        [0.021, 0.041],
        [0.039, 0.028],
        [0.044, 0.007],
        [0.027, -0.083],
        [0.066, -0.125],
        [0.071, -0.165],
        [0.061, -0.179],
        [0.041, -0.201],
        [0.002, -0.211]
      ],
      handle,
      42
    )
    g.ring(0.068, 1.391, 0.313, 0.041, 0.005, brass, 36, 7)
    g.ring(0.068, 1.243, 0.313, 0.068, 0.006, red, 36, 7)
    g.light(0.058, 1.963, 0.393, 0xffd194, 0.31, [0.311, 0.621, 0.281])
    wire(g, [-0.408, 1.831, -0.063], [-3, 1.222, -0.108], 0.472, 0.027, rubber)
  }
  g.pop()
  g.lesson(-9.64, z49, 2.671, 2.048, '左の手すりに下がっているひもを引く。', 'loft49 !timeboard50', landing49)
  g.phase(
    '!timeboard50',
    'bridgeGate50',
    [-8.355, landing49, z49],
    -half,
    (h) => h.block(0, 0, 1.942, 0.198, 1.779),
    [0, -1.239, 0]
  )
  edge(g, -8.393, landing49 + 0.009, z49, 2.011, -half)
}

function task(g: Stage) {
  const x = 7.602
  g.push(x, floor, row, -half)
  g.item('desk50', 0.016, 1.266, 0.226, 0.473, 2.721)
  g.pin('stand50', 0.026, 1.472, 0.219)
  g.block(0, 0, 1.936, 0.854, 1.068)
  if (g.layoutOnly) {
    g.pop()
    return
  }
  desk(g, 0, 1.021, 0, 1.872, 0.842, walnut)
  g.box(0, 1.023, 0, 1.919, 0.056, 0.883, wood, 0.023)
  plate(g, 0, 0.752, 0.447, 1.133, 0.315, P.dry50)
  for (const s of [-1, 1]) {
    g.rod([s * 0.791, 0.224, -0.307], [s * 0.791, 0.224, 0.318], 0.027, rust, 14)
    g.rod([s * 0.78, 0.227, -0.292], [-s * 0.78, 0.227, -0.292], 0.0393, wood, 14)
  }
  deskLamp(g, -0.732, 1.051, -0.22, -0.208, true)
  book(g, 0.594, 1.082, -0.057, 0.261, 0.049, 0.371, green, 0.284)
  book(g, 0.637, 1.139, -0.128, 0.219, 0.048, 0.351, red, -0.212)
  for (let i = 0; i < 7; i++) g.box(-0.363 + 0.0036 * i, 1.052 + 0.0027 * i, 0.141, 0.216, 0.0021, 0.316, paper, 0.00063)
  g.push(-0.411, 1.079, 0.131, 0.323, 0, half)
  g.cyl(0, 0, 0, 0.0068, 0.188, handle, 6)
  g.cyl(0, 0.097, 0, 0.007, 0.012, brass, 12)
  g.cyl(0, 0.104, 0, 0.006, 0.011, red, 12)
  g.pop()
  g.box(0.016, 1.084, 0.116, 0.315, 0.071, 0.284, rubber, 0.029, 4)
  g.box(0.016, 1.117, 0.11, 0.296, 0.041, 0.258, gun, 0.017, 4)
  for (const s of [-1, 1]) {
    g.cyl(0.016 + s * 0.094, 1.145, 0.141, 0.024, 0.023, s < 0 ? dot : ink, 21, 0.005)
  }
  g.tube(
    [
      [0.016, 1.118, 0.063],
      [0.016, 1.223, 0.056],
      [0.016, 1.316, 0.072],
      [0.016, 1.395, 0.102],
      [0.016, 1.438, 0.17]
    ],
    0.0157,
    gun,
    18
  )
  for (let i = 0; i < 14; i++) g.ring(0.016, 1.153 + i * 0.012, 0.064, 0.0155, 0.0038, rubber, 15, 5)
  g.push(0.016, 1.45, 0.187, 0, -0.268, 0.039)
  g.ball(0, 0, 0, 0.083, 0.121, 0.068, ink, 34, 18)
  for (let i = -6; i <= 6; i++) {
    const k = Math.sqrt(1 - (i / 7) ** 2)
    g.push(0, 0.016 * i, 0, 0, 0, 0, [1, 1, 0.88])
    g.ring(0, 0, 0, 0.079 * k, 0.0067, i === 0 ? brass : chrome, 37, 8)
    g.pop()
  }
  g.box(0, 0, 0.062, 0.018, 0.162, 0.009, zinc, 0.004)
  g.pop()
  g.tube(
    [
      [0.039, 1.092, -0.017],
      [0.136, 1.06, -0.182],
      [0.287, 1.06, -0.392],
      [0.331, 0.976, -0.486],
      [0.21, 0.372, -0.453],
      [0.392, 0.116, -0.323],
      [0.81, 0.044, -0.437]
    ],
    0.0089,
    rubber,
    8
  )
  g.light(-0.421, 1.697, 0.231, 0xffd483, 0.494, [0.631, 0.799, 0.528])
  g.pop()
}

// No posts down to the water. The washing line is a maintenance gantry
// hung from the return side of the PA mast on diagonal bracing.
function loft(g: Stage) {
  g.push(0.86, 15.887, 48.892, 0.03, half + 0.092, 0, 1.137)
  voiceHorn(g)
  g.pop()
  g.push(0.86, 15.861, 51.87)
  g.light(0, 0, -0.339, 0xff974f, 1.024, [1.14, 0.925, 0.907])
  g.pop()
  g.rod([0.86, 15.403, 48.933], [0.86, 15.326, 46.01], 0.219, iron, 24)
  for (let i = -1; i <= 1; i++) {
    const x = 4.311 * i
    const a: V3 = [x, floor - 0.326, 55.339]
    const foot: V3 = [0.86 + 2.49 * i, 8.03, 48.652]
    g.rod(a, foot, 0.138, green, 24)
    g.rod([x, floor - 0.423, 54.148], [0.86 + 2.49 * i, 10.987, 48.652], 0.093, iron, 19)
    g.rod([x, floor - 0.756, row], [0.86 + 2.49 * i, 14.35, 48.652], 0.108, cream, 19)
    g.cyl(x, floor - 0.489, row, 0.232, 0.521, rust, 26, 0.031)
    wire(g, [x, floor - 0.414, 55.276], [0.86 + 2.259 * i, 12.231, 48.88], 1.374, 0.042, rubber)
  }
  for (const s of [-1, 1]) {
    const x = s * 4.512
    post(g, x, floor, 53.88, 2.848)
    g.rod([x, floor - 0.423, 53.89], [x, floor - 0.326, 55.356], 0.117, iron, 19)
    g.rod([x, floor + 0.108, 53.882], [x, floor - 0.543, 53.882], 0.091, gun, 17)
    g.rod([x, floor - 0.302, 53.872], [x + 1.63 * s, floor - 0.291, 53.872], 0.141, iron, 21)
    signal(g, x, floor + 2.887, 53.88, 0.081, 0xff8352, 1.117)
    wire(g, [x, floor + 2.828, 53.873], [0.86 + s * 1.293, 19.142, 47.866], 0.368, 0.031, iron)
    wire(g, [x + (s > 0 ? 0.171 : 1.721) * s, floor - 0.361, 55.113], [0.86 + s * 1.923, 18.23, 47.85], 0.197, 0.051, zinc)
    g.rod([x + s * 1.839, floor - 0.211, 55.077], [x - s * 0.518, floor - 0.224, 55.079], 0.093, green, 13)
  }
  g.rod([-5.682, low - 0.256, z49], [-5.682, floor - 0.331, 55.341], 0.213, iron, 18)
  g.rod([-5.682, low - 0.426, z49], [-1.827, 9.637, 48.547], 0.117, cream, 17)
  g.rod([-5.682, low - 0.271, z49], [-4.467, floor - 0.292, row], 0.129, green, 16)
  for (let i = 0; i < 14; i++) {
    g.box(-4.033 + i * 0.637, floor + 0.013, row + 0.749, 0.343, 0.025, 0.093, i % 2 === 0 ? lip : ink, 0.009)
    g.box(-4.033 + i * 0.637, floor + 0.013, row - 0.749, 0.343, 0.025, 0.093, i % 2 === 0 ? lip : ink, 0.009)
  }
  g.push(-4.56, floor, 53.868, -half + 0.421)
  plate(g, 0, 1.072, 0.067, 0.858, 0.221, P.down50)
  g.pop()
  g.push(first, low, z49 - 1.063)
  g.box(0, 1.274, 0, 0.633, 0.691, 0.06, walnut, 0.017)
  plate(g, 0, 1.711, 0.014, 0.812, 0.224, P.dry50)
  g.box(0.021, 1.284, 0.042, 0.342, 0.436, 0.019, paper, 0.009)
  for (let i = 0; i < 6; i++) {
    g.box(0.013, 1.404 - 0.044 * i, 0.053, 0.197 + 0.034 * cos(0.5 + 1.3 * i), 0.008, 0.003, ink, 0.001)
  }
  for (const s of [-1, 1]) g.ball(0.136 * s, 1.46, 0.057, 0.019, 0.019, 0.012, red, 12, 8)
  g.pop()
  laundry50(g)
}

export function roll50(g: Stage) {
  bell(g)
  deck(g, first, low, z49, 2.291, 2.332, { surface: 'plate', curb: false })
  edge(g, first - 1.083, low + 0.012, z49, 2.136, half, lip)
  edge(g, first, low + 0.012, z49 + 1.113, 2.194, 0, lip)
  arrow(g, first, low + 0.006, z49 + 0.128, PI, 0.794)
  rails(g, first, low, z49 - 1.105, 2.197, 0, 1.087, 'rail', cream)
  rails(g, first + 1.088, low, z49, 2.213, half, 1.042, 'rail', green)
  g.item('roster50', first, low + 1.281, z49 - 0.992, 0.287, 1.889)
  g.pin('yellow50', first, low + 0.28, z49)
  deck(g, first, floor, row, 2.87, 2.56, { surface: 'plate', curb: false })
  edge(g, first, floor + 0.013, row - 1.197, 2.634, PI, lip)
  rails(g, first - 1.379, floor, row, 2.407, half, 1.016, 'rail', cream)
  rails(g, first, floor, row + 1.183, 2.77, 0, 1.049, 'rail', red)
  g.safe(first, floor, row, -1.71, floor + 1.105, row, 1.448, '物干し台')
  g.pin('cloth50', 0.301, 16.57, 53.848)
  g.pin('laundry50', -2.789, 16.651, 53.736)
  g.pin('blast50', 0.86, 15.858, 51.334)
  g.pin('row50', 2.614, 16.783, 54.032)
  g.lesson(first, z49 + 0.16, 2.226, 2.58, '右へ。白いシャツの横の台に跳ぶ。', 'timeboard50 !front50', low)
  g.lesson(-4.933, row, 3.128, 2.565, 'Ｃを押したまま、細い通路を渡る。', 'front50 !quiet50', floor)
  g.lesson(5.851, row, 2.653, 2.855, '机の前でＣを離す。', 'front50 !quiet50', floor)
  deck(g, 0.304, floor, row, 9.082, 1.599, { surface: 'wood', curb: false, thick: 0.162, tag: 'wood' })
  arrow(g, -4.941, floor + 0.009, row, -half, 0.736)
  deck(g, 6.511, floor, row, 3.341, 3.068, { surface: 'wood', curb: false, tag: 'wood' })
  rails(g, 6.429, floor, row + 1.466, 3.23, 0, 1.04, 'rail', green)
  rails(g, 8.117, floor, row, 2.791, half, 1.023, 'rail', red)
  g.safe(5.819, floor, row, 7.347, floor + 1.409, row, 1.059, '日直の教卓')
  task(g)
  if (!g.layoutOnly) loft(g)
}
