// The tub at one twenty-eighth scale, from the perspective of the toy.
// Every landmark on both sides of the cut has the same local coordinate.
import { type Mesh, type Path, type Material, M, tint, lamp, trace } from '../graphics/mesh.ts'
import {
  type Stage,
  ink,
  rubber,
  cream,
  brass,
  coal,
  chrome,
  red,
  gun,
  wood,
  bark,
  ivory,
  copper,
  cloth,
  marine,
  zinc
} from './stage.ts'
import { PI, TAU, half, X, Y, Z, cos, sin, mix, rand, type V3, pose, smooth } from '../core/math.ts'
import {
  inside41,
  toyRest41,
  screwRest41,
  drip41,
  outlet41,
  depth41,
  enamelScale,
  rimHeight,
  middle41,
  bottom41,
  globe41,
  farZ,
  mouth,
  mark41,
  slats41,
  phase41,
  type Slat
} from '../play/lid.ts'
import { twoShoes } from './heavyShoes.ts'
import { numberDial } from './numberDial.ts'
import { casting41 } from './childLock.ts'
import { soakSet } from './ofuro.ts'
import { bolt41, tinFigure } from './diverToy.ts'
import { threshold, bolt } from './fittings.js'
import { toll, arrow, festoon, rails } from './routes.js'
import { P } from './type.ts'
const reed = M(13, 0xd79e62, 0.814, 0.331, 0.224)
const pink = M(1, 0xb35f5d, 0.684, 0.315, 0.372)
const braid = M(17, 0xe9b992, 0.46, 0.683)
const cedar = M(13, 0xb07548, 0.793, 0.381, 0.16)
const turquoise = M(2, 0x31797c, 0.437, 0.326, 0.264)
const ivoryCap = M(1, 0xecdbb5, 0.431, 0.236, 0.253)
const foil = M(1, 0xcdad74, 0.339, 0.21, 0.672)
const bead = M(1, 0xd2e5e7, 0.477, 0.189, 0.767)
const drop = M(1, 0x92c7d6, 0.29, 0.065, 0.79, 0.09, 56)
const worn = M(4, 0xa16341, 0.81, 0.388, 0.477)
const badge = M(0, 0x3c302c, 0.29, 0.388, 0.591)
function cushion(g: Mesh, a: Slat, n: number, rust = false) {
  const [, , w, d] = a,
    m = rust ? pink : turquoise,
    r = rand(158)
  for (let k of [-1, 1]) {
    g.box(k * (w * 0.5 - 0.157), -0.18, 0, 0.202, 0.203, d - 0.114, m, 0.018)
    g.box(k * (w * 0.5 - 0.157), -0.347, 0, 0.224, 0.173, d - 0.891, foil, 0.041)
  }
  for (let i = 0; i < n; i++) {
    const z = ((i + 0.5) / n - 0.5) * d,
      h = d / n,
      base = i % 3 === 1 ? reed : ivoryCap
    g.box(0, -0.085, z, w - 0.049, 0.17, h - 0.024, tint(base, 0xffffff, r(0.793, 1.135)), 0.035, 4)
    for (let k of [-1, 1]) {
      g.box((w * 0.5 - 0.028) * k, -0.099, z, 0.101, 0.198, h - 0.031, m, 0.022, 3)
      g.cyl(k * (w * 0.5 - 0.148), -0.0038, z, 0.027, 0.0118, brass, 26, 0.0012)
      g.push((w * 0.5 + 0.027) * k, -0.105, z, 0, 0, -half * k)
      g.cyl(0, 0, 0, 0.047, 0.037, brass, 25, 0.004)
      g.cyl(0, 0.021, 0, 0.026, 0.009, gun, 24, 0.0014)
      g.pop()
    }
  }
  for (let k of [-1, 1]) {
    const v = rust ? 0xff7331 : 0x72f3fd
    for (let b of [-1, 1]) {
      const x = k * (w / 2 - 0.286)
      g.box(x, -0.081, b * d * 0.5, 0.342, 0.1, 0.043, m, 0.007)
      g.box(x, -0.076, b * (d * 0.5 + 0.024), 0.287, 0.064, 0.031, lamp(v, 1.723), 0.008)
      for (let l = 0; l < 4; l++)
        g.box(x + 0.062 * (l - 1.5), -0.081, b * (d * 0.5 + 0.041), 0.007, 0.083, 0.019, gun, 0.002)
    }
  }
}
function buckle(g: Mesh) {
  // The strap across the first section leaves room to slide.
  for (let s of [-1, 1]) {
    g.box(1.197 * s, 0.613, 0, 0.139, 1.306, 0.173, pink, 0.024)
    g.box(1.197 * s, 0.194, 0, 0.171, 0.199, 0.205, ivoryCap, 0.019)
    g.box(1.197 * s, 0.251, 0, 0.184, 0.027, 0.211, brass, 0.003)
    g.box(1.197 * s, 1.303, 0, 0.163, 0.231, 0.164, brass, 0.026)
  }
  g.box(0, 1.271, 0, 2.523, 0.378, 0.139, pink, 0.048)
  for (let k of [-1, 1]) {
    g.box(0, 1.261, k * 0.071, 2.44, 0.14, 0.028, ivory, 0.013)
    for (let u of [-1, 1]) g.box(0, 1.27 + 0.148 * u, k * 0.071, 2.47, 0.022, 0.022, brass, 0.009)
    g.push(0, 1.261, 0.079 * k, k === 1 ? 0 : PI)
    g.box(0, 0, 0, 1.006, 0.342, 0.05, gun, 0.021)
    g.print(0, 0, 0.029, 0.953, 0.309, P.mat41, X, Y, 0.251)
    g.pop()
  }
}
// The lid and pastille tin do not hang unsupported above a plane. Fishing
// floats in the bath take their weight, with the lashing dipped below water.
function floats(g: Mesh, depth: number, paint: Material) {
  for (let s of [-1, 1]) {
    g.push(0.739 * s, -depth, 0, 0, half)
    const r = 0.553
    g.lathe(
      0,
      0,
      0,
      [
        [0.001, -1.808],
        [0.157, -1.801],
        [0.344, -1.743],
        [0.467, -1.63],
        [0.53, -1.472],
        [r, -1.256],
        [r, 1.25],
        [0.524, 1.47],
        [0.467, 1.63],
        [0.313, 1.751],
        [0.146, 1.8],
        [0.001, 1.803]
      ],
      paint,
      80
    )
    for (let k of [-1, 1]) {
      g.cyl(0, k * 1.126, 0, r + 0.004, 0.223, ivoryCap, 86, 0.012)
      g.ring(0, 1.263 * k, 0, r, 0.0146, foil, 68)
      g.ring(0, 1.004 * k, 0, r, 0.0146, foil, 68)
      g.ring(0, 0.746 * k, 0, r + 0.011, 0.027, braid, 76)
      g.ring(0, 0.691 * k, 0, r + 0.014, 0.027, braid, 76)
      g.ring(0, 1.809 * k, 0, 0.114, 0.026, brass, 49)
      g.cyl(0, 1.811 * k, 0, 0.086, 0.046, ink, 48, 0.018)
    }
    g.pop()
    for (let k of [-1, 1]) {
      g.box(s * 0.779, -0.5 * depth, k * 0.687, 0.174, depth, 0.169, cedar, 0.022)
      g.beam([s * 0.331, -0.191, k * 1.461], [s * 0.786, -depth, k * 0.722], 0.108, 0.103, foil, 0.01)
      g.beam([s * 1.12, -0.251, k * 0.119], [s * 0.739, -depth, k * 0.733], 0.102, 0.077, foil, 0.009)
      for (let j of [-1, 1]) {
        let path: Path = []
        for (let i = 0; i <= 12; i++) {
          const f = i / 12
          path.push([s * 0.739 + j * (0.569 - 0.153 * f), mix(-depth, -0.108, f), k * (0.689 + 0.481 * f)])
        }
        g.tube(path, 0.0238, braid, 11)
      }
    }
  }
}
function fullSlats(g: Mesh) {
  floats(g, 1.312, turquoise)
  cushion(g, slats41[1], 12)
  buckle(g)
}
function tin(g: Mesh) {
  floats(g, 2.04, pink)
  const [, , w, d] = slats41[3]
  // A dented box which only floats right side up in the silence.
  for (let s of [-1, 1]) {
    g.box((w * 0.5 - 0.114) * s, -0.334, 0, 0.219, 0.669, d - 0.156, pink, 0.082, 5)
    g.box(0, -0.343, (d * 0.5 - 0.092) * s, w - 0.156, 0.676, 0.179, pink, 0.081, 5)
    for (let x of [-1, 1]) {
      g.push(x * (w * 0.5 - 0.451), -0.374, s * d * 0.5, s > 0 ? 0 : PI)
      g.box(0, 0, 0, 0.421, 0.24, 0.046, foil, 0.013)
      g.box(0, 0, 0.029, 0.358, 0.145, 0.079, lamp(0xff9254, 1.967), 0.021)
      g.pop()
    }
  }
  g.box(0, -0.632, 0, w - 0.164, 0.081, d - 0.159, rubber, 0.023)
  g.box(0, -0.249, 0, w - 0.153, 0.496, d - 0.123, M(1, 0xf2b1a3, 0.729, 0.244, 0.131), 0.238, 8)
  g.push(0, 0.004, 0.011, PI, -half)
  g.print(0, 0, 0, 1.744, 0.776, P.mist41)
  g.pop()
  for (let i = 0; i <= 30; i++) {
    let a = i * 0.9341,
      s = 0.026 + 0.033 * (sin(i * 1.613) + 1) * 0.5
    g.ball(0.967 * sin(a), 0.011, 1.29 * cos(a), s, s * 0.36, s * 1.037, drop, 20, 11)
  }
}
function stand(g: Stage, pad: Slat) {
  const [, , w, d] = pad
  g.floor(0, 0, w, d, 0, 'wet')
  g.block(0, 0, w - 0.046, d - 0.046, 0.221, -0.225, 'climb')
}
function rim(g: Stage) {
  threshold(g, -2.669, 2.669, 2.833, false, cedar, bark)
  for (let n of [0, 4]) {
    const pad = slats41[n],
      [x, z, w, d] = pad
    g.push(x, 0, z)
    stand(g, pad)
    if (!n) {
      g.box(0, -0.479, d * 0.5 - 0.326, w, 0.869, 0.691, turquoise, 0.043)
      for (let i = -7; i <= 7; i++) g.box(i * 0.689, -0.058, 1.18, 0.681, 0.114, 0.803, cedar, 0.0191)
    }
    for (let s of [-1, 1]) {
      let xx = (w * 0.5 + 0.019) * s
      g.box(xx, 1.136, 0, 0.226, 2.302, 2.407, bark, 0.082, 4)
      g.box(xx, 1.296, 0, 0.264, 0.292, 2.499, turquoise, 0.045)
      g.box(xx, 2.301, 0, 0.226, 0.039, 2.287, foil, 0.009)
      g.block(xx, 0, 0.234, 2.654, 2.584)
    }
    g.pop()
  }
  for (let s of [-1, 1]) {
    const x = s * 3.586
    rails(g, x, 0, 0.502, 3.839, 0, 1.019, 'rail', turquoise)
    g.push(x * 1.291, 0, 1.268)
    for (let j = 0; j < 4; j++) {
      g.push(0.184 * sin(j), 0.131 + 0.26 * j, 0.126 * cos(j), 0.134 * sin(j))
      g.box(0, 0, 0, 1.341, 0.243, 1.083, tint(braid, 0xfbc796, j % 2 ? 0.84 : 0.68), 0.103)
      g.box(0, 0.008, 0, 0.381, 0.253, 1.105, j % 2 ? turquoise : pink, 0.046)
      g.pop()
    }
    g.block(0, 0, 1.591, 1.27, 1.052)
    g.pop()
  }
  for (let s of [-1, 1]) {
    g.box(1.271 * s, 1.431, 0.122, 0.082, 2.872, 0.15, foil)
    g.box(1.286 * s, 2.196, 0.207, 0.062, 0.812, 0.098, lamp(0xf7b962, 1.38), 0.015)
  }
  g.print(0, 2.572, 0.093, 1.751, 0.47, P.warm41, X, Y, 0.146)
  toll(g, 2.074, 0, 1.107, -0.744, P.dial41, 'phone')
  g.push(...inside41(screwRest41), PI - 0.318, half + 0.126, 0, enamelScale)
  g.actor('loose41', 'weight41', 0, 0, 0)
  g.pop()
  g.item('shoe41', -2.534, 0.108, 1.689, 0.309, 2.218)
  g.item('rotas41', -4.045, 0.77, 1.806, 0.258, 2.02)
  g.push(-4.095, 0.776, 1.858, 0.751, 0.064)
  g.box(0, 0, 0, 0.509, 0.213, 0.035, cream, 0.007)
  g.print(0, 0, 0.01881, 0.488, 0.166, P.nightShift41)
  g.pop()
  g.pin('heel41', -2.38, 0.125, 1.509)
  g.safe(0, 0, 1.347, 0, 0.339, 9.611, 1.683, '高瀬家の浴槽の縁')
  g.lesson(0, 1.907, 6.441, 2.788, '向かいのすのこまで、助走をつけて跳ぶ。', 'fromMother41 linked !centre41')
}
function steps(g: Stage) {
  for (let [n, id] of [
    [1, 'roll41'],
    [3, 'soap41']
  ] as const) {
    let pad = slats41[n],
      [x, z, w, d, h] = pad
    g.phase(
      phase41[n],
      id,
      [x, h, z],
      0,
      (a) => {
        stand(a, pad)
        if (n === 1) {
          a.block(0, 0, w, 0.181, 0.38, 1.077, 'traverse')
          for (let s of [-1, 1]) a.block(1.192 * s, 0, 0.151, 0.182, 1.322)
        }
      },
      [0, -10.385, 0]
    )
    g.pin('float' + n + 'x41', x, h, z)
  }
  g.lesson(0, 6.512, 2.513, 3.366, '赤い帯は、かがむか走りながら滑り込む。', 'linked !centre41')
  const pad = slats41[2],
    [x, z, w, d, h] = pad
  g.push(x, h, z)
  stand(g, pad)
  cushion(g, pad, 15)
  for (let s of [-1, 1]) {
    g.cyl((w * 0.5 - 0.447) * s, -8.167, 0, 0.29, 16.062, chrome, 48, 0.047)
    for (let u = 0; u < 17; u++) g.ring((w * 0.5 - 0.447) * s, -0.764 - u * 0.937, 0, 0.297, 0.052, brass, 41)
    rails(g, s * 2.134, 0, 0.0, 4.391, half, 1.033, 'rail', turquoise)
  }
  toll(g, 1.459, 0, 0.754, PI + 0.513, P.centre41, 'seat41')
  g.box(-1.558, 0.241, -0.122, 0.75, 0.477, 0.987, cedar, 0.028)
  g.block(-1.558, -0.122, 0.741, 0.971, 0.481)
  g.push(-1.512, 0.477, -0.174, 0.114)
  g.box(0, 0.021, 0, 0.573, 0.047, 0.718, cream, 0.014)
  g.print(0, 0.047, 0, 0.499, 0.164, P.warm41, X, [0, 0, -1])
  g.cyl(0, 0.072, 0.166, 0.051, 0.058, copper, 43, 0.0051)
  g.pop()
  g.item('seatNote41', -1.554, 0.551, -0.042, 0.251, 2.092)
  g.safe(0, 0, -0.612, 1.461, 1.29, 0.751, 1.556, 'お風呂のふた')
  g.pop()
  g.pin('roll41', 0, 0.624, 6.97)
  g.pin('straight41', -1.39, -0.374, 18.877)
  g.safe(-2.839, 0, farZ, -8.271, 1.143, farZ, 1.71, '蛇口の下')
  g.lesson(0.163, 13.09, 4.241, 3.945, '電話を切ると、桃色の石鹸箱が浮かぶ。', 'turnSeat41 linked !far41')
}
export const foamParts = { roll41: fullSlats, soap41: tin }

function control(g: Stage) {
  const x = -8.722,
    z = farZ + 0.662
  g.push(x, 0, z, PI)
  g.box(0, 0.441, 0, 1.387, 0.883, 0.664, turquoise, 0.061)
  for (let s of [-1, 1]) {
    g.box(s * 0.607, 0.861, 0, 0.142, 1.746, 0.313, cedar, 0.026)
    g.box(s * 0.601, 1.288, 0.122, 0.174, 0.213, 0.148, foil, 0.031)
    bolt(g, s * 0.601, 1.298, 0.208, 0.058, chrome)
  }
  g.box(0, 1.722, 0, 1.416, 0.359, 0.301, pink, 0.023)
  g.print(0, 1.724, 0.151, 0.927, 0.318, P.lever41, X, Y, 0.21)
  g.box(0, 1.901, 0.18, 1.271, 0.111, 0.283, foil, 0.015)
  g.box(0, 1.846, 0.271, 0.578, 0.032, 0.083, lamp(0xffcc88, 2.344), 0.015)
  g.light(0, 1.694, 0.432, 0xffbd75, 0.314, 0.173)
  g.light(-0.61, 1.183, 1.039, 0xf39a5c, 0.26, 0.224)
  g.cyl(0, 1.108, -0.083, 0.324, 0.364, bark, 70, 0.031)
  g.push(0, 1.139, 0.193)
  casting41(g)
  g.actor('stud41', 'ringStud41', 0, 0.063, 0)
  g.pop()
  g.block(0, 0, 1.411, 0.666, 1.984)
  g.item('lever41', 0, 1.193, 0.298, 0.298, 2.316)
  g.pin('pull41', 0, 1.232, 0.304)
  g.pop()
  // A heavy chrome ball chain rising from the actual plug to the catch.
  let curve: Path = []
  for (let i = 0; i <= 83; i++) {
    let a = i / 83,
      x = mix(-15.456, -9.296, a),
      y = mix(-0.657, 1.175, a) - 0.612 * sin(PI * a),
      z = mix(middle41 + 0.192 * enamelScale, farZ + 0.607, a)
    curve.push([x, y, z])
    if (i % 2 === 0) g.ball(x, y, z, 0.085, 0.085, 0.085, bead, 27, 17)
  }
  g.tube(curve, 0.0342, brass, 15)
  g.pin('chain41', -11.29, -0.473, 18.662)
  g.pin('drainEye41', -8.409, -2.864, 15.312)
  g.pin('openWater41', -8.91, -10.441, 14.329)
  g.pin('firstStep41', -7.162, -3.273, 19.263)
  g.pin('plug41', -10.351, bottom41 + 0.171, 15.999)
}
function corners(g: Stage) {
  for (let e of [-1, 1]) {
    g.push(e * 4.901, 0.0, 1.157)
    g.cyl(0, 1.875, 0, 0.0538, 3.75, brass, 42, 0.008)
    g.rod([0, 3.687, 0], [0, 3.687, 0.414], 0.0538, gun, 32)
    g.cyl(0, 3.548, 0.344, 0.143, 0.189, coal, 64, 0.045)
    g.ball(0, 3.392, 0.344, 0.127, 0.128, 0.127, lamp(0xffb572, 3.769), 65, 39)
    g.light(-e * 0.436, 3.071, 0.669, 0xffbf88, 0.927, [0.272, 0.335, 0.391])
    g.glow(0, 3.379, 0.344, 0xff9044, 0.467, 0.361)
    g.pop()
  }
  const other = farZ + 0.701
  rails(g, -3.332, 0, other + 0.023, 8.966, 0, 0.993, 'rail', foil)
  rails(g, 2.992, 0, other + 0.023, 2.113, 0, 0.993, 'rail', foil)
  g.push(-6.084, 0, other - 0.244, PI)
  g.cyl(0, 1.096, 0, 0.069, 2.191, foil, 46, 0.003)
  g.box(0, 1.749, 0, 1.281, 0.491, 0.082, cedar, 0.017)
  g.print(0, 1.757, 0.047, 1.234, 0.41, P.mute41, X, Y, 0.147)
  g.pop()
  for (let s of [-1, 1]) {
    const x = 2.102 * s
    g.cyl(x, 1.053, 11.167, 0.041, 3.111, foil, 37, 0.0042)
    g.cyl(x, 2.691, 11.167, 0.135, 0.183, ink, 64, 0.043)
    g.cyl(x, 2.926, 11.167, 0.086, 0.352, lamp(0xffc38a, 2.841), 64, 0.033)
    g.cyl(x, 3.127, 11.167, 0.139, 0.079, brass, 53, 0.012)
    g.glow(x, 2.909, 11.153, 0xffba77, 0.579, 0.479)
    g.light(x, 2.771, 11.056, 0xff9e52, 0.712, 0.296)
    festoon(g, [s * 4.902, 3.671, 1.177], [x, 2.683, 11.167], 1, 2, 0)
  }
  g.pin('eaves41', 0, 0.523, 4.932)
  g.pin('mothersSide41', 1.516, 1.572, 13.981)
  g.pin('underFaucet41', -9.955, 4.582, 20.731)
}
function ambientLight(g: Stage) {
  // Sources registered on the tile grout. Near-field lamps are not scaled.
  g.light(-7.61, 29.375, 5.01, 0xffb16b, 456, [7.331, 9.164, 7.381])
  g.light(5.651, 21.114, 21.793, 0x75bfef, 691, [14.412, 11.021, 4.66])
  g.light(12.22, 2.441, 6.881, 0xee7a3b, 55.41, [3.71, 3.817, 3.797])
  g.light(-11.238, 4.458, 19.983, 0xffcf8c, 37.13, [2.296, 2.944, 1.663])
  g.light(2.621, -8.835, 13.195, 0x85d8db, 38.871, [3.029, 1.795, 1.844])
  g.light(-2.331, 1.929, 1.304, 0xffae74, 1.984, [0.475, 0.517, 0.436])
  g.light(0.036, -0.591, 7.986, 0x4fbfdf, 0.851, [1.715, 0.181, 0.481])
  g.light(-1.343, 0.527, 18.936, 0xff7d46, 1.175, [1.76, 0.412, 0.413])
  g.light(0.091, 0.82, 13.113, 0xff9861, 0.961, [0.331, 0.49, 0.561])
  g.light(-3.337, 1.268, farZ, 0xff9951, 1.21, 0.397)
  g.shaft([5.183, 21.258, 20.964], [-6.811, -13.13, 4.058], 2.031, 9.536, 0x64abbe, 0.053, 0.61)
}
export function basin(g: Stage) {
  if (!g.layoutOnly) {
    g.push(...globe41, PI, 0, 0, enamelScale)
    soakSet(g, true)
    g.pop()
    ambientLight(g)
  }
  rim(g)
  steps(g)
  control(g)
  corners(g)
  numberDial(g)
  twoShoes(g)
  g.actor('idol41', 'brassBoy', ...inside41(toyRest41), PI + 0.178, -0.019, -0.017, enamelScale)
}

// Keep the detached drop, the cap forming above it and its crown distinct.
type Bead41 = (id: string, m: ReturnType<typeof pose>) => void
export function drips41(obj: Bead41, t: number, open: number, empty = -1, back = -1) {
  const [x, y, z] = outlet41,
    level = depth41(open, empty, back),
    wet = empty < 10.411 || level > bottom41 - 0.023
  const surface = wet ? level : bottom41
  const { age, clock, height, period, collision } = drip41(t, surface)
  const swelling = 0.034 + 0.146 * smooth(0.414, period, clock)
  obj('airPearl41', pose([x, y - swelling * 0.54, z], 0, 0, 0, [swelling * 0.893, swelling, swelling * 0.893]))
  if (clock < collision) {
    let r = 0.15 - 0.034 * smooth(0.027, 0.416, clock)
    obj('airPearl41', pose([x, height + 0.145, z], 0, 0, 0, [r, 0.173 + clock * 0.033, r]))
    if (clock > 0.113 && clock < collision + 0.075)
      obj('airPearl41', pose([x + 0.018, height + 0.205 + 0.437 * clock, z - 0.034], 0, 0, 0, 0.0418))
  }
  if (age > 0.81 || (empty > 0 && !wet && empty < 11.06)) return
  const amount = wet ? 1 : 0.46
  for (let i = 0; i < 19; i++) {
    let dt = age - (i % 5) * 0.0081
    if (dt <= 0) continue
    const fy = dt * (amount * (2.181 + 1.552 * cos(i * 6.797)) - 4.905 * dt)
    if (fy < 0) continue
    const a = i * 2.39996 + Math.floor((t + 0.347) / period) * 0.67
    const d = 0.082 + dt * (1.357 + 1.114 * sin(i * 6.916))
    const r = (0.041 + 0.028 * cos(i * 9.811)) * smooth(0, 0.071, fy)
    obj('airPearl41', pose([x + cos(a) * d, surface + fy, z + sin(a) * d], 0, dt * 0.746, 0, [r, r * 1.19, r]))
  }
}
