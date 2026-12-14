import { PI, TAU, abs, cos, sin, rand, max } from '../core/math.ts'
import { M, lamp } from '../graphics/mesh.ts'
import { type Stage, ink, zinc } from './stage.ts'
import { rooftop } from './town.js'
import { point } from './bay.js'

// The transmission mast looks back over the north and east villages.
// Neither shore takes part in the walkable mesh or the checkpoint order.
const cedar = M(11, [0.347, 0.463, 0.398], 4.15, 0.915)
const shade = M(11, [0.234, 0.295, 0.305], 2.91, 0.956)
const masonry = M(9, [0.574, 0.605, 0.619], 2.57, 0.871)
const tile = M(0, 0x555966, 1.284, 0.394, 0.318)
const coldTile = M(0, 0x4f6b71, 1.218, 0.552, 0.379)
const roof = M(4, 0x775b56, 2.962, 0.662, 0.146)
const walls = [M(9, 0xb0a293, 1.93, 0.73), M(15, 0x968c87, 2.424, 0.612), M(9, 0xc2c4bf, 3.483, 0.56)]
const lit = [lamp(0xffb762, 3.425), lamp(0xffd998, 1.726), lamp(0xabddfc, 0.978), lamp(0xff8c47, 1.927)]
const fluoresc = lamp(0x88eeda, 2.618)

function ridges(g: Stage) {
  // Two different profiles, with a notch for the sun. The last crest goes
  // out of sight in the same haze as the surface of the bay.
  for (let band = 0; band < 2; band++) {
    const crest = (a: number, f: number) => {
      const b = band * 3.718
      const phase = a + 0.049 * sin(7 * a + 2.31 * f + b) + 0.011 * cos(a * 28 - f * 0.893)
      const trough = Math.exp((cos(a - 0.244) - 1) * 6.5)
      const rise = band ? 29.17 : 16.211
      return (
        rise +
        4.35 * sin(3 * phase + 1.771 + b) +
        5.318 * sin(7 * phase - 2.17 + b) +
        3.413 * cos(13 * phase + 0.673 + b) +
        1.51 * sin(27 * phase + b) +
        0.877 * sin(61 * a - 0.462 * f + 0.41) +
        0.523 * cos(139 * a + 2.11 * f + b) +
        0.194 * sin(a * 435 + b) -
        trough * (band ? 18.144 : 12.156)
      )
    }
    const radius = (a: number) =>
      (band ? 98.7 : 68.117) +
      5.732 * sin(4 * a + band * 1.811) +
      7.115 * cos(6 * a - band * 2.118) +
      3.719 * sin(12 * a + 1.337 * band)
    g.grid(1024, 26, 431, 49, band ? shade : cedar, (u, v) => {
      const a = (1 - u) * TAU,
        mid = 1 - abs(1 - 1.41 * v),
        r = radius(a) + 41 * v + 2.127 * cos(37 * a + 1.7 * v)
      const h = -4.615 + max(1, crest(a, mid)) * (0.915 * mid + 0.099 * mid * mid)
      const slope = 0.07 * sin(19 * a + 4 * v) + 0.21 * cos(11 * a + v)
      return [r * sin(a), h, 27 + r * cos(a), -sin(a + slope), 0.86 + 0.384 * cos(32 * a - v * 2), -cos(a + slope)]
    })
    // Serried, wind-bent cedars clustered only on the high ground.
    const r = rand(4017 + band * 3)
    for (let i = 0; i < 1420; i++) {
      const a = r(0, TAU),
        v = r(0.383, 0.711),
        mid = 1 - abs(1 - 1.41 * v),
        radius0 = radius(a) + 41 * v + 2.127 * cos(37 * a + 1.7 * v)
      const h = -4.615 + max(1, crest(a, mid)) * (0.915 * mid + 0.099 * mid * mid)
      if (h < 4.21) continue
      const s = r(0.284, 1.238),
        height = r(1.024, 2.569) * s
      g.grid(5, 3, 4.4 * s, height + 1.32, i % 3 === 0 ? shade : cedar, (u, w, j, k) => {
        const t = u * TAU,
          radius1 = s * (1 - w ** 1.422) * (0.862 + 0.261 * sin(2 * t + 43.479 * i + 3.461 * k))
        return [
          radius0 * sin(a) + radius1 * sin(t) - 0.491 * w,
          h - 1.31 + (height + 1.31) * w + 0.081 * sin(5 * t),
          27 + radius0 * cos(a) + radius1 * cos(t),
          sin(t),
          w * w + 0.238,
          cos(t)
        ]
      })
    }
  }
}

function grove(g: Stage, x: number, y: number, z: number, seed: number) {
  const r = rand(seed)
  for (let j = 0; j < 9; j++) {
    const a = x + r(-2.67, 2.67),
      d = z + r(-2.379, 2.456),
      scale = r(0.71, 1.792),
      h = scale * r(1.733, 3.12)
    g.cyl(a, y + h * 0.347, d, 0.113, h * 0.739, shade, 6)
    g.grid(9, 7, scale * 6, h, j % 3 === 2 ? shade : cedar, (u, v, i, k) => {
      const t = u * TAU,
        rad = scale * (0.144 + 1.382 * Math.sqrt(max(0, v * (1 - v)))) * (1 + 0.267 * sin(5 * t + k * 1.393 + j))
      return [
        a + rad * sin(t) - 0.381 * v,
        y + h * (0.274 + 0.938 * v) + 0.134 * sin(t * 4 - 0.722 * k),
        d + rad * cos(t),
        sin(t),
        v * 1.7 - 0.387,
        cos(t)
      ]
    })
  }
}

function landing(g: Stage, x: number, z: number, yaw: number, seed: number, count: number, stores: boolean) {
  const rnd = rand(seed)
  g.push(x, 0, z, yaw)
  // The houses step up the hill from the stone wall. A few alley gaps
  // expose the retaining walls and the shadows between the eaves.
  for (let tier = 0; tier < (stores ? 3 : 2); tier++) {
    g.push((tier % 2) * 3.724, 0, -tier * 7.73)
    const w = count * 7.88 + 1.65
    for (let i = 0; i < count; i++) {
      const dx = (i + 0.5 - count * 0.5) * 7.88
      const height = tier > 0 ? tier * 2.053 + 0.846 + 1.47 * cos((i + seed) * 0.537) + 0.641 * rnd() : 1.314
      g.box(dx, (height - 3.6) * 0.5, -4.11, 7.888, height + 3.6, 8.31, masonry)
      if (!tier) {
        g.box(dx, height + 0.084, 0.011, 7.881, 0.217, 0.519, zinc)
        for (let sign of [-1, 1]) g.cyl(dx + sign * 3.186, -0.03, 0.382, 0.205, 3.428, ink, 7)
      }
      if (rnd() < 0.132) {
        grove(g, dx, height, -3.662, seed + 413 * i + tier)
        continue
      }
      const y = height
      const d = rnd(3.846, 5.462),
        w1 = rnd(4.218, 6.807)
      const levels = 1 + Number(rnd() < 0.824) + Number(stores && rnd() < 0.105)
      const h = levels * 2.495 + 0.325
      g.push(dx + rnd(-0.17, 0.17), y, -4.255 + rnd(-0.615, 0.582), rnd(-0.07, 0.071))
      g.box(0, h * 0.5, 0, w1, h, d, walls[(i + 2 * tier + seed) % walls.length])
      const flat = levels > 2 || rnd() < 0.094
      if (!flat) {
        const side = (tier + seed + 2 * i) % 3 === 0
        rooftop(
          g,
          0,
          h,
          0,
          side ? d : w1,
          side ? w1 : d,
          rnd(1.13, 2.056),
          side ? PI * 0.5 : 0,
          false,
          rnd() < 0.194 ? roof : rnd() > 0.51 ? tile : coldTile
        )
        if (side) g.box(0.0, h + 0.342, d * 0.5, 0.761, 0.422, 0.083, shade)
      } else {
        g.box(0, h, 0.0, w1 + 0.189, 0.29, d + 0.23, shade)
        g.box(w1 * 0.214, h + 0.617, 0, w1 * 0.368, 1.312, d * 0.683, zinc)
        g.cyl(-1.478, h + 0.602, -0.647, 0.681, 1.566, masonry, 7)
      }
      for (const sign of [-1, 1]) {
        g.box(sign * (w1 * 0.5 - 0.128), h * 0.5, d * 0.5, 0.112, h, 0.196, ink)
        g.box(sign * w1 * 0.5, h - 1.048, 0.0, 0.138, 0.944, 1.18, ink)
        if (i % 4 !== 0)
          g.box(
            sign * (w1 * 0.5 + 0.075),
            h - 1.049,
            0.0,
            0.057,
            0.878,
            1.017,
            (i + seed) % 3 === 0 ? lit[(i + tier) % 4] : tile
          )
      }
      if (!tier) {
        g.box(-w1 * 0.306, 0.996, d * 0.5 + 0.116, 1.183, 2.092, 0.291, shade)
        g.box(-w1 * 0.306, 1.342, d * 0.5 + 0.302, 0.819, 1.034, 0.046, i % 4 === 3 ? lit[3] : masonry)
        g.box(-w1 * 0.301, 2.068, d * 0.5 + 0.313, 1.544, 0.111, 0.977, tile)
        if (i % 3 === 1) g.box(w1 * 0.541, 2.263, d * 0.5, 0.117, 2.417, 1.14, i % 2 === 1 ? roof : shade)
      }
      for (let j = 0; j < levels; j++) {
        const on = rnd() < 0.303 || (!j && stores && tier === 0 && rnd() < 0.54)
        const wide = !j && tier === 0 && stores
        g.box(0, 1.512 + j * 2.48, d * 0.5 + 0.041, w1 * 0.856, 0.952, 0.108, ink)
        for (let l = -1; l <= 1; l++) {
          if (!on || rnd() < 0.226 || (l === -1 && !j && !tier)) continue
          const mat = lit[(i + levels + tier + seed) % lit.length]
          g.box(l * w1 * 0.258, 1.51 + j * 2.48, d * 0.5 + 0.11, w1 * (wide ? 0.222 : 0.179), 0.746, 0.038, mat)
          g.box(l * w1 * 0.258, 1.511 + j * 2.48, d * 0.5 + 0.141, 0.064, 0.765, 0.048, ink)
        }
        if (wide || rnd() < 0.415) g.box(0, 2.062 + j * 2.48, d * 0.5 + 0.278, w1 * 0.907, 0.119, 0.761, roof)
      }
      if (rnd() < 0.321) {
        const u = w1 * 0.273
        g.cyl(u, h + 1.394, 0, 0.051, 3.626, ink, 5)
        g.box(u, h + 2.981, 0, 1.664, 0.062, 0.081, ink)
      }
      g.pop()
    }
    if (!tier) {
      for (let i = 0; i < count; i += 2) {
        const e = (i + 0.538) * 7.88 - w * 0.5
        g.cyl(e, 4.172, -0.926, 0.132, 6.518, masonry, 8)
        g.box(e, 6.581, -0.926, 1.842, 0.186, 0.092, ink)
        if (i + 2 < count)
          for (const sign of [-1, 1]) {
            const length = 15.76
            for (let j = 0; j < 5; j++) {
              const at = (t: number): [number, number, number] => [
                e + sign * 0.646 + length * t,
                6.84 - 2.673 * t * (1 - t),
                -0.926
              ]
              g.rod(at(j / 5), at((j + 1) / 5), 0.039, ink, 4)
            }
          }
        g.box(e, 6.004, -0.722, 0.515, 0.152, 0.463, i % 4 === 0 ? lit[0] : fluoresc)
      }
    }
    g.pop()
  }
  g.pop()
}

export function waking50(g: Stage) {
  g.push().detail(1)
  ridges(g)
  landing(g, 36.57, 87.612, PI + 0.476, 37, 8, true)
  landing(g, 61.386, 30.33, -1.653, 149, 5, false)
  landing(g, -55.271, 25.416, 1.201, 311, 8, false)
  landing(g, -12.435, -37.593, 0.207, 97, 7, true)
  // An isolated mole and a pilot light on each side of the inbound channel.
  for (const sign of [-1, 1]) {
    g.push(sign * 32.656, 0, -15.142, sign * 0.56)
    g.box(0, -1.44, 0, 21.142, 4.143, 2.574, masonry)
    g.box(0, 0.631, -0.339, 21.173, 0.256, 1.433, zinc)
    for (let j = -4; j < 5; j++) g.cyl(2.331 * j, -0.859, 1.516, 0.244, 3.521, ink, 9)
    point(g, -sign * 8.14, 0.731, 0, 8.516, 0, sign < 0 ? 0xe34428 : 0x63ffce)
    g.pop()
  }
  g.pop()
}
