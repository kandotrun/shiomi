// Takase home. A 109 cm enameled iron soak with a rolled lip. The
// dimensioned profile is shared by the film and the route under the rim.
import { type Mesh, type Material, type Path, M, tint, lamp, solid } from '../graphics/mesh.ts'
import { type Stage, gun, copper, brass, coal, chrome, bark, wood, ivory, cream, zinc, ink, red, rubber } from './stage.ts'
import { type V3, X, Y, Z, PI, half, TAU, sin, cos, mix, max, min, rand, norm } from '../core/math.ts'
import { P } from './type.ts'
const glaze = M(1, 0xb3d8c9, 0.84, 0.181, 0.253, 0, 57)
const rimCoat = M(1, 0xf2edd8, 0.39, 0.141, 0.297, 0, 57)
const flank = M(2, 0x477373, 0.596, 0.271, 0.416)
const section = M(4, 0x6b6b60, 0.55, 0.413, 0.452)
const soap = M(1, 0xf0b3aa, 0.187, 0.232, 0.134)
const cord = M(1, 0xc2b989, 0.174, 0.218, 0.276)
const tread = M(1, 0x1d5553, 0.316, 0.343, 0.212)
const cypress = M(13, 0xb18d67, 0.586, 0.327, 0.107)
const jade = M(1, 0x458b82, 0.227, 0.239, 0.233)
const white = M(1, 0xfaf3e3, 0.287, 0.234, 0.146)
const steam = M(0, 0xb6e3df, 0.135, 0.151, 0.511, 0.041, 56)
const mortar = M(10, 0x887c66, 0.714, 0.672)
const turquoise = M(1, 0x89bcb2, 0.536, 0.235, 0.187)
type Sample = [number, number] // wall radius, height
export const pool41 = { x: 0, z: 0.591, y: 0.601, width: 0.568, depth: 0.341, corner: 0.123, seat: 0.114 }
const cx = 0.445,
  cz = 0.218
function band(g: Mesh, rings: Sample[], m: Material, cuts = 28) {
  // Sweep the four arcs and four flat sections on the same profile.
  for (let i = 0; i < 4; i++) {
    const ax = i === 0 || i === 3 ? cx : -cx,
      az = i < 2 ? cz : -cz,
      a = i * half
    for (let j = 0; j < 2; j++) {
      const [A, B] = [a, a + half],
        length = j ? (i % 2 ? cz : cx) * 2 : rings[0][0] * half
      const dx = j && !(i % 2) ? -2 * ax : 0,
        dz = j && i % 2 ? -2 * az : 0
      g.grid(j ? 8 : cuts, rings.length - 1, length, Math.abs(rings[0][1] - rings.at(-1)![1]) + 0.003, m, (u, v, k, h) => {
        const t = j ? B : mix(A, B, u),
          s = sin(t),
          c = cos(t),
          [r, y] = rings[h]
        const lo = rings[max(h - 1, 0)],
          hi = rings[min(h + 1, rings.length - 1)]
        const det = lo[1] - hi[1],
          dr = hi[0] - lo[0]
        let n = norm([det * c, dr, det * s])
        return [ax + r * c + dx * u, y, az + r * s + dz * u, ...n, (j ? dx || dz : 1) * u * (j ? 1 : length), y + r * 0.121]
      })
    }
  }
}
export function sinkPlug41(g: Mesh) {
  g.cyl(0, 0.00698, 0, 0.02206, 0.0098, rubber, 69, 0.0034)
  g.ring(0, 0.0073, 0, 0.0217, 0.00111, coal, 71)
  g.cyl(0, 0.0119, 0, 0.0078, 0.003, brass, 48, 0.0008)
  g.push(0, 0.018, 0, 0, half)
  g.ring(0, 0, 0, 0.0068, 0.00122, brass, 37)
  g.pop()
}
export function bathCasting(g: Mesh, giant = false) {
  // First rise inside the basin, then turn outwards over the lip.
  const shell: Sample[] = []
  for (let i = 0; i <= 17; i++) {
    let a = (half * i) / 17
    shell.push([0.037 + 0.076 * sin(a), 0.19 - 0.076 * cos(a)])
  }
  shell.push([0.122, 0.561], [0.123, 0.601], [0.124, 0.676])
  for (let i = 0; i < 9; i++) {
    let a = (half * i) / 8
    shell.push([0.148 - 0.024 * cos(a), 0.678 + 0.024 * sin(a)])
  }
  band(g, shell, glaze)
  const rim: Sample[] = [
    [0.148, 0.702],
    [0.151, 0.70255],
    [0.163, 0.7031],
    [0.185, 0.7035]
  ]
  for (let i = 0; i <= 16; i++) rim.push([0.187 + 0.022 * sin((half * i) / 16), 0.681 + 0.022 * cos((half * i) / 16)])
  rim.push([0.209, 0.665], [0.207, 0.66], [0.199, 0.657])
  band(g, rim, rimCoat, 54)
  band(
    g,
    [
      [0.196, 0.659],
      [0.198, 0.656],
      [0.196, 0.651],
      [0.195, 0.645],
      [0.193, 0.637],
      [0.192, 0.112],
      [0.189, 0.092],
      [0.18, 0.083],
      [0.174, 0.064]
    ],
    flank
  )
  band(
    g,
    [
      [0.198, 0.657],
      [0.201, 0.654],
      [0.201, 0.647],
      [0.197, 0.644]
    ],
    gun
  )
  band(
    g,
    [
      [0.178, 0.087],
      [0.185, 0.079],
      [0.185, 0.018],
      [0.169, 0.008]
    ],
    rubber
  )
  // Close the smaller rounded opening with four quarter discs and two
  // rectangular spans. No mesh crosses the fitted drain at the right.
  g.plane(0, 0.114, 0, cx * 2, (cz + 0.037) * 2, glaze, X, [0, 0, -1])
  for (let i of [-1, 1]) {
    g.plane((cx + 0.0185) * i, 0.114, 0, 0.037, cz * 2, glaze, X, [0, 0, -1])
    for (let j of [-1, 1])
      g.grid(28, 1, 0.061, 0.037, glaze, (u, v) => [
        i * (cx + 0.037 * cos(u * half) * v),
        0.114,
        j * (cz + 0.037 * sin(u * half) * v),
        0,
        1,
        0
      ])
  }
  g.push(0.3697, 0.114, -0.1339)
  g.cyl(0, 0.0006, 0, 0.0377, 0.0021, chrome, 88, 0.00087)
  g.cyl(0, 0.00126, 0, 0.02412, 0.0027, coal, 84, 0.0011)
  g.ring(0, 0.003, 0, 0.02298, 0.0014, brass, 83)
  for (let i = -2; i <= 2; i++) g.box(0, 0.0031, i * 0.0082, 0.042 - 0.00334 * i * i, 0.0012, 0.00356, gun, 0.00051)
  if (!giant) sinkPlug41(g)
  g.pop()
  // A line of steel beads, looped round the plug and caught on the rim.
  if (!giant) {
    let path: Path = []
    for (let i = 0; i <= 190; i++) {
      const t = i / 190,
        k = sin(PI * t)
      let x = 0.37 + 0.182 * t + 0.019 * k,
        z = -0.134 - 0.059 * t + 0.019 * k,
        y = 0.136 + 0.544 * t * t
      path.push([x, y, z])
      if (i % 2 === 0) g.ball(x, y, z, 0.00258, 0.00258, 0.00258, chrome, 15, 9)
    }
    g.tube(path, 0.00064, gun, 8)
  }
  g.push(0.553, 0.566, 0.012, 0, 0, half)
  g.cyl(0, -0.0141, 0, 0.0437, 0.0086, chrome, 88, 0.00159)
  g.cyl(0, -0.0094, 0, 0.035, 0.0028, coal, 63, 0.00119)
  for (let i = 0; i < 11; i++) {
    let a = (TAU * i) / 11
    g.cyl(0.024 * cos(a), -0.006, 0.024 * sin(a), 0.00387, 0.0043, gun, 29, 0.00055)
  }
  g.cyl(0, -0.0091, 0, 0.0171, 0.0077, brass, 45, 0.00133)
  g.pop()
  // Raised stars under the feet of a slippery child.
  if (!giant)
    for (let i = -6; i <= 6; i++)
      for (let j = -3; j <= 3; j++) {
        let x = i * 0.0544 + (j % 2) * 0.027,
          z = j * 0.057
        g.ring(x, 0.11426, z, 0.014, 0.00067, glaze, 26, 6)
        for (let k = 0; k < 4; k++)
          g.cyl(x + 0.006 * sin(half * k), 0.11434, z + 0.006 * cos(half * k), 0.00221, 0.00068, glaze, 9, 0.00026)
      }
  let rng = rand(1913)
  for (let i = 0; i < 141; i++) {
    const x = (rng() - 0.5) * 0.874,
      z = (rng() < 0.5 ? -1 : 1) * (0.382 + rng() * 0.02)
    g.ball(x, 0.7034, z, 0.00066 + 0.00282 * rng(), 0.000771 + rng() * 0.00114, 0.00063 + 0.00187 * rng(), steam, 15, 8)
  }
}

function cladding(g: Stage, n: number, high: number, window = false) {
  const w = n * 0.117,
    r = rand(n + 2261)
  g.box(0, high * 0.059, -0.0462, w + 0.026, high * 0.118 + 0.034, 0.083, mortar, 0.001)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < high; j++) {
      const x = 0.117 * (i + 0.5) - w * 0.5,
        y = 0.118 * (j + 0.5)
      let tile = j > 10 ? white : j === 10 ? tread : j === 9 ? jade : j === 1 ? flank : turquoise
      if (window && Math.abs(x) < 0.72 && y > 1.13 && y < 2.119) continue
      if (j <= 1 || i === 0 || i === n - 1) tile = tint(tile, 0xe2c3a4, r(0.716, 0.947))
      g.box(
        x,
        y,
        -0.0023 + r(-0.00048, 0.00046),
        0.11493,
        0.11594,
        0.015,
        tint(tile, 0xffffff, r(0.87, 1.064)),
        0.0032,
        2,
        62
      )
      if (j === 10 && i % 2 === 1) {
        g.push(x, y, 0.00572, 0, 0, 0.785)
        g.box(0, 0, 0, 0.055, 0.055, 0.00126, glaze, 0.00044)
        g.box(0, 0, 0.00088, 0.039, 0.039, 0.00091, flank, 0.00037)
        g.ball(0, 0, 0.00144, 0.0128, 0.0128, 0.00081, ivory, 24, 9)
        g.pop()
      }
    }
}
export function roundedTap(g: Mesh) {
  g.push(0, 0, 0, 0, half)
  g.cyl(0, 0.0135, 0, 0.043, 0.029, chrome, 63, 0.005)
  g.cyl(0, 0.0478, 0, 0.0174, 0.057, gun, 36, 0.00411)
  g.ring(0, 0.0616, 0, 0.0171, 0.00174, chrome, 49)
  g.cyl(0, 0.079, 0, 0.0238, 0.021, chrome, 6, 0.0011)
  g.pop()
  let tube: Path = [
    [0, 0, 0.08],
    [0, 0, 0.145]
  ]
  for (let i = 0; i <= 34; i++) {
    let a = (i / 34) * half
    tube.push([0, 0.042 * (cos(a) - 1), 0.201 + 0.042 * sin(a)])
  }
  tube.push([0, -0.069, 0.243])
  g.tube(tube, 0.0136, chrome, 32)
  g.cyl(0, -0.072, 0.243, 0.018, 0.028, chrome, 57, 0.0026)
  for (let i = 0; i < 4; i++) g.ring(0, -0.077 + 0.0036 * i, 0.243, 0.0182, 0.00059, gun, 54)
  g.cyl(0, -0.086, 0.243, 0.013, 0.00463, ink, 52, 0.00056)
  g.cyl(0, -0.088, 0.243, 0.0097, 0.0022, coal, 42)
}
export function handles(g: Mesh, hot: boolean) {
  const c = hot ? red : tread
  g.push(0, 0, 0, 0, half)
  g.cyl(0, 0.0191, 0, 0.0422, 0.039, chrome, 62, 0.006)
  g.cyl(0, 0.041, 0, 0.0195, 0.037, chrome, 46, 0.00308)
  g.cyl(0, 0.0678, 0, 0.0229, 0.0225, gun, 6, 0.0012)
  g.cyl(0, 0.081, 0, 0.0138, 0.03, brass, 47, 0.0028)
  g.cyl(0, 0.103, 0, 0.0303, 0.031, white, 63, 0.0041)
  for (let i = 0; i < 8; i++) {
    let a = (TAU * i) / 8
    g.ball(0.0291 * sin(a), 0.104, 0.0291 * cos(a), 0.01021, 0.0156, 0.01021, white, 29, 15)
  }
  g.cyl(0, 0.1193, 0, 0.0177, 0.0041, gun, 49, 0.0013)
  g.ball(0, 0.122, 0, 0.0142, 0.0046, 0.0142, c, 44, 20)
  g.pop()
}
function spigot(g: Stage) {
  g.push(0.366, 0.984, 0.031, -0.046)
  roundedTap(g)
  for (let s of [-1, 1]) {
    g.push(0.119 * s, 0, 0)
    handles(g, s === -1)
    g.pop()
  }
  g.box(0, 0.096, 0, 0.1603, 0.053, 0.008, ink, 0.0035)
  g.print(0, 0.096, 0.00476, 0.152, 0.0502, P.hot41)
  g.rod([-0.12, 0, 0.048], [0.12, 0, 0.048], 0.0142, chrome, 24)
  g.pop()
  // The hose hangs under its own weight. A sun-bleached vinyl jacket.
  const path: Path = []
  for (let i = 0; i <= 81; i++) {
    const u = i / 81
    path.push([
      0.977 - 0.111 * sin(PI * u),
      1.226 + 0.689 * u - 0.764 * sin(PI * u),
      1.658 - 0.416 * u + 0.081 * sin(2 * PI * u)
    ])
  }
  g.tube(path, 0.0111, cord, 16)
  g.rod([0.965, 1.224, 1.658], [1.095, 1.224, 1.658], 0.0197, chrome)
  g.box(1.014, 1.839, 1.253, 0.151, 0.064, 0.143, ivory, 0.0164)
  g.push(0.959, 1.921, 1.24, half, 0.204, -0.494)
  g.cyl(0, 0, 0, 0.022, 0.239, ivory, 52, 0.0092)
  g.push(0, 0.112, 0.031, 0, -half)
  g.lathe(
    0,
    0,
    0,
    [
      [0.0053, -0.0243],
      [0.024, -0.024],
      [0.031, -0.013],
      [0.057, 0.021],
      [0.062, 0.032],
      [0.061, 0.049]
    ],
    white,
    68
  )
  g.cyl(0, 0.049, 0, 0.06, 0.0051, chrome, 67, 0.0015)
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < i * 6 + 1; j++) {
      let a = (j * TAU) / (i * 6 + 1)
      g.cyl(0.0101 * i * cos(a), 0.052, 0.0101 * i * sin(a), 0.00162, 0.0011, ink, 10)
    }
  g.pop()
  g.pop()
}
function window41(g: Stage) {
  g.box(0, 1.642, 0.019, 1.502, 1.006, 0.073, bark, 0.012)
  const backing = M(18, 0x97e9ed, 0.367, 0.348, 0.085, 0.541, 54)
  for (let s of [-1, 1]) {
    g.push(s * 0.348, 1.645, s === 1 ? 0.081 : 0.097)
    g.box(0, 0, 0, 0.701, 0.935, 0.042, section, 0.006)
    g.box(0, 0, 0.022, 0.651, 0.869, 0.021, backing, 0.003)
    for (let j of [-1, 1]) {
      g.box(0.317 * j, 0, 0.034, 0.019, 0.868, 0.025, zinc, 0.003)
      g.box(0, 0.424 * j, 0.038, 0.645, 0.016, 0.021, chrome, 0.003)
    }
    g.box(0, -0.114, 0.033, 0.635, 0.033, 0.042, zinc, 0.004)
    g.box(0.097 * s, 0.122, 0.034, 0.024, 0.581, 0.031, gun, 0.002)
    g.pop()
  }
  g.box(0, 1.153, 0.116, 1.539, 0.06, 0.252, cypress, 0.0091)
  g.box(0, 2.133, 0.079, 1.532, 0.06, 0.125, bark, 0.0043)
  g.box(0.035, 1.571, 0.172, 0.026, 0.127, 0.067, gun, 0.007)
  g.push(0.044, 1.578, 0.207, 0, 0, 0.318)
  g.box(0, -0.032, 0, 0.017, 0.114, 0.031, chrome, 0.0056)
  g.pop()
  // Condensation follows the pull tracks rather than floating in the room.
  const rng = rand(6932)
  for (let i = 0; i < 202; i++) {
    const x = rng(-0.639, 0.649),
      h = rng(0.0016, 0.00794)
    g.ball(x, rng(1.247, 2.037), x > 0 ? 0.1146 : 0.1304, h * 0.435, h, h * 0.247, steam, 13, 7)
  }
}
function bottles(g: Stage) {
  for (let s of [-1, 1]) {
    g.push(0.405 + s * 0.058, 1.183, 0.172, -0.214 * s - 0.142)
    const c = s === 1 ? jade : rimRed
    g.lathe(
      0,
      0,
      0,
      [
        [0.001, 0.0],
        [0.034, 0.001],
        [0.042, 0.004],
        [0.043, 0.089],
        [0.045, 0.124],
        [0.041, 0.149],
        [0.026, 0.168],
        [0.017, 0.172],
        [0.016, 0.183]
      ],
      c,
      58
    )
    g.ring(0, 0.011, 0, 0.0424, 0.0014, rimCoat, 55)
    g.cyl(0, 0.189, 0, 0.0221, 0.0292, ivory, 52, 0.0041)
    g.ring(0, 0.19, 0, 0.02187, 0.00131, brass, 47)
    g.cyl(0, 0.205, 0, 0.009, 0.008, white, 37, 0.0012)
    g.box(0.018, 0.215, 0, 0.057, 0.016, 0.024, white, 0.004)
    g.cyl(0.041, 0.208, 0, 0.00638, 0.0142, white, 36, 0.0012)
    g.box(0, 0.09, 0.041, 0.061, 0.057, 0.006, ivory, 0.00184)
    g.print(0, 0.09, 0.0441, 0.059, 0.04445, s === 1 ? P.moist41 : P.camellia41)
    g.pop()
  }
  g.push(-0.616, 0.7034, 0.596, half + 0.026, 0, 0.013)
  g.box(0, 0.009, 0, 0.144, 0.018, 0.099, jade, 0.0081)
  g.box(0, 0.028, 0, 0.104, 0.039, 0.071, soap, 0.0184, 8)
  for (let k = 0; k < 4; k++) g.ball(0.039 - 0.023 * k, 0.046, 0.009, 0.0072, 0.00193, 0.007, soap, 18, 11)
  g.pop()
  g.push(-0.235, 1.184, 0.146, 0.113)
  g.box(0, 0.026, 0, 0.141, 0.052, 0.087, ivory, 0.004)
  g.print(0, 0.026, 0.04361, 0.111, 0.0492, P.mist41)
  g.pop()
}
const rimRed = M(2, 0xad3821, 0.241, 0.248, 0.27)

export function pail(g: Mesh) {
  const resin = M(1, 0xf5b53c, 0.317, 0.268, 0.113)
  g.lathe(
    0,
    0,
    0,
    [
      [0, 0.003],
      [0.094, 0.003],
      [0.1, 0.0],
      [0.104, 0.001],
      [0.112, 0.009],
      [0.144, 0.097],
      [0.153, 0.101],
      [0.153, 0.109],
      [0.14, 0.108],
      [0.106, 0.014],
      [0.099, 0.012],
      [0, 0.012]
    ],
    resin,
    118
  )
  g.ring(0, 0.105, 0, 0.152, 0.00416, rimRed, 113)
  g.cyl(0, 0.01198, 0, 0.078, 0.0012, ivory, 91, 0.00039)
  g.ring(0, 0.0122, 0, 0.074, 0.00184, rimRed, 94)
  g.print(0, 0.01314, 0, 0.123, 0.03, P.tap41, X, [0, 0, -1])
}
export function step41(g: Mesh) {
  // Her mother sits here. One bar has swollen and been replaced with ash.
  for (let s of [-1, 1]) {
    g.push(s * 0.154, 0.115, 0, 0, 0, 0.137 * s)
    g.box(0, 0, 0, 0.046, 0.221, 0.216, s > 0 ? wood : cypress, 0.009)
    g.box(0, -0.095, 0, 0.049, 0.041, 0.219, bark, 0.007)
    g.pop()
  }
  for (let i = -1; i <= 1; i++) g.box(0, 0.237, 0.088 * i, 0.405, 0.039, 0.081, cypress, 0.008)
  g.box(0, 0.142, 0, 0.321, 0.061, 0.027, bark, 0.003)
  for (let x of [-0.132, 0.132]) for (let z of [-0.098, 0, 0.098]) g.cyl(x, 0.2565, z, 0.00466, 0.0014, gun, 19, 0.00051)
}
function room41(g: Stage) {
  g.box(0, -0.067, 1.177, 2.379, 0.13, 2.5, mortar, 0.002)
  const r = rand(617)
  for (let i = -10; i <= 10; i++)
    for (let j = 0; j < 22; j++) {
      let m = r() > 0.37 ? tread : jade
      g.box(0.106 * i, -0.014, 0.104 * j + 0.052, 0.102, 0.029, 0.1003, tint(m, 0xe5f0d7, r(0.83, 1.26)), 0.0032, 2, 47)
    }
  cladding(g, 19, 20, true)
  for (let s of [-1, 1]) {
    g.push(s * 1.097, 0, 1.15, -s * half)
    cladding(g, 20, 20)
    g.pop()
  }
  g.box(0, 1.178, 2.329, 2.412, 2.412, 0.111, wood, 0.005)
  g.push(0, 0, 2.278, PI)
  g.box(0, 1.032, 0.027, 1.351, 2.08, 0.059, bark)
  for (let s of [-1, 1]) {
    let z = s === 1 ? 0.069 : 0.103
    g.box(s * 0.316, 1.04, z, 0.571, 1.922, 0.021, M(18, 0xffcb92, 0.292, 0.641, 0.125, 0.327, 55))
    for (let j of [-1, 0, 1])
      g.box(s * 0.316 + 0.291 * j, 1.034, z + 0.013, 0.024, 2.01, 0.024, s === 1 ? bark : wood, 0.003)
    for (let i = 0; i < 8; i++) g.box(s * 0.316, 0.234 + i * 0.24, z + 0.017, 0.594, 0.02, 0.019, cypress)
    g.box(s * 0.316, 0.18, z + 0.024, 0.606, 0.324, 0.03, cypress)
    g.box(s * 0.537, 1.037, z + 0.052, 0.027, 0.168, 0.036, ink, 0.005)
  }
  g.pop()
  g.box(0, 2.405, 1.177, 2.48, 0.143, 2.491, bark)
  for (let i = -7; i <= 7; i++) g.box(i * 0.161, 2.32, 1.17, 0.159, 0.0673, 2.34, cypress, 0.00321)
  g.cyl(0.412, 2.274, 0.958, 0.091, 0.072, coal, 64, 0.0093)
  g.ball(0.412, 2.16, 0.958, 0.143, 0.144, 0.143, lamp(0xffdea8, 3.75), 67, 35)
  g.ring(0.412, 2.245, 0.958, 0.112, 0.011, chrome, 48)
  for (let i = 0; i < 10; i++) {
    let a = (i * TAU) / 10,
      pts: Path = []
    for (let k = 0; k <= 18; k++) {
      let y = (k / 18) * 2.06 + 0.013
      pts.push([0.412 + 0.147 * cos(y) * sin(a), 2.16 - 0.146 * sin(y), 0.958 + 0.147 * cos(y) * cos(a)])
    }
    g.tube(pts, 0.00254, gun, 8)
  }
  g.glow(0.41, 2.13, 0.97, 0xffcd8c, 0.289, 0.23)
  // Sunoko slats. Two imprints in the damp wood by the bucket.
  for (let i = -6; i <= 6; i++)
    g.box(0.092 * i, 0.043, 1.599, 0.088, 0.047, 0.814, i === 2 || i === -5 ? wood : cypress, 0.0051)
  for (let s of [-1, 1]) g.box(0, 0.013, 1.599 + 0.333 * s, 1.184, 0.026, 0.061, bark)
  g.push(-0.418, 0.0665, 1.516, -0.181)
  step41(g)
  g.pop()
  g.push(0.348, 0.0665, 1.702, 0.479)
  pail(g)
  g.pop()
  // A blue hand towel hanging near the window.
  g.push(-0.963, 1.337, 1.081, half)
  g.rod([-0.376, 0, 0], [0.376, 0, 0], 0.0125, chrome, 34)
  for (let i of [-1, 1]) {
    g.rod([i * 0.342, 0, 0], [i * 0.342, 0, -0.128], 0.0146, gun, 33)
    g.ball(i * 0.342, 0, -0.109, 0.046, 0.04, 0.016, white, 23, 12)
  }
  for (let s of [-1, 1]) {
    let d = s === 1 ? 0.582 : 0.437
    g.grid(67, 41, 0.343, d, M(17, 0xa1c7cc, 0.272, 0.946), (u, v) => {
      const x = 0.322 * (u - 0.5),
        f = sin(5.139 * PI * u),
        b = 0.034 * v * v
      const dy = sin(v * PI * 0.5)
      const a = 29.65 * u + 1.18 * v
      const z = s * (0.016 + 0.014 * dy + 0.0173 * sin(a) * v - 0.0121 * f * dy * dy)
      const y = 0.016 - d * v + 0.012 * v * f
      let n = norm([s * (-1.635 * cos(a) * v + 0.606 * cos(5.139 * PI * u) * dy * dy), 0.066 * dy, s])
      return [x + b * cos(v * 5.4), y, z, ...n]
    })
  }
  g.pop()
}
export function soakSet(g: Stage, giant = false) {
  room41(g)
  window41(g)
  g.push(0, 0, pool41.z)
  bathCasting(g, giant)
  g.pop()
  spigot(g)
  bottles(g)
}
export function bathroom(g: Stage) {
  soakSet(g)
  g.light(0.43, 1.882, 0.945, 0xffba76, 1.221, [0.232, 0.248, 0.244])
  g.light(-0.142, 1.601, 0.343, 0x8acfeb, 0.843, [0.531, 0.365, 0.154])
  g.light(-0.666, 0.957, 2.006, 0xff965b, 0.324, [0.532, 0.617, 0.166])
  g.light(0.282, 0.285, 0.536, 0x4dc8c1, 0.059, [0.249, 0.195, 0.139])
  g.light(-0.34, 0.417, 0.812, 0x95bcd3, 0.049, [0.161, 0.171, 0.224])
  g.light(-0.53, 0.732, 0.281, 0x7caeac, 0.031, [0.195, 0.042, 0.231])
  g.shaft([-0.237, 1.685, 0.23], [-0.429, 0.271, 1.944], 0.181, 0.692, 0xa4c5f8, 0.057, 0.61)
}
