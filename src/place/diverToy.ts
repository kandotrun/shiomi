// A wind-up tin diver. The only removable mass is the M5 screw in
// the right sole. Use the same casting at both scales in this sequence.
import { type Mesh, type Material, M, solid } from '../graphics/mesh.ts'
import { half, PI, TAU, sin, cos, rand } from '../core/math.ts'
import { brass, copper, chrome, ink, ivory, gun, rubber, coal } from './stage.ts'
import { P } from './type.ts'
const shell = M(2, 0xeaa539, 0.079, 0.227, 0.496)
const rim = M(1, 0xe35327, 0.103, 0.179, 0.485)
const paint = M(2, 0x22858e, 0.122, 0.319, 0.49)
const navy = M(0, 0x182d39, 0.099, 0.299, 0.52)
const dark = solid(0x180f14, 0.193, 0.37)
const glass = M(1, 0x0c323c, 0.14, 0.065, 0.757, 0.037)
const age = M(4, 0x9e6958, 0.079, 0.476, 0.607)
const mark = M(1, 0xfff2bc, 0.032, 0.216, 0.223, 0.132)
export function bolt41(g: Mesh) {
  // Local origin at the base of the head, plus y is into the boot.
  g.cyl(0, -0.00199, 0, 0.00511, 0.00397, chrome, 48, 0.00062)
  for (let s of [-1, 1]) g.box(0.0021 * s, -0.004, 0, 0.00313, 0.00013, 0.000895, ink, 0.00006)
  g.cyl(0, 0.009, 0, 0.0026, 0.018, gun, 32, 0.00022)
  const seam: [number, number, number][] = []
  for (let i = 0; i <= 294; i++) {
    let a = (i / 14) * TAU
    seam.push([0.00256 * sin(a), 0.00026 + (0.01693 * i) / 294, 0.00256 * cos(a)])
  }
  g.tube(seam, 0.000304, chrome, 7)
  g.cyl(0, 0.0181, 0, 0.00228, 0.00039, copper, 40, 0.00011)
}
function seam(g: Mesh, y: number, r: number, m: Material) {
  g.ring(0, y, 0, r, 0.0007, m, 76, 8)
}
export function tinFigure(g: Mesh) {
  // Earrings of rust below the brass grommets, the foil crimp on each
  // half of the helmet and the wear from all those trips to the bottom.
  for (let s of [-1, 1]) {
    g.push(s * 0.0142, 0, 0, s * 0.124)
    g.cyl(0, 0.0383, 0, 0.0112, 0.034, paint, 50, 0.00281)
    for (let i = 0; i < 4; i++) g.ring(0, 0.031 + i * 0.00398, 0, 0.01114, 0.00064, navy, 44)
    g.lathe(
      0,
      0,
      0,
      [
        [0.0047, 0.0009],
        [0.0104, 0.0009],
        [0.0127, 0.004],
        [0.0122, 0.021],
        [0.013, 0.0247],
        [0.0111, 0.0286],
        [0.007, 0.029]
      ],
      rim,
      52
    )
    g.ball(0, 0.0101, 0.00831, 0.01223, 0.00998, 0.01871, rim, 63, 31)
    g.push(0, 0, 0.005, 0, 0, 0, [1, 1, 1.5])
    g.lathe(
      0,
      0,
      0,
      [
        [0.012, 0.0004],
        [0.0133, 0.0011],
        [0.01355, 0.0039],
        [0.012, 0.0041]
      ],
      navy,
      52
    )
    g.ring(0, 0.0039, 0, 0.01318, 0.00087, brass, 52)
    g.pop()
    g.ring(0, 0.024, 0, 0.01283, 0.00124, ivory, 51)
    g.ring(0, 0.027, 0, 0.01144, 0.00083, shell, 52)
    // The sole is inset behind the rolled lip.
    g.cyl(0, 0.00139, 0.004, 0.01076, 0.00144, coal, 45, 0.00022)
    g.cyl(0, 0.00139, 0.016, 0.0069, 0.00156, navy, 45, 0.00029)
    g.cyl(0, 0.000644, 0, 0.00575, 0.00054, dark, 47, 0.00012)
    g.ring(0, 0.00055, 0, 0.0055, 0.0005, s === -1 ? brass : gun, 45)
    if (s > 0) g.cyl(0, 0.000398, 0, 0.0048, 0.00074, shell, 39, 0.00019)
    for (let j = 0; j < 3; j++) g.box(0, 0.00066, 0.012 + j * 0.0032, 0.011, 0.00095, 0.00147, brass, 0.00036)
    g.pop()
  }
  g.push(0, 0, 0, 0, 0, 0, [1, 1, 0.801])
  g.lathe(
    0,
    0,
    0,
    [
      [0.0021, 0.044],
      [0.0172, 0.0431],
      [0.0229, 0.0443],
      [0.026, 0.0466],
      [0.0288, 0.052],
      [0.0295, 0.063],
      [0.0279, 0.085],
      [0.0257, 0.093],
      [0.02, 0.102],
      [0.01, 0.1024]
    ],
    paint,
    94
  )
  seam(g, 0.0477, 0.0271, chrome)
  seam(g, 0.0518, 0.02856, navy)
  g.lathe(
    0,
    0,
    0,
    [
      [0.02971, 0.057],
      [0.02991, 0.0633]
    ],
    rim,
    97
  )
  seam(g, 0.0629, 0.02971, brass)
  seam(g, 0.0571, 0.0296, brass)
  g.pop()
  g.box(0, 0.05991, 0.02428, 0.0119, 0.0076, 0.00381, brass, 0.0012)
  g.box(0, 0.05991, 0.02603, 0.00828, 0.00496, 0.00109, dark, 0.00073)
  g.box(0, 0.05991, 0.02678, 0.00116, 0.0057, 0.001, brass)
  for (let s of [-1, 1]) {
    g.push(s * 0.02781, 0.0843, 0.000611, 0, -0.294 + s * 0.343, s * (0.391 + s * 0.107))
    g.ball(0, 0.0008, 0, 0.0117, 0.01311, 0.0124, shell, 56, 27)
    g.cyl(0, -0.0122, 0, 0.01084, 0.0228, paint, 56, 0.002)
    for (let i = 0; i < 3; i++) g.ring(0, -0.006 - i * 0.00239, 0, 0.01068, 0.000851, navy, 40)
    g.cyl(0, -0.0239, 0, 0.01076, 0.00549, rim, 49, 0.000771)
    g.ball(0, -0.0344, 0, 0.00904, 0.01143, 0.01029, navy, 56, 27)
    g.ball(-s * 0.00537, -0.03179, 0.00619, 0.00472, 0.00658, 0.00594, navy, 37, 17)
    g.push(s * 0.0111, 0.0007, 0, 0, 0, -s * half)
    g.cyl(0, 0, 0, 0.00577, 0.00186, brass, 41, 0.00051)
    g.cyl(0, 0.0011, 0, 0.00321, 0.00154, chrome, 39, 0.00046)
    g.box(0, 0.00191, 0, 0.00521, 0.00011, 0.00068, coal, 0.00004)
    g.pop()
    g.pop()
    g.rod([s * 0.01524, 0.088, 0.01861], [s * 0.0091, 0.0641, 0.02257], 0.00295, shell, 22)
    g.ball(s * 0.0113, 0.07423, 0.02213, 0.00242, 0.00256, 0.00166, chrome, 27, 15)
    g.tube(
      [
        [s * 0.026, 0.106, -0.005],
        [s * 0.035, 0.111, -0.014],
        [s * 0.039, 0.112, -0.023],
        [s * 0.037, 0.101, -0.03],
        [s * 0.026, 0.087, -0.031],
        [s * 0.014, 0.079, -0.026]
      ],
      0.00263,
      rubber,
      21
    )
  }
  g.box(0, 0.074, -0.0265, 0.033, 0.045, 0.012, navy, 0.0044)
  g.box(0, 0.076, -0.033, 0.028, 0.018, 0.0029, brass, 0.0023)
  g.push(0, 0.076, -0.0347, PI)
  g.print(0, 0, 0, 0.0258, 0.00855, P.tin41)
  g.pop()
  g.cyl(0, 0.0945, 0, 0.0329, 0.0081, navy, 88, 0.0026)
  g.ring(0, 0.0953, 0, 0.03243, 0.00207, brass, 88)
  g.ring(0, 0.0991, 0, 0.02867, 0.00187, rim, 94)
  g.ball(0, 0.1241, 0, 0.03736, 0.0355, 0.03712, shell, 120, 63)
  g.ring(0, 0.12541, 0, 0.0373, 0.00076, brass, 124)
  g.cyl(0, 0.1588, 0, 0.0086, 0.0043, rim, 53, 0.00075)
  g.cyl(0, 0.161, 0, 0.006, 0.0017, chrome, 45, 0.00086)
  g.push(0, 0.127, 0, 0, half - 0.042)
  // Enamel window. A stamped face with its eyes slightly off-register.
  g.cyl(0, 0.028, 0, 0.0256, 0.0104, rim, 97, 0.00131)
  g.ring(0, 0.03277, 0, 0.02489, 0.00146, copper, 98)
  g.cyl(0, 0.0331, 0, 0.02183, 0.00313, navy, 100, 0.000797)
  g.ring(0, 0.03457, 0, 0.0212, 0.00132, ivory, 98)
  g.ball(0, 0.03258, 0, 0.02028, 0.00526, 0.02028, glass, 114, 40)
  for (let i = 0; i < 10; i++) {
    let t = (i * TAU) / 10
    g.ball(0.02316 * sin(t), 0.033291, 0.02316 * cos(t), 0.001291, 0.0011, 0.001291, chrome, 21, 12)
  }
  for (let s of [-1, 1]) {
    g.ball(0.00719 * s, 0.03711, 0.0002 + s * 0.00026, 0.00214, 0.000798, 0.0043, mark, 42, 21)
  }
  g.pop()
  for (let s of [-1, 1]) {
    g.push(s * 0.0358, 0.124, 0, 0, 0, -s * half)
    g.cyl(0, 0, 0, 0.0131, 0.00565, rim, 53, 0.00131)
    g.cyl(0, 0.0031, 0, 0.0105, 0.00423, brass, 51, 0.00086)
    g.ring(0, 0.0051, 0, 0.00983, 0.000916, chrome, 58)
    for (let i = -1; i <= 1; i++) g.box(0, 0.00524, i * 0.004, 0.0148, 0.00024, 0.002, navy, 0.0001)
    g.pop()
  }
  let r = rand(145)
  for (let i = 0; i < 78; i++) {
    const a = r() * TAU,
      b = (r() - 0.5) * 1.92,
      R = 0.03735 * cos(b)
    if (absAngle(a) < 0.8 && Math.abs(b) < 0.633) continue
    g.push(R * sin(a), 0.1241 + 0.0355 * sin(b), R * cos(a), a, -b)
    g.ball(0, 0, 0, 0.00027 + 0.00126 * r(), 0.00019 + 0.00047 * r(), 0.000206, i % 5 ? age : chrome, 11, 6)
    g.pop()
  }
}
function absAngle(a: number) {
  return a > PI ? TAU - a : a
}
export const toyParts = {
  airPearl41: (g: Mesh) => g.ball(0, 0, 0, 0.88, 1, 0.88, M(1, 0xafd2e2, 0.073, 0.061, 0.821, 0.02, 56), 19, 11),
  brassBoy: tinFigure,
  weight41: bolt41
}
